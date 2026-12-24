export function safeNext(value) {
  const next = String(value || '').split('#')[0];
  if (!next.startsWith('/') || next.startsWith('//') || next.includes('\\') || next.includes('://')) return '/account';
  if (next.startsWith('/order/') && /^\/order\/[a-z0-9-]+$/.test(next)) return next;
  if (next === '/account' || next.startsWith('/account?')) return next;
  if (next === '/about-us' || next.startsWith('/about-us?')) return next;
  if (next === '/shop' || next.startsWith('/shop?')) return '/shop';
  if (next === '/' || next.startsWith('/?')) return next;
  return '/account';
}
