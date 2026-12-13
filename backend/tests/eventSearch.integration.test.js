import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import { Event } from '../src/models/Event.js';

let mongo;
const future = (days) => new Date(Date.now() + days * 86400000);

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await Event.init();
}, 120000);

beforeEach(async () => {
  await Event.deleteMany({});
  await Event.create([
    { code: 'ROCK-SEARCH', name: 'Rock in the Park', venue: 'Central Park', category: 'Music', startsAt: future(5), ticketPrice: 80, availableSeats: 30, description: 'Outdoor rock festival.' },
    { code: 'JAZZ-SEARCH', name: 'Jazz at Sunset', venue: 'Riverside Hall', category: 'Music', startsAt: future(15), ticketPrice: 45, availableSeats: 20, description: 'Smooth evening jazz.' },
    { code: 'ART-SEARCH', name: 'Modern Art Fair', venue: 'Central Gallery', category: 'Art', startsAt: future(10), ticketPrice: 20, availableSeats: 50, description: 'Contemporary works.' },
    { code: 'OLD-SEARCH', name: 'Old Concert', venue: 'Central Park', category: 'Music', startsAt: new Date(Date.now() - 86400000), ticketPrice: 10, availableSeats: 5, description: 'Past concert.' }
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
}, 120000);

describe('event search API', () => {
  test('searches event name and venue case-insensitively', async () => {
    const name = await request(app).get('/api/events/search?name=rock');
    const venue = await request(app).get('/api/events/search?venue=central');
    expect(name.body.events.map((event) => event.code)).toEqual(['ROCK-SEARCH']);
    expect(venue.body.events.map((event) => event.code).sort()).toEqual(['ART-SEARCH', 'ROCK-SEARCH']);
  });

  test('filters by category, date range, and minimum and maximum ticket price', async () => {
    const startDate = new Date(Date.now() + 4 * 86400000).toISOString();
    const endDate = new Date(Date.now() + 12 * 86400000).toISOString();
    const response = await request(app).get('/api/events/search').query({ category: 'music', startDate, endDate, minPrice: 40, maxPrice: 90 });
    expect(response.status).toBe(200);
    expect(response.body.events.map((event) => event.code)).toEqual(['ROCK-SEARCH']);
  });

  test('combines search filters and never includes past events', async () => {
    const response = await request(app).get('/api/events/search').query({ name: 'concert', category: 'music' });
    expect(response.status).toBe(200);
    expect(response.body.events).toEqual([]);
  });

  test('rejects invalid ranges and negative price filters', async () => {
    const reversedPrice = await request(app).get('/api/events/search?minPrice=80&maxPrice=10');
    const negativePrice = await request(app).get('/api/events/search?minPrice=-1');
    const invalidDate = await request(app).get('/api/events/search?startDate=not-a-date');
    expect(reversedPrice.status).toBe(400);
    expect(negativePrice.status).toBe(400);
    expect(invalidDate.status).toBe(400);
  });
});
