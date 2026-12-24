const attempts = new Map();
const windowMs = 15 * 60 * 1000;
const maxAttempts = 8;

export function loginBlocked(key) {
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || now - row.start > windowMs) return false;
  return row.count >= maxAttempts;
}

export function recordLoginFailure(key) {
  const now = Date.now();
  const row = attempts.get(key);
  if (!row || now - row.start > windowMs) {
    attempts.set(key, { count: 1, start: now });
    return;
  }
  row.count += 1;
}

export function clearLoginFailures(key) {
  attempts.delete(key);
}

export async function loginKey(prefix) {
  const { headers } = await import('next/headers');
  const list = await headers();
  const forwarded = list.get('x-forwarded-for') || '';
  const ip = forwarded.split(',')[0].trim() || list.get('x-real-ip') || 'local';
  return prefix + ':' + ip;
}
