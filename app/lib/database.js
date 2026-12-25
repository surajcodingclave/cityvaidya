import { MongoClient } from 'mongodb';
import { localDatabase } from './local-database';

let connection;
let mode;
let lastError = '';

function mongoUri() {
  return String(process.env.MONGODB_URI || '').trim();
}

function requireMongo() {
  const uri = mongoUri();
  return process.env.VERCEL === '1' || uri.includes('mongodb+srv://');
}

async function mongo() {
  const uri = mongoUri();
  if (!uri) throw new Error('MongoDB is not configured.');
  if (!connection) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
    connection = client.connect().catch(async error => {
      connection = undefined;
      try { await client.close(); } catch {}
      throw error;
    });
  }
  return (await connection).db(process.env.MONGODB_DATABASE || 'city_vaidya');
}

export async function database() {
  if (mode === 'local' && !requireMongo()) return localDatabase();
  try {
    const db = await mongo();
    mode = 'mongodb';
    lastError = '';
    return db;
  } catch (error) {
    lastError = error?.message || 'MongoDB connection failed';
    connection = undefined;
    if (requireMongo()) throw error;
    mode = 'local';
    return localDatabase();
  }
}

export async function databaseMode() {
  await database();
  return mode;
}

export function databaseError() {
  return lastError;
}
