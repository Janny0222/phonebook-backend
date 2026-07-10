// backend/src/seeds/roles.js
import { Role } from '../models/Role.js';

export async function seedRoles() {
  const names = ['super_admin', 'admin', 'user'];
  for (const name of names) {
    await Role.findOneAndUpdate({ name }, { name }, { upsert: true, new: true });
  }
  console.log('Roles seeded');
}

// ── MySQL equivalent ──
// import { RoleMySQL } from '../models/Role.js';
// export async function seedRoles() {
//   const names = ['super_admin', 'admin', 'user'];
//   for (const name of names) {
//     await RoleMySQL.findOrCreate({ where: { name }, defaults: { name } });
//   }
//   console.log('Roles seeded');
// }
