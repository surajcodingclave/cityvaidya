import { isAdmin } from '../lib/admin-auth';
import Image from 'next/image';
import { database } from '../lib/database';
import { defaultPrices, getPrices } from '../lib/site-content';
import { conditions } from '../clinic';
import { conditionSlug } from '../services/condition-slug';
import { addGallery, addService, login, logout, removeGallery, updatePrices, updateServiceImage } from './actions';

export const metadata = { title: 'Clinic Admin', robots: { index: false, follow: false } };

const notices = {
  login: 'Incorrect password or admin access has not been configured.',
  saved: 'Changes saved.',
  upload: 'Upload a JPEG, PNG, WebP, or AVIF image up to 4 MB.',
  invalid: 'Check the fields and try again.',
  exists: 'A service with that name already exists.',
  database: 'Database unavailable. Try again shortly.',
  cloudinarySetup: 'Configure CLOUDINARY_URL on the server to upload images.',
  cloudinaryUpload: 'Cloudinary could not upload the image. Check the server configuration and try again.',
};

const imageTypes = 'image/jpeg,image/png,image/webp,image/avif';

export default async function AdminPage({ searchParams }) {
  const query = await searchParams;
  const notice = Object.hasOwn(notices, query.notice) ? notices[query.notice] : '';
  if (!await isAdmin()) return <section className="section shell clinic-admin">
    <h1>Clinic Admin</h1>
    {notice && <p role="status">{notice}</p>}
    <form action={login}>
      <label>Admin password <input type="password" name="password" required autoComplete="current-password" /></label>
      <button className="button" type="submit">Sign in</button>
    </form>
  </section>;

  const page = Math.min(10_000, Math.max(1, Number.parseInt(query.page, 10) || 1));
  let data;
  try {
    const db = await database();
    const bookings = db.collection('bookings');
    const [prices, total, rows, gallery, services] = await Promise.all([
      getPrices(db),
      bookings.countDocuments(),
      bookings.find().sort({ createdAt: -1 }).skip((page - 1) * 25).limit(25).toArray(),
      db.collection('gallery').find().sort({ _id: -1 }).limit(60).toArray(),
      db.collection('services').find({ description: { $exists: true } }).sort({ name: 1 }).limit(200).toArray(),
    ]);
    data = { prices, total, rows, gallery, services };
  } catch {
    return <section className="section shell clinic-admin"><h1>Clinic Admin</h1><p>MongoDB is unavailable.</p><form action={logout}><button className="button">Sign out</button></form></section>;
  }

  return <section className="section shell clinic-admin">
    <header><h1>Clinic Admin</h1><form action={logout}><button type="submit" className="button button-secondary">Sign out</button></form></header>
    {notice && <p role="status">{notice}</p>}
    <section className="form-card">
      <h2>Total bookings · {data.total}</h2>
      <div className="clinic-admin-table">
        <table>
          <thead><tr>{['Patient', 'Consultation', 'Appointment (IST)', 'Test amount', 'Reference', 'WhatsApp'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{data.rows.map(booking => <tr key={booking.id}>
            <td>{booking.name}<br />{booking.phone}</td>
            <td>{booking.consultationType}{booking.concern && <><br />{booking.concern}</>}{booking.message && <><br />{booking.message}</>}</td>
            <td>{booking.date}<br />{booking.timeSlot}</td>
            <td>₹{booking.price}<br />Test only</td><td>{booking.id}</td><td>{booking.notification}</td>
          </tr>)}</tbody>
        </table>
      </div>
      {!data.rows.length && <p>No bookings on this page.</p>}
      {page > 1 && <a href={'/admin?page=' + (page - 1)}>Previous bookings</a>}{' '}
      {page * 25 < data.total && <a href={'/admin?page=' + (page + 1)}>Next bookings</a>}
    </section>
    <div className="clinic-admin-grid">
      <section className="form-card">
        <h2>Consultation charges</h2>
        <form action={updatePrices}>
          {Object.entries({ audio: 'Audio call (₹)', video: 'Video call (₹)', opd: 'Clinic OPD (₹)' }).map(([id, label]) =>
            <label key={id}>{label}<input type="number" name={id} min="1" max="100000" defaultValue={data.prices[id] ?? defaultPrices[id]} required /></label>)}
          <button type="submit" className="button">Save charges</button>
        </form>
      </section>
      <section className="form-card">
        <h2>Add gallery photo</h2>
        <form action={addGallery}>
          <label>Image description<input name="alt" maxLength={160} required /></label>
          <label>Photo (up to 4 MB)<input type="file" name="image" accept={imageTypes} required /></label>
          <button type="submit" className="button">Upload photo</button>
        </form>
        {data.gallery.map(photo => <form key={String(photo._id)} action={removeGallery} className="clinic-admin-photo">
          <Image src={photo.image} width={72} height={54} alt={photo.alt} />
          <span>{photo.alt}</span><input type="hidden" name="id" value={String(photo._id)} />
          <button type="submit" className="button button-secondary">Remove</button>
        </form>)}
      </section>
      <section className="form-card">
        <h2>Add service</h2>
        <form action={addService}>
          <label>Service name<input name="name" maxLength={90} required /></label>
          <label>Description<textarea name="description" maxLength={1500} required /></label>
          <label>Service photo (up to 4 MB)<input type="file" name="image" accept={imageTypes} required /></label>
          <button type="submit" className="button">Publish service</button>
        </form>
      </section>
      <section className="form-card">
        <h2>Replace service photo</h2>
        <form action={updateServiceImage}>
          <label>Service<select name="slug" required>
            {conditions.map(name => <option key={name} value={conditionSlug(name)}>{name}</option>)}
            {data.services.map(service => <option key={service._id} value={service._id}>{service.name}</option>)}
          </select></label>
          <label>New photo (up to 4 MB)<input type="file" name="image" accept={imageTypes} required /></label>
          <button type="submit" className="button">Update photo</button>
        </form>
      </section>
    </div>
  </section>;
}
