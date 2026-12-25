import Image from 'next/image';
import Link from 'next/link';
import ClinicGallery from '../components/ClinicGallery';
import HomeAppointment from '../components/HomeAppointment';
import JsonLd from '../components/JsonLd';
import { breadcrumbJsonLd } from '../lib/seo';
import './about.css';

import { pageMeta } from '../lib/seo';

export const metadata = pageMeta({
  title: 'About Us',
  description: 'Meet Dr. Sanjay Singh and the Ayurvedic team at City Vaidya Clinic in Lucknow, and read the clinic’s approach, vision and mission.',
  path: '/about-us',
});

const experts = [
  { src: '/sanjay.webp', alt: 'Dr. Sanjay Singh', credentials: '(MD KAYA, BAMS)' },
  { src: '/krishna.webp', alt: 'Dr. Krishna Niranjan', credentials: '(BAMS) Government Medical officer UP' },
];

export default function Page() {
  return <div className="about-page">
    <JsonLd data={breadcrumbJsonLd([{ name: 'Home', path: '/' }, { name: 'About Us', path: '/about-us' }])} />
    <section className="about-hero" aria-labelledby="about-title">
      <div className="shell about-hero-grid">
        <div>
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">About Us</span>
          </nav>
          <h1 id="about-title">About Us</h1>
          <p><strong>City Vaidya Clinic</strong> is India’s leading Ayurvedic clinic founded in 2020 with a Modern approach to traditional Ayurvedic medicines that help in restoring the mind, body, and soul. We provide Ayurvedic treatments to patients from all over the world. City Vaidya Clinic is one of the Best Ayurvedic Clinics in India offering a new approach to holistic living. Consultations are now offered in Lucknow, with video and phone options also available.</p>
          <div className="actions">
            <a className="button button-accent" href="#clinic-story">Read more</a>
            <a className="button button-outline" href="#appointment">Book an Appointment</a>
          </div>
        </div>
        <figure className="about-founder">
          <Image src="/sanjay.webp" alt="Dr. Sanjay Singh at the clinic" width={720} height={720} sizes="(max-width: 760px) 88vw, 390px" quality={90} priority />
          <figcaption><a href="#experts">Dr. Sanjay Singh</a><span>CEO and Founder</span></figcaption>
        </figure>
      </div>
    </section>

    <div className="shell about-reading-layout">
      <nav className="about-contents" aria-label="On this page">
        <p>On this page</p>
        <a href="#clinic-story">About Us</a>
        <a href="#vision">Our Vision</a>
        <a href="#mission">Our Mission</a>
        <a href="#experts">Our experts</a>
        <a href="#appointment">Book an Appointment</a>
      </nav>
      <div className="about-reading">
        <section className="about-story" id="clinic-story" aria-label="About City Vaidya Clinic" tabIndex={-1}>
          <p><strong>Dr. Sanjay Singh CEO and Founder</strong> of City Vaidya Clinic has a team of several experienced Ayurvedic doctors that aims to enable patients to live a healthy and better life through authentic Ayurveda treatment. Traditional Ayurvedic herbs combined with high modern technology blend the best of old and new Ayurvedic medicines making City Vaidya Clinic one of the top Ayurvedic clinics all over India</p>
          <p>We are specialized in the treatment of all chronic diseases by only effective Ayurvedic treatment. We provide completely individualized treatment according to Doshas with utmost care after proper examination to support your holistic living. Our primary concern is to ensure that your health receives special care, comfort, and attention by Ayurvedic treatment so that you get the best of results for healthy speedy healing.</p>
        </section>
        <div className="about-purpose">
          <Image src="/about/vision.webp" width={1100} height={1100} sizes="(max-width: 640px) 88vw, 330px" alt="A masked doctor wearing green scrubs at City Vaidya Clinic" />
          <div>
            <section id="vision" aria-labelledby="vision-title" tabIndex={-1}>
              <h2 id="vision-title">Our Vision</h2>
              <p>Making each and everyone happy and healthy on this planet by Ayurveda is the vision of City Vaidya Clinic.<br />To heal the world with Ayurveda is the vision of City Vaidya Clinic.</p>
            </section>
            <section id="mission" aria-labelledby="mission-title" tabIndex={-1}>
              <h2 id="mission-title">Our Mission</h2>
              <p>Our Mission stays constant to make world a healthy place to live in by adopting all the ancient Ayurvedic techniques and practices in modern Ayurvedic treatment.</p>
            </section>
          </div>
        </div>
      </div>
    </div>
    <section className="section about-experts" id="experts" aria-labelledby="experts-title">
      <div className="shell">
        <h2 id="experts-title">Our experts</h2>
        <ClinicGallery photos={experts} label="Expert portraits" />
      </div>
    </section>
    <HomeAppointment source="about-us/#2aab288" />
  </div>;
}
