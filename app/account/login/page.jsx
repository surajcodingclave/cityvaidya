import { redirect } from 'next/navigation';
import { safeNext } from '../../lib/customer-next';

export const metadata = { title: 'Customer login', robots: { index: false, follow: false } };

export default async function LoginPage({ searchParams }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  const notice = query.notice ? '&notice=' + encodeURIComponent(query.notice) : '';
  redirect('/login?next=' + encodeURIComponent(next) + notice);
}
