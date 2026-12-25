import Image from 'next/image';
import Link from 'next/link';
import { address, email, phone, phoneLabel, whatsapp } from '../clinic';
import { homeNavigation } from '../home-content';
import ClinicMap from './ClinicMap';
import FooterSocialLinks from './FooterSocialLinks';
import { Icon, WhatsAppIcon } from './UI';

export default function Footer() {
  const chatUrl = whatsapp('Hello City Vaidya Clinic, I would like to book a consultation.');

  return <footer id="footer" className="site-footer">
    <div className="shell footer-grid">
      <div className="footer-brand-column">
        <Link className="brand footer-brand" href="/" prefetch={false}>
          <Image src="/home/logo.webp" alt="City Vaidya Clinic logo" width={64} height={43} />
          <span><strong>City Vaidya Clinic</strong><small>Ayurvedic clinic in Lucknow</small></span>
        </Link>
        <p>Consult Dr. Sanjay Singh by audio call, video call, or in clinic at House No. 252, Sector 9C, Vrindavan Yojna, Lucknow 226029.</p>
        <FooterSocialLinks />
      </div>

      <nav className="footer-navigation" aria-labelledby="footer-navigation-title">
        <h2 id="footer-navigation-title">Explore</h2>
        <ul>{[...homeNavigation, ['Account', '/account']].map(([label, href]) => <li key={href}><Link href={href} prefetch={false}>{label}</Link></li>)}</ul>
      </nav>

      <div className="footer-contact">
        <h2>Contact the clinic</h2>
        <address>
          <a href={`tel:${phone}`}><Icon name="phone" /><span>{phoneLabel}</span></a>
          <a href={`mailto:${email}`}><Icon name="mail" /><span>{email}</span></a>
          <p><Icon name="pin" /><span>{address}</span></p>
        </address>
        <a className="footer-chat" href={chatUrl} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Chat on WhatsApp</a>
      </div>

      <div className="footer-map-column">
        <h2>Find the clinic</h2>
        <ClinicMap />
      </div>
    </div>

    <div className="footer-base">
      <div className="shell footer-bottom">
        <p>© City Vaidya Clinic. All rights reserved.</p>
        <nav aria-label="Legal information">
          <Link href="/privacy-policy" prefetch={false}>Privacy Policy</Link>
          <Link href="/refund_returns" prefetch={false}>Return and Refund Policy</Link>
        </nav>
      </div>
    </div>

    <a className="home-whatsapp" aria-label="Chat with the clinic on WhatsApp" href={chatUrl} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /></a>
  </footer>;
}
