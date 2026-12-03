import { notFound } from 'next/navigation';
import { PageHero } from '../../../components/UI';
import Appointment from '../../../components/Appointment';
import { formatTherapyPrice, therapies, therapyDirectoryPath, therapyReferences } from '../therapies';
import TherapyImage from '../therapy-image';

export const dynamicParams = false;

export function generateStaticParams() {
  return therapies.map(({ slug }) => ({ therapy: slug }));
}

export async function generateMetadata({ params }) {
  const { therapy: slug } = await params;
  const therapy = therapies.find((item) => item.slug === slug);
  return therapy ? { title: therapy.name, description: therapy.overview } : {};
}

export default async function TherapyPage({ params }) {
  const { therapy: slug } = await params;
  const therapy = therapies.find((item) => item.slug === slug);
  if (!therapy) notFound();

  return (
    <div className="clinic-collection">
      <PageHero title={therapy.name} desc={therapy.subtitle} parent={{ href: therapyDirectoryPath, label: 'Sanshodhan' }} />
      <section className="section shell therapy-detail">
        <div>
          <h2>About the therapy</h2>
          <p>{therapy.overview}</p>
          <h2>What to expect</h2>
          <p>{therapy.session}</p>
          <h2>Before you book</h2>
          <p>Discuss your symptoms, medicines and allergies with the clinician. Ask whether this therapy is suitable for you and what preparation or aftercare you may need.</p>
          <h2>References</h2>
          <ul>{therapyReferences.map(([label, url]) => <li key={url}><a href={url}>{label}</a></li>)}</ul>
        </div>
        <aside className="therapy-card">
          <TherapyImage slug={slug} />
          <div className="therapy-card-copy">
            <p>Therapy price</p>
            <strong className="therapy-price">{formatTherapyPrice(therapy.price)}</strong>
            <p>Consultation fees are listed separately below.</p>
            <a className="button" href="#appointment">Book a consultation</a>
          </div>
        </aside>
      </section>
      <Appointment concern={therapy.name} />
    </div>
  );
}
