import mongoose from 'mongoose';
import { User } from '../src/models/User.js';
import { Event } from '../src/models/Event.js';
import { Booking } from '../src/models/Booking.js';

describe('database models', () => {
  test('User requires a name, valid email, and password hash; public role defaults to USER', async () => {
    const user = new User({ name: 'Ada Lovelace', email: 'ADA@example.com', passwordHash: 'hashed-value' });
    await expect(user.validate()).resolves.toBeUndefined();
    expect(user.role).toBe('USER');
    expect(user.email).toBe('ada@example.com');
    expect(user.passwordHash).toBe('hashed-value');
  });

  test('User rejects invalid email and roles outside USER or ADMIN', async () => {
    const user = new User({ name: 'Ada', email: 'bad', passwordHash: 'hash', role: 'OWNER' });
    await expect(user.validate()).rejects.toMatchObject({ name: 'ValidationError' });
  });

  test('Event requires a valid future event shape and has a unique code index', async () => {
    const event = new Event({
      code: 'EVT-100', name: 'Jazz Night', venue: 'Hall A', category: 'Music',
      startsAt: new Date(Date.now() + 86400000), ticketPrice: 25, availableSeats: 50,
      description: 'An evening of live jazz.'
    });
    await expect(event.validate()).resolves.toBeUndefined();
    expect(Event.schema.indexes().some(([fields, options]) => fields.code === 1 && options.unique)).toBe(true);
    expect(event.availableSeats).toBe(50);
  });

  test('Event rejects negative prices, fractional seats, and missing codes', async () => {
    const event = new Event({
      name: 'Jazz Night', venue: 'Hall A', category: 'Music', startsAt: new Date(Date.now() + 86400000),
      ticketPrice: -1, availableSeats: 1.5, description: 'An evening of live jazz.'
    });
    await expect(event.validate()).rejects.toMatchObject({ name: 'ValidationError' });
  });

  test('Booking records references, positive ticket count, price snapshot, and confirmed default', async () => {
    const booking = new Booking({
      user: new mongoose.Types.ObjectId(), event: new mongoose.Types.ObjectId(),
      tickets: 2, ticketPrice: 25, totalPrice: 50
    });
    await expect(booking.validate()).resolves.toBeUndefined();
    expect(booking.status).toBe('CONFIRMED');
    expect(booking.totalPrice).toBe(50);
  });

  test('Booking rejects invalid status and non-positive ticket quantities', async () => {
    const booking = new Booking({
      user: new mongoose.Types.ObjectId(), event: new mongoose.Types.ObjectId(),
      tickets: 0, ticketPrice: 25, totalPrice: 0, status: 'PENDING'
    });
    await expect(booking.validate()).rejects.toMatchObject({ name: 'ValidationError' });
  });
});
