// backend/src/controllers/auth.controller.js
import { User }               from '../models/User.js';
import { PasswordResetToken } from '../models/PasswordResetToken.js';
import { createJWT, generateResetToken, hashToken } from '../lib/token.js';
import { sendPasswordResetEmail } from '../lib/email.js';
import { logActivity }            from '../lib/activityLog.js';

// ─── Signup ───────────────────────────────────────────────────────────────────
export async function signup(req, res, next) {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'firstName, lastName, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // ── MongoDB (active) ──
    const existing = await User.findOne({ email });
    // ── MySQL equivalent ──
    // const existing = await UserMySQL.findOne({ where: { email } });

    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    // ── MongoDB (active) ──
    const user = await User.create({ firstName, lastName, email, password });
    // ── MySQL equivalent ──
    // const user = await UserMySQL.create({ firstName, lastName, email, password });

    await logActivity({ userId: user._id, action: 'signup', targetId: user._id.toString(), targetType: 'User' });

    res.status(201).json({
      user: {
        _id: user._id, firstName: user.firstName, lastName: user.lastName,
        email: user.email, role: user.role, status: user.status,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─── Login ────────────────────────────────────────────────────────────────────
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // ── MongoDB (active) ──
    const user = await User.findOne({ email }).select('+password');
    // ── MySQL equivalent ──
    // const [rows] = await mysqlDb.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    // const user = rows[0];

    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    if (user.status !== 'active') {
      return res.status(403).json({ error: 'Account not yet active. Awaiting admin approval.' });
    }

    const valid = await user.comparePassword(password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    await logActivity({ userId: user._id, action: 'login', targetId: user._id.toString(), targetType: 'User' });

    const token = createJWT(user._id);
    res.json({
      token,
      user: {
        _id: user._id, firstName: user.firstName, lastName: user.lastName,
        email: user.email, role: user.role, status: user.status,
      },
    });
  } catch (err) {
    next(err);
  }
}

// ─── Forgot password ──────────────────────────────────────────────────────────
export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });

    // ── MongoDB (active) ──
    const user = await User.findOne({ email });
    // ── MySQL equivalent ──
    // const user = await UserMySQL.findOne({ where: { email } });

    // Security: always return 200 even if email not found
    if (!user) return res.status(200).json({ message: 'If that email exists, a reset link was sent.' });

    const { raw, hashed } = generateResetToken();
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    // ── MongoDB (active) ──
    await PasswordResetToken.create({ userId: user._id, token: hashed, expiresAt });
    // ── MySQL equivalent ──
    // await PasswordResetTokenMySQL.create({ userId: user.id, token: hashed, expiresAt });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${raw}`;
    try {
      await sendPasswordResetEmail({ to: user.email, resetUrl });
    } catch (emailErr) {
      // Non-fatal: log but still return success so token flow works in tests
      console.error('sendPasswordResetEmail failed:', emailErr.message);
    }

    res.json({ message: 'If that email exists, a reset link was sent.' });
  } catch (err) {
    next(err);
  }
}

// ─── Reset password ───────────────────────────────────────────────────────────
export async function resetPassword(req, res, next) {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const hashed = hashToken(token);

    // ── MongoDB (active) ──
    const record = await PasswordResetToken.findOne({ token: hashed });
    // ── MySQL equivalent ──
    // const record = await PasswordResetTokenMySQL.findOne({ where: { token: hashed } });

    if (!record) return res.status(400).json({ error: 'Invalid reset token' });
    if (record.used) return res.status(400).json({ error: 'Token already used' });
    if (record.expiresAt < new Date()) return res.status(400).json({ error: 'Token has expired' });

    // ── MongoDB (active) ──
    const user = await User.findById(record.userId);
    // ── MySQL equivalent ──
    // const user = await UserMySQL.findByPk(record.userId);

    if (!user) return res.status(400).json({ error: 'User not found' });

    user.password = password; // triggers bcrypt pre-save hook
    await user.save();

    // ── MongoDB (active) ──
    await PasswordResetToken.findByIdAndUpdate(record._id, { used: true });
    // ── MySQL equivalent ──
    // await PasswordResetTokenMySQL.update({ used: true }, { where: { id: record.id } });

    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    next(err);
  }
}
