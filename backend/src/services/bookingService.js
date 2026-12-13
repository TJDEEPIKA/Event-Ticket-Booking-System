import mongoose from 'mongoose';
import { Booking } from '../models/Booking.js';
import { Event } from '../models/Event.js';

function serviceError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}

export async function createBooking({ userId, eventId, tickets }) {
  const session = await mongoose.startSession();
  let booking;
  try {
    await session.withTransaction(async () => {
      const event = await Event.findById(eventId).session(session);
      if (!event) throw serviceError(404, 'Event not found');
      if (event.startsAt <= new Date()) throw serviceError(400, 'This event has already started');
      if (event.availableSeats < tickets) throw serviceError(409, 'Not enough seats available');

      const updatedEvent = await Event.findOneAndUpdate(
        { _id: eventId, startsAt: { $gt: new Date() }, availableSeats: { $gte: tickets } },
        { $inc: { availableSeats: -tickets } },
        { new: true, session }
      );
      if (!updatedEvent) throw serviceError(409, 'Not enough seats available');

      booking = new Booking({
        user: userId,
        event: eventId,
        tickets,
        ticketPrice: event.ticketPrice,
        totalPrice: Number((event.ticketPrice * tickets).toFixed(2)),
        status: 'CONFIRMED'
      });
      await booking.save({ session });
    });
    return booking;
  } finally {
    await session.endSession();
  }
}

export async function listBookingsForUser(userId) {
  return Booking.find({ user: userId }).populate('event').sort({ updatedAt: -1, createdAt: -1 });
}

export async function cancelUserBooking({ bookingId, userId }) {
  const session = await mongoose.startSession();
  let cancelledBooking;
  try {
    await session.withTransaction(async () => {
      const booking = await Booking.findById(bookingId).session(session);
      if (!booking) throw serviceError(404, 'Booking not found');
      if (String(booking.user) !== String(userId)) throw serviceError(403, 'You cannot cancel another user’s booking');
      if (booking.status === 'CANCELLED') throw serviceError(409, 'Booking has already been cancelled');

      const event = await Event.findById(booking.event).session(session);
      if (!event) throw serviceError(404, 'Event not found');
      if (event.startsAt <= new Date()) throw serviceError(400, 'Bookings cannot be cancelled after the event starts');

      cancelledBooking = await Booking.findOneAndUpdate(
        { _id: bookingId, user: userId, status: 'CONFIRMED' },
        { $set: { status: 'CANCELLED', cancelledAt: new Date() } },
        { new: true, session }
      );
      if (!cancelledBooking) throw serviceError(409, 'Booking has already been cancelled');

      const restoredEvent = await Event.findOneAndUpdate(
        { _id: booking.event, startsAt: { $gt: new Date() } },
        { $inc: { availableSeats: booking.tickets } },
        { new: true, session }
      );
      if (!restoredEvent) throw serviceError(400, 'Bookings cannot be cancelled after the event starts');
    });
    return cancelledBooking;
  } finally {
    await session.endSession();
  }
}
