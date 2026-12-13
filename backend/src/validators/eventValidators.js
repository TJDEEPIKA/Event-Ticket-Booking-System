import { body, param, query } from 'express-validator';

const futureDate = body('startsAt').optional().isISO8601().toDate().custom((date) => date > new Date()).withMessage('Event date must be in the future');

export const createEventRules = [
  body('code').isString().trim().isLength({ min: 3, max: 32 }).matches(/^[a-zA-Z0-9-]+$/).withMessage('Event code must be 3–32 letters, digits, or hyphens'),
  body('name').isString().trim().isLength({ min: 2, max: 120 }).withMessage('Event name must be between 2 and 120 characters'),
  body('venue').isString().trim().notEmpty().isLength({ max: 160 }).withMessage('Venue is required and must be at most 160 characters'),
  body('category').isString().trim().notEmpty().isLength({ max: 60 }).withMessage('Category is required and must be at most 60 characters'),
  body('startsAt').isISO8601().toDate().custom((date) => date > new Date()).withMessage('Event date must be in the future'),
  body('ticketPrice').isFloat({ min: 0 }).toFloat().withMessage('Ticket price must be a non-negative number'),
  body('availableSeats').isInt({ min: 0 }).toInt().withMessage('Available seats must be a non-negative whole number'),
  body('description').isString().trim().notEmpty().isLength({ max: 5000 }).withMessage('Description is required and must be at most 5000 characters')
];

export const updateEventRules = [
  param('id').isMongoId().withMessage('Invalid event ID'),
  body().custom((value) => Object.keys(value || {}).length > 0).withMessage('At least one event field must be provided'),
  body('code').optional().isString().trim().isLength({ min: 3, max: 32 }).matches(/^[a-zA-Z0-9-]+$/).withMessage('Invalid event code'),
  body('name').optional().isString().trim().isLength({ min: 2, max: 120 }).withMessage('Invalid event name'),
  body('venue').optional().isString().trim().notEmpty().isLength({ max: 160 }).withMessage('Invalid venue'),
  body('category').optional().isString().trim().notEmpty().isLength({ max: 60 }).withMessage('Invalid category'),
  futureDate,
  body('ticketPrice').optional().isFloat({ min: 0 }).toFloat().withMessage('Ticket price must be non-negative'),
  body('availableSeats').optional().isInt({ min: 0 }).toInt().withMessage('Available seats must be a non-negative whole number'),
  body('description').optional().isString().trim().notEmpty().isLength({ max: 5000 }).withMessage('Invalid description')
];

export const eventIdRules = [param('id').isMongoId().withMessage('Invalid event ID')];
export const addSeatsRules = [
  ...eventIdRules,
  body('seats').isInt({ min: 1 }).toInt().withMessage('Seats must be a positive whole number')
];

export const eventSearchRules = [
  query('name').optional().isString().trim().isLength({ max: 120 }).withMessage('Name filter must be at most 120 characters'),
  query('venue').optional().isString().trim().isLength({ max: 160 }).withMessage('Venue filter must be at most 160 characters'),
  query('category').optional().isString().trim().isLength({ max: 60 }).withMessage('Category filter must be at most 60 characters'),
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid ISO date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid ISO date'),
  query('minPrice').optional().isFloat({ min: 0 }).toFloat().withMessage('Minimum price must be non-negative'),
  query('maxPrice').optional().isFloat({ min: 0 }).toFloat().withMessage('Maximum price must be non-negative'),
  query().custom((value) => !value.startDate || !value.endDate || new Date(value.startDate) <= new Date(value.endDate)).withMessage('Start date must be before or equal to end date'),
  query().custom((value) => value.minPrice === undefined || value.maxPrice === undefined || Number(value.minPrice) <= Number(value.maxPrice)).withMessage('Minimum price must be less than or equal to maximum price')
];
