'use server';

import { randomBytes } from 'node:crypto';
import { redirect } from 'next/navigation';
import { products } from '../clinic';
import { checkPassword, clearCustomerSession, currentCustomer, hashPassword, setCustomerSession } from '../lib/customer-auth';
import { safeNext } from '../lib/customer-next';
import { database } from '../lib/database';
import { clearLoginFailures, loginBlocked, loginKey, recordLoginFailure } from '../lib/login-limit';

function field(form, name) {
  return String(form.get(name) || '').trim();
}

function customerFields(form) {
  const name = field(form, 'name');
  const phone = field(form, 'phone');
  const email = field(form, 'email');
  const password = field(form, 'password');
  const address = field(form, 'address');
  const city = field(form, 'city');
  const pincode = field(form, 'pincode');
  const notes = field(form, 'notes');
  return { name, phone, email, password, address, city, pincode, notes };
}

function validContact({ name, phone, email }) {
  return name.length >= 2 && name.length <= 80
    && /^\d{10}$/.test(phone)
    && (!email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
}

export async function registerCustomer(form) {
  const next = safeNext(form.get('next'));
  const details = customerFields(form);
  if (!validContact(details) || details.password.length < 8 || details.password.length > 72) {
    redirect('/account/register?notice=invalid&next=' + encodeURIComponent(next));
  }
  const db = await database();
  const customers = db.collection('customers');
  if (await customers.findOne({ phone: details.phone })) {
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
