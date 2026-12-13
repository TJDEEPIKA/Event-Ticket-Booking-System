import { validationResult } from 'express-validator';

export function validateRequest(request, response, next) {
  const errors = validationResult(request);
  if (!errors.isEmpty()) {
    return response.status(400).json({ errors: errors.array().map(({ path, msg }) => ({ field: path, message: msg })) });
  }
  return next();
}
