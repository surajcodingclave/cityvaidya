import Link from 'next/link';

import Image from 'next/image';
import JsonLd from './JsonLd';
import { breadcrumbJsonLd } from '../lib/seo';

const symbols = {
  leaf: <><path d="M20 4c-7 0-14 3-14 10a4 4 0 0 0 4 4c7 0 10-7 10-14Z"/><path d="M4 20l10-10"/></>,
  phone: <path d="M5 3h4l2 5-2 2a13 13 0 0 0 5 5l2-2 5 2v4a2 2 0 0 1-2 2C10 21 3 14 3 5a2 2 0 0 1 2-2Z"/>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4m8-4v4M3 10h18"/></>,
  pin: <><path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/></>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  zoom: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4m-13-9.5h7m-3.5-3.5v7"/></>,
  activity: <path d="M3 12h5l3-7 3 14 3-7h4"/>,
  wind: <path d="M3 8h12a2 2 0 1 0-2-2M3 12h16a2 2 0 1 1-2 2M3 16h8a2 2 0 1 1-2 2"/>,
  drop: <path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11Z"/>,
  moon: <path d="M20 15A8 8 0 0 1 9 4a8.5 8.5 0 1 0 11 11Z"/>,
};

export function Icon({ name }) {
  return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{symbols[name]}</svg>;
}

export function WhatsAppIcon() {
  return <svg width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false">
    <use href="/social-icons.svg#whatsapp" />
  </svg>;
}

export function Brand({ useClinicLogo }) {
  return <Link className={useClinicLogo ? 'brand header-brand home-brand' : 'brand header-brand'} href="/" aria-label="City Vaidya Clinic home">
    {useClinicLogo
      ? <Image src="/home/logo.webp" alt="City Vaidya Clinic logo" width={92} height={62} loading="eager" />
      : <span className="brand-mark"><Icon name="leaf" /></span>}
    <span>
      <strong>City Vaidya Clinic</strong>
      <small className="brand-specialty" lang="hi">(<span className="brand-dot">.</span><span>आयुर्वेद</span><span className="brand-dot">.</span><span>पंचकर्म</span><span className="brand-dot">.</span><span>क्षारसूत्र</span>)</small>
      <small className="brand-since">Since 2020</small>
    </span>
  </Link>;
}

export function PageHero({ title, desc, parent, path }) {
  const crumbs = [
    { name: 'Home', path: '/' },
    ...(parent ? [{ name: parent.label, path: parent.href }] : []),
    ...(path ? [{ name: title, path }] : []),
  ];
  return <section className="page-hero"><div className="shell">
    {path ? <JsonLd data={breadcrumbJsonLd(crumbs)} /> : null}
    <nav className="breadcrumbs" aria-label="Breadcrumb">
      <Link href="/">Home</Link><span aria-hidden="true">/</span>
      {parent && <><Link href={parent.href}>{parent.label}</Link><span aria-hidden="true">/</span></>}
      <span aria-current="page">{title}</span>
    </nav>
    <h1>{title}</h1>{desc && <p>{desc}</p>}
  </div></section>;
}
