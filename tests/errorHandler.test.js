// backend/tests/errorHandler.test.js
import request from 'supertest';
import express from 'express';
import { errorHandler } from '../src/middleware/errorHandler.js';

function makeApp(routeHandler) {
  const app = express();
  app.get('/boom', routeHandler);
  app.use(errorHandler);
  return app;
}

describe('errorHandler middleware', () => {
  it('returns JSON error for a thrown Error', async () => {
    const app = makeApp((_req, _res, next) => next(new Error('something went wrong')));
    const res = await request(app).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body.error).toBe('something went wrong');
    expect(res.headers['content-type']).toMatch(/json/);
  });

  it('returns 400 for errors with statusCode 400', async () => {
    const app = makeApp((_req, _res, next) => {
      const err = new Error('bad input');
      err.status = 400;
      next(err);
    });
    const res = await request(app).get('/boom');
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('bad input');
  });

  it('does NOT return HTML for unhandled errors', async () => {
    const app = makeApp((_req, _res, next) => next(new Error('crash')));
    const res = await request(app).get('/boom');
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.text).not.toMatch(/<html/i);
  });
});
