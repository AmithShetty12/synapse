import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

/**
 * Connects to MongoDB using MONGODB_URI. If it is blank (e.g. a fresh clone
 * with no database configured yet), we spin up a temporary in-memory MongoDB
 * so the whole app is still runnable end to end with zero configuration.
 * Data does not persist across restarts in that fallback mode.
 */
export async function connectDatabase() {
  let uri = env.mongodbUri;

  if (!uri) {
    // eslint-disable-next-line no-console
    console.warn(
      '[db] MONGODB_URI is not set. Starting a temporary in-memory MongoDB instance — ' +
        'data will NOT persist across restarts. Set MONGODB_URI in server/.env to use a real database.'
    );
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri('synapse');
  }

  mongoose.set('strictQuery', true);
  await mongoose.connect(uri);
  // eslint-disable-next-line no-console
  console.log(`[db] Connected to MongoDB (${memoryServer ? 'in-memory fallback' : 'configured URI'})`);

  return mongoose.connection;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
