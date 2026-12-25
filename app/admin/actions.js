'use server';

import { ObjectId } from 'mongodb';
import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { conditions } from '../clinic';
import { conditionSlug } from '../services/condition-slug';
import { adminCookie, isAdmin, setAdminSession, verifyLogin } from '../lib/admin-auth';
import { database } from '../lib/database';
import { hashResetCode } from '../lib/customer-auth';
import { randomInt } from 'node:crypto';
import { clearLoginFailures, loginBlocked, loginKey, recordLoginFailure } from '../lib/login-limit';

export async function login(form) {
  const key = await loginKey('admin');
  if (loginBlocked(key)) redirect('/admin?notice=locked');
  if (!verifyLogin(form.get('username'), form.get('password'))) {
    recordLoginFailure(key);
    redirect('/admin?notice=login');
  }
  clearLoginFailures(key);
  await setAdminSession();
  redirect('/admin');
}

export async function loginFromPortal(form) {
  const key = await loginKey('admin');
  if (loginBlocked(key)) redirect('/login?role=admin&notice=locked');
  if (!verifyLogin(form.get('username'), form.get('password'))) {
    recordLoginFailure(key);
    redirect('/login?role=admin&notice=admin');
  }
  clearLoginFailures(key);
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

const sections = new Set(['overview', 'bookings', 'orders', 'charges', 'gallery', 'services', 'accounts']);

function adminUrl(notice, form) {
  const params = new URLSearchParams();
  if (notice) params.set('notice', notice);
  const section = field(form, 'section');
  if (sections.has(section)) params.set('section', section);
  const query = params.toString();
  return '/admin' + (query ? '?' + query : '');
}

async function change(form, operation, paths) {
  if (!await isAdmin()) redirect('/admin');
  let notice = 'saved';
  try {
    await operation(await database());
    for (const path of paths) revalidatePath(path, path.includes('[') ? 'page' : undefined);
  } catch (error) {
    notice = ['upload', 'invalid', 'exists', 'cloudinarySetup', 'cloudinaryUpload'].includes(error.message) ? error.message : 'database';
  }
  if (notice === 'saved' && field(form, 'section') === 'accounts') notice = 'resetCode';
  redirect(adminUrl(notice, form));
}

export async function updatePrices(form) {
  return change(form, async db => {
    const prices = Object.fromEntries(['audio', 'video', 'opd'].map(id => [id, Number(field(form, id))]));
    if (Object.values(prices).some(price => !Number.isSafeInteger(price) || price < 1 || price > 100000)) throw new Error('invalid');
    await db.collection('settings').updateOne({ _id: 'prices' }, { $set: { prices } }, { upsert: true });
  }, []);
}

export async function addGallery(form) {
  return change(form, async db => {
    const alt = field(form, 'alt');
    if (!alt || alt.length > 160) throw new Error('invalid');
    const asset = await imageUpload(form.get('image'));
    await db.collection('gallery').insertOne({ alt, ...asset });
  }, ['/gallery']);
}

export async function removeGallery(form) {
  return change(form, async db => {
    const id = field(form, 'id');
    if (!/^[a-f0-9]{24}$/.test(id)) throw new Error('invalid');
    await db.collection('gallery').deleteOne({ _id: new ObjectId(id) });
  }, ['/gallery']);
}

export async function addService(form) {
  return change(form, async db => {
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

export async function deleteBooking(form) {
  return change(form, async db => {
    const id = field(form, 'id');
    if (!id || id.length > 80) throw new Error('invalid');
    const result = await db.collection('bookings').deleteOne({ id });
    if (!result.deletedCount) throw new Error('invalid');
  }, ['/admin']);
}

export async function updateService(form) {
  return change(form, async db => {
    const slug = field(form, 'slug');
    const name = field(form, 'name');
    const description = field(form, 'description');
    if (!slug || !name || name.length > 90 || !description || description.length > 1500) throw new Error('invalid');
    const services = db.collection('services');
    const existing = await services.findOne({ _id: slug });
    if (!existing) throw new Error('invalid');
    await services.updateOne({ _id: slug }, { $set: { name, description } });
  }, ['/', '/services', '/services/[slug]']);
}

export async function updateOrderStatus(form) {
  return change(form, async db => {
    const id = field(form, 'id');
    const status = field(form, 'status');
    if (!/^ORD-[A-F0-9]{8}$/.test(id) || !['accepted', 'rejected'].includes(status)) throw new Error('invalid');
    const order = await db.collection('orders').findOne({ _id: id });
    if (!order || order.status !== 'pending') throw new Error('invalid');
    await db.collection('orders').updateOne({ _id: id }, { $set: { status, decidedAt: new Date().toISOString() } });
  }, ['/account']);
}

export async function approvePasswordReset(form) {
  return change(form, async db => {
    const id = field(form, 'id');
    if (!id || id.length > 80) throw new Error('invalid');
    const customers = db.collection('customers');
    const customer = await customers.findOne({ _id: id });
    if (!customer?.resetRequestedAt) throw new Error('invalid');
    const code = String(randomInt(100000, 1000000));
    await customers.updateOne({ _id: customer._id }, {
      $set: {
        resetCode: code,
        resetCodeHash: hashResetCode(customer.phone, code),
        resetExpires: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      },
    });
  }, ['/admin']);
}

export async function updateServiceImage(form) {
  return change(form, async db => {
    const slug = field(form, 'slug');
    const services = db.collection('services');
    const builtIn = conditions.find(name => conditionSlug(name) === slug);
    if (!builtIn && !await services.findOne({ _id: slug })) throw new Error('invalid');
    const asset = await imageUpload(form.get('image'));
    await services.updateOne({ _id: slug }, { $set: asset, $setOnInsert: { name: builtIn || '' } }, { upsert: Boolean(builtIn) });
  }, ['/', '/services', '/services/[slug]']);
}
