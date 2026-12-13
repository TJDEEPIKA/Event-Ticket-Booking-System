import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';

function getJwtSecret() {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required');
  return process.env.JWT_SECRET;
}

function issueToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function registerUser({ name, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (await User.exists({ email: normalizedEmail })) {
    const error = new Error('An account with this email already exists');
    error.status = 409;
    throw error;
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email: normalizedEmail, passwordHash, role: 'USER' });
    return { user: publicUser(user), token: issueToken(user) };
  } catch (error) {
    if (error.code === 11000) {
      const conflict = new Error('An account with this email already exists');
      conflict.status = 409;
      throw conflict;
    }
    throw error;
  }
}

async function loginWithRole({ email, password }, expectedRole) {
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    const error = new Error('Email or password is incorrect');
    error.status = 401;
    throw error;
  }
  if (user.role !== expectedRole) {
    const error = new Error(expectedRole === 'ADMIN'
      ? 'Administrator account required'
      : 'Administrators must use the admin login page');
    error.status = 403;
    throw error;
  }
  return { user: publicUser(user), token: issueToken(user) };
}

export async function loginUser(credentials) {
  return loginWithRole(credentials, 'USER');
}

export async function loginAdmin(credentials) {
  return loginWithRole(credentials, 'ADMIN');
}

export function serializeUser(user) {
  return publicUser(user);
}
