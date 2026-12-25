'use server';

import { randomBytes } from 'node:crypto';
import { redirect } from 'next/navigation';
import { products } from '../clinic';
import { checkPassword, checkResetCode, clearCustomerSession, currentCustomer, hashPassword, setCustomerSession } from '../lib/customer-auth';
import { safeNext } from '../lib/customer-next';
import { database } from '../lib/database';
import { clearLoginFailures, loginBlocked, loginKey, recordLoginFailure } from '../lib/login-limit';

function field(form, name) {
  return String(form.get(name) || '').trim();
}

function normalizeEmail(value) {
  return String(value || '').trim().toLowerCase();
}

function validEmail(email) {
  return email.length >= 6 && email.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function customerFields(form) {
  const name = field(form, 'name');
  const phone = field(form, 'phone');
  const email = normalizeEmail(form.get('email'));
  const password = field(form, 'password');
  const address = field(form, 'address');
  const city = field(form, 'city');
  const pincode = field(form, 'pincode');
  const notes = field(form, 'notes');
  return { name, phone, email, password, address, city, pincode, notes };
}

function validContact({ name, phone, email }, { emailRequired = false } = {}) {
  return name.length >= 2 && name.length <= 80
    && /^\d{10}$/.test(phone)
    && (emailRequired ? validEmail(email) : (!email || validEmail(email)));
}

function forgotUrl(notice, next, phone, email) {
  const params = new URLSearchParams({ notice, next });
  if (phone) params.set('phone', phone);
  if (email) params.set('email', email);
  return '/account/forgot?' + params.toString();
}

function emailsMatch(stored, given) {
  return Boolean(stored) && normalizeEmail(stored) === normalizeEmail(given);
}

export async function registerCustomer(form) {
  const next = safeNext(form.get('next'));
  const details = customerFields(form);
  if (!validContact(details, { emailRequired: true }) || details.password.length < 8 || details.password.length > 72) {
    redirect('/account/register?notice=invalid&next=' + encodeURIComponent(next));
  }
  const db = await database();
  const customers = db.collection('customers');
  if (await customers.findOne({ phone: details.phone }) || await customers.findOne({ email: details.email })) {
    redirect('/login?notice=exists&next=' + encodeURIComponent(next));
  }
  const id = randomBytes(12).toString('hex');
  await customers.insertOne({
    _id: id,
    name: details.name,
    phone: details.phone,
    email: details.email,
    passwordHash: hashPassword(details.password),
    createdAt: new Date().toISOString(),
  });
  await setCustomerSession(id);
  redirect(next);
}

export async function loginCustomer(form) {
  const next = safeNext(form.get('next'));
  const phone = field(form, 'phone');
  const password = field(form, 'password');
  const key = await loginKey('customer');
  if (loginBlocked(key)) redirect('/login?notice=login&next=' + encodeURIComponent(next));
  const customer = /^\d{10}$/.test(phone)
    ? await (await database()).collection('customers').findOne({ phone })
    : null;
  if (!customer || !checkPassword(password, customer.passwordHash)) {
    recordLoginFailure(key);
    redirect('/login?notice=login&next=' + encodeURIComponent(next));
  }
  clearLoginFailures(key);
  await setCustomerSession(customer._id);
  redirect(next);
}

export async function logoutCustomer() {
  await clearCustomerSession();
  redirect('/login');
}

export async function requestPasswordReset(form) {
  const next = safeNext(form.get('next'));
  const phone = field(form, 'phone');
  const email = normalizeEmail(form.get('email'));
  const key = await loginKey('reset-request');
  if (loginBlocked(key) || !/^\d{10}$/.test(phone) || !validEmail(email)) {
    recordLoginFailure(key);
    redirect(forgotUrl('invalid', next, phone, email));
  }
  const customer = await (await database()).collection('customers').findOne({ phone });
  if (customer && emailsMatch(customer.email, email)) {
    await (await database()).collection('customers').updateOne({ _id: customer._id }, {
      $set: {
        resetRequestedAt: new Date().toISOString(),
        resetCodeHash: '',
        resetCode: '',
        resetExpires: '',
      },
    });
  }
  recordLoginFailure(key);
  redirect(forgotUrl('requested', next, phone, email));
}

export async function completePasswordReset(form) {
  const next = safeNext(form.get('next'));
  const phone = field(form, 'phone');
  const email = normalizeEmail(form.get('email'));
  const code = field(form, 'code');
  const password = field(form, 'password');
  const confirm = field(form, 'confirm');
  const key = await loginKey('reset-complete');
  if (loginBlocked(key) || !/^\d{10}$/.test(phone) || !validEmail(email) || !/^\d{6}$/.test(code)
    || password.length < 8 || password.length > 72 || password !== confirm) {
    recordLoginFailure(key);
    redirect(forgotUrl('code', next, phone, email));
  }
  const customers = (await database()).collection('customers');
  const customer = await customers.findOne({ phone });
  const valid = customer
    && emailsMatch(customer.email, email)
    && customer.resetExpires
    && Date.parse(customer.resetExpires) > Date.now()
    && checkResetCode(phone, code, customer.resetCodeHash);
  if (!valid) {
    recordLoginFailure(key);
    redirect(forgotUrl('code', next, phone, email));
  }
  await customers.updateOne({ _id: customer._id }, {
    $set: {
      passwordHash: hashPassword(password),
      resetRequestedAt: '',
      resetCodeHash: '',
      resetCode: '',
      resetExpires: '',
    },
  });
  clearLoginFailures(key);
  redirect('/login?notice=reset&next=' + encodeURIComponent(next));
}

export async function placeOrder(form) {
  const customer = await currentCustomer();
  const slug = field(form, 'slug');
  const product = products.find(item => item.slug === slug);
  if (!customer) redirect('/login?next=' + encodeURIComponent('/order/' + slug));
  const details = customerFields(form);
  const quantity = Number(field(form, 'quantity'));
  if (!product || !validContact(details) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10
    || details.address.length < 8 || details.address.length > 240
    || details.city.length < 2 || details.city.length > 60
    || !/^\d{6}$/.test(details.pincode) || details.notes.length > 500) {
    redirect('/order/' + (product?.slug || '') + '?notice=invalid');
  }
  const db = await database();
  if (details.phone !== customer.phone) {
    const taken = await db.collection('customers').findOne({ phone: details.phone });
    if (taken && taken._id !== customer._id) redirect('/order/' + product.slug + '?notice=invalid');
  }
  const id = 'ORD-' + randomBytes(4).toString('hex').toUpperCase();
  await db.collection('orders').insertOne({
    _id: id,
    id,
    customerId: customer._id,
    name: details.name,
    phone: details.phone,
    email: details.email,
    address: details.address,
    city: details.city,
    pincode: details.pincode,
    notes: details.notes,
    product: product.name,
    slug: product.slug,
    price: product.price,
    quantity,
    total: product.price * quantity,
    status: 'pending',
    createdAt: new Date().toISOString(),
  });
  await db.collection('customers').updateOne({ _id: customer._id }, {
    $set: { name: details.name, phone: details.phone, email: details.email, address: details.address, city: details.city, pincode: details.pincode },
  });
  redirect('/account?notice=placed&order=' + id);
}
