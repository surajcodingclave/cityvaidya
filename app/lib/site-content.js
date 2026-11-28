import { database } from './database';
import { defaultPrices } from './booking-config';

export { defaultPrices };

export async function getPrices(db) {
  if (!db && !process.env.MONGODB_URI) return defaultPrices;
  const config = await (db || await database()).collection('settings').findOne({ _id: 'prices' });
  return { ...defaultPrices, ...config?.prices };
}

export async function getGallery() {
  if (!process.env.MONGODB_URI) return [];
  const db = await database();
  const items = await db.collection('gallery').find().sort({ _id: -1 }).limit(60).toArray();
  return items.map(({ image, alt }) => ({ src: image, alt }));
}

export async function getServices() {
  if (!process.env.MONGODB_URI) return [];
  const db = await database();
  const items = await db.collection('services').find().sort({ name: 1 }).limit(200).toArray();
  return items.map(({ _id, name, description, image }) => ({ slug: _id, name, description, image }));
}

export async function getService(slug) {
  if (!process.env.MONGODB_URI) return null;
  return (await database()).collection('services').findOne({ _id: slug });
}
