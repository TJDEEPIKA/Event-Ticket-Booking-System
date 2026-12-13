import { Router } from 'express';
import { getEvent, getEvents, postAddSeats, postEvent, putEvent, removeEvent, searchEvents } from '../controllers/eventController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { addSeatsRules, createEventRules, eventIdRules, eventSearchRules, updateEventRules } from '../validators/eventValidators.js';
import { eventBookingRoutes } from './bookingRoutes.js';

export const eventRoutes = Router();

eventRoutes.use(eventBookingRoutes);
eventRoutes.get('/search', eventSearchRules, validateRequest, asyncHandler(searchEvents));
eventRoutes.get('/', asyncHandler(getEvents));
eventRoutes.get('/:id', eventIdRules, validateRequest, asyncHandler(getEvent));
eventRoutes.post('/', requireAuth, requireAdmin, createEventRules, validateRequest, asyncHandler(postEvent));
eventRoutes.put('/:id', requireAuth, requireAdmin, updateEventRules, validateRequest, asyncHandler(putEvent));
eventRoutes.delete('/:id', requireAuth, requireAdmin, eventIdRules, validateRequest, asyncHandler(removeEvent));
eventRoutes.post('/:id/add-seats', requireAuth, requireAdmin, addSeatsRules, validateRequest, asyncHandler(postAddSeats));
