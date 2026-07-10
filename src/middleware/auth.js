// backend/src/middleware/auth.js
import { verifyJWT } from '../lib/token.js';
import { User }      from '../models/User.js';

export async function protect(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = verifyJWT(token);
    const user    = await User.findById(payload.sub);
    if (!user) return res.status(401).json({ error: 'User not found' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }

  // ── MySQL equivalent ──
  // const user = await UserMySQL.findByPk(payload.sub);
}
