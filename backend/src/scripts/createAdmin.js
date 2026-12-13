import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDatabase, disconnectDatabase } from '../config/database.js';
import { User } from '../models/User.js';

const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
const ADMIN_NAME = process.env.ADMIN_NAME || 'Event Admin';

if (!ADMIN_EMAIL || !ADMIN_PASSWORD || ADMIN_PASSWORD.length < 12) {
  console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) in the backend environment.');
  process.exitCode = 1;
} else {
  try {
    await connectDatabase();
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await User.findOneAndUpdate(
      { email: ADMIN_EMAIL.trim().toLowerCase() },
      { $set: { name: ADMIN_NAME, email: ADMIN_EMAIL.trim().toLowerCase(), passwordHash, role: 'ADMIN' } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );
    console.log(`Administrator account provisioned for ${ADMIN_EMAIL.trim().toLowerCase()}.`);
  } catch (error) {
    console.error('Unable to provision administrator:', error.message);
    process.exitCode = 1;
  } finally {
    await disconnectDatabase();
  }
}
