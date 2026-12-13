import { body, param } from 'express-validator';

export const createBookingRules = [
  param('id').isMongoId().withMessage('Invalid event ID'),
  body('tickets').isInt({ min: 1 }).toInt().withMessage('Ticket quantity must be a positive whole number')
];

export const bookingIdRules = [param('id').isMongoId().withMessage('Invalid booking ID')];
