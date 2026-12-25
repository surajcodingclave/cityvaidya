'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import { maps, navigation, phone, phoneLabel, whatsapp, youtube } from '../clinic';
import { homeNavigation } from '../home-content';
import { serviceNavigation } from '../services/service-navigation';
import { Brand, Icon } from './UI';

export default function Header({ customer }) {
  const pathname = usePathname();
  const showClinicTagline = ['/about-us', '/services', '/gallery', '/shop'].includes(pathname)
    || pathname.startsWith('/product/') || serviceNavigation.some(([, href]) => pathname === href || pathname.startsWith(href + '/'));
  const useClinicHeader = pathname === '/' || showClinicTagline;
  const useClinicLogo = useClinicHeader || pathname === '/login' || pathname === '/account' || pathname.startsWith('/account/');
  const [openedOn, setOpenedOn] = useState(null);
  const [marqueeLine, setMarqueeLine] = useState(0);
  const menuButton = useRef(null);
  const servicesMenu = useRef(null);
  const open = openedOn === pathname;
  const phoneHref = `tel:${phone}`;
  const menu = useClinicHeader ? homeNavigation : navigation;
  const headerSocials = [
    ['LinkedIn', 'linkedin', 'https://www.linkedin.com/search/results/companies/?keywords=City%20Vaidya%20Clinic'],
    ['YouTube', 'youtube', youtube],
    ['Instagram', 'instagram', 'https://www.instagram.com/drsanjaysingh77/'],
    ['WhatsApp', 'whatsapp', whatsapp()],
  ];

  return <>
    {useClinicHeader ? <div className="utility clinic-utility">
      <div className="utility-marquee">
        <div
          className="utility-marquee-item"
          key={marqueeLine}
          onAnimationEnd={() => setMarqueeLine(current => (current + 1) % 2)}
        >
          {marqueeLine === 0
            ? <span>Authentic effective Ayurvedic Medicines- City Vaidya Clinic.</span>
            : <a href={phoneHref}>To Book an appointment call us on: +91-90448-36602</a>}
        </div>
      </div>
    </div> : <div className="utility"><div className="shell">
      <a href={maps}><Icon name="pin" /> Lucknow</a><a href={phoneHref}><Icon name="phone" /> {phoneLabel}</a>
    </div></div>}
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === 'Escape' && servicesMenu.current?.open) {
        servicesMenu.current.open = false;
        servicesMenu.current.querySelector('summary').focus();
        return;
      }
      if (event.key === 'Escape' && open) {
        setOpenedOn(null);
        menuButton.current?.focus();
      }
    }}>
      <div className="shell nav-row">
        <Brand useClinicLogo={useClinicLogo} />
        <button ref={menuButton} className="menu-toggle icon-button" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpenedOn(open ? null : pathname)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
        <nav id="primary-nav" aria-label="Main navigation" className={open ? 'navigation is-open' : 'navigation'}>
          {menu.map(([label, href]) => href === '/services' ? (
            <details key={href} ref={servicesMenu} className="services-menu"
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 981px) and (hover: hover)').matches) {
                  event.currentTarget.open = true;
                }
              }}
              onPointerLeave={(event) => {
                if (event.pointerType === 'mouse' && window.matchMedia('(min-width: 981px) and (hover: hover)').matches
                  && !event.currentTarget.contains(document.activeElement)) {
                  event.currentTarget.open = false;
                }
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
              }}>
              <summary data-active={pathname.startsWith('/services/')}>{label}</summary>
              <div className="services-menu-links">
                {serviceNavigation.map(([name, url]) => (
                  <Link key={url} href={url} aria-current={pathname === url ? 'page' : undefined} onClick={() => {
                    servicesMenu.current.open = false;
                    setOpenedOn(null);
                  }}>{name}</Link>
                ))}
              </div>
            </details>
          ) : <Link key={href} href={href} aria-current={(pathname === href || (href === '/shop' && pathname.startsWith('/product/'))) ? 'page' : undefined} onClick={() => setOpenedOn(null)}>{label}</Link>)}
          <Link className="button nav-login" href={customer ? '/account' : '/login'} onClick={() => setOpenedOn(null)}>
            {customer ? 'Account' : 'Login'}
          </Link>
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
