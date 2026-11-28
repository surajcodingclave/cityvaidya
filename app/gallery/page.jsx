import ClinicGallery from '../components/ClinicGallery';
import HomeAppointment from '../components/HomeAppointment';
import { PageHero } from '../components/UI';
import { getGallery } from '../lib/site-content';

export const metadata = { title: 'Gallery', description: 'View photographs from City Vaidya Clinic in Kanpur.' };

export const revalidate = 60;

export default async function Page() {
  const photos = await getGallery().catch(() => []);
  return <div className="clinic-collection gallery-page">
    <PageHero title="Our Gallery" />
    <section className="section shell" aria-label="Gallery images"><ClinicGallery extraPhotos={photos} /></section>
    <HomeAppointment source="gallery/#2aab288" />
  </div>;
}
