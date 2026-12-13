import { cancelUserBooking, createBooking, listBookingsForUser } from '../services/bookingService.js';
import { Event } from '../models/Event.js';
import { sendBookingConfirmation } from '../services/notificationService.js';

export async function postBooking(request, response) {
  const booking = await createBooking({
    userId: request.user.id,
    eventId: request.params.id,
    tickets: request.body.tickets
  });
  let notification;
  try {
    const event = await Event.findById(request.params.id);
    notification = await sendBookingConfirmation({ user: request.user, booking, event });
  } catch (error) {
    console.error('Booking confirmation could not be prepared:', error.message);
    notification = { sent: false, reason: 'delivery_failed' };
  }
  response.status(201).json({ booking, notification });
}

export async function getMyBookings(request, response) {
  response.status(200).json({ bookings: await listBookingsForUser(request.user.id) });
}

export async function postCancelBooking(request, response) {
  const booking = await cancelUserBooking({ bookingId: request.params.id, userId: request.user.id });
  response.status(200).json({ booking });
}
