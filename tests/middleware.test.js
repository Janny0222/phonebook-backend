// backend/tests/middleware.test.js
import request       from 'supertest';
import express       from 'express';
import { protect }   from '../src/middleware/auth.js';
import { checkRole } from '../src/middleware/role.js';
import { createJWT } from '../src/lib/token.js';
import { User }      from '../src/models/User.js';

// Minimal express app for middleware testing
function makeApp(middleware) {
  const app = express();
  app.get('/protected', ...middleware, (_req, res) => res.json({ ok: true }));
  return app;
}

process.env.JWT_SECRET = 'test_secret_1234';

describe('protect middleware', () => {
  let token;

  beforeEach(async () => {
    const user = await User.create({
      firstName: 'Test', lastName: 'User',
      email: 'test@example.com', password: 'pass123',
      status: 'active', role: 'user',
    });
    token = createJWT(user._id);
  });

  it('rejects request with no Authorization header', async () => {
    const res = await request(makeApp([protect])).get('/protected');
    expect(res.status).toBe(401);
  });

  it('rejects request with malformed Bearer token', async () => {
    const res = await request(makeApp([protect]))
      .get('/protected')
      .set('Authorization', 'Bearer invalidtoken');
    expect(res.status).toBe(401);
  });

  it('allows request with valid JWT', async () => {
    const res = await request(makeApp([protect]))
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });
});

describe('checkRole middleware', () => {
  let adminToken;

  beforeEach(async () => {
    const admin = await User.create({
      firstName: 'Admin', lastName: 'User',
      email: 'admin@example.com', password: 'pass123',
      status: 'active', role: 'admin',
    });
    adminToken = createJWT(admin._id);
  });

  it('rejects user with wrong role', async () => {
    const app = makeApp([protect, checkRole('super_admin')]);
    const res = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(403);
  });

  it('allows user with correct role', async () => {
    const app = makeApp([protect, checkRole('admin', 'super_admin')]);
    const res = await request(app)
      .get('/protected')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
  });
});
