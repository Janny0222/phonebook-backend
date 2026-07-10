// backend/src/lib/token.js
import crypto from 'crypto';
import jwt from 'jsonwebtoken';

/** Returns { raw, hashed } — store hashed, email raw */
export function generateResetToken() {
  const raw    = crypto.randomBytes(32).toString('hex');
  const hashed = hashToken(raw);
  return { raw, hashed };
}

/** SHA-256 hash of a raw token string */
export function hashToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

/** Sign a JWT with userId as subject */
export function createJWT(userId) {
  return jwt.sign(
    { sub: userId.toString() },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/** Verify and decode a JWT; throws on invalid/expired */
export function verifyJWT(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}
