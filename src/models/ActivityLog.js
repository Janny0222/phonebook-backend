// backend/src/models/ActivityLog.js
import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action:     { type: String, required: true },
    targetId:   { type: String },
    targetType: { type: String },
    details:    { type: mongoose.Schema.Types.Mixed },
  },
  { timestamps: true }
);

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);

// ── MySQL equivalent ──
// import { DataTypes } from 'sequelize';
// import { mysqlDb } from '../config/db.js';
//
// export const ActivityLogMySQL = mysqlDb.define('ActivityLog', {
//   id:         { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
//   userId:     { type: DataTypes.INTEGER, allowNull: false,
//                 references: { model: 'users', key: 'id' } },
//   action:     { type: DataTypes.STRING(100), allowNull: false },
//   targetId:   { type: DataTypes.STRING(100) },
//   targetType: { type: DataTypes.STRING(50) },
//   details:    { type: DataTypes.JSON },
// }, { tableName: 'activity_logs', timestamps: true });
