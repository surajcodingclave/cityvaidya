import Image from 'next/image';
import Link from 'next/link';
import Appointment from '../components/Appointment';
import JsonLd from '../components/JsonLd';
import { Icon, WhatsAppIcon } from '../components/UI';
import { conditionSlug } from './condition-slug';
import { breadcrumbJsonLd, faqJsonLd } from '../lib/seo';
import { conditionComplete } from './condition-complete';
import { conditionFaqs } from './condition-faqs';
import { conditionGuides } from './condition-guides';
import styles from './condition-detail.module.css';

const eczemaTypes = [
  ['Atopic eczema', 'Dry, itchy patches that can flare repeatedly. The hands and skin folds around the elbows or knees are often affected.', 'atopic-eczema'],
  ['Contact dermatitis', 'A rash that develops after skin touches an irritant or allergen. Soaps, detergents and some metals are possible triggers.', 'contact-dermatitis'],
  ['Dyshidrotic eczema', 'Small, intensely itchy blisters on the hands or feet. The skin can become dry and cracked as the blisters settle.', 'pompholyx'],
];

const conditionPatterns = {
  'Blood Pressure': [
    ['High blood pressure', 'Repeated readings above the expected range can increase cardiovascular risk even when you feel well.'],
    ['Low blood pressure', 'Low readings are more likely to matter when they occur with dizziness, blurred vision or fainting.'],
  ],
  Diabetes: [
    ['Type 1', 'The immune system damages insulin-producing cells, making insulin treatment necessary.'],
    ['Type 2', 'The body does not respond to insulin as well as it should and may eventually make less insulin.'],
    ['Gestational diabetes', 'Elevated blood glucose develops during pregnancy and requires follow-up with the pregnancy care team.'],
  ],
  Thyroid: [
    ['Underactive thyroid', 'The gland makes too little thyroid hormone. Low energy, constipation and feeling cold can occur.'],
    ['Overactive thyroid', 'Excess thyroid hormone may cause heat sensitivity, tremor and a fast heartbeat.'],
    ['Changes in size', 'A nodule or enlarged gland can occur even when hormone levels are in the expected range.'],
  ],
  'Irritable Bowel Syndrome (IBS)': [
    ['Diarrhea-predominant', 'Loose stools occur more often during periods of bowel symptoms.'],
    ['Constipation-predominant', 'Hard or difficult-to-pass stools are more common during periods of symptoms.'],
    ['Mixed bowel pattern', 'Both harder and looser stools occur. Keep track of when the pattern changes.'],
  ],
  Piles: [
    ['Internal piles', 'Swollen tissue lies inside the anal canal. Bleeding or tissue that protrudes during a bowel movement can occur.'],
    ['External piles', 'Swelling develops around the anal opening. A tender lump or itching may occur.'],
  ],
  'Ulcerative Colitis': [
    ['Proctitis', 'Inflammation is limited to the rectum. Bleeding or urgency can still be bothersome.'],
    ['Left-sided colitis', 'Inflammation extends from the rectum into the left side of the colon.'],
    ['Extensive colitis', 'Inflammation extends further through the colon. A specialist can explain what tests show about the extent.'],
  ],
  'Fatty Liver': [
    ['Metabolic fatty liver', 'Liver fat can occur alongside metabolic conditions such as type 2 diabetes or raised cholesterol.'],
    ['Alcohol-related liver disease', 'Alcohol intake can contribute to fat accumulation as well as other forms of liver injury.'],
    ['Scarring risk', 'The presence of fat alone does not show how much scarring exists. Blood tests and imaging can help assess risk.'],
  ],
  'Anxiety Disorder': [
    ['Generalised anxiety', 'Worry persists across several parts of life and can be hard to control.'],
    ['Panic disorder', 'Repeated unexpected panic attacks can lead to concern about future attacks.'],
    ['Social anxiety', 'Fear of being judged can make social situations or being observed feel difficult.'],
  ],
  Asthma: [
    ['Allergic triggers', 'Some people notice symptoms around pollen, dust mites or pets.'],
    ['Work-related triggers', 'Some workplaces expose people to substances that can bring on asthma symptoms. Notice whether symptoms improve away from work.'],
    ['Other common triggers', 'Exercise, cold air or a respiratory infection can bring on symptoms in some people.'],
  ],
  Rhinitis: [
    ['Allergic rhinitis', 'Pollen, pets or dust mites can trigger sneezing, itching and a blocked or runny nose.'],
    ['Non-allergic rhinitis', 'Smoke, strong fragrances or changes in temperature can bring on symptoms without an allergy.'],
  ],
  'Fungal Infection': [
    ['Feet and groin', 'Athlete’s foot and jock itch affect different body sites and can cause itchy, scaly skin.'],
    ['Ringworm on the body or scalp', 'A skin patch may spread outward, while scalp involvement can cause scaling or patchy hair loss.'],
    ['Fungal nail infection', 'Affected nails can thicken, discolour or crumble. A clinician can help distinguish infection from other nail changes.'],
  ],
  Psoriasis: [
    ['Plaque psoriasis', 'Defined patches can develop scales and commonly affect the scalp, knees or elbows.'],
    ['Flexural psoriasis', 'Smooth, irritated patches can develop where skin folds meet.'],
    ['Nail psoriasis', 'Nails may pit, change colour or loosen. Tell your clinician if joint symptoms occur as well.'],
  ],
};

