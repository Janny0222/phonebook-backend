// backend/src/models/Contact.js
import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    firstName:     { type: String, required: true, trim: true },
    lastName:      { type: String, required: true, trim: true },
    contactNumber: { type: String, required: true, trim: true },
    email:         { type: String, trim: true, lowercase: true },
    profilePhoto:  { type: String, default: '' },
    ownerId:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export const Contact = mongoose.model('Contact', contactSchema);

// ── MySQL equivalent ──
// import { DataTypes } from 'sequelize';
// import { mysqlDb } from '../config/db.js';
//
// export const ContactMySQL = mysqlDb.define('Contact', {
//   id:            { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
//   firstName:     { type: DataTypes.STRING(100), allowNull: false },
//   lastName:      { type: DataTypes.STRING(100), allowNull: false },
//   contactNumber: { type: DataTypes.STRING(30), allowNull: false },
//   email:         { type: DataTypes.STRING(255) },
//   profilePhoto:  { type: DataTypes.TEXT, defaultValue: '' },
//   ownerId:       { type: DataTypes.INTEGER, allowNull: false,
//                    references: { model: 'users', key: 'id' } },
// }, { tableName: 'contacts', timestamps: true });
