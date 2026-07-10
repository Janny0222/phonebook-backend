// backend/src/controllers/user.controller.js
import { User }        from '../models/User.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { logActivity } from '../lib/activityLog.js';

// ─── GET /api/users ───────────────────────────────────────────────────────────
export async function getAllUsers(req, res, next) {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.role)   filter.role   = req.query.role;

    // ── MongoDB (active) ──
    const users = await User.find(filter).select('-password');
    // ── MySQL equivalent ──
    // const where = {};
    // if (req.query.status) where.status = req.query.status;
    // if (req.query.role)   where.role   = req.query.role;
    // const users = await UserMySQL.findAll({ where, attributes: { exclude: ['password'] } });

    res.json({ users });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/users/:id ────────────────────────────────────────────────────────
export async function getUserById(req, res, next) {
  try {
    // ── MongoDB (active) ──
    const user = await User.findById(req.params.id).select('-password');
    // ── MySQL equivalent ──
    // const user = await UserMySQL.findByPk(req.params.id, { attributes: { exclude: ['password'] } });

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/users ───────────────────────────────────────────────────────────
export async function createUser(req, res, next) {
  try {
    const { firstName, lastName, email, password, role } = req.body;
    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'firstName, lastName, email, and password are required' });
    }

    // ── MongoDB (active) ──
    const user = await User.create({ firstName, lastName, email, password, role, status: 'active' });
    // ── MySQL equivalent ──
    // const user = await UserMySQL.create({ firstName, lastName, email, password, role, status: 'active' });

    res.status(201).json({ user: { ...user.toObject(), password: undefined } });
  } catch (err) {
    next(err);
  }
}

// ─── PUT /api/users/:id ───────────────────────────────────────────────────────
export async function updateUser(req, res, next) {
  try {
    const { firstName, lastName, email, role, status } = req.body;

    // ── MongoDB (active) ──
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, email, role, status },
      { new: true, runValidators: true }
    ).select('-password');
    // ── MySQL equivalent ──
    // await UserMySQL.update({ firstName, lastName, email, role, status }, { where: { id: req.params.id } });
    // const user = await UserMySQL.findByPk(req.params.id, { attributes: { exclude: ['password'] } });

    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/users/:id ────────────────────────────────────────────────────
export async function deleteUser(req, res, next) {
  try {
    // ── MongoDB (active) ──
    const user = await User.findByIdAndDelete(req.params.id);
    // ── MySQL equivalent ──
    // const deleted = await UserMySQL.destroy({ where: { id: req.params.id } });
    // const user = deleted > 0 ? { id: req.params.id } : null;

    if (!user) return res.status(404).json({ error: 'User not found' });

    await logActivity({
      userId: req.user._id, action: 'user_delete',
      targetId: req.params.id, targetType: 'User',
    });

    res.json({ message: 'User deleted' });
  } catch (err) {
    next(err);
  }
}

// ─── PATCH /api/users/:id/approve ─────────────────────────────────────────────
export async function approveUser(req, res, next) {
  try {
    // ── MongoDB (active) ──
    const user = await User.findByIdAndUpdate(
      req.params.id, { status: 'active' }, { new: true }
    ).select('-password');
    // ── MySQL equivalent ──
    // await UserMySQL.update({ status: 'active' }, { where: { id: req.params.id } });
    // const user = await UserMySQL.findByPk(req.params.id, { attributes: { exclude: ['password'] } });

    if (!user) return res.status(404).json({ error: 'User not found' });

    await logActivity({
      userId: req.user._id, action: 'user_approve',
      targetId: req.params.id, targetType: 'User',
    });

    res.json({ user });
  } catch (err) {
    next(err);
  }
}

// ─── PATCH /api/users/:id/deactivate ──────────────────────────────────────────
export async function deactivateUser(req, res, next) {
  try {
    // ── MongoDB (active) ──
    const user = await User.findByIdAndUpdate(
      req.params.id, { status: 'inactive' }, { new: true }
    ).select('-password');
    // ── MySQL equivalent ──
    // await UserMySQL.update({ status: 'inactive' }, { where: { id: req.params.id } });
    // const user = await UserMySQL.findByPk(req.params.id, { attributes: { exclude: ['password'] } });

    if (!user) return res.status(404).json({ error: 'User not found' });

    await logActivity({
      userId: req.user._id, action: 'user_deactivate',
      targetId: req.params.id, targetType: 'User',
    });

    res.json({ user });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/users/activity-logs ─────────────────────────────────────────────
export async function getActivityLogs(req, res, next) {
  try {
    // ── MongoDB (active) ──
    const logs = await ActivityLog.find()
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .limit(100);
    // ── MySQL equivalent ──
    // const logs = await ActivityLogMySQL.findAll({
    //   include: [{ model: UserMySQL, as: 'user', attributes: ['firstName','lastName','email'] }],
    //   order: [['createdAt', 'DESC']], limit: 100,
    // });

    res.json({ logs });
  } catch (err) {
    next(err);
  }
}
