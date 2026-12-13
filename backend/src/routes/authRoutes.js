import { Router } from 'express';
import { adminLogin, currentUser, login, register } from '../controllers/authController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validateRequest } from '../middleware/validateRequest.js';
import { loginRules, registrationRules } from '../validators/authValidators.js';

export const authRoutes = Router();

authRoutes.post('/register', registrationRules, validateRequest, asyncHandler(register));
authRoutes.post('/login', loginRules, validateRequest, asyncHandler(login));
authRoutes.post('/admin/login', loginRules, validateRequest, asyncHandler(adminLogin));
authRoutes.get('/me', requireAuth, currentUser);
