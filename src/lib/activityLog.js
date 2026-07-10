// backend/src/lib/activityLog.js
import { ActivityLog } from '../models/ActivityLog.js';

/**
 * Fire-and-forget activity logger.
 * @param {{ userId, action, targetId?, targetType?, details? }} opts
 */
export async function logActivity({ userId, action, targetId, targetType, details }) {
  try {
    await ActivityLog.create({ userId, action, targetId, targetType, details });
  } catch (err) {
    // Non-fatal — log to console but don't crash the request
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
