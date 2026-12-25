import { conditions, products } from './clinic';
import { getSiteUrl } from './lib/seo';
import { conditionSlug } from './services/condition-slug';
import { therapies } from './services/sanshodhan/therapies';

export default function sitemap() {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const pages = [
    ['/', 1, 'weekly'],
    ['/about-us', 0.9, 'monthly'],
    ['/services/sanshaman', 0.9, 'weekly'],
    ['/services/sanshodhan', 0.8, 'weekly'],
    ['/services/ksharsutra-evam-kshar-karam', 0.8, 'monthly'],
    ['/shop', 0.7, 'weekly'],
    ['/gallery', 0.5, 'monthly'],
    ['/privacy-policy', 0.3, 'yearly'],
    ['/refund_returns', 0.3, 'yearly'],
  ];

  return [
    ...pages.map(([path, priority, changeFrequency]) => ({
      url: siteUrl + (path === '/' ? '' : path),
      lastModified: now,
      changeFrequency,
      priority,
    })),
    ...conditions.map((name) => ({
      url: siteUrl + '/services/' + conditionSlug(name),
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    })),
    ...therapies.map(({ slug }) => ({
      url: siteUrl + '/services/sanshodhan/' + slug,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    })),
    ...products.map(({ slug }) => ({
      url: siteUrl + '/product/' + slug,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.6,
    })),
  ];
}