const traditionalTerms = {
  Acidity: 'Amla Pitta',
  Anemia: 'Pandu Roga',
  'Anxiety Disorder': 'Chittodvega',
  Eczema: 'Vicharchika',
  'Fungal Infection': 'Dadru',
  Gout: 'Vata Rakta',
  Insomnia: 'Nidranasha',
  'Irritable Bowel Syndrome (IBS)': 'Grahani',
  Jaundice: 'Kamala',
  'Kidney Stones': 'Mutrashmari',
};

const eczemaQuestions = [
  ['Can I catch eczema by touching someone?', 'Eczema does not spread from person to person. A clinician can assess a new rash if the cause is unclear.'],
  ['Is eczema a fungal infection?', 'Eczema is skin inflammation. A fungal rash can sometimes look similar, and a clinician can help distinguish them.'],
  ['Can certain foods trigger eczema?', 'Food allergies can be relevant for some people. Ask a clinician before removing foods from your diet or a child’s diet.'],
  ['Can ghee or evening primrose oil cure eczema?', 'Ghee and evening primrose oil have no established role as cures for eczema. Ask your clinician before trying a new skin product or supplement.'],
  ['Can eczema go away permanently?', 'Atopic eczema may improve with age and can settle for long periods. Treatment helps manage itching and flare-ups.'],
  ['Is eczema caused by poor hygiene?', 'Poor hygiene does not cause atopic eczema. Frequent washing with harsh soaps or detergents can irritate the skin.'],
  ['Why did my eczema flare suddenly?', 'Possible triggers include heat, temperature changes, stress, irritants and skin infection. A short diary can help you spot patterns.'],
  ['What should I bring to a consultation?', 'Bring a list of skin products and medicines you use. Photos taken during a flare can help if the rash has faded by your appointment.'],
  ['When should I get urgent help?', 'Get urgent medical advice if the rash becomes painful or warm, spreads quickly, leaks fluid, or occurs with a fever.'],
];

