import { getDatabaseUri } from '../src/config/database.js';

describe('database configuration', () => {
  afterEach(() => {
    delete process.env.MONGODB_URI;
  });

  test('returns the configured MongoDB URI', () => {
    process.env.MONGODB_URI = 'mongodb://localhost/example';
    expect(getDatabaseUri()).toBe('mongodb://localhost/example');
  });

  test('fails clearly when the MongoDB URI is missing', () => {
    expect(() => getDatabaseUri()).toThrow('MONGODB_URI is required');
  });
});
