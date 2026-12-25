import { getSiteUrl } from './lib/seo';

export default function robots() {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/admin/', '/account', '/account/', '/login', '/order', '/order/', '/api/'],
      },
    ],
    sitemap: siteUrl + '/sitemap.xml',
    host: siteUrl,
  };
}
