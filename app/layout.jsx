import './globals.css';
import Header from './components/Header';
import Footer from './components/Footer';
import { currentCustomer } from './lib/customer-auth';

export const metadata = {
  icons: { icon: '/brand.webp' },
  title: { default: 'City Vaidya Clinic | Ayurvedic Consultation in Kanpur', template: '%s | City Vaidya Clinic' },
  description: 'City Vaidya Clinic in Kanpur offers Ayurvedic consultations with Dr. Sanjay Singh in person, by video and by phone.',
};

export default async function RootLayout({ children }) {
  const customer = await currentCustomer();
  return <html lang="en"><body>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Header customer={customer ? { name: customer.name } : null} />
    <main id="main-content" tabIndex={-1}>{children}</main>
    <Footer />
  </body></html>;
}
