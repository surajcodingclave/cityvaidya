import { notFound } from 'next/navigation';
import { categories, conditions, whatsapp } from '../../clinic';
import { conditionAssessment, conditionDetails } from '../conditions-data';
import { conditionSlug } from '../condition-slug';
import ConditionDetail from '../condition-detail';
import Image from 'next/image';
import Appointment from '../../components/Appointment';
import { getService } from '../../lib/site-content';
import { pageMeta } from '../../lib/seo';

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
    return custom?.description ? pageMeta({
      title: custom.name,
      description: custom.description,
      path: '/services/' + slug,
    }) : {};
  }
  return pageMeta({
    title: service.name,
    description: `${service.details[0]} Read nidan, lakshan and care notes, then consult City Vaidya Clinic in Lucknow.`,
    path: '/services/' + slug,
    image: `/services/cards/${slug}.webp`,
  });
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
  const [overview, symptoms, causes, , care] = details;
  const enquiry = whatsapp('Hello City Vaidya Clinic, I would like to ask about a consultation for ' + name + '.');

  return (
    <ConditionDetail name={name} category={category} image={managed?.image || `/services/cards/${slug}.webp`}
      overview={overview} symptoms={symptoms} causes={causes} assessment={conditionAssessment[name]}
      care={care} enquiry={enquiry} />
  );
}
