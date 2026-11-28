import { MongoClient } from 'mongodb';

let connection;

export async function database() {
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
