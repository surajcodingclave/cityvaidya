import ShopCatalog from '../components/ShopCatalog';
import { PageHero } from '../components/UI';

import { pageMeta } from '../lib/seo';

export const metadata = pageMeta({
  title: 'Ayurvedic shop',
  description: 'Browse Ayurvedic kits listed by City Vaidya Clinic in Lucknow and place an order after signing in.',
  path: '/shop',
});

export default function Page() {
  return <div className="shop-page">
    <PageHero title="Ayurvedic shop" desc="Choose a kit, sign in, and send your delivery details. The clinic reviews the order before accepting it." path="/shop" />
    <section className="section shell" aria-label="Products">
      <ShopCatalog />
    </section>
  </div>;
}
