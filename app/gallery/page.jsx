import ClinicGallery from '../components/ClinicGallery';
import HomeAppointment from '../components/HomeAppointment';
import { PageHero } from '../components/UI';
import { getGallery } from '../lib/site-content';

import { pageMeta } from '../lib/seo';

export const metadata = pageMeta({
  title: 'Gallery',
  description: 'View photographs from City Vaidya Clinic and Ayurvedic consultations in Lucknow.',
  path: '/gallery',
});

export const revalidate = 60;

export default async function Page() {
  const photos = await getGallery().catch(() => []);
  return <div className="clinic-collection gallery-page">
    <PageHero title="Our Gallery" path="/gallery" />
    <section className="section shell" aria-label="Gallery images"><ClinicGallery extraPhotos={photos} /></section>
    <HomeAppointment source="gallery/#2aab288" />
  </div>;
}
