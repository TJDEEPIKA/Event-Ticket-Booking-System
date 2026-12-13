import { Booking } from '../models/Booking.js';

export async function getAllBookings(_request, response) {
  const bookings = await Booking.find()
    .populate('user', 'name email role')
    .populate('event')
    .sort({ createdAt: -1 })
    .limit(500);
  response.status(200).json({ bookings });
}
