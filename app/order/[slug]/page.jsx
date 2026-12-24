import { notFound, redirect } from 'next/navigation';
import { formatPrice, products } from '../../clinic';
import { currentCustomer } from '../../lib/customer-auth';
import { placeOrder } from '../../account/actions';

export const metadata = { title: 'Place order', robots: { index: false, follow: false } };

export default async function OrderPage({ params, searchParams }) {
  const { slug } = await params;
  const product = products.find(item => item.slug === slug);
  if (!product) notFound();
  const customer = await currentCustomer();
  if (!customer) redirect('/login?next=' + encodeURIComponent('/order/' + slug));
  const query = await searchParams;

  return <section className="section shell">
    <div className="form-card account-card">
      <p className="eyebrow">{product.category}</p>
      <h1>Order {product.name}</h1>
      <p>{formatPrice(product.price)} each. The clinic reviews the order before it is accepted.</p>
      {query.notice === 'invalid' && <p className="clinic-admin-notice" role="status">Check your name, 10-digit mobile, address, city and 6-digit PIN code.</p>}
      <form className="form" action={placeOrder}>
        <input type="hidden" name="slug" value={product.slug} />
        <label>Full name<input name="name" required minLength={2} maxLength={80} defaultValue={customer.name} /></label>
        <label>Mobile number<input name="phone" required inputMode="numeric" pattern="[0-9]{10}" maxLength={10} defaultValue={customer.phone} /></label>
        <label className="full">Email <span className="optional">(optional)</span><input name="email" type="email" maxLength={120} defaultValue={customer.email || ''} /></label>
        <label>Quantity
          <select name="quantity" defaultValue="1">{[1, 2, 3, 4, 5].map(count => <option key={count} value={count}>{count}</option>)}</select>
        </label>
        <label>PIN code<input name="pincode" required inputMode="numeric" pattern="[0-9]{6}" maxLength={6} defaultValue={customer.pincode || ''} /></label>
        <label className="full">Delivery address<textarea name="address" required minLength={8} maxLength={240} defaultValue={customer.address || ''} /></label>
        <label>City<input name="city" required minLength={2} maxLength={60} defaultValue={customer.city || ''} /></label>
        <label>Note for the clinic <span className="optional">(optional)</span><input name="notes" maxLength={500} /></label>
        <div className="full"><button className="button" type="submit">Send order</button></div>
      </form>
    </div>
  </section>;
}
