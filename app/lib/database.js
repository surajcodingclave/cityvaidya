import { MongoClient } from 'mongodb';
import { localDatabase } from './local-database';

let connection;
let mode;

async function mongo() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MongoDB is not configured.');
  if (!connection) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 3000 });
    connection = client.connect().catch(async error => {
      connection = undefined;
      await client.close();
      throw error;
    });
  }
  return (await connection).db(process.env.MONGODB_DATABASE || 'city_vaidya');
}

export async function database() {
  if (mode === 'local') return localDatabase();
  try {
    const db = await mongo();
    mode = 'mongodb';
    return db;
  } catch {
    mode = 'local';
    return localDatabase();
  }
}

export async function databaseMode() {
  await database();
  return mode;
}
