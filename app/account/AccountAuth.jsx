'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { Icon } from '../components/UI';
import { loginCustomer, registerCustomer } from './actions';

function Submit({ children, ready }) {
  const { pending } = useFormStatus();
  return <button className="button auth-submit" type="submit" disabled={pending || !ready}>
    {pending ? 'Please wait…' : children}
  </button>;
}

export default function AccountAuth({ mode, notice, next }) {
  const login = mode === 'login';
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [focused, setFocused] = useState('');
  const [localError, setLocalError] = useState('');
  const phoneReady = /^\d{10}$/.test(phone);
  const emailReady = login || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordReady = login ? password.length > 0 : password.length >= 8;
  const nameReady = login || name.trim().length >= 2;
  const ready = phoneReady && passwordReady && nameReady && emailReady;
  const strength = useMemo(() => {
    if (!password) return 0;
    return [password.length >= 8, /[A-Z]/.test(password), /\d/.test(password), /[^A-Za-z0-9]/.test(password)].filter(Boolean).length;
  }, [password]);
  const nextQuery = encodeURIComponent(next);

  function checkForm(event) {
    if (!ready) {
      event.preventDefault();
      setLocalError(login
        ? 'Enter your 10-digit mobile number and password.'
        : 'Enter your name, 10-digit mobile number, email, and a password of at least 8 characters.');
    }
  }

  return <section className="auth-page">
    <div className="shell auth-shell">
      <aside className="auth-aside">
        <Image src="/home/logo.webp" alt="City Vaidya Clinic logo" width={92} height={62} />
        <p className="eyebrow">City Vaidya Clinic</p>
        <h2>{login ? 'Welcome back' : 'Join the clinic shop'}</h2>
        <p>{login
          ? 'Sign in with your mobile number to place an order and follow clinic acceptance.'
          : 'Create an account with your mobile number and email. Both will be asked together if you forget your password.'}</p>
        <ul className="auth-points">
          <li className={phoneReady ? 'is-ready' : ''}><Icon name="phone" /><span>Use your 10-digit mobile number</span></li>
          <li className={passwordReady ? 'is-ready' : ''}><Icon name="leaf" /><span>Track every shop order in one place</span></li>
          <li><Icon name="activity" /><span>See delivery details after the clinic accepts</span></li>
        </ul>
      </aside>

      <div className="auth-panel">
        <div className="auth-tabs" role="tablist" aria-label="Account">
          <Link role="tab" aria-selected={login} className={login ? 'is-active' : ''} href={'/login?next=' + nextQuery}>Sign in</Link>
          <Link role="tab" aria-selected={!login} className={!login ? 'is-active' : ''} href={'/account/register?next=' + nextQuery}>Create account</Link>
        </div>
        <h1>{login ? 'Customer login' : 'Create account'}</h1>
        <p>{login
          ? 'Enter the mobile number and password for your shop account.'
          : 'Register with both your mobile number and email. If you forget your password, we will ask for both — they must match this account.'}</p>
        {(notice || localError) && <p className="auth-alert" role="status">{localError || notice}</p>}

        <form className="auth-form" action={login ? loginCustomer : registerCustomer} onSubmit={checkForm}>
          <input type="hidden" name="next" value={next} />
          {!login && <label className={focused === 'name' ? 'is-focused' : ''}>Full name
            <input name="name" required minLength={2} maxLength={80} autoComplete="name" value={name}
              onFocus={() => setFocused('name')} onBlur={() => setFocused('')}
              onChange={event => { setName(event.target.value); setLocalError(''); }} />
          </label>}

          <label className={(focused === 'phone' ? 'is-focused' : '') + (phone && !phoneReady ? ' is-invalid' : '') + (phoneReady ? ' is-valid' : '')}>
            Mobile number
            <span className="auth-field">
              <Icon name="phone" />
              <input name="phone" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} autoComplete="tel"
                placeholder="10-digit mobile" value={phone}
                onFocus={() => setFocused('phone')} onBlur={() => setFocused('')}
                onChange={event => { setPhone(event.target.value.replace(/\D/g, '').slice(0, 10)); setLocalError(''); }} />
              <em>{phone.length}/10</em>
            </span>
          </label>

          {!login && <label className={(focused === 'email' ? 'is-focused ' : '') + (email && !emailReady ? 'is-invalid' : '') + (emailReady ? ' is-valid' : '')}>Email
            <input name="email" type="email" required maxLength={120} autoComplete="email" value={email}
              onFocus={() => setFocused('email')} onBlur={() => setFocused('')}
              onChange={event => { setEmail(event.target.value); setLocalError(''); }} />
          </label>}

          <label className={(focused === 'password' ? 'is-focused' : '') + (passwordReady ? ' is-valid' : '')}>
            Password
            <span className="auth-field auth-field-password">
              <input type={showPassword ? 'text' : 'password'} name="password" required minLength={login ? 1 : 8} maxLength={72}
                autoComplete={login ? 'current-password' : 'new-password'} value={password}
                onFocus={() => setFocused('password')} onBlur={() => setFocused('')}
                onChange={event => { setPassword(event.target.value); setLocalError(''); }} />
              <button type="button" className="auth-toggle" onClick={() => setShowPassword(value => !value)}>
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </span>
          </label>

          {!login && <div className="auth-strength" aria-hidden="true">
            {[1, 2, 3, 4].map(level => <span key={level} className={strength >= level ? 'is-on' : ''} />)}
            <small>{password ? ['Too short', 'Fair', 'Good', 'Strong', 'Strong'][strength] : 'Use at least 8 characters'}</small>
          </div>}

          {login && <Link className="auth-forgot" href={'/account/forgot?next=' + nextQuery}>Forgot password?</Link>}
          <Submit ready={ready}>{login ? 'Sign in' : 'Create account'}</Submit>
        </form>

        <p className="auth-switch">{login
          ? <>New customer? <Link className="text-link" href={'/account/register?next=' + nextQuery}>Create an account</Link></>
          : <>Already have an account? <Link className="text-link" href={'/login?next=' + nextQuery}>Sign in</Link></>}</p>
        <p className="auth-help">Need help? Call the clinic on <a href="tel:+919044836602">+91 90448 36602</a>.</p>
      </div>
    </div>
  </section>;
}
