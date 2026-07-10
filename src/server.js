// backend/src/server.js
import 'dotenv/config';
import app from './app.js';
import { connectMongo } from './config/db.js';
import { seedRoles } from './seeds/roles.js';

const PORT = process.env.PORT || 3000;

async function start() {
  await connectMongo();
  await seedRoles();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

start().catch((err) => {
  console.error('Startup error:', err);
  process.exit(1);
});
