import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { database } from './database';

export const customerCookie = 'clinic_customer';
const lifetime = 14 * 24 * 60 * 60;

function equal(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 32).toString('hex');
  return salt + ':' + hash;
}

export function hashResetCode(phone, code) {
  return createHmac('sha256', secret()).update('reset:' + phone + ':' + code).digest('hex');
}

export function checkResetCode(phone, code, stored) {
  if (!stored || !/^\d{6}$/.test(code)) return false;
  return equal(hashResetCode(phone, code), stored);
}

export function checkPassword(password, stored) {
  const [salt, hash] = String(stored || '').split(':');
  if (!salt || !/^[a-f0-9]+$/.test(hash || '')) return false;
  const next = scryptSync(String(password), salt, 32);
  const current = Buffer.from(hash, 'hex');
  return next.length === current.length && timingSafeEqual(next, current);
}

function secret() {
  const fromEnv = String(process.env.CLINIC_ADMIN_PASSWORD || '').trim();
  return fromEnv.length >= 16 ? fromEnv : 'CityVaidyaAdmin2026';
}

function signature(id, expires) {
  return createHmac('sha256', secret()).update('customer:' + id + ':' + expires).digest('hex');
}

function publicCustomer(customer) {
  if (!customer) return null;
  const { passwordHash, resetCode, resetCodeHash, resetExpires, resetRequestedAt, ...safe } = customer;
  return safe;
}

export async function setCustomerSession(id) {
  const expires = Math.floor(Date.now() / 1000) + lifetime;
  (await cookies()).set(customerCookie, id + '.' + expires + '.' + signature(id, expires), {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: lifetime,
    secure: process.env.CLINIC_ADMIN_SECURE_COOKIE !== 'false',
  });
}

export async function clearCustomerSession() {
  (await cookies()).set(customerCookie, '', { path: '/', maxAge: 0 });
}

export async function currentCustomer() {
  if (secret().length < 16) return null;
  const [id, expires, signed] = ((await cookies()).get(customerCookie)?.value || '').split('.');
  if (!id || !/^\d+$/.test(expires) || Number(expires) <= Date.now() / 1000 || !equal(signed, signature(id, expires))) return null;
  const customer = await (await database()).collection('customers').findOne({ _id: id });
  return publicCustomer(customer);
}
