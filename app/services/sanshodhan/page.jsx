import { PageHero } from '../../components/UI';
import ServiceLink from '../../components/ServiceLink';
import { formatTherapyPrice, therapies, therapyDirectoryPath } from './therapies';
import TherapyImage from './therapy-image';

export const metadata = {
  title: 'Sanshodhan',
  description: 'Browse Panchakarma and allied Ayurvedic therapies, see prices and find out what to expect.',
};

export default function SanshodhanPage() {
  return (
    <div className="clinic-collection">
      <PageHero title="Sanshodhan" desc="Explore Panchakarma procedures and allied Ayurvedic therapies. Select a therapy for details or to book a consultation." />
      <section className="section shell therapy-list" aria-label="Sanshodhan therapies">
        {therapies.map((therapy) => (
          <ServiceLink key={therapy.slug} className="therapy-card" href={therapyDirectoryPath + '/' + therapy.slug}>
            <TherapyImage slug={therapy.slug} />
            <div className="therapy-card-copy">
              <h2>{therapy.name}</h2>
              <p>{therapy.subtitle}</p>
              <div className="therapy-card-footer">
                <strong>{formatTherapyPrice(therapy.price)}</strong>
                <span>View details <span aria-hidden="true">→</span></span>
              </div>
            </div>
          </ServiceLink>
        ))}
      </section>
      <p className="shell therapy-photo-credit">Illustrative therapy images from <a href="https://www.chandigarhayurvedcentre.com/panchkarma-services/">Chandigarh Ayurved Centre</a>.</p>
    </div>
  );
}
