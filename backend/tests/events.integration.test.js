import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import { Event } from '../src/models/Event.js';
import { User } from '../src/models/User.js';

let mongo;
let adminToken;
let userToken;

const eventInput = (overrides = {}) => ({
  code: 'JAZZ-2027', name: 'Jazz Night', venue: 'Blue Hall', category: 'Music',
  startsAt: new Date(Date.now() + 7 * 86400000).toISOString(), ticketPrice: 45,
  availableSeats: 100, description: 'Live jazz from local artists.', ...overrides
});

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.JWT_SECRET = 'event-test-secret-long-enough-for-token-signature';
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Event.init()]);
});

beforeEach(async () => {
  await Event.deleteMany({});
  await User.deleteMany({});
  const admin = await User.create({ name: 'Event Admin', email: 'admin@example.com', passwordHash: 'hash', role: 'ADMIN' });
  const user = await User.create({ name: 'Regular User', email: 'user@example.com', passwordHash: 'hash', role: 'USER' });
  adminToken = jwt.sign({ sub: admin.id, role: admin.role }, process.env.JWT_SECRET);
  userToken = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('event management API', () => {
  test('allows an admin to create an event and normalizes its code', async () => {
    const response = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send(eventInput({ code: 'jazz-2027' }));
    expect(response.status).toBe(201);
    expect(response.body.event).toMatchObject({ code: 'JAZZ-2027', name: 'Jazz Night', availableSeats: 100 });
  });

  test('prevents a regular user and anonymous visitor from creating events', async () => {
    const userResponse = await request(app).post('/api/events').set('Authorization', `Bearer ${userToken}`).send(eventInput());
    const anonymousResponse = await request(app).post('/api/events').send(eventInput());
    expect(userResponse.status).toBe(403);
    expect(anonymousResponse.status).toBe(401);
  });

  test('rejects duplicate event codes and invalid event data', async () => {
    await Event.create(eventInput());
    const duplicate = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send(eventInput());
    const invalid = await request(app).post('/api/events').set('Authorization', `Bearer ${adminToken}`).send(eventInput({ ticketPrice: -1, availableSeats: 1.5 }));
    expect(duplicate.status).toBe(409);
    expect(invalid.status).toBe(400);
  });

  test('lists only upcoming events', async () => {
    await Event.create([eventInput({ code: 'FUTURE-1' }), eventInput({ code: 'PAST-1', startsAt: new Date(Date.now() - 86400000) })]);
    const response = await request(app).get('/api/events');
    expect(response.status).toBe(200);
    expect(response.body.events.map((event) => event.code)).toEqual(['FUTURE-1']);
  });

  test('returns event details by ID, including a started event so the client can disable booking', async () => {
    const event = await Event.create(eventInput({ startsAt: new Date(Date.now() - 1000) }));
    const response = await request(app).get(`/api/events/${event.id}`);
    expect(response.status).toBe(200);
    expect(response.body.event.code).toBe(event.code);
    expect(new Date(response.body.event.startsAt).getTime()).toBeLessThan(Date.now());
  });

  test('allows admin updates and blocks regular-user updates', async () => {
    const event = await Event.create(eventInput());
    const allowed = await request(app).put(`/api/events/${event.id}`).set('Authorization', `Bearer ${adminToken}`).send({ name: 'Updated Jazz Night' });
    const blocked = await request(app).put(`/api/events/${event.id}`).set('Authorization', `Bearer ${userToken}`).send({ name: 'Hijacked' });
    expect(allowed.status).toBe(200);
    expect(allowed.body.event.name).toBe('Updated Jazz Night');
    expect(blocked.status).toBe(403);
  });

  test('allows admins to add a positive whole number of seats', async () => {
    const event = await Event.create(eventInput({ availableSeats: 10 }));
    const added = await request(app).post(`/api/events/${event.id}/add-seats`).set('Authorization', `Bearer ${adminToken}`).send({ seats: 5 });
    const invalid = await request(app).post(`/api/events/${event.id}/add-seats`).set('Authorization', `Bearer ${adminToken}`).send({ seats: 0 });
    expect(added.status).toBe(200);
    expect(added.body.event.availableSeats).toBe(15);
    expect(invalid.status).toBe(400);
  });

  test('allows only admins to delete an event', async () => {
    const event = await Event.create(eventInput());
    const blocked = await request(app).delete(`/api/events/${event.id}`).set('Authorization', `Bearer ${userToken}`);
    const removed = await request(app).delete(`/api/events/${event.id}`).set('Authorization', `Bearer ${adminToken}`);
    expect(blocked.status).toBe(403);
    expect(removed.status).toBe(204);
    expect(await Event.findById(event.id)).toBeNull();
  });
});
