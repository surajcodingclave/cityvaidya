import Image from 'next/image';
import Link from 'next/link';
import HomeCarousel from './components/HomeCarousel';
import HomeTestimonials from './components/HomeTestimonials';
import HomeAppointment from './components/HomeAppointment';
import HomeServicesCarousel from './components/HomeServicesCarousel';
import HomeWelcomePopup from './components/HomeWelcomePopup';
import { getServices } from './lib/site-content';

export const revalidate = 60;

export default async function Home() {
  const services = await getServices().catch(() => []);
  return <div className="reference-home">
    <HomeWelcomePopup />
    <section className="home-hero" aria-labelledby="home-title">
      <div className="shell home-hero-layout">
        <div className="home-hero-copy">
          <h1 id="home-title">City Vaidya Clinic</h1>
          <p>Authentic effective Ayurvedic Medicines- City Vaidya Clinic.</p>
          <a className="button button-accent" href="#appointment">Book an Appointment</a>
        </div>
        <HomeCarousel />
      </div>
    </section>
    <section className="section home-intro">
      <div className="shell split">
        <div className="botanical-image"><Image src="/ayurveda.webp" width={445} height={295} alt="Ayurvedic herbs and wooden mortar and pestle" sizes="(max-width: 760px) 85vw, 445px" /></div>
        <div className="home-copy">
          <h2>Why Choose Ayurveda</h2>
          <p className="home-verse">“HITAHITAM SUKHAM DUKHAM AAYH TASYA HITAHITAM|<br />MANAM CA TACCA YATROKTAM AYURVEDA SA UCHYATE||”</p>
          <p>In this materialistic world, AYURVEDA is new LIGHT although it is the oldest healing of science. In Sanskrit, Ayurveda means “THE SCIENCE OF LIFE.” Ayurvedic knowledge was originated more than 5000 years ago in India, and is called as “MOTHER OF HEALINGS.” Ayurveda works on three principles of energies i.e. VATA PITTA and KAPHA. Which are present in all human beings and works to control the various system of human anatomy and physiology.</p>
          <ul className="home-doshas"><li>VATA for MOVEMENTS</li><li>PITTA for DIGESTION</li><li>KAPHA for NOURISHMENT</li></ul>
          <details className="home-read-more">
            <summary className="button button-secondary"><span>Read more</span><span>Read less</span></summary>
            <p>Ayurveda gives a holistic approach to treat and cure disease. In such circumstance, Ayurveda plays an important role in one’s life by:</p>
            <ol><li>HEALING</li><li>DETOXIFYING</li><li>REJUVENATING NEW CELLS</li></ol>
            <p>Natural Plant, Animal and Mineral origin drugs administered to our body is accepted more than synthetic medicines and with minimum adverse effects.</p>
          </details>
        </div>
      </div>
    </section>
    <section className="section home-services" aria-labelledby="home-services-title">
      <div className="shell">
        <div className="section-heading"><h2 id="home-services-title">Our Services</h2><Link className="text-link" href="/services/sanshaman">find more treatments</Link></div>
        <HomeServicesCarousel managedServices={services} />
      </div>
    </section>
    <section className="section section-tint home-clinic">
      <div className="shell split">
        <div className="home-photo home-clinic-photo"><Image src="/home/clinic.webp" fill sizes="(max-width: 760px) 92vw, 550px" alt="Original City Vaidya Clinic photograph" /></div>
        <div className="home-copy">
          <h2>CITY VAIDYA CLINIC</h2>
          <p className="credentials">Once You Choose City Vaidya Clinic, Anything is Possible</p>
          <p><strong>City Vaidya Clinic</strong> is renowned for the treatment of auto-immune diseases over the years in the India.</p>
          <ul className="home-checks">
            <li>Our team of professional doctors aims to provide traditional and scientific research-based effective treatment.</li>
            <li>Our strong pillars are Care, Compassion and Commitment towards our patients.</li>
            <li>Our sole aim is to provide authentic, traditional Ayurvedic treatment to patients who have lost their hopes to recover.</li>
            <li>We are dedicated to Hope, Healing and Recovery of our patients.</li>
          </ul>
          <Link className="button" href="/about-us">Know more</Link>
        </div>
      </div>
    </section>
    <section className="home-prayer">
      <div className="shell">
        <Image src="/home/logo.webp" alt="City Vaidya Clinic logo" width={140} height={93} />
        <h2 lang="sa">ॐ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः |<br />सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत ||</h2>
        <p>May all sentient beings be at peace, May no one suffer from illness,<br />May all see what is auspicious, May no one suffer.</p>
      </div>
    </section>
    <section className="section shell split home-founder">
      <div className="home-photo home-founder-photo"><Image src="/home/founder.webp" alt="Dr. Sanjay Singh" fill sizes="(max-width: 760px) 92vw, 490px" /></div>
      <div className="home-copy">
        <h2>Our Founder</h2>
        <p>Dr. Sanjay Singh is an Ayurvedic Consultant and health professional in India . He completed his U.G (BAMS) From Patanjali Bharitya Ayurvigyan evam Anusandhan Sansthan, Haridwar (UK) and P.G (M.D KAYA) from Shubhdeep Ayurved Medical College and Hospital Indore (MP). He is serving as a Ayurvedic Doctor for more than 6 years. His life purpose is to treat every sufferer make them healthy though natural and holistic treatment i.e., Ayurveda. He is renowed and recognized worldwide for providing effective Ayurvedic Treatment.</p>
        <figure className="home-director">
          <Image src="/home/director.webp" alt="City Vaidya Clinic director" width={140} height={108} />
          <figcaption>Director (CEO)</figcaption>
        </figure>
      </div>
    </section>
    <HomeTestimonials />
    <HomeAppointment />
  </div>;
}
