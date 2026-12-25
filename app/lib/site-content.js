import { database } from './database';
import { defaultPrices } from './booking-config';

export { defaultPrices };

export async function getPrices(db) {
  if (!db && !process.env.MONGODB_URI) return defaultPrices;
  const config = await (db || await database()).collection('settings').findOne({ _id: 'prices' });
  const stored = config?.prices;
  const previousFees = stored?.audio === 399 && stored?.video === 599 && stored?.opd === 799;
  return previousFees ? defaultPrices : { ...defaultPrices, ...stored };
}

export async function getGallery() {
  if (!process.env.MONGODB_URI) return [];
  try {
    const db = await database();
    const items = await db.collection('gallery').find().sort({ _id: -1 }).limit(60).toArray();
    return items.map(({ image, alt }) => ({ src: image, alt }));
  } catch {
    return [];
  }
}

export async function getServices() {
  if (!process.env.MONGODB_URI) return [];
  try {
    const db = await database();
    const items = await db.collection('services').find().sort({ name: 1 }).limit(200).toArray();
    return items.map(({ _id, name, description, image }) => ({ slug: _id, name, description, image }));
  } catch {
    return [];
  }
}

export async function getService(slug) {
  if (!process.env.MONGODB_URI) return null;
  try {
    return (await database()).collection('services').findOne({ _id: slug });
  } catch {
    return null;
  }
}
