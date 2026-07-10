// backend/tests/activityLogs.test.js
import request  from 'supertest';
import app      from '../src/app.js';
import { User }        from '../src/models/User.js';
import { ActivityLog } from '../src/models/ActivityLog.js';
import { createJWT }   from '../src/lib/token.js';

process.env.JWT_SECRET = 'test_secret_1234';

let counter = 0;
async function makeUser(role = 'user') {
  counter++;
  return User.create({
    firstName: 'Log', lastName: 'Test',
    email: `log_${counter}_${Date.now()}@example.com`,
    password: 'pass1234', status: 'active', role,
  });
}

describe('GET /api/users/activity-logs', () => {
  it('super_admin can retrieve activity logs', async () => {
    const superAdmin = await makeUser('super_admin');
    const token = createJWT(superAdmin._id);

    await ActivityLog.create({
      userId: superAdmin._id, action: 'login',
      targetId: superAdmin._id.toString(), targetType: 'User',
    });

    const res = await request(app)
      .get('/api/users/activity-logs')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.logs)).toBe(true);
    expect(res.body.logs.length).toBeGreaterThanOrEqual(1);
    expect(res.body.logs[0].userId).toHaveProperty('email');
  });

  it('admin gets 403 for activity-logs', async () => {
    const admin = await makeUser('admin');
    const token = createJWT(admin._id);

    const res = await request(app)
      .get('/api/users/activity-logs')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('regular user gets 403', async () => {
    const user  = await makeUser('user');
    const token = createJWT(user._id);

    const res = await request(app)
      .get('/api/users/activity-logs')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  it('unauthenticated request gets 401', async () => {
    const res = await request(app).get('/api/users/activity-logs');
    expect(res.status).toBe(401);
  });
});
