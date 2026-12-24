import ShopCatalog from '../components/ShopCatalog';
import { PageHero } from '../components/UI';

export const metadata = { title: 'Shop', description: 'Browse Ayurvedic products listed by City Vaidya Clinic and enquire directly on WhatsApp.' };

export default function Page() {
  return <div className="shop-page">
    <PageHero title="Ayurvedic shop" desc="Choose a kit, sign in, and send your delivery details. The clinic reviews the order before accepting it." />
    <section className="section shell" aria-label="Products">
      <ShopCatalog />
    </section>
  </div>;
}
