import { MongoClient } from 'mongodb';
import { localDatabase } from './local-database';

let connection;
let mode;
let lastError = '';

function mongoUri() {
  const raw = String(process.env.MONGODB_URI || process.env.DATABASE_URL || '').trim();
  if (!raw) return '';
  if (!raw.includes('mongodb+srv://')) return raw;
  try {
    const url = new URL(raw);
    if (!url.pathname || url.pathname === '/') url.pathname = '/' + (process.env.MONGODB_DATABASE || 'city_vaidya');
    if (!url.searchParams.has('retryWrites')) url.searchParams.set('retryWrites', 'true');
    if (!url.searchParams.has('w')) url.searchParams.set('w', 'majority');
    return url.toString();
  } catch {
    return raw;
  }
}

function requireMongo() {
  const uri = mongoUri();
  return process.env.VERCEL === '1' || uri.includes('mongodb+srv://');
}

async function connectClient(uri) {
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 20000,
    connectTimeoutMS: 20000,
    maxPoolSize: 1,
    minPoolSize: 0,
    family: 4,
  });
  try {
    await client.connect();
    await client.db(process.env.MONGODB_DATABASE || 'city_vaidya').command({ ping: 1 });
    return client;
  } catch (error) {
    try { await client.close(); } catch {}
    throw error;
  }
}

async function mongo() {
  const uri = mongoUri();
  if (!uri) throw new Error('MongoDB is not configured.');
  if (!connection) {
    connection = (async () => {
      let last;
      for (let attempt = 0; attempt < 3; attempt += 1) {
        try {
          return await connectClient(uri);
        } catch (error) {
          last = error;
          await new Promise(resolve => setTimeout(resolve, 500 * (attempt + 1)));
        }
      }
      throw last;
    })().catch(error => {
      connection = undefined;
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
