// backend/src/config/db.js
import mongoose from 'mongoose';

export async function connectMongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(uri);
  console.log('MongoDB connected');
}

// ── MySQL equivalent ──
// import { Sequelize } from 'sequelize';
// export const mysqlDb = new Sequelize(
//   process.env.MYSQL_DATABASE,
//   process.env.MYSQL_USER,
//   process.env.MYSQL_PASSWORD,
//   { host: process.env.MYSQL_HOST, dialect: 'mysql', logging: false }
// );
// export async function connectMySQL() {
//   await mysqlDb.authenticate();
//   await mysqlDb.sync({ alter: true });
//   console.log('MySQL connected');
// }
