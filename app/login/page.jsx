import { redirect } from 'next/navigation';
import { currentCustomer } from '../lib/customer-auth';
import { safeNext } from '../lib/customer-next';
import LoginPortal from './LoginPortal';

export const metadata = { title: 'Login', robots: { index: false, follow: false } };

const notices = {
  login: 'Incorrect mobile number or password.',
  exists: 'This mobile number already has an account. Sign in to continue.',
  admin: 'Incorrect admin username or password.',
  locked: 'Too many sign-in attempts. Wait 15 minutes and try again.',
  reset: 'Password updated. Sign in with the new password.',
};

export default async function LoginPage({ searchParams }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await currentCustomer() && query.role !== 'admin') redirect(next);
  return <LoginPortal
    next={next}
    role={query.role === 'admin' ? 'admin' : 'customer'}
    notice={notices[query.notice] || ''}
    noticeKind={query.notice === 'reset' ? 'ok' : 'error'}
  />;
}
