'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useState } from 'react';
import { formatPrice, products } from '../clinic';

const filters = [
  ['all', 'All'],
  ['pending', 'Pending'],
  ['accepted', 'Accepted'],
  ['rejected', 'Closed'],
];

function statusLabel(status) {
  if (status === 'accepted') return 'Accepted';
  if (status === 'rejected') return 'Not accepted';
  return 'Pending';
}

function productImage(slug) {
  return products.find(item => item.slug === slug)?.image;
}

function placedOn(value) {
  return new Date(value).toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function deliveryPlace(order) {
  const address = order.address || '';
  const city = order.city || '';
  const pin = order.pincode || '';
  const cityAlreadyShown = city && address.toLowerCase().includes(city.toLowerCase());
  return [address, cityAlreadyShown ? '' : city, pin].filter(Boolean).join(', ');
}

export default function AccountOrders({ orders, selectedId }) {
  const [filter, setFilter] = useState('all');
  const [activeId, setActiveId] = useState(selectedId);
  const counts = useMemo(() => ({
    all: orders.length,
    pending: orders.filter(order => order.status === 'pending').length,
    accepted: orders.filter(order => order.status === 'accepted').length,
    rejected: orders.filter(order => order.status === 'rejected').length,
  }), [orders]);
  const visible = useMemo(
    () => orders.filter(order => filter === 'all' || order.status === filter),
    [orders, filter],
  );
  const selected = visible.find(order => order.id === activeId) || visible[0];
  const image = selected ? productImage(selected.slug) : '';

  function choose(id) {
    setActiveId(id);
    const url = new URL(window.location.href);
    url.searchParams.set('order', id);
    url.searchParams.delete('notice');
    window.history.replaceState(null, '', url);
  }

  function applyFilter(next) {
    setFilter(next);
    const nextVisible = orders.filter(order => next === 'all' || order.status === next);
    if (!nextVisible.some(order => order.id === activeId) && nextVisible[0]) {
      choose(nextVisible[0].id);
    }
  }

  return <>
    <div className="account-stats">
      {filters.map(([id, label]) =>
        <button key={id} type="button" className={filter === id ? 'is-active' : ''} onClick={() => applyFilter(id)}>
          <strong>{counts[id]}</strong>
          <span>{id === 'all' ? 'Total orders' : label}</span>
        </button>)}
    </div>

    <div className="account-board">
      <section className="account-panel">
        <div className="account-panel-head">
          <h2>Your orders</h2>
          <div className="account-filters" role="tablist" aria-label="Order status">
            {filters.map(([id, label]) =>
              <button key={id} type="button" role="tab" aria-selected={filter === id} className={filter === id ? 'is-active' : ''} onClick={() => applyFilter(id)}>{label}</button>)}
          </div>
        </div>
        {visible.length ? <ul className="account-order-list">
          {visible.map(order => {
            const photo = productImage(order.slug);
            return <li key={order.id}>
              <button type="button" aria-current={selected?.id === order.id ? 'true' : undefined} onClick={() => choose(order.id)}>
                {photo && <Image src={`/products/${photo}.jpg`} alt={order.product} width={72} height={72} />}
                <span>
                  <strong>{order.product}</strong>
                  <small>{order.id} · Qty {order.quantity}</small>
                  <small>{placedOn(order.createdAt)}</small>
                </span>
                <em className={'order-status is-' + order.status}>{statusLabel(order.status)}</em>
              </button>
            </li>;
          })}
        </ul> : <p className="account-empty">{orders.length ? 'No orders match this filter.' : <>You have not placed an order yet. <Link className="text-link" href="/shop">Browse the shop</Link>.</>}</p>}
        <p className="account-panel-foot">Need another kit? <Link className="text-link" href="/shop">Continue shopping</Link></p>
      </section>

      <article className="account-panel account-detail">
        <h2>Order details</h2>
        {selected ? <>
          <div className="account-detail-top">
            {image && <Image src={`/products/${image}.jpg`} alt={selected.product} width={120} height={120} />}
            <div>
              <p className={'order-status is-' + selected.status}>{statusLabel(selected.status)}</p>
              <h3>{selected.product}</h3>
              <p>Quantity {selected.quantity} · {formatPrice(selected.total)}</p>
            </div>
          </div>
          <ol className="account-steps">
            <li className="is-done"><b>1</b><span>Order placed</span></li>
            <li className={selected.status === 'pending' ? 'is-current' : 'is-done'}><b>2</b><span>Clinic review</span></li>
            <li className={selected.status === 'accepted' ? 'is-done' : selected.status === 'rejected' ? 'is-closed' : ''}>
              <b>3</b><span>{selected.status === 'rejected' ? 'Not accepted' : 'Accepted'}</span>
            </li>
          </ol>
          <dl className="account-meta">
            <div><dt>Reference</dt><dd>{selected.id}</dd></div>
            <div><dt>Placed</dt><dd>{placedOn(selected.createdAt)}</dd></div>
            <div><dt>Amount</dt><dd>{formatPrice(selected.total)}</dd></div>
          </dl>
          {selected.status === 'accepted' ? <div className="account-delivery">
            <h3>Accepted by the clinic</h3>
            <p>Keep these delivery details for your records.</p>
            <dl>
              <div><dt>Name</dt><dd>{selected.name}</dd></div>
              <div><dt>Phone</dt><dd>{selected.phone}</dd></div>
              {selected.email ? <div><dt>Email</dt><dd>{selected.email}</dd></div> : null}
              <div><dt>Address</dt><dd>{deliveryPlace(selected)}</dd></div>
              {selected.notes ? <div><dt>Note</dt><dd>{selected.notes}</dd></div> : null}
            </dl>
          </div> : selected.status === 'rejected'
            ? <p className="account-wait">The clinic could not accept this order. Contact the clinic if you want to place it again.</p>
            : <p className="account-wait">The clinic is reviewing this order. Delivery details will appear here after it is accepted.</p>}
        </> : <p className="account-empty">Select an order to see its status.</p>}
      </article>
    </div>
  </>;
}
