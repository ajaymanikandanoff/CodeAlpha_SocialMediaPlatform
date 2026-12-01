import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { seedDemoData } from '../src/utils/seed.js';
import { env } from '../src/config/env.js';

async function main() {
  const connectionString = env.mongoUri || process.env.MONGODB_URI;
  if (!connectionString) throw new Error('MONGODB_URI is required. See server/.env.example.');
  await connectDB(connectionString);
  const result = await seedDemoData({ force: process.argv.includes('--force') });
  console.log(JSON.stringify(result));
  await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
