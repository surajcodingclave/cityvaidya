import Image from 'next/image';
import Appointment from '../../components/Appointment';
import { PageHero } from '../../components/UI';
import JsonLd from '../../components/JsonLd';
import { faqJsonLd, pageMeta } from '../../lib/seo';

const ksharFaqs = [
  ['How many visits will I need?', 'The number depends on the procedure and your healing. Ksharsutra often involves repeated assessments and thread changes. Ask for the expected visit schedule and which charges are included before going ahead.'],
  ['Can the procedure be planned over a phone call?', 'A call can cover symptoms, records and appointment planning. Choosing a procedure generally requires an in-person examination and sometimes imaging.'],
  ['What should I bring to my first visit?', 'Bring your medicine list, relevant scan reports, previous operative notes and a short timeline of pain, bleeding, swelling or drainage. Include any changes in bowel control.'],
];

export const metadata = pageMeta({
  title: 'Ksharsutra evam Kshar Karam',
  description: 'A patient guide to Ksharsutra for selected anal fistulas and Kshar Karam for selected internal haemorrhoids, including assessment, risks and recovery at City Vaidya Clinic in Lucknow.',
  path: '/services/ksharsutra-evam-kshar-karam',
});

const sections = [
  ['Understanding the diagnosis', 'diagnosis'],
  ['Ksharsutra', 'ksharsutra'],
  ['Kshar Karam', 'kshar-karam'],
  ['Recovery and follow-up', 'recovery'],
  ['Frequently asked questions', 'faq'],
];

export default function KsharsutraPage() {
  return (
    <div className="clinic-collection services-page">
      <JsonLd data={faqJsonLd(ksharFaqs)} />
      <PageHero title="Ksharsutra evam Kshar Karam" desc="Understand these Ayurvedic anorectal procedures, how suitability is assessed, and what follow-up may involve." path="/services/ksharsutra-evam-kshar-karam" />
      <article className="section shell therapy-article">
        <figure className="ksharsutra-banner">
          <Image src="/services/ksharsutra-evam-kshar-karam.webp" alt="Ksharsutra classical Ayurvedic treatment for fistula-in-ano" width={1024} height={682} sizes="(max-width: 840px) 92vw, 840px" priority />
        </figure>
        <nav aria-label="On this page">
          <ul>{sections.map(([label, id]) => <li key={id}><a href={'#' + id}>{label}</a></li>)}</ul>
        </nav>

        <section id="diagnosis">
          <h2>Understanding the diagnosis</h2>
          <p>An anal fistula (Bhagandara) is a channel between the anal canal and the skin nearby. It can develop after an anal abscess and may cause recurring swelling, tenderness or drainage from a small opening. A cycle in which swelling settles after drainage and then returns is worth describing at your consultation.</p>
          <p>Internal haemorrhoids (piles, or Arsha) involve enlarged tissue inside the anal canal. They can cause bright-red bleeding or tissue that protrudes during a bowel movement. A fissure, an abscess and other bowel conditions can also cause anal pain or bleeding. A clinical examination helps determine which condition is present and whether further investigation is needed.</p>
          <h3>What the clinician assesses</h3>
          <p>Bring previous scan reports and details of abscess drainage, fistula surgery or other anorectal procedures. Mention changes in bowel habits, difficulty controlling wind or stool, Crohn’s disease, diabetes and medicines that affect bleeding. For a recurrent or complex fistula, imaging such as pelvic MRI may help identify branches and show how the channel relates to the muscles that control bowel movements.</p>
        </section>

        <section id="ksharsutra">
          <h2>Ksharsutra for selected anal fistulas</h2>
          <p>Ksharsutra, also written Kshara Sutra, uses a medicated thread placed through a suitable fistula channel by a trained clinician. The thread remains in place between visits. The clinician examines the area, reviews pain and drainage, and may replace the thread during follow-up. The proposed schedule depends on the location and complexity of the tract and how it heals.</p>
          <h3>How treatment options are compared</h3>
          <p>The amount of sphincter muscle involved, previous operations, branching and baseline bowel control all matter. Depending on these findings, the clinician may discuss opening a low tract (fistulotomy), keeping a tract draining with a seton, or a procedure designed to preserve sphincter muscle. An active abscess may need prompt drainage before the definitive fistula plan is decided.</p>
          <h3>What the research tells us</h3>
          <p>A multicentre Indian Council of Medical Research trial published in 1991 reported median healing times of eight weeks for Ksharsutra and four weeks for the operation used in that study. Burning and increased drainage were reported during thread treatment. The trial describes those patient groups and the surgical approach used at the time. Ask what outcomes and follow-up are realistic for your anatomy and the options available today.</p>
        </section>

        <section id="kshar-karam">
          <h2>Kshar Karam for selected internal haemorrhoids</h2>
          <p>Kshar Karam, or Kshara Karma, uses a local caustic alkaline preparation applied to selected tissue by a trained clinician. Small clinical studies have assessed this approach for early internal haemorrhoids. Selection depends on the examination, the pattern of bleeding and whether tissue protrudes and goes back on its own.</p>
          <p>Depending on the findings, care may include managing constipation and straining, rubber band ligation, another office procedure or surgical assessment. Ask about expected discomfort, bleeding, tissue irritation, the possibility of repeat treatment and when to return if symptoms recur. New or persistent rectal bleeding deserves its own assessment.</p>
        </section>

        <section id="recovery">
          <h2>Recovery and follow-up</h2>
          <p>Before leaving, confirm how the clinic wants you to care for the area, which pain relief is suitable, how to manage bowel movements and when to return. Ask when you can resume work or exercise and whom to call if symptoms change. Follow-up gives the clinician a chance to review healing, drainage, discomfort and any change in bowel control.</p>
          <p><strong>Seek urgent care</strong> for fever with worsening pain or swelling, heavy bleeding, faintness or feeling seriously unwell. Tell your clinician if discharge returns after the opening appears to have healed or if you notice new difficulty controlling wind or stool.</p>
        </section>

        <section id="faq">
          <h2>Frequently asked questions</h2>
          <details><summary>How many visits will I need?</summary><p>The number depends on the procedure and your healing. Ksharsutra often involves repeated assessments and thread changes. Ask for the expected visit schedule and which charges are included before going ahead.</p></details>
          <details><summary>Can the procedure be planned over a phone call?</summary><p>A call can cover symptoms, records and appointment planning. Choosing a procedure generally requires an in-person examination and sometimes imaging.</p></details>
          <details><summary>What should I bring to my first visit?</summary><p>Bring your medicine list, relevant scan reports, previous operative notes and a short timeline of pain, bleeding, swelling or drainage. Include any changes in bowel control.</p></details>
        </section>
      </article>
      <Appointment concern="Ksharsutra evam Kshar Karam" />
    </div>
  );
}
