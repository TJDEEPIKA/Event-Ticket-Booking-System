import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { asyncHandler } from './asyncHandler.js';

export const requireAuth = asyncHandler(async (request, response, next) => {
  const authorization = request.get('authorization');
  if (!authorization?.startsWith('Bearer ')) {
    return response.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
    const user = await User.findById(payload.sub);
    if (!user) return response.status(401).json({ error: 'Invalid or expired token' });
    request.user = user;
    return next();
  } catch {
    return response.status(401).json({ error: 'Invalid or expired token' });
  }
});
