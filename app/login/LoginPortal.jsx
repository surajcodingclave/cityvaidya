'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { loginCustomer } from '../account/actions';
import { loginFromPortal } from '../admin/actions';
import { Icon } from '../components/UI';

function Submit({ children }) {
  const { pending } = useFormStatus();
  return <button className="button auth-submit" type="submit" disabled={pending}>{pending ? 'Please wait…' : children}</button>;
}

export default function LoginPortal({ next, role, notice, noticeKind = 'error' }) {
  const [tab, setTab] = useState(role);
  const [showPassword, setShowPassword] = useState(false);
  const nextQuery = encodeURIComponent(next);
  const admin = tab === 'admin';

  return <section className="auth-page">
    <div className="shell auth-shell">
      <aside className="auth-aside">
        <Image src="/home/logo.webp" alt="City Vaidya Clinic logo" width={92} height={62} />
        <p className="eyebrow">City Vaidya Clinic</p>
        <h2>{admin ? 'Clinic admin' : 'Welcome back'}</h2>
        <p>{admin
          ? 'Sign in to review paid appointments, shop orders, charges, and clinic content.'
          : 'Sign in to book a paid appointment, place a shop order, and see your history.'}</p>
        <ul className="auth-points">
          <li><Icon name="calendar" /><span>Book a slot only after payment is complete</span></li>
          <li><Icon name="phone" /><span>Customers use a 10-digit mobile number</span></li>
          <li><Icon name="activity" /><span>Admin uses the clinic username and password</span></li>
        </ul>
      </aside>

      <div className="auth-panel">
        <div className="auth-tabs" role="tablist" aria-label="Login type">
          <button type="button" role="tab" aria-selected={!admin} className={!admin ? 'is-active' : ''} onClick={() => setTab('customer')}>Customer</button>
          <button type="button" role="tab" aria-selected={admin} className={admin ? 'is-active' : ''} onClick={() => setTab('admin')}>Admin</button>
        </div>
        <h1>{admin ? 'Admin login' : 'Customer login'}</h1>
        <p>{admin ? 'Enter the clinic admin username and password.' : 'Enter the mobile number and password for your account.'}</p>
        {notice && <p className={noticeKind === 'ok' ? 'auth-alert auth-alert-ok' : 'auth-alert'} role="status">{notice}</p>}

        {admin ? <form className="auth-form" action={loginFromPortal}>
          <label>Username
            <span className="auth-field">
              <input name="username" required autoComplete="username" defaultValue="admin" />
            </span>
          </label>
          <label>Password
            <span className="auth-field auth-field-password">
              <input type={showPassword ? 'text' : 'password'} name="password" required autoComplete="current-password" />
              <button type="button" className="auth-toggle" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Hide' : 'Show'}</button>
            </span>
          </label>
          <Submit>Sign in to admin</Submit>
        </form> : <form className="auth-form" action={loginCustomer}>
          <input type="hidden" name="next" value={next} />
          <label>Mobile number
            <span className="auth-field">
              <span>+91</span>
              <input name="phone" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel" />
            </span>
          </label>
          <label>Password
            <span className="auth-field auth-field-password">
              <input type={showPassword ? 'text' : 'password'} name="password" required autoComplete="current-password" />
              <button type="button" className="auth-toggle" onClick={() => setShowPassword(value => !value)}>{showPassword ? 'Hide' : 'Show'}</button>
            </span>
          </label>
          <Link className="auth-forgot" href={'/account/forgot?next=' + nextQuery}>Forgot password?</Link>
          <Submit>Sign in</Submit>
        </form>}

        {!admin && <p className="auth-switch">New customer? <Link className="text-link" href={'/account/register?next=' + nextQuery}>Create an account</Link></p>}
        <p className="auth-help">Need help? Call the clinic on <a href="tel:+919044836602">+91 90448 36602</a>.</p>
      </div>
    </div>
  </section>;
}
