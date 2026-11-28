import { notFound } from 'next/navigation';
import { categories, conditions, whatsapp } from '../../clinic';
import { conditionAssessment, conditionDetails } from '../conditions-data';
import { conditionSlug } from '../condition-slug';
import ConditionDetail from '../condition-detail';
import Image from 'next/image';
import Appointment from '../../components/Appointment';
import { getService } from '../../lib/site-content';

const ayurvedaPageSlugs = {
  'cervical-spondylosis': 'cervical',
  'irritable-bowel-syndrome-ibs': 'irritable-bowel-syndrome',
  'polycystic-ovarian-disease': 'pcod-pcos',
  'chronic-laryngitis': 'laryngitis',
  'urinary-tract-infection-uti': 'urinary-tract-infection',
};

const services = conditions.map((name, index) => ({
  name,
  slug: conditionSlug(name),
  category: categories.find(([, start, end]) => index >= start && index < end)[0],
  details: conditionDetails[name],
}));

export const revalidate = 60;

export function generateStaticParams() {
  return services.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = services.find(item => item.slug === slug);
  if (!service) {
    const custom = await getService(slug).catch(() => null);
    return custom?.description ? { title: custom.name, description: custom.description } : {};
  }
  return { title: service.name, description: service.details[0] };
}

export default async function ServiceDetailPage({ params }) {
  const { slug } = await params;
  const service = services.find(item => item.slug === slug);
  const managed = await getService(slug).catch(() => null);
  if (!service) {
    if (!managed?.description) notFound();
    return <div className="clinic-collection">
      <section className="section shell split">
        <div><h1>{managed.name}</h1><p>{managed.description}</p></div>
        <div className="home-photo home-clinic-photo">
          <Image src={managed.image} alt={managed.name} fill sizes="(max-width: 760px) 92vw, 550px" />
        </div>
      </section>
      <Appointment concern={managed.name} />
    </div>;
  }

  const { name, category, details } = service;
  const [overview, symptoms, causes, guide, care] = details;
  const guideUrl = guide.startsWith('https://') ? guide : 'https://www.nhs.uk/conditions/' + guide + '/';
  const ayurvedaUrl = 'https://drshardaayurveda.com/pages/' + (ayurvedaPageSlugs[slug] ?? slug);
  const enquiry = whatsapp('Hello City Vaidya Clinic, I would like to ask about a consultation for ' + name + '.');

  return (
    <ConditionDetail name={name} category={category} image={managed?.image || `/services/cards/${slug}.webp`}
      overview={overview} symptoms={symptoms} causes={causes} assessment={conditionAssessment[name]}
      care={care} enquiry={enquiry} guideUrl={guideUrl} ayurvedaUrl={ayurvedaUrl} />
  );
}
