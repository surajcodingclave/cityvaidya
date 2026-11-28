'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { maps, navigation, phone, phoneLabel, whatsapp } from '../clinic';
import { homeNavigation } from '../home-content';
import { Brand, Icon } from './UI';

export default function Header() {
  const pathname = usePathname();
  const showClinicTagline = ['/about-us', '/services', '/gallery', '/shop'].includes(pathname)
    || pathname.startsWith('/product/');
  const useClinicHeader = pathname === '/' || showClinicTagline;
  const [openedOn, setOpenedOn] = useState(null);
  const menuButton = useRef(null);
  const open = openedOn === pathname;
  const phoneHref = `tel:${phone}`;
  const menu = useClinicHeader ? homeNavigation : navigation;
  const headerSocials = [
    ['LinkedIn', 'linkedin', 'https://www.linkedin.com/search/results/companies/?keywords=City%20Vaidya%20Clinic'],
    ['YouTube', 'youtube', 'https://www.youtube.com/@user-oh3tk1bm7y'],
    ['Instagram', 'instagram', 'https://www.instagram.com/drsanjaysingh77/'],
    ['WhatsApp', 'whatsapp', whatsapp()],
  ];

  return <>
    {useClinicHeader ? <div className={showClinicTagline ? 'utility clinic-utility' : 'utility home-utility'}><div className="shell">
      {showClinicTagline && <span>Authentic effective Ayurvedic Medicines- City Vaidya Clinic.</span>}
      <a href={phoneHref}>To Book an appointment call us on: +91-90448-36602</a>
    </div></div> : <div className="utility"><div className="shell">
      <a href={maps}><Icon name="pin" /> IIT Gate, Kanpur</a><a href={phoneHref}><Icon name="phone" /> {phoneLabel}</a>
    </div></div>}
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && open) {
        setOpenedOn(null);
        menuButton.current?.focus();
      }
    }}>
      <div className="shell nav-row">
        {useClinicHeader ? <Link className="brand home-brand" href="/">
          <Image src="/home/logo.webp" alt="" width={64} height={43} loading="eager" />
          <span><strong>City Vaidya Clinic</strong><small>Since 2020</small></span>
        </Link> : <Brand />}
        <button ref={menuButton} className="menu-toggle icon-button" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpenedOn(open ? null : pathname)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <nav id="primary-nav" aria-label="Main navigation" className={open ? 'navigation is-open' : 'navigation'}>
          {menu.map(([label, href]) => <Link key={href} href={href} aria-current={(pathname === href || (href === '/shop' && pathname.startsWith('/product/'))) ? 'page' : undefined} onClick={() => setOpenedOn(null)}>{label}</Link>)}
          <div className="header-social" aria-label="Connect with City Vaidya Clinic">
            {headerSocials.map(([label, icon, href]) => <a key={label} href={href} aria-label={label} title={label} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href={`/social-icons.svg#${icon}`} /></svg>
            </a>)}
          </div>
        </nav>
      </div>
    </header>
  </>;
}
