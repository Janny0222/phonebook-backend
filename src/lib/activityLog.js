
import { ActivityLog } from '../models/ActivityLog.js';

export async function logActivity({ userId, action, targetId, targetType, details }) {
  try {
    await ActivityLog.create({ userId, action, targetId, targetType, details });
  } catch (err) {
    console.error('logActivity error:', err.message);
  }
}

// ── MySQL equivalent ──
// import { ActivityLogMySQL } from '../models/ActivityLog.js';
// export async function logActivity({ userId, action, targetId, targetType, details }) {
//   try {
//     await ActivityLogMySQL.create({ userId, action, targetId, targetType, details });
//   } catch (err) {
//     console.error('logActivity error:', err.message);
//   }
// }
