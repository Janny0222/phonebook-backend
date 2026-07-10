import crypto from 'crypto';
import jwt from 'jsonwebtoken';

export function generateResetToken() {
  const raw    = crypto.randomBytes(32).toString('hex');
  const hashed = hashToken(raw);
  return { raw, hashed };
}

export function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

export function createJWT(userId) {
  return jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}
export function verifyJWT(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
