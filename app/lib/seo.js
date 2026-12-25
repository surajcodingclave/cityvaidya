import { city, email, phone, region } from '../clinic';
import { homeSocial } from '../home-content';

export function getSiteUrl() {
  const fromEnv = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');
  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  const envIsLocal = fromEnv && /localhost|127\.0\.0\.1/.test(fromEnv);
  if (vercelHost && (!fromEnv || envIsLocal)) return 'https://' + vercelHost.replace(/\/$/, '');
  if (fromEnv) return fromEnv;
  return 'https://cityvaidya.vercel.app';
}

export const siteName = 'City Vaidya Clinic';
export const defaultTitle = 'City Vaidya Clinic | Ayurvedic Consultation in Lucknow';
export const defaultDescription = 'City Vaidya Clinic offers Ayurvedic consultations with Dr. Sanjay Singh in Lucknow, by video and by phone.';

export function absoluteUrl(path = '/') {
  const siteUrl = getSiteUrl();
  if (!path || path === '/') return siteUrl;
  return siteUrl + (path.startsWith('/') ? path : '/' + path);
}

export function pageMeta({ title, description, path, image = '/brand.webp', index = true }) {
  const url = absoluteUrl(path);
  const socialTitle = !title || title === defaultTitle ? defaultTitle : `${title} | ${siteName}`;
  return {
    title: title || defaultTitle,
    description,
    alternates: { canonical: path || '/' },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: socialTitle,
      description,
      url,
      siteName,
      locale: 'en_IN',
      type: 'website',
      images: [{ url: image, alt: siteName }],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description,
      images: [image],
    },
  };
}

export function clinicJsonLd() {
  const siteUrl = getSiteUrl();
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['MedicalClinic', 'LocalBusiness'],
        '@id': siteUrl + '/#clinic',
        name: siteName,
        url: siteUrl,
        image: absoluteUrl('/brand.webp'),
        telephone: phone,
        email,
        address: {
          '@type': 'PostalAddress',
          addressLocality: city,
          addressRegion: region,
          addressCountry: 'IN',
        },
        areaServed: {
          '@type': 'City',
          name: city,
        },
        sameAs: homeSocial.map(([, href]) => href),
      },
      {
        '@type': 'Physician',
        '@id': siteUrl + '/#physician',
        name: 'Dr. Sanjay Singh',
        jobTitle: 'Ayurvedic physician',
        url: absoluteUrl('/about-us'),
        worksFor: { '@id': siteUrl + '/#clinic' },
      },
      {
        '@type': 'WebSite',
        '@id': siteUrl + '/#website',
        name: siteName,
        url: siteUrl,
        publisher: { '@id': siteUrl + '/#clinic' },
      },
    ],
  };
}

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(questions) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  };
}

export const homeFaqs = [
  ['Where does City Vaidya Clinic consult patients?', 'City Vaidya Clinic offers Ayurvedic consultations in Lucknow. Video and phone consultations are also available. Call the clinic for the current Lucknow visit address before an in-clinic appointment.'],
  ['How can I book a consultation?', 'Sign in, choose audio, video or in-clinic consultation, complete payment, and wait for the clinic to confirm the slot. You can also call or WhatsApp the clinic.'],
  ['Who will I consult?', 'Consultations are with City Vaidya Clinic and Dr. Sanjay Singh, an Ayurvedic physician. Share your health history, current medicines and reports before the visit.'],
  ['Does the clinic guarantee a cure?', 'No. Ayurvedic care is individual and depends on assessment. The clinic does not promise a cure, and urgent symptoms need appropriate medical care.'],
];
