import Appointment from '../../components/Appointment';
import { PageHero } from '../../components/UI';

export const metadata = {
  title: 'Ksharsutra evam Kshar Karam',
  description: 'Learn about Ayurvedic medicated-thread treatment for selected anal fistulas and local Kshar Karma for selected internal haemorrhoids.',
};

export default function KsharsutraPage() {
  return (
    <div className="clinic-collection">
      <PageHero title="Ksharsutra evam Kshar Karam" desc="A patient guide to Kshara Sutra and local alkaline application in Ayurvedic anorectal care." />
      <article className="section shell therapy-article">
        <h2>Ksharsutra (medicated thread)</h2>
        <p>Ksharsutra is an Ayurvedic procedure studied for fistula-in-ano. An anal fistula is a tunnel between the anal canal and the nearby skin, often following an abscess. A clinician places a medicated thread through a suitable fistula tract. The thread stays in place and is assessed or changed at follow-up visits as healing progresses.</p>
        <h2>Kshar Karam (local alkaline application)</h2>
        <p>In this procedure, a trained clinician applies a caustic alkaline preparation to selected tissue. Small studies have evaluated it for early internal haemorrhoids, also called piles. The clinician needs to confirm the cause of bleeding before discussing this treatment. Suitability depends on the diagnosis, the degree of haemorrhoids and your medical history.</p>
        <h2>Assessment and treatment options</h2>
        <p>At consultation, describe pain, swelling, bleeding, drainage and any past abscesses or procedures. Mention Crohn’s disease, diabetes, blood thinners and any existing difficulty controlling bowel movements. The clinician may examine the area and arrange imaging for a complex or recurrent fistula. The relation of the tract to the sphincter muscles helps determine which treatment is suitable.</p>
        <p>For a fistula, options may include fistulotomy, a drainage seton or a sphincter-preserving procedure. For internal piles, options can include changes to bowel habits and fibre intake, rubber band ligation or other procedures. Discuss expected healing time, repeat visits, pain relief, risks and costs before choosing a procedure.</p>
        <h2>What the research found</h2>
        <p>In a multicentre Indian Council of Medical Research trial, median healing time was eight weeks with Ksharsutra and four weeks with the surgery used in that trial. Those results describe the study groups. Healing time for an individual depends on the type of fistula and the treatment plan. Evidence for local Kshar Karam comes from smaller studies of selected internal piles.</p>
        <h2>Risks, recovery and follow-up</h2>
        <p>Tell your clinician about local burning, pain, worsening discharge or bleeding. Fistula treatment can also affect bowel control or be followed by recurrence. An alkaline preparation may irritate or injure surrounding tissue. Have both procedures performed in a clinical setting and follow the clinician’s instructions for wound care, bowel habits and follow-up.</p>
        <p>Seek urgent care for fever with worsening anal pain or swelling, heavy bleeding, or feeling faint. These symptoms may indicate an abscess or another complication that needs prompt assessment.</p>
        <h2>References</h2>
        <ul>
          <li><a href="https://pubmed.ncbi.nlm.nih.gov/1937599/">ICMR multicentre Ksharsutra trial</a></li>
          <li><a href="https://pubmed.ncbi.nlm.nih.gov/31367143/">Clinical trial of local Kshara for internal haemorrhoids</a></li>
          <li><a href="https://www.nhs.uk/conditions/anal-fistula/">NHS patient guide to anal fistula</a></li>
        </ul>
      </article>
      <Appointment concern="Ksharsutra evam Kshar Karam" />
    </div>
  );
}
