import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { app } from '../src/app.js';
import { User } from '../src/models/User.js';

let mongo;

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri();
  process.env.JWT_SECRET = 'test-only-secret-long-enough-for-json-web-token';
  await mongoose.connect(process.env.MONGODB_URI);
  await User.init();
});

afterEach(async () => {
  await User.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

describe('authentication API', () => {
  const newUser = {
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    password: 'correct-horse-battery'
  };

  test('registers a user, hashes the password, and ignores public role assignment', async () => {
    const response = await request(app).post('/api/auth/register').send({ ...newUser, role: 'ADMIN' });
    expect(response.status).toBe(201);
    expect(response.body.user).toMatchObject({ name: 'Ada Lovelace', email: 'ada@example.com', role: 'USER' });
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user.passwordHash).toBeUndefined();
    const savedUser = await User.findOne({ email: newUser.email }).select('+passwordHash');
    expect(savedUser.passwordHash).not.toBe(newUser.password);
  });

  test('rejects duplicate email addresses', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const response = await request(app).post('/api/auth/register').send(newUser);
    expect(response.status).toBe(409);
    expect(response.body.error).toBe('An account with this email already exists');
  });

  test('validates required registration fields and password length', async () => {
    const response = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: 'short' });
    expect(response.status).toBe(400);
    expect(response.body.errors).toEqual(expect.any(Array));
  });

  test('logs in with valid credentials and rejects an incorrect password', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    const success = await request(app).post('/api/auth/login').send({ email: newUser.email, password: newUser.password });
    expect(success.status).toBe(200);
    expect(success.body.token).toEqual(expect.any(String));
    const failure = await request(app).post('/api/auth/login').send({ email: newUser.email, password: 'incorrect-password' });
    expect(failure.status).toBe(401);
  });

  test('uses separate role-restricted endpoints for user and admin login', async () => {
    await request(app).post('/api/auth/register').send(newUser);
    await User.updateOne({ email: newUser.email }, { $set: { role: 'ADMIN' } });

    const adminOnUserRoute = await request(app).post('/api/auth/login').send(newUser);
    expect(adminOnUserRoute.status).toBe(403);
    expect(adminOnUserRoute.body.error).toMatch(/admin login page/i);

    const adminLogin = await request(app).post('/api/auth/admin/login').send(newUser);
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.role).toBe('ADMIN');

    const regularUser = { ...newUser, email: 'user@example.com' };
    await request(app).post('/api/auth/register').send(regularUser);
    const userOnAdminRoute = await request(app).post('/api/auth/admin/login').send(regularUser);
    expect(userOnAdminRoute.status).toBe(403);
    expect(userOnAdminRoute.body.error).toBe('Administrator account required');
  });

  test('returns the authenticated user from the protected profile endpoint', async () => {
    const registered = await request(app).post('/api/auth/register').send(newUser);
    const response = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${registered.body.token}`);
    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(newUser.email);
  });

  test('rejects missing and invalid bearer tokens', async () => {
    const missing = await request(app).get('/api/auth/me');
    const invalid = await request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-token');
    expect(missing.status).toBe(401);
    expect(invalid.status).toBe(401);
  });
});
