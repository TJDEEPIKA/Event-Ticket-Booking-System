import { body } from 'express-validator';

export const registrationRules = [
  body('name').isString().trim().isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('password').isString().isLength({ min: 12, max: 128 }).withMessage('Password must be between 12 and 128 characters')
];

export const loginRules = [
  body('email').isEmail().withMessage('A valid email is required'),
  body('password').isString().notEmpty().withMessage('Password is required')
];
