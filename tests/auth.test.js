// backend/tests/auth.test.js
import request from 'supertest';
import app     from '../src/app.js';
import { User } from '../src/models/User.js';

process.env.JWT_SECRET     = 'test_secret_1234';
process.env.JWT_EXPIRES_IN = '7d';
process.env.FRONTEND_URL   = 'http://localhost:5173';

describe('POST /api/auth/signup', () => {
  it('creates a pending user and returns 201', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      firstName: 'Jan', lastName: 'Michael',
      email: 'jan@example.com', password: 'secret123',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.status).toBe('pending');
    expect(res.body.user.password).toBeUndefined();
  });

  it('returns 409 on duplicate email', async () => {
    await User.create({
      firstName: 'Jan', lastName: 'M', email: 'dup@example.com',
      password: 'secret123',
    });
    const res = await request(app).post('/api/auth/signup').send({
      firstName: 'Jan', lastName: 'M',
      email: 'dup@example.com', password: 'secret123',
    });
    expect(res.status).toBe(409);
  });

  it('returns 400 if password is too short', async () => {
    const res = await request(app).post('/api/auth/signup').send({
      firstName: 'A', lastName: 'B', email: 'short@example.com', password: '12',
    });
    expect(res.status).toBe(400);
  });

  it('returns 400 if required fields are missing', async () => {
    const res = await request(app).post('/api/auth/signup').send({ email: 'x@x.com' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await User.create({
      firstName: 'Active', lastName: 'User',
      email: 'active@example.com', password: 'secret123',
      status: 'active',
    });
    await User.create({
      firstName: 'Pending', lastName: 'User',
      email: 'pending@example.com', password: 'secret123',
      status: 'pending',
    });
  });

  it('returns JWT and user for active user', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'active@example.com', password: 'secret123',
    });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
  });

  it('returns 403 for pending user', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'pending@example.com', password: 'secret123',
    });
    expect(res.status).toBe(403);
  });

  it('returns 401 for wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'active@example.com', password: 'wrongpassword',
    });
    expect(res.status).toBe(401);
  });

  it('returns 401 for unknown email', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'nobody@example.com', password: 'secret123',
    });
    expect(res.status).toBe(401);
  });
});
