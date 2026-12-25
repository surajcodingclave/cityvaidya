'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { useFormStatus } from 'react-dom';
import { addGallery, addService, approvePasswordReset, deleteBooking, logout, removeGallery, updateOrderStatus, updatePrices, updateService, updateServiceImage } from './actions';

const nav = [
  ['overview', 'Overview', 'Clinic summary'],
  ['bookings', 'Bookings', 'Appointments'],
  ['orders', 'Orders', 'Shop requests'],
  ['charges', 'Charges', 'Consultation fees'],
  ['gallery', 'Gallery', 'Clinic photos'],
  ['services', 'Services', 'Treatments'],
  ['accounts', 'Accounts', 'Password resets'],
];

const servicePanels = [
  ['add', 'Add service'],
  ['edit', 'Edit service'],
  ['photo', 'Service photo'],
];

function SubmitButton({ children, className = 'button' }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending}>{pending ? 'Please wait…' : children}</button>;
}

function PhotoField({ label, name = 'image', accept }) {
  const [preview, setPreview] = useState('');
  return <label>{label}
    <input type="file" name={name} accept={accept} required onChange={event => {
      const file = event.target.files?.[0];
      setPreview(file ? URL.createObjectURL(file) : '');
    }} />
    {preview && <img className="clinic-admin-preview" src={preview} alt="Selected photo preview" />}
  </label>;
}

function SectionField({ section }) {
  return <input type="hidden" name="section" value={section} />;
}

