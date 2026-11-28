import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const adminCookie = 'clinic_admin';
const lifetime = 8 * 60 * 60;

function equal(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function verifyPassword(password) {
  const expected = process.env.CLINIC_ADMIN_PASSWORD;
  return expected?.length >= 16 && typeof password === 'string' && equal(password, expected);
}

function signature(expires) {
  return createHmac('sha256', process.env.CLINIC_ADMIN_PASSWORD).update('admin:' + expires).digest('hex');
}

export async function setAdminSession() {
  const expires = Math.floor(Date.now() / 1000) + lifetime;
  (await cookies()).set(adminCookie, expires + '.' + signature(expires), {
    httpOnly: true, sameSite: 'strict', path: '/admin', maxAge: lifetime,
    secure: process.env.CLINIC_ADMIN_SECURE_COOKIE !== 'false',
  });
}

export async function isAdmin() {
  if (!process.env.CLINIC_ADMIN_PASSWORD || process.env.CLINIC_ADMIN_PASSWORD.length < 16) return false;
  const [expires, signed] = ((await cookies()).get(adminCookie)?.value || '').split('.');
  return /^\d+$/.test(expires) && Number(expires) > Date.now() / 1000 &&
    typeof signed === 'string' && equal(signed, signature(expires));
}
