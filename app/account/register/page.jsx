import { redirect } from 'next/navigation';
import { currentCustomer } from '../../lib/customer-auth';
import AccountAuth from '../AccountAuth';
import { safeNext } from '../../lib/customer-next';

export const metadata = { title: 'Create account', robots: { index: false, follow: false } };

export default async function RegisterPage({ searchParams }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await currentCustomer()) redirect(next);
  const notice = query.notice === 'invalid'
    ? 'Enter your name, a 10-digit mobile number, a valid email, and a password of at least 8 characters.'
    : '';
  return <AccountAuth mode="register" next={next} notice={notice} />;
}
