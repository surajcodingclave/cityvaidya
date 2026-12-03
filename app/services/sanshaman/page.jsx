import ServiceDirectory from '../../components/ServiceDirectory';
import { PageHero } from '../../components/UI';
import { categories, conditions } from '../../clinic';
import { conditionSlug } from '../condition-slug';
import { getServices } from '../../lib/site-content';

export const metadata = { title: 'Sanshaman', description: 'Browse illustrated information for 58 health conditions, including symptoms, causes and care options.' };

const categoryIcons = ['activity', 'drop', 'leaf', 'activity', 'drop', 'leaf', 'drop', 'moon', 'wind', 'activity', 'leaf', 'drop'];
const serviceImages = conditions.map((name) => `/services/cards/${conditionSlug(name)}.webp`);

export const revalidate = 60;

export default async function Page() {
  const services = await getServices().catch(() => []);
  const overrides = new Map(services.map(service => [service.slug, service.image]));
  return (
    <div className="clinic-collection services-page">
      <PageHero title="Sanshaman" desc="Explore conditions, understand the signs, and discover your next steps." />
      <section className="services-jumpbar shell" aria-label="Browse condition categories">
        {categories.map(([label], index) => <a key={label} href={'#' + conditionSlug(label)}><span aria-hidden="true">{categoryIcons[index]}</span>{label}</a>)}
      </section>
      <ServiceDirectory images={serviceImages.map((image, index) => overrides.get(conditionSlug(conditions[index])) || image)}
        customServices={services.filter(service => service.description)} />
    </div>
  );
}
