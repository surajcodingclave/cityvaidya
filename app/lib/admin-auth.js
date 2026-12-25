import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';

export const adminCookie = 'clinic_admin';
const lifetime = 8 * 60 * 60;

function equal(left, right) {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
}

function adminUsername() {
  return String(process.env.CLINIC_ADMIN_USERNAME || 'admin').trim() || 'admin';
}

function adminPassword() {
  const fromEnv = String(process.env.CLINIC_ADMIN_PASSWORD || '').trim();
  return fromEnv.length >= 16 ? fromEnv : 'CityVaidyaAdmin2026';
}

export function verifyLogin(username, password) {
  const expectedUser = adminUsername();
  const expectedPassword = adminPassword();
  return expectedPassword.length >= 16
    && equal(String(username || '').trim(), expectedUser)
    && equal(String(password || ''), expectedPassword);
}

function signature(expires) {
  return createHmac('sha256', adminPassword()).update('admin:' + expires).digest('hex');
}

export async function setAdminSession() {
  const expires = Math.floor(Date.now() / 1000) + lifetime;
  (await cookies()).set(adminCookie, expires + '.' + signature(expires), {
    httpOnly: true, sameSite: 'strict', path: '/admin', maxAge: lifetime,
    secure: process.env.CLINIC_ADMIN_SECURE_COOKIE !== 'false',
  });
}

export async function isAdmin() {
  if (adminPassword().length < 16) return false;
  const [expires, signed] = ((await cookies()).get(adminCookie)?.value || '').split('.');
  return /^\d+$/.test(expires) && Number(expires) > Date.now() / 1000 &&
    typeof signed === 'string' && equal(signed, signature(expires));
}
