'use client';

import Link from 'next/link';
import { address, email, phone, whatsapp } from '../clinic';
import { homeNavigation } from '../home-content';
import ClinicMap from './ClinicMap';
import FooterSocialLinks from './FooterSocialLinks';
import { WhatsAppIcon } from './UI';

export default function HomeFooter() {
  return <footer id="footer" className="site-footer home-footer">
    <div className="shell footer-grid">
      <div>
        <h2>About Us</h2>
        <p>Dr. Sanjay Singh is an Ayurvedic Consultant and health professional in India.</p>
        <Link href="/privacy-policy" prefetch={false}>Privacy Policy</Link>
        <Link href="/refund_returns" prefetch={false}>Return and Refund Policy</Link>
        <FooterSocialLinks />
      </div>
      <div>
        <h2>Contact Us</h2>
        <a href={`tel:${phone}`}>+91-90448-36602</a>
        <p>{address}</p>
        <a href={`mailto:${email}`}>{email}</a>
      </div>
      <div><h2>Quick Links</h2>{homeNavigation.map(([label, href]) => <Link key={href} href={href} prefetch={false}>{label}</Link>)}</div>
      <div className="footer-map-column">
        <h2>Find the clinic</h2>
        <ClinicMap />
      </div>
    </div>
    <div className="shell footer-bottom">© City Vaidya Clinic. All rights reserved.</div>
    <a className="home-whatsapp" aria-label="WhatsApp par chat karein" href={whatsapp('Hi, Welcome to City Vaidya Clinic. Mujhe consultation chahiye.')} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /></a>
  </footer>;
}
