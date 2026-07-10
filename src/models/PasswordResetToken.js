// backend/src/models/PasswordResetToken.js
import mongoose from 'mongoose';

const passwordResetTokenSchema = new mongoose.Schema(
  {
    userId:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    token:     { type: String, required: true },   // stored as SHA-256 hash
    expiresAt: { type: Date, required: true },
    used:      { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const PasswordResetToken = mongoose.model('PasswordResetToken', passwordResetTokenSchema);

// ── MySQL equivalent ──
// import { DataTypes } from 'sequelize';
// import { mysqlDb } from '../config/db.js';
//
// export const PasswordResetTokenMySQL = mysqlDb.define('PasswordResetToken', {
//   id:        { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
//   userId:    { type: DataTypes.INTEGER, allowNull: false,
//                references: { model: 'users', key: 'id' } },
//   token:     { type: DataTypes.STRING(255), allowNull: false },
//   expiresAt: { type: DataTypes.DATE, allowNull: false },
//   used:      { type: DataTypes.BOOLEAN, defaultValue: false },
// }, { tableName: 'password_reset_tokens', timestamps: true });
