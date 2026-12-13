import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { MongoMemoryReplSet } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import { Booking } from '../src/models/Booking.js';
import { Event } from '../src/models/Event.js';
import { User } from '../src/models/User.js';

let mongo;
let user;
let otherUser;
let token;
let otherToken;
let event;

const makeEvent = (overrides = {}) => ({
  code: `SHOW-${Math.random().toString(16).slice(2, 8)}`.toUpperCase(), name: 'Live Show', venue: 'Main Hall',
  category: 'Music', startsAt: new Date(Date.now() + 5 * 86400000), ticketPrice: 37.5,
  availableSeats: 5, description: 'A live event.', ...overrides
});

beforeAll(async () => {
  mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  process.env.JWT_SECRET = 'booking-test-secret-long-enough-for-signature';
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Event.init(), Booking.init()]);
}, 120000);

beforeEach(async () => {
  await Promise.all([Booking.deleteMany({}), Event.deleteMany({}), User.deleteMany({})]);
  user = await User.create({ name: 'Ticket User', email: 'ticket@example.com', passwordHash: 'hash' });
  otherUser = await User.create({ name: 'Other User', email: 'other@example.com', passwordHash: 'hash' });
  token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET);
  otherToken = jwt.sign({ sub: otherUser.id, role: otherUser.role }, process.env.JWT_SECRET);
  event = await Event.create(makeEvent());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
}, 120000);

describe('ticket booking API', () => {
  test('books tickets, decrements seats, and captures the booking-time price', async () => {
    const response = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 2 });
    expect(response.status).toBe(201);
    expect(response.body.booking).toMatchObject({ tickets: 2, ticketPrice: 37.5, totalPrice: 75, status: 'CONFIRMED' });
    expect((await Event.findById(event.id)).availableSeats).toBe(3);
    expect(await Booking.countDocuments({ user: user.id, event: event.id })).toBe(1);
  });

  test.each([0, -1, 1.5, 'two'])('rejects invalid ticket quantity %p without changing seats', async (tickets) => {
    const response = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets });
    expect(response.status).toBe(400);
    expect((await Event.findById(event.id)).availableSeats).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('rejects bookings with more tickets than available seats without changing inventory', async () => {
    const response = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 6 });
    expect(response.status).toBe(409);
    expect((await Event.findById(event.id)).availableSeats).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('rejects bookings for events that have already started', async () => {
    event.startsAt = new Date(Date.now() - 1000);
    await event.save();
    const response = await request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 1 });
    expect(response.status).toBe(400);
    expect((await Event.findById(event.id)).availableSeats).toBe(5);
    expect(await Booking.countDocuments()).toBe(0);
  });

  test('rejects unauthenticated and missing-event bookings', async () => {
    const anonymous = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    const missing = await request(app).post(`/api/events/${new mongoose.Types.ObjectId()}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 1 });
    expect(anonymous.status).toBe(401);
    expect(missing.status).toBe(404);
  });

  test('serializes concurrent requests so the last seat can be sold only once', async () => {
    event.availableSeats = 1;
    await event.save();
    const [first, second] = await Promise.all([
      request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 1 }),
      request(app).post(`/api/events/${event.id}/book`).set('Authorization', `Bearer ${token}`).send({ tickets: 1 })
    ]);
    expect([first.status, second.status].sort()).toEqual([201, 409]);
    expect((await Event.findById(event.id)).availableSeats).toBe(0);
    expect(await Booking.countDocuments({ event: event.id })).toBe(1);
  });

  test('lists only the authenticated user’s bookings', async () => {
    await Booking.create({ user: user.id, event: event.id, tickets: 1, ticketPrice: 37.5, totalPrice: 37.5 });
    await Booking.create({ user: otherUser.id, event: event.id, tickets: 2, ticketPrice: 37.5, totalPrice: 75 });
    const response = await request(app).get('/api/bookings/me').set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.bookings).toHaveLength(1);
    expect(String(response.body.bookings[0].user)).toBe(user.id);
  });

  test('cancels an owned future booking and restores its seats once', async () => {
    event.availableSeats = 3;
    await event.save();
    const booking = await Booking.create({ user: user.id, event: event.id, tickets: 2, ticketPrice: 37.5, totalPrice: 75 });
    const response = await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('CANCELLED');
    expect(response.body.booking.cancelledAt).toBeTruthy();
    expect((await Event.findById(event.id)).availableSeats).toBe(5);
    const repeated = await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', `Bearer ${token}`);
    expect(repeated.status).toBe(409);
    expect((await Event.findById(event.id)).availableSeats).toBe(5);
  });

  test('blocks another user from cancelling the booking', async () => {
    const booking = await Booking.create({ user: user.id, event: event.id, tickets: 1, ticketPrice: 37.5, totalPrice: 37.5 });
    const response = await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', `Bearer ${otherToken}`);
    expect(response.status).toBe(403);
    expect((await Booking.findById(booking.id)).status).toBe('CONFIRMED');
    expect((await Event.findById(event.id)).availableSeats).toBe(5);
  });

  test('does not allow cancellation once the event has started', async () => {
    event.startsAt = new Date(Date.now() - 1000);
    await event.save();
    const booking = await Booking.create({ user: user.id, event: event.id, tickets: 1, ticketPrice: 37.5, totalPrice: 37.5 });
    const response = await request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', `Bearer ${token}`);
    expect(response.status).toBe(400);
    expect((await Booking.findById(booking.id)).status).toBe('CONFIRMED');
    expect((await Event.findById(event.id)).availableSeats).toBe(5);
  });

  test('restores seats only once when cancellation requests arrive concurrently', async () => {
    event.availableSeats = 4;
    await event.save();
    const booking = await Booking.create({ user: user.id, event: event.id, tickets: 1, ticketPrice: 37.5, totalPrice: 37.5 });
    const results = await Promise.all([
      request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', `Bearer ${token}`),
      request(app).post(`/api/bookings/${booking.id}/cancel`).set('Authorization', `Bearer ${token}`)
    ]);
    expect(results.map(({ status }) => status).sort()).toEqual([200, 409]);
    expect((await Event.findById(event.id)).availableSeats).toBe(5);
  });
});
