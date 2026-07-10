// backend/src/controllers/contact.controller.js
import { Contact }      from '../models/Contact.js';
import { ContactShare } from '../models/ContactShare.js';
import { User }         from '../models/User.js';
import { logActivity }  from '../lib/activityLog.js';
import { uploadToCloudinary } from '../lib/cloudinary.js';

// ─── GET /api/contacts ────────────────────────────────────────────────────────
export async function getContacts(req, res, next) {
  try {
    const userId = req.user._id;

    // ── MongoDB (active) ──
    const shares = await ContactShare.find({ sharedToUserId: userId }).select('contactId');
    const sharedContactIds = shares.map((s) => s.contactId);

    const contacts = await Contact.find({
      $or: [{ ownerId: userId }, { _id: { $in: sharedContactIds } }],
    }).populate('ownerId', 'firstName lastName email');
    // ── MySQL equivalent ──
    // const [rows] = await mysqlDb.query(
    //   `SELECT c.* FROM contacts c
    //    LEFT JOIN contact_shares cs ON cs.contactId = c.id AND cs.sharedToUserId = ?
    //    WHERE c.ownerId = ? OR cs.id IS NOT NULL`,
    //   [userId, userId]
    // );

    res.json({ contacts });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/contacts/:id ────────────────────────────────────────────────────
export async function getContactById(req, res, next) {
  try {
    const userId = req.user._id;

    // ── MongoDB (active) ──
    const contact = await Contact.findById(req.params.id)
      .populate('ownerId', 'firstName lastName email');
    // ── MySQL equivalent ──
    // const [rows] = await mysqlDb.query('SELECT * FROM contacts WHERE id = ? LIMIT 1', [req.params.id]);
    // const contact = rows[0];

    if (!contact) return res.status(404).json({ error: 'Contact not found' });

    const isOwner  = contact.ownerId._id.toString() === userId.toString();
    const isShared = await ContactShare.exists({ contactId: contact._id, sharedToUserId: userId });

    if (!isOwner && !isShared) return res.status(403).json({ error: 'Access denied' });

    res.json({ contact });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/contacts ───────────────────────────────────────────────────────
export async function createContact(req, res, next) {
  try {
    const { firstName, lastName, contactNumber, email } = req.body;
    if (!firstName || !lastName || !contactNumber) {
      return res.status(400).json({ error: 'firstName, lastName, and contactNumber are required' });
    }

    let profilePhoto = '';
    if (req.file) {
      profilePhoto = await uploadToCloudinary(req.file.buffer, 'phonebook/contacts');
    }

    // ── MongoDB (active) ──
    const contact = await Contact.create({
      firstName, lastName, contactNumber, email,
      profilePhoto, ownerId: req.user._id,
    });
    // ── MySQL equivalent ──
    // const contact = await ContactMySQL.create({
    //   firstName, lastName, contactNumber, email, profilePhoto, ownerId: req.user.id,
    // });

    await logActivity({
      userId: req.user._id, action: 'contact_create',
      targetId: contact._id.toString(), targetType: 'Contact',
    });

    res.status(201).json({ contact });
  } catch (err) {
    next(err);
  }
}

// ─── PUT /api/contacts/:id ────────────────────────────────────────────────────
export async function updateContact(req, res, next) {
  try {
    // ── MongoDB (active) ──
    const contact = await Contact.findById(req.params.id);
    // ── MySQL equivalent ──
    // const contact = await ContactMySQL.findByPk(req.params.id);

    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    if (contact.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the owner can update this contact' });
    }

    const { firstName, lastName, contactNumber, email } = req.body;

    let profilePhoto = contact.profilePhoto;
    if (req.file) {
      profilePhoto = await uploadToCloudinary(req.file.buffer, 'phonebook/contacts');
    }

    // ── MongoDB (active) ──
    const updated = await Contact.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, contactNumber, email, profilePhoto },
      { new: true, runValidators: true }
    );
    // ── MySQL equivalent ──
    // await ContactMySQL.update(
    //   { firstName, lastName, contactNumber, email, profilePhoto },
    //   { where: { id: req.params.id } }
    // );
    // const updated = await ContactMySQL.findByPk(req.params.id);

    await logActivity({
      userId: req.user._id, action: 'contact_update',
      targetId: req.params.id, targetType: 'Contact',
    });

    res.json({ contact: updated });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/contacts/:id ─────────────────────────────────────────────────
export async function deleteContact(req, res, next) {
  try {
    // ── MongoDB (active) ──
    const contact = await Contact.findById(req.params.id);
    // ── MySQL equivalent ──
    // const contact = await ContactMySQL.findByPk(req.params.id);

    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    if (contact.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the owner can delete this contact' });
    }

    // ── MongoDB (active) ──
    await Contact.findByIdAndDelete(req.params.id);
    await ContactShare.deleteMany({ contactId: req.params.id });
    // ── MySQL equivalent ──
    // await ContactShareMySQL.destroy({ where: { contactId: req.params.id } });
    // await ContactMySQL.destroy({ where: { id: req.params.id } });

    await logActivity({
      userId: req.user._id, action: 'contact_delete',
      targetId: req.params.id, targetType: 'Contact',
    });

    res.json({ message: 'Contact deleted' });
  } catch (err) {
    next(err);
  }
}

// ─── POST /api/contacts/:id/share ─────────────────────────────────────────────
export async function shareContact(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'email is required' });

    // ── MongoDB (active) ──
    const contact    = await Contact.findById(req.params.id);
    const targetUser = await User.findOne({ email });
    // ── MySQL equivalent ──
    // const contact    = await ContactMySQL.findByPk(req.params.id);
    // const [trows]    = await mysqlDb.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]);
    // const targetUser = trows[0];

    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    if (!targetUser) return res.status(404).json({ error: 'Target user not found' });
    if (contact.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the owner can share this contact' });
    }

    const existing = await ContactShare.findOne({
      contactId: contact._id, sharedToUserId: targetUser._id,
    });
    if (existing) return res.status(409).json({ error: 'Contact already shared with this user' });

    // ── MongoDB (active) ──
    const share = await ContactShare.create({
      contactId: contact._id, ownerId: req.user._id, sharedToUserId: targetUser._id,
    });
    // ── MySQL equivalent ──
    // const share = await ContactShareMySQL.create({
    //   contactId: contact.id, ownerId: req.user.id, sharedToUserId: targetUser.id,
    // });

    await logActivity({
      userId: req.user._id, action: 'contact_share',
      targetId: contact._id.toString(), targetType: 'Contact',
      details: { sharedTo: targetUser.email },
    });

    res.status(201).json({ share });
  } catch (err) {
    next(err);
  }
}

// ─── DELETE /api/contacts/:id/share/:userId ───────────────────────────────────
export async function unshareContact(req, res, next) {
  try {
    // ── MongoDB (active) ──
    const contact = await Contact.findById(req.params.id);
    // ── MySQL equivalent ──
    // const contact = await ContactMySQL.findByPk(req.params.id);

    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    if (contact.ownerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Only the owner can unshare this contact' });
    }

    // ── MongoDB (active) ──
    await ContactShare.deleteOne({ contactId: contact._id, sharedToUserId: req.params.userId });
    // ── MySQL equivalent ──
    // await ContactShareMySQL.destroy({ where: { contactId: contact.id, sharedToUserId: req.params.userId } });

    res.json({ message: 'Contact unshared' });
  } catch (err) {
    next(err);
  }
}

// ─── GET /api/contacts/:id/shares ────────────────────────────────────────────
export async function getContactShares(req, res, next) {
  try {
    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ error: 'Contact not found' });
    if (contact.ownerId.toString() !== req.user._id.toString())
      return res.status(403).json({ error: 'Only the owner can view shares' });

    const shares = await ContactShare.find({ contactId: req.params.id })
      .populate('sharedToUserId', 'firstName lastName email');

    res.json({
      shares: shares.map((s) => ({
        userId: s.sharedToUserId._id,
        firstName: s.sharedToUserId.firstName,
        lastName: s.sharedToUserId.lastName,
        email: s.sharedToUserId.email,
      })),
    });
  } catch (err) {
    next(err);
  }
}
