import { Router } from 'express';
import { getMyBookings, postBooking, postCancelBooking } from '../controllers/bookingController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { bookingIdRules, createBookingRules } from '../validators/bookingValidators.js';

export const bookingRoutes = Router();

bookingRoutes.get('/me', requireAuth, asyncHandler(getMyBookings));
bookingRoutes.post('/:id/cancel', requireAuth, bookingIdRules, validateRequest, asyncHandler(postCancelBooking));

export const eventBookingRoutes = Router();
eventBookingRoutes.post('/:id/book', requireAuth, createBookingRules, validateRequest, asyncHandler(postBooking));
