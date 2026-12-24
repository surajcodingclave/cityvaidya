'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import { login } from './actions';

function SignInButton() {
  const { pending } = useFormStatus();
  return <button className="button" type="submit" disabled={pending}>{pending ? 'Signing in…' : 'Sign in'}</button>;
}

export default function AdminLogin({ notice }) {
  const [showPassword, setShowPassword] = useState(false);

  return <section className="section shell clinic-admin">
    <div className="clinic-admin-login form-card">
      <p className="eyebrow">City Vaidya Clinic</p>
      <h1>Clinic Admin</h1>
      <p>Sign in to manage bookings, charges, gallery photos and services.</p>
      {notice && <p className="clinic-admin-notice" role="status">{notice}</p>}
      <form action={login}>
        <label>Username
          <input name="username" required autoComplete="username" defaultValue="admin" />
        </label>
        <label>Password
          <span className="clinic-admin-password">
            <input type={showPassword ? 'text' : 'password'} name="password" required autoComplete="current-password" />
            <button type="button" className="button button-secondary" onClick={() => setShowPassword(value => !value)}>
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </span>
        </label>
        <SignInButton />
      </form>
    </div>
  </section>;
}
