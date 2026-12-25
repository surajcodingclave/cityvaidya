import { redirect } from 'next/navigation';
import { whatsapp } from '../../clinic';
import { currentCustomer } from '../../lib/customer-auth';
import { safeNext } from '../../lib/customer-next';
import ForgotPassword from '../ForgotPassword';

export const metadata = { title: 'Forgot password', robots: { index: false, follow: false } };

const notices = {
  invalid: 'Enter the same 10-digit mobile number and email used at registration.',
  requested: 'If this mobile number and email belong to the same account, the clinic will verify your identity and share a 15-minute code. The password will not change until both match and you enter that code.',
  code: 'The details or code did not match. Use the registered mobile number and email together, and ask the clinic for a new code if needed.',
};

export default async function ForgotPage({ searchParams }) {
  const query = await searchParams;
  const next = safeNext(query.next);
  if (await currentCustomer()) redirect(next);
  const phone = /^\d{10}$/.test(String(query.phone || '')) ? String(query.phone) : '';
  const email = String(query.email || '').trim().toLowerCase();
  const step = query.notice === 'requested' || query.notice === 'code' ? 'code' : 'request';
  return <ForgotPassword
    next={next}
    phone={phone}
    email={email}
    step={step}
    notice={notices[query.notice] || ''}
    clinicWhatsApp={whatsapp('Namaste, password reset ke liye identity verify karna hai. Mera registered mobile ' + (phone || '') + ' aur email ' + (email || '') + ' hai.')}
  />;
}
