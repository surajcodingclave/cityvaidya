import Link from 'next/link';
import { redirect } from 'next/navigation';
import { currentCustomer } from '../lib/customer-auth';
import { database } from '../lib/database';
import AccountBookings from './AccountBookings';
import AccountOrders from './AccountOrders';
import { logoutCustomer } from './actions';
import { isPaidBooking } from '../lib/booking-slot';

export const metadata = { title: 'My account', robots: { index: false, follow: false } };

const notices = {
  placed: 'Your order was sent to the clinic. It stays pending until the clinic accepts it.',
};

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
}

export default async function AccountPage({ searchParams }) {
  const customer = await currentCustomer();
  if (!customer) redirect('/login?next=' + encodeURIComponent('/account'));
  const query = await searchParams;
  const db = await database();
  const [orders, allBookings] = await Promise.all([
    db.collection('orders').find({ customerId: customer._id }).sort({ createdAt: -1 }).limit(50).toArray(),
    db.collection('bookings').find().sort({ createdAt: -1 }).limit(200).toArray(),
  ]);
  const bookings = allBookings.filter(booking => isPaidBooking(booking) && (booking.customerId === customer._id
    || booking.accountPhone === customer.phone
    || (!booking.customerId && booking.phone === customer.phone)));
  const notice = notices[query.notice] || '';

  return <section className="account-dash">
    <div className="shell">
      <header className="account-hero">
        <div className="account-hero-copy">
          <span className="account-avatar" aria-hidden="true">{initials(customer.name)}</span>
          <div>
            <p className="eyebrow">Customer account</p>
            <h1>Hello, {customer.name}</h1>
            <p>Signed in with {customer.phone}. See paid appointments and shop orders here.</p>
          </div>
        </div>
        <div className="account-hero-actions">
          <Link className="button" href="/about-us?book=1">Book appointment</Link>
          <Link className="button button-secondary" href="/shop">Order from shop</Link>
          <form action={logoutCustomer}><button className="button button-secondary" type="submit">Sign out</button></form>
        </div>
      </header>
      {notice && <p className="account-notice" role="status">{notice}</p>}
      <AccountBookings bookings={bookings.map(booking => ({
        id: booking.id,
        consultationType: booking.consultationType,
        date: booking.date,
        timeSlot: booking.timeSlot,
        price: booking.price,
        status: booking.status,
        paymentStatus: booking.paymentStatus,
      }))} />
      <AccountOrders
        selectedId={query.order || ''}
        orders={orders.map(order => ({
          id: order.id,
          product: order.product,
          slug: order.slug,
          quantity: order.quantity,
          total: order.total,
          status: order.status,
          createdAt: order.createdAt,
          name: order.name,
          phone: order.phone,
          email: order.email,
          address: order.address,
          city: order.city,
          pincode: order.pincode,
          notes: order.notes,
        }))}
      />
    </div>
  </section>;
}