export default function ConditionDetail({ name, category, image, overview, symptoms, causes, assessment, care, enquiry }) {
  const isEczema = name === 'Eczema';
  const complete = conditionComplete[name];
  const patterns = isEczema ? eczemaTypes : conditionPatterns[name];
  const term = complete?.term || traditionalTerms[name];
  const questions = isEczema ? eczemaQuestions : conditionFaqs[name];
  const practicalGuide = conditionGuides[name];
  const sectionLinks = [
    ['Overview', 'overview'],
    ['Nidan', 'nidan'],
    ['Lakshan', 'lakshan'],
    ['Details', 'details'],
    ...(patterns ? [[isEczema ? 'Types' : 'Common patterns', 'types']] : []),
    ...(practicalGuide ? [['Practical guide', 'practical-guide']] : []),
    ['Care options', 'care'], ['Ayurveda', 'ayurveda'], ['FAQ', 'faq'],
  ];

  return (
    <div className={styles.page}>
      <JsonLd data={breadcrumbJsonLd([
        { name: 'Home', path: '/' },
        { name: 'Sanshaman', path: '/services/sanshaman' },
        { name, path: '/services/' + conditionSlug(name) },
      ])} />
      {questions?.length ? <JsonLd data={faqJsonLd(questions)} /> : null}
      <header className={styles.hero}>
        <div className="shell">
          <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
            <Link href="/">Home</Link><span aria-hidden="true">/</span>
            <Link href="/services/sanshaman">Sanshaman</Link><span aria-hidden="true">/</span>
            <span aria-current="page">{name}</span>
          </nav>
          <div className={styles.heroGrid}>
            <div>
              <p className={styles.label}>{category}</p>
              <h1>{name}</h1>
              <p className={styles.lead}>{complete
                ? 'Read the nidan, lakshan and detailed notes, then discuss your symptoms with City Vaidya Clinic.'
                : isEczema
                  ? 'Understand your flare-ups and discuss a skin care plan with City Vaidya Clinic.'
                  : 'Discuss your symptoms with City Vaidya Clinic in Lucknow, by phone or by video.'}</p>
              <div className={styles.actions}>
                <a className="button" href="#appointment"><Icon name="calendar" /> Book consultation</a>
                <a className="button button-secondary" href={enquiry} target="_blank" rel="noopener noreferrer"><WhatsAppIcon /> Ask on WhatsApp</a>
              </div>
            </div>
            <div className={styles.heroImage}>
              <Image src={image} alt={isEczema ? 'Illustration of a clinician examining an irritated patch of skin' : `${name} illustration`} fill
                sizes="(max-width: 720px) calc(100vw - 32px), 420px" priority />
            </div>
          </div>
        </div>
      </header>

      <nav className={styles.sectionNav} aria-label={`${name} guide`}>
        <div className="shell">{sectionLinks.map(([label, id]) => <a key={id} href={`#condition-${id}`}>{label}</a>)}</div>
      </nav>

      <div className={`shell ${styles.content}`}>
        <section className={styles.intro} id="condition-overview">
          <h2>{isEczema ? 'What is eczema?' : 'Condition overview'}</h2>
          <p>{complete?.overview || overview}</p>
          {isEczema && <p>Atopic eczema often starts in childhood and can also affect adults. Flare-ups can interrupt sleep, and scratching can leave the skin sore or broken.</p>}
        </section>

        <section className={styles.nidan} id="condition-nidan">
          <p className={styles.kicker}>Nidan</p>
          <h2>Causes and contributing factors</h2>
          <p>{complete?.nidanIntro || causes}</p>
          {complete?.nidan && <ul>{complete.nidan.map(item => <li key={item}>{item}</li>)}</ul>}
          {complete?.ayurvedaNidan && <p className={styles.note}>{complete.ayurvedaNidan}</p>}
        </section>

        <section className={styles.lakshan} id="condition-lakshan">
          <p className={styles.kicker}>Lakshan</p>
          <h2>Signs and symptoms</h2>
          <p>{complete?.lakshanIntro || symptoms}</p>
          {complete?.lakshan && <ul>{complete.lakshan.map(item => <li key={item}>{item}</li>)}</ul>}
        </section>

        {complete?.details && <section id="condition-details">
          <h2>Detailed information</h2>
          <div className={styles.detailGrid}>
            {complete.details.map(([title, text]) => (
              <article className={styles.typeCard} key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </section>}

        {patterns && <section id="condition-types">
          <h2>{isEczema ? 'Types of eczema' : 'Common types and patterns'}</h2>
          <div className={styles.typeGrid}>
            {patterns.map(([name, description]) => (
              <article className={styles.typeCard} key={name}>
                <h3>{name}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>}

        {practicalGuide && (
          <section id="condition-practical-guide">
            <h2>Practical guide</h2>
            <div className={styles.typeGrid}>
              <article className={styles.typeCard}>
                <h3>Understanding the pattern</h3>
                <p>{practicalGuide[0]}</p>
              </article>
              <article className={styles.typeCard}>
                <h3>What to track</h3>
                <p>{practicalGuide[1]}</p>
              </article>
              <article className={styles.typeCard}>
                <h3>Preparing for care</h3>
                <p>{practicalGuide[2]}</p>
              </article>
            </div>
          </section>
        )}

        <section className={styles.care} id="condition-care">
          <h2>{isEczema ? 'Managing eczema' : 'Care options'}</h2>
          <p>{care}</p>
          <h3 id="condition-assessment">What to discuss at an assessment</h3>
          <p>{assessment}</p>
        </section>

        <section className={styles.ayurveda} id="condition-ayurveda">
          <h2>Ayurvedic perspective</h2>
          {term && <p>In Ayurveda, {name.toLowerCase()} is discussed using the traditional term <em>{term}</em>.</p>}
          <p>If you are considering complementary care for {name.toLowerCase()}, bring your current treatment plan and a list of any Ayurvedic preparations or supplements you use.</p>
          <p>Ask a clinician about what is known about the approach, whether it fits your health needs and how it could interact with prescribed treatment.</p>
        </section>

        <section className={styles.faq} id="condition-faq">
          <h2>Frequently asked questions</h2>
          {questions.map(([question, answer]) => (
            <details key={question} name="condition-faq"><summary>{question}</summary><p>{answer}</p></details>
          ))}
        </section>
      </div>
      <Appointment concern={name} />
    </div>
  );
}
