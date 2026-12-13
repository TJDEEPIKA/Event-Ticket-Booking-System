import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import { Booking } from '../src/models/Booking.js';
import { Event } from '../src/models/Event.js';
import { User } from '../src/models/User.js';

let mongo;
let adminToken;
let userToken;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.JWT_SECRET = 'admin-test-secret-long-enough-for-json-web-token';
  await mongoose.connect(mongo.getUri());
  await Promise.all([User.init(), Event.init(), Booking.init()]);
});

beforeEach(async () => {
  await Promise.all([Booking.deleteMany({}), Event.deleteMany({}), User.deleteMany({})]);
  const [admin, user] = await User.create([
    { name: 'Admin User', email: 'admin@example.com', passwordHash: 'hash', role: 'ADMIN' },
    { name: 'Ticket User', email: 'user@example.com', passwordHash: 'hash' }
  ]);
  adminToken = jwt.sign({ sub: admin.id, role: admin.role }, process.env.JWT_SECRET);
  userToken = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET);
  const event = await Event.create({ code: 'ADMIN-SHOW', name: 'Admin Show', venue: 'Main Hall', category: 'Music', startsAt: new Date(Date.now() + 86400000), ticketPrice: 30, availableSeats: 8, description: 'A show.' });
  await Booking.create({ user: user.id, event: event.id, tickets: 2, ticketPrice: 30, totalPrice: 60 });
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

test('allows administrators to view bookings without exposing password hashes', async () => {
  const response = await request(app).get('/api/admin/bookings').set('Authorization', `Bearer ${adminToken}`);
  expect(response.status).toBe(200);
  expect(response.body.bookings).toHaveLength(1);
  expect(response.body.bookings[0].user).toMatchObject({ email: 'user@example.com', name: 'Ticket User' });
  expect(response.body.bookings[0].event.name).toBe('Admin Show');
  expect(response.body.bookings[0].user.passwordHash).toBeUndefined();
});

test('blocks regular users and anonymous visitors from viewing all bookings', async () => {
  const user = await request(app).get('/api/admin/bookings').set('Authorization', `Bearer ${userToken}`);
  const anonymous = await request(app).get('/api/admin/bookings');
  expect(user.status).toBe(403);
  expect(anonymous.status).toBe(401);
});
