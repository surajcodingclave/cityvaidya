'use server';

import { ObjectId } from 'mongodb';
import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { conditions } from '../clinic';
import { conditionSlug } from '../services/condition-slug';
import { adminCookie, isAdmin, setAdminSession, verifyPassword } from '../lib/admin-auth';
import { database } from '../lib/database';

export async function login(form) {
  if (!verifyPassword(form.get('password'))) redirect('/admin?notice=login');
  await setAdminSession();
  redirect('/admin');
}

export async function logout() {
  (await cookies()).set(adminCookie, '', { path: '/admin', maxAge: 0 });
  redirect('/admin');
}

function field(form, name) {
  return String(form.get(name) || '').trim();
}

async function imageUpload(file) {
  if (!(file instanceof File) || !file.size || file.size > 4 * 1024 * 1024) throw new Error('upload');
  let image;
  try {
    const source = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25_000_000 });
    const metadata = await source.metadata();
    if (!['jpeg', 'png', 'webp', 'avif'].includes(metadata.format)) throw new Error('type');
    image = await source.rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();
  } catch {
    throw new Error('upload');
  }
  let credentials;
  try {
    credentials = new URL(process.env.CLOUDINARY_URL);
    if (credentials.protocol !== 'cloudinary:' || !credentials.hostname || !credentials.username || !credentials.password) throw new Error();
  } catch {
    throw new Error('cloudinarySetup');
  }
  cloudinary.config({
    cloud_name: credentials.hostname,
    api_key: decodeURIComponent(credentials.username),
    api_secret: decodeURIComponent(credentials.password),
    secure: true,
  });
  const asset = await new Promise((resolve, reject) => {
    cloudinary.uploader.upload_stream({ resource_type: 'image', folder: 'city-vaidya', timeout: 20_000 },
      (error, result) => {
        if (error || !result?.secure_url || !result.public_id) reject(new Error('cloudinaryUpload'));
        else resolve(result);
      }).end(image);
  });
  return { image: asset.secure_url, imagePublicId: asset.public_id };
}

async function change(operation, paths) {
  if (!await isAdmin()) redirect('/admin');
  let notice = 'saved';
  try {
    await operation(await database());
    for (const path of paths) revalidatePath(path, path.includes('[') ? 'page' : undefined);
  } catch (error) {
    notice = ['upload', 'invalid', 'exists', 'cloudinarySetup', 'cloudinaryUpload'].includes(error.message) ? error.message : 'database';
  }
  redirect('/admin?notice=' + notice);
}

export async function updatePrices(form) {
  return change(async db => {
    const prices = Object.fromEntries(['audio', 'video', 'opd'].map(id => [id, Number(field(form, id))]));
    if (Object.values(prices).some(price => !Number.isSafeInteger(price) || price < 1 || price > 100000)) throw new Error('invalid');
    await db.collection('settings').updateOne({ _id: 'prices' }, { $set: { prices } }, { upsert: true });
  }, []);
}

export async function addGallery(form) {
  return change(async db => {
    const alt = field(form, 'alt');
    if (!alt || alt.length > 160) throw new Error('invalid');
    const asset = await imageUpload(form.get('image'));
    await db.collection('gallery').insertOne({ alt, ...asset });
  }, ['/gallery']);
}

export async function removeGallery(form) {
  return change(async db => {
    const id = field(form, 'id');
    if (!/^[a-f0-9]{24}$/.test(id)) throw new Error('invalid');
    await db.collection('gallery').deleteOne({ _id: new ObjectId(id) });
  }, ['/gallery']);
}

export async function addService(form) {
  return change(async db => {
    const name = field(form, 'name');
    const description = field(form, 'description');
    const slug = conditionSlug(name);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || name.length > 90 || !description || description.length > 1500) throw new Error('invalid');
    const services = db.collection('services');
    if (conditions.some(item => conditionSlug(item) === slug) || await services.findOne({ _id: slug })) throw new Error('exists');
    const asset = await imageUpload(form.get('image'));
    try {
      await services.insertOne({ _id: slug, name, description, ...asset });
    } catch (error) {
      if (error.code === 11000) throw new Error('exists');
      throw error;
    }
  }, ['/', '/services', '/services/[slug]']);
}

export async function updateServiceImage(form) {
  return change(async db => {
    const slug = field(form, 'slug');
    const services = db.collection('services');
    const builtIn = conditions.find(name => conditionSlug(name) === slug);
    if (!builtIn && !await services.findOne({ _id: slug })) throw new Error('invalid');
    const asset = await imageUpload(form.get('image'));
    await services.updateOne({ _id: slug }, { $set: asset, $setOnInsert: { name: builtIn || '' } }, { upsert: Boolean(builtIn) });
  }, ['/', '/services', '/services/[slug]']);
}
