// backend/src/models/Role.js
import mongoose from 'mongoose';

const roleSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: ['super_admin', 'admin', 'user'],
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

export const Role = mongoose.model('Role', roleSchema);

// ── MySQL equivalent ──
// import { DataTypes } from 'sequelize';
// import { mysqlDb } from '../config/db.js';
//
// export const RoleMySQL = mysqlDb.define('Role', {
//   id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
//   name: {
//     type: DataTypes.ENUM('super_admin', 'admin', 'user'),
//     allowNull: false,
//     unique: true,
//   },
// }, { tableName: 'roles', timestamps: true });