export default function AdminDashboard({ data, notice, imageTypes, conditions, localStore, initialSection = 'overview' }) {
  const [tab, setTab] = useState(initialSection);
  const [servicePanel, setServicePanel] = useState('add');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNotice, setShowNotice] = useState(Boolean(notice));
  const [search, setSearch] = useState('');
  const [type, setType] = useState('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatus, setOrderStatus] = useState('all');
  const [openOrder, setOpenOrder] = useState('');
  const [confirmId, setConfirmId] = useState('');
  const [openBooking, setOpenBooking] = useState('');
  const [prices, setPrices] = useState(data.prices);
  const [serviceSlug, setServiceSlug] = useState(data.services[0]?.slug || '');
  const selectedService = data.services.find(service => service.slug === serviceSlug) || data.services[0];
  const current = nav.find(([id]) => id === tab) || nav[0];

  const bookings = useMemo(() => data.bookings.filter(booking => {
    const haystack = [booking.name, booking.phone, booking.id, booking.consultationType, booking.concern, booking.date].join(' ').toLowerCase();
    const matchesSearch = haystack.includes(search.trim().toLowerCase());
    const matchesType = type === 'all' || booking.planId === type;
    return matchesSearch && matchesType;
  }), [data.bookings, search, type]);

  const orders = useMemo(() => (data.orders || []).filter(order => {
    const haystack = [order.name, order.phone, order.id, order.product, order.city, order.status].join(' ').toLowerCase();
    return haystack.includes(orderSearch.trim().toLowerCase()) && (orderStatus === 'all' || order.status === orderStatus);
  }), [data.orders, orderSearch, orderStatus]);
  const pendingOrders = (data.orders || []).filter(order => order.status === 'pending').length;
  const resets = data.resets || [];

  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('section', tab);
    if (tab !== initialSection) url.searchParams.delete('notice');
    window.history.replaceState({}, '', url);
  }, [tab]);

  function openSection(id, panel) {
    setTab(id);
    if (panel) setServicePanel(panel);
    setMenuOpen(false);
    setConfirmId('');
    if (id !== tab) setShowNotice(false);
  }

  return <section className={'clinic-admin-app' + (menuOpen ? ' is-menu-open' : '')}>
    <button type="button" className="clinic-admin-backdrop" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
    <aside className="clinic-admin-side">
      <div className="clinic-admin-side-brand">
        <p className="eyebrow">City Vaidya Clinic</p>
        <strong>Clinic Admin</strong>
      </div>
      <nav aria-label="Admin sections">
        {nav.map(([id, label, hint]) => <div key={id} className="clinic-admin-side-group">
          <button type="button" className={tab === id ? 'is-active' : ''} onClick={() => openSection(id)}>
            <span>{label}</span>
            <small>{hint}</small>
            {id === 'bookings' && <em>{data.bookings.length}</em>}
            {id === 'orders' && <em>{pendingOrders}</em>}
            {id === 'gallery' && <em>{data.gallery.length}</em>}
            {id === 'services' && <em>{data.services.length}</em>}
            {id === 'accounts' && <em>{resets.length}</em>}
          </button>
          {id === 'services' && tab === 'services' && <div className="clinic-admin-side-sub">
            {servicePanels.map(([panel, label]) =>
              <button key={panel} type="button" className={servicePanel === panel ? 'is-active' : ''} onClick={() => openSection('services', panel)}>{label}</button>)}
          </div>}
        </div>)}
      </nav>
      <form action={logout}><SubmitButton className="button button-secondary">Sign out</SubmitButton></form>
    </aside>

    <div className="clinic-admin-main">
      <header>
        <button type="button" className="button button-secondary clinic-admin-menu" onClick={() => setMenuOpen(value => !value)}>
          {menuOpen ? 'Close admin menu' : 'Admin menu'}
        </button>
        <div>
          <p className="eyebrow">{current[2]}</p>
          <h1>{current[1]}</h1>
        </div>
      </header>
      {localStore && <p className="clinic-admin-banner">The clinic database is offline, so this panel is using local storage on this computer.</p>}
      {showNotice && notice && <p className="clinic-admin-notice" role="status">{notice}</p>}

      {tab === 'overview' && <>
        <div className="clinic-admin-stats">
          <button type="button" onClick={() => openSection('bookings')}><strong>{data.bookings.length}</strong><span>Bookings</span></button>
          <button type="button" onClick={() => openSection('orders')}><strong>{pendingOrders}</strong><span>Pending orders</span></button>
          <button type="button" onClick={() => openSection('gallery')}><strong>{data.gallery.length}</strong><span>Gallery photos</span></button>
          <button type="button" onClick={() => openSection('services')}><strong>{data.services.length}</strong><span>Custom services</span></button>
          <button type="button" onClick={() => openSection('charges')}><strong>₹{prices.opd}</strong><span>OPD charge</span></button>
        </div>
        <div className="clinic-admin-grid">
          <section className="form-card">
            <h2>Today’s clinic desk</h2>
            <p>Use the left menu to open bookings, shop orders, charges, gallery photos, services, or password-reset requests.</p>
            <div className="clinic-admin-actions">
              <button type="button" className="button" onClick={() => openSection('orders')}>Open orders</button>
              <button type="button" className="button button-secondary" onClick={() => openSection('bookings')}>Open bookings</button>
            </div>
          </section>
          <section className="form-card">
            <h2>Latest booking</h2>
            {data.bookings[0]
              ? <p>{data.bookings[0].name} · {data.bookings[0].consultationType}<br />{data.bookings[0].date} · {data.bookings[0].timeSlot}</p>
              : <p>No bookings yet.</p>}
          </section>
        </div>
      </>}

      {tab === 'bookings' && <section className="form-card">
        <h2>Bookings</h2>
        <div className="clinic-admin-toolbar">
          <label>Search
            <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, phone, reference or date" />
          </label>
          <label>Consultation
            <select value={type} onChange={event => setType(event.target.value)}>
              <option value="all">All types</option>
              <option value="audio">Audio</option>
              <option value="video">Video</option>
              <option value="opd">OPD</option>
            </select>
          </label>
        </div>
        <div className="clinic-admin-table">
          <table>
            <thead><tr>{['Patient', 'Consultation', 'Appointment (IST)', 'Amount', ''].map(label => <th scope="col" key={label || 'actions'}>{label}</th>)}</tr></thead>
            <tbody>{bookings.map(booking => <BookingRows
              key={booking.id}
              booking={booking}
              open={openBooking === booking.id}
              confirming={confirmId === booking.id}
              onToggle={() => setOpenBooking(current => current === booking.id ? '' : booking.id)}
              onConfirm={() => setConfirmId(booking.id)}
              onCancel={() => setConfirmId('')}
            />)}</tbody>
          </table>
        </div>
        {!bookings.length && <p>No bookings match this search.</p>}
      </section>}

      {tab === 'orders' && <section className="form-card">
        <h2>Shop orders</h2>
        <div className="clinic-admin-toolbar">
          <label>Search
            <input value={orderSearch} onChange={event => setOrderSearch(event.target.value)} placeholder="Name, phone, product or reference" />
          </label>
          <label>Status
            <select value={orderStatus} onChange={event => setOrderStatus(event.target.value)}>
              <option value="all">All orders</option>
              <option value="pending">Pending</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Not accepted</option>
            </select>
          </label>
        </div>
        <div className="clinic-admin-table">
          <table>
            <thead><tr>{['Customer', 'Product', 'Amount', 'Status', ''].map(label => <th scope="col" key={label || 'actions'}>{label}</th>)}</tr></thead>
            <tbody>{orders.map(order => <OrderRows
              key={order.id}
              order={order}
              open={openOrder === order.id}
              onToggle={() => setOpenOrder(current => current === order.id ? '' : order.id)}
            />)}</tbody>
          </table>
        </div>
        {!orders.length && <p>No shop orders match this search.</p>}
      </section>}

      {tab === 'charges' && <section className="form-card">
        <h2>Consultation charges</h2>
        <form action={updatePrices}>
          <SectionField section="charges" />
          {[['audio', 'Audio call (₹)'], ['video', 'Video call (₹)'], ['opd', 'Clinic OPD (₹)']].map(([id, label]) =>
            <label key={id}>{label}
              <input type="number" name={id} min="1" max="100000" value={prices[id]} required
                onChange={event => setPrices(current => ({ ...current, [id]: Number(event.target.value) }))} />
            </label>)}
          <p>Patients will see Audio ₹{prices.audio}, Video ₹{prices.video}, OPD ₹{prices.opd}.</p>
          <SubmitButton>Save charges</SubmitButton>
        </form>
      </section>}

      {tab === 'gallery' && <section className="form-card">
        <h2>Gallery</h2>
        <form action={addGallery}>
          <SectionField section="gallery" />
          <label>Image description<input name="alt" maxLength={160} required /></label>
          <PhotoField label="Photo (up to 4 MB)" accept={imageTypes} />
          <SubmitButton>Upload photo</SubmitButton>
        </form>
        <div className="clinic-admin-gallery">
          {data.gallery.map(photo => <form key={photo.id} action={removeGallery} className="clinic-admin-photo">
            <SectionField section="gallery" />
            <Image src={photo.image} width={96} height={72} alt={photo.alt} />
            <span>{photo.alt}</span>
            <input type="hidden" name="id" value={photo.id} />
            <SubmitButton className="button button-secondary">Remove</SubmitButton>
          </form>)}
        </div>
        {!data.gallery.length && <p>No gallery photos yet.</p>}
      </section>}

      {tab === 'services' && <div className="clinic-admin-grid">
        {servicePanel === 'add' && <section className="form-card">
          <h2>Add service</h2>
          <form action={addService}>
            <SectionField section="services" />
            <label>Service name<input name="name" maxLength={90} required /></label>
            <label>Description<textarea name="description" maxLength={1500} required /></label>
            <PhotoField label="Service photo (up to 4 MB)" accept={imageTypes} />
            <SubmitButton>Publish service</SubmitButton>
          </form>
        </section>}
        {servicePanel === 'edit' && <section className="form-card">
          <h2>Edit custom service</h2>
          {selectedService ? <form action={updateService} key={selectedService.slug}>
            <SectionField section="services" />
            <label>Service<select name="slug" required value={selectedService.slug} onChange={event => setServiceSlug(event.target.value)}>
              {data.services.map(service => <option key={service.slug} value={service.slug}>{service.name}</option>)}
            </select></label>
            <label>Service name<input name="name" maxLength={90} defaultValue={selectedService.name} required /></label>
            <label>Description<textarea name="description" maxLength={1500} defaultValue={selectedService.description} required /></label>
            <SubmitButton>Save service</SubmitButton>
          </form> : <p>Add a custom service to edit its text here.</p>}
        </section>}
        {servicePanel === 'photo' && <section className="form-card">
          <h2>Replace service photo</h2>
          <form action={updateServiceImage}>
            <SectionField section="services" />
            <label>Service<select name="slug" required>
              {conditions.map(item => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              {data.services.map(service => <option key={service.slug} value={service.slug}>{service.name}</option>)}
            </select></label>
            <PhotoField label="New photo (up to 4 MB)" accept={imageTypes} />
            <SubmitButton>Update photo</SubmitButton>
          </form>
        </section>}
      </div>}

      {tab === 'accounts' && <section className="form-card">
        <h2>Password reset requests</h2>
        <p>Pehle call ya WhatsApp par patient ki identity verify karo. Code sirf uske baad generate karo — ye 15 minute mein expire ho jata hai.</p>
        {resets.length
          ? <div className="clinic-admin-table">
            <table>
              <thead><tr>{['Customer', 'Requested', 'Code', ''].map(label => <th scope="col" key={label || 'actions'}>{label}</th>)}</tr></thead>
              <tbody>{resets.map(reset => <tr key={reset.id}>
                <td>{reset.name}<br />{reset.phone}</td>
                <td>{new Date(reset.requestedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</td>
                <td>{reset.code
                  ? <><strong>{reset.code}</strong><br />Expires {new Date(reset.expiresAt).toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })}</>
                  : 'Not generated yet'}</td>
                <td>
                  <form action={approvePasswordReset}>
                    <SectionField section="accounts" />
                    <input type="hidden" name="id" value={reset.id} />
                    <SubmitButton>{reset.code ? 'New code' : 'Generate code'}</SubmitButton>
                  </form>
                </td>
              </tr>)}</tbody>
            </table>
          </div>
          : <p>No password reset requests right now.</p>}
      </section>}
    </div>
  </section>;
}

function BookingRows({ booking, open, confirming, onToggle, onConfirm, onCancel }) {
  return <>
    <tr className={open ? 'is-open' : ''}>
      <td>
        <button type="button" className="clinic-admin-link" onClick={onToggle}>{booking.name}</button>
        <br />{booking.phone}
      </td>
      <td>{booking.consultationType}{booking.concern && <><br />{booking.concern}</>}</td>
      <td>{booking.date}<br />{booking.timeSlot}</td>
      <td>₹{booking.price}</td>
      <td>
        {confirming
          ? <form action={deleteBooking} className="clinic-admin-inline">
            <SectionField section="bookings" />
            <input type="hidden" name="id" value={booking.id} />
            <SubmitButton className="button">Confirm delete</SubmitButton>
            <button type="button" className="button button-secondary" onClick={onCancel}>Cancel</button>
          </form>
          : <div className="clinic-admin-inline">
            <button type="button" className="button button-secondary" onClick={onToggle}>{open ? 'Hide' : 'Details'}</button>
            <button type="button" className="button button-secondary" onClick={onConfirm}>Delete</button>
          </div>}
      </td>
    </tr>
    {open && <tr className="clinic-admin-detail">
      <td colSpan={5}>
        <p><strong>Reference:</strong> {booking.id}</p>
        <p><strong>Payment:</strong> {booking.paymentStatus === 'paid' || booking.status === 'paid' || booking.status === 'test' ? 'Done' : 'Pending'}{booking.paymentMethod ? ' · ' + booking.paymentMethod : ''}</p>
        {booking.paymentId && <p><strong>Payment ID:</strong> {booking.paymentId}</p>}
        {booking.accountPhone && <p><strong>Account phone:</strong> {booking.accountPhone}</p>}
        <p><strong>WhatsApp:</strong> {booking.notification || '—'}</p>
        {booking.message && <p><strong>Message:</strong> {booking.message}</p>}
      </td>
    </tr>}
  </>;
}

function OrderRows({ order, open, onToggle }) {
  return <>
    <tr className={open ? 'is-open' : ''}>
      <td>
        <button type="button" className="clinic-admin-link" onClick={onToggle}>{order.name}</button>
        <br />{order.phone}
      </td>
      <td>{order.product}<br />Qty {order.quantity}</td>
      <td>₹{order.total}</td>
      <td><span className={'order-status is-' + order.status}>{order.status === 'accepted' ? 'Accepted' : order.status === 'rejected' ? 'Not accepted' : 'Pending'}</span></td>
      <td>
        <div className="clinic-admin-inline">
          <button type="button" className="button button-secondary" onClick={onToggle}>{open ? 'Hide' : 'Details'}</button>
          {order.status === 'pending' && <>
            <form action={updateOrderStatus}>
              <SectionField section="orders" />
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="status" value="accepted" />
              <SubmitButton>Accept</SubmitButton>
            </form>
            <form action={updateOrderStatus}>
              <SectionField section="orders" />
              <input type="hidden" name="id" value={order.id} />
              <input type="hidden" name="status" value="rejected" />
              <SubmitButton className="button button-secondary">Reject</SubmitButton>
            </form>
          </>}
        </div>
      </td>
    </tr>
    {open && <tr className="clinic-admin-detail">
      <td colSpan={5}>
        <p><strong>Reference:</strong> {order.id}</p>
        <p><strong>Email:</strong> {order.email || '—'}</p>
        <p><strong>Address:</strong> {order.address}, {order.city} {order.pincode}</p>
        {order.notes && <p><strong>Note:</strong> {order.notes}</p>}
        <p><strong>Placed:</strong> {new Date(order.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</p>
      </td>
    </tr>}
  </>;
}
