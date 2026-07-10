// backend/src/models/ContactShare.js
import mongoose from 'mongoose';

const contactShareSchema = new mongoose.Schema(
  {
    contactId:      { type: mongoose.Schema.Types.ObjectId, ref: 'Contact', required: true },
    ownerId:        { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
    sharedToUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User',    required: true },
  },
  { timestamps: true }
);

// Prevent duplicate shares
contactShareSchema.index({ contactId: 1, sharedToUserId: 1 }, { unique: true });

export const ContactShare = mongoose.model('ContactShare', contactShareSchema);

// ── MySQL equivalent ──
// import { DataTypes } from 'sequelize';
// import { mysqlDb } from '../config/db.js';
//
// export const ContactShareMySQL = mysqlDb.define('ContactShare', {
//   id:             { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
//   contactId:      { type: DataTypes.INTEGER, allowNull: false,
//                     references: { model: 'contacts', key: 'id' } },
//   ownerId:        { type: DataTypes.INTEGER, allowNull: false,
//                     references: { model: 'users', key: 'id' } },
//   sharedToUserId: { type: DataTypes.INTEGER, allowNull: false,
//                     references: { model: 'users', key: 'id' } },
// }, {
//   tableName: 'contact_shares',
//   timestamps: true,
//   indexes: [{ unique: true, fields: ['contactId', 'sharedToUserId'] }],
// });
