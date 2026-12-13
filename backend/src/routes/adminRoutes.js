import { Router } from 'express';
import { getAllBookings } from '../controllers/adminController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAdmin } from '../middleware/requireAdmin.js';
import { requireAuth } from '../middleware/requireAuth.js';

export const adminRoutes = Router();
adminRoutes.get('/bookings', requireAuth, requireAdmin, asyncHandler(getAllBookings));
