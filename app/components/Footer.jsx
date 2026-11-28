'use client';

import { usePathname } from 'next/navigation';
import HomeFooter from './HomeFooter';
import ClinicMap from './ClinicMap';
import FooterSocialLinks from './FooterSocialLinks';
import Link from 'next/link';
import { address, email, maps, navigation, phone, phoneLabel, whatsapp } from '../clinic';
import { Brand, WhatsAppIcon } from './UI';

export default function Footer() {
  const pathname = usePathname();
  if (['/', '/about-us', '/services', '/gallery'].includes(pathname)) return <HomeFooter />;
  return <footer id="footer" className="site-footer">
    <div className="shell footer-grid">
      <div><Brand /><p>Traditional Ayurvedic consultations in Kanpur since 2020.</p><FooterSocialLinks /></div>
      <div><h2>Explore</h2>{navigation.map(([name, href]) => <Link key={href} href={href}>{name}</Link>)}</div>
      <div className="footer-map-column"><h2>Visit the clinic</h2><a href={maps}>{address}</a><a href={`tel:${phone}`}>{phoneLabel}</a><a href={`mailto:${email}`}>{email}</a><ClinicMap /></div>
      <div><h2>Information</h2><Link href="/privacy-policy">Privacy policy</Link><Link href="/refund_returns">Refund and returns</Link><a href={whatsapp()}><WhatsAppIcon /> Chat on WhatsApp</a></div>
    </div>
    <div className="shell footer-bottom">© {new Date().getFullYear()} City Vaidya Clinic</div>
  </footer>;
}

