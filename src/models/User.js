// backend/src/models/User.js
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName:  { type: String, required: true, trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    password:  { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ['super_admin', 'admin', 'user'],
      default: 'user',
    },
    status: {
      type: String,
      enum: ['pending', 'active', 'inactive'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Hash password before save if modified
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Remove password from the document returned by create()/save()
// so select:false is honoured on the returned instance too
userSchema.post('save', function () {
  this.password = undefined;
});

// Instance method: compare plaintext vs stored hash
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export const User = mongoose.model('User', userSchema);

// ── MySQL equivalent ──
// import { DataTypes } from 'sequelize';
// import bcrypt from 'bcryptjs';
// import { mysqlDb } from '../config/db.js';
//
// export const UserMySQL = mysqlDb.define('User', {
//   id:        { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
//   firstName: { type: DataTypes.STRING(100), allowNull: false },
//   lastName:  { type: DataTypes.STRING(100), allowNull: false },
//   email:     { type: DataTypes.STRING(255), allowNull: false, unique: true },
//   password:  { type: DataTypes.STRING(255), allowNull: false },
//   role:      { type: DataTypes.ENUM('super_admin','admin','user'), defaultValue: 'user' },
//   status:    { type: DataTypes.ENUM('pending','active','inactive'), defaultValue: 'pending' },
// }, {
//   tableName: 'users',
//   timestamps: true,
//   hooks: {
//     beforeSave: async (user) => {
//       if (user.changed('password')) {
//         user.password = await bcrypt.hash(user.password, 12);
//       }
//     },
//   },
// });
// UserMySQL.prototype.comparePassword = async function (candidate) {
//   return bcrypt.compare(candidate, this.password);
// };
