// backend/tests/auth.reset.test.js
import request from 'supertest';
import app     from '../src/app.js';
import { User }               from '../src/models/User.js';
import { PasswordResetToken } from '../src/models/PasswordResetToken.js';
import { generateResetToken } from '../src/lib/token.js';

process.env.JWT_SECRET      = 'test_secret_1234';
process.env.FRONTEND_URL    = 'http://localhost:5173';
// Provide a dummy key so the email send has something to send (errors are caught in controller)
process.env.BREVO_API_KEY   = 'test_fake_key';

describe('POST /api/auth/forgot-password', () => {
  it('creates a PasswordResetToken for a valid email', async () => {
    await User.create({
      firstName: 'Reset', lastName: 'Me',
      email: 'reset@example.com', password: 'oldpass1',
      status: 'active',
    });

    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'reset@example.com' });

    expect(res.status).toBe(200);
    const record = await PasswordResetToken.findOne({});
    expect(record).not.toBeNull();
    expect(record.used).toBe(false);
    expect(record.expiresAt.getTime()).toBeGreaterThan(Date.now());
  });

  it('returns 200 even for non-existent email (security)', async () => {
    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'nobody@example.com' });
    expect(res.status).toBe(200);
  });
});

describe('POST /api/auth/reset-password/:token', () => {
  let user, rawToken;

  beforeEach(async () => {
    user = await User.create({
      firstName: 'Reset', lastName: 'User',
      email: 'resetpw@example.com', password: 'oldpassword1',
      status: 'active',
    });
    const { raw, hashed } = generateResetToken();
    rawToken = raw;
    await PasswordResetToken.create({
      userId: user._id, token: hashed,
      expiresAt: new Date(Date.now() + 3600 * 1000),
    });
  });

  it('resets the password with a valid token', async () => {
    const res = await request(app)
      .post(`/api/auth/reset-password/${rawToken}`)
      .send({ password: 'newpassword1' });
    expect(res.status).toBe(200);

    // Verify login works with new password
    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'resetpw@example.com', password: 'newpassword1' });
    expect(loginRes.status).toBe(200);
  });

  it('returns 400 for an already-used token', async () => {
    await request(app)
      .post(`/api/auth/reset-password/${rawToken}`)
      .send({ password: 'newpassword1' });

    const res = await request(app)
      .post(`/api/auth/reset-password/${rawToken}`)
      .send({ password: 'anotherpass1' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/already used/i);
  });

  it('returns 400 for an expired token', async () => {
    const { raw, hashed } = generateResetToken();
    await PasswordResetToken.create({
      userId: user._id, token: hashed,
      expiresAt: new Date(Date.now() - 1000),
    });

    const res = await request(app)
      .post(`/api/auth/reset-password/${raw}`)
      .send({ password: 'newpassword1' });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/expired/i);
  });

  it('returns 400 for an invalid token', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password/totallyfaketoken')
      .send({ password: 'newpassword1' });
    expect(res.status).toBe(400);
  });
});
