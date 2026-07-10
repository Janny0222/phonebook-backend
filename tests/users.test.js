// backend/tests/users.test.js
import request  from 'supertest';
import app      from '../src/app.js';
import { User } from '../src/models/User.js';
import { createJWT } from '../src/lib/token.js';

process.env.JWT_SECRET = 'test_secret_1234';

let counter = 0;
async function makeUser(overrides = {}) {
  counter++;
  return User.create({
    firstName: 'Test', lastName: 'User',
    email: `user_${counter}_${Date.now()}@example.com`,
    password: 'password123', status: 'active', role: 'user',
    ...overrides,
  });
}

async function tokenFor(overrides = {}) {
  const user = await makeUser(overrides);
  return { user, token: createJWT(user._id) };
}

describe('GET /api/users — admin/super_admin only', () => {
  it('returns 401 for unauthenticated request', async () => {
    const res = await request(app).get('/api/users');
    expect(res.status).toBe(401);
  });

  it('returns 403 for regular user', async () => {
    const { token } = await tokenFor({ role: 'user' });
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('returns users list for admin', async () => {
    const { token } = await tokenFor({ role: 'admin' });
    await makeUser();
    const res = await request(app)
      .get('/api/users')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.users)).toBe(true);
    expect(res.body.users.length).toBeGreaterThanOrEqual(1);
  });
});

describe('DELETE /api/users/:id — super_admin only', () => {
  it('returns 403 for admin trying to delete a user', async () => {
    const { token }         = await tokenFor({ role: 'admin' });
    const { user: target }  = await tokenFor({ role: 'user' });
    const res = await request(app)
      .delete(`/api/users/${target._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });

  it('allows super_admin to delete a user', async () => {
    const { token }         = await tokenFor({ role: 'super_admin' });
    const { user: target }  = await tokenFor({ role: 'user' });
    const res = await request(app)
      .delete(`/api/users/${target._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
  });
});

describe('PATCH /api/users/:id/approve', () => {
  it('admin can approve a pending user', async () => {
    const { token } = await tokenFor({ role: 'admin' });
    const pending   = await makeUser({ status: 'pending' });
    const res = await request(app)
      .patch(`/api/users/${pending._id}/approve`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.status).toBe('active');
  });

  it('regular user cannot approve', async () => {
    const { token } = await tokenFor({ role: 'user' });
    const pending   = await makeUser({ status: 'pending' });
    const res = await request(app)
      .patch(`/api/users/${pending._id}/approve`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});

describe('PATCH /api/users/:id/deactivate', () => {
  it('admin can deactivate a user', async () => {
    const { token } = await tokenFor({ role: 'admin' });
    const target    = await makeUser({ status: 'active' });
    const res = await request(app)
      .patch(`/api/users/${target._id}/deactivate`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.status).toBe('inactive');
  });
});

describe('GET /api/users/:id', () => {
  it('returns a user by id', async () => {
    const { user, token } = await tokenFor({ role: 'admin' });
    const res = await request(app)
      .get(`/api/users/${user._id}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(user.email);
    expect(res.body.user.password).toBeUndefined();
  });
});
