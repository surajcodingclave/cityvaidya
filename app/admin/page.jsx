import { isAdmin } from '../lib/admin-auth';
import { database, databaseMode } from '../lib/database';
import { defaultPrices, getPrices } from '../lib/site-content';
import { conditions } from '../clinic';
import { conditionSlug } from '../services/condition-slug';
import AdminDashboard from './AdminDashboard';
import { isPaidBooking } from '../lib/booking-slot';
import AdminLogin from './AdminLogin';

export const metadata = { title: 'Clinic Admin', robots: { index: false, follow: false } };

const notices = {
  login: 'Incorrect username or password.',
  locked: 'Too many sign-in attempts. Wait 15 minutes and try again.',
  saved: 'Changes saved.',
  resetCode: 'Share this 6-digit code with the customer only after you verify their identity on a call or WhatsApp.',
  upload: 'Upload a JPEG, PNG, WebP, or AVIF image up to 4 MB.',
  invalid: 'Check the fields and try again.',
  exists: 'A service with that name already exists.',
  database: 'Database unavailable. Try again shortly.',
  cloudinarySetup: 'Configure CLOUDINARY_URL on the server to upload images.',
  cloudinaryUpload: 'Cloudinary could not upload the image. Check the server configuration and try again.',
};

const imageTypes = 'image/jpeg,image/png,image/webp,image/avif';
const sections = new Set(['overview', 'bookings', 'orders', 'charges', 'gallery', 'services', 'accounts']);

function plain(value) {
  return JSON.parse(JSON.stringify(value));
}

export default async function AdminPage({ searchParams }) {
  const query = await searchParams;
  const notice = Object.hasOwn(notices, query.notice) ? notices[query.notice] : '';
  if (!await isAdmin()) return <AdminLogin notice={notice} />;

  let db;
  try {
    db = await database();
  } catch {
    return <section className="section shell clinic-admin">
      <div className="form-card">
        <h1>MongoDB not connected</h1>
        <p>The MongoDB URL is set, but the live server could not reach the cluster. In Atlas open Network Access, allow access from anywhere (0.0.0.0/0), confirm the database user password, then redeploy on Vercel.</p>
      </div>
    </section>;
  }
  const localStore = await databaseMode() === 'local';
  const [prices, bookings, gallery, services, orders, customers] = await Promise.all([
    getPrices(db),
    db.collection('bookings').find().sort({ createdAt: -1 }).limit(200).toArray(),
    db.collection('gallery').find().sort({ _id: -1 }).limit(60).toArray(),
    db.collection('services').find({ description: { $exists: true } }).sort({ name: 1 }).limit(200).toArray(),
    db.collection('orders').find().sort({ createdAt: -1 }).limit(200).toArray(),
    db.collection('customers').find().sort({ resetRequestedAt: -1 }).limit(200).toArray(),
  ]);
  const now = Date.now();
  const resets = customers.filter(customer => customer.resetRequestedAt).map(customer => ({
    id: String(customer._id),
    name: customer.name,
    phone: customer.phone,
    requestedAt: customer.resetRequestedAt,
    code: customer.resetExpires && Date.parse(customer.resetExpires) > now ? customer.resetCode || '' : '',
    expiresAt: customer.resetExpires && Date.parse(customer.resetExpires) > now ? customer.resetExpires : '',
  }));

  return <AdminDashboard
    notice={notice}
    imageTypes={imageTypes}
    localStore={localStore}
    initialSection={sections.has(query.section) ? query.section : 'overview'}
    conditions={conditions.map(name => ({ name, slug: conditionSlug(name) }))}
    data={plain({
      prices: { ...defaultPrices, ...prices },
      bookings: bookings.filter(isPaidBooking),
      orders,
      resets,
      gallery: gallery.map(photo => ({ id: String(photo._id), image: photo.image, alt: photo.alt })),
      services: services.map(service => ({ slug: String(service._id), name: service.name, description: service.description, image: service.image })),
    })}
  />;
}
