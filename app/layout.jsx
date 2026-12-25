import './globals.css';
import Header from './components/Header';
import Footer from './components/Footer';
import JsonLd from './components/JsonLd';
import Analytics from './components/Analytics';
import { currentCustomer } from './lib/customer-auth';
import { clinicJsonLd, defaultDescription, defaultTitle, getSiteUrl, pageMeta, siteName } from './lib/seo';

export const metadata = {
  metadataBase: new URL(getSiteUrl()),
  icons: { icon: '/brand.webp' },
  ...pageMeta({ title: defaultTitle, description: defaultDescription, path: '/' }),
  title: { default: defaultTitle, template: `%s | ${siteName}` },
  applicationName: siteName,
  authors: [{ name: 'Dr. Sanjay Singh' }],
  category: 'health',
};

export default async function RootLayout({ children }) {
  const customer = await currentCustomer();
  return <html lang="en"><body>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <JsonLd data={clinicJsonLd()} />
    <Analytics />
    <Header customer={customer ? { name: customer.name } : null} />
    <main id="main-content" tabIndex={-1}>{children}</main>
    <Footer />
  </body></html>;
}
