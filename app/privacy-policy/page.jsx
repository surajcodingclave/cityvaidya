import { PageHero } from '../components/UI';
import { email } from '../clinic';

export const metadata = { title: 'Privacy policy' };

export default function Page() {
  return <><PageHero title="Privacy policy" /><article className="section shell policy">
    <h2>Who we are</h2><p>City Vaidya Clinic is based in Kanpur, Uttar Pradesh. Our website is cityvaidya.co.in.</p>
    <h2>Appointment enquiries</h2><p>The appointment form prepares a WhatsApp message using the details you enter. Review the message in WhatsApp before sending it to the clinic.</p>
    <h2>External services</h2><p>WhatsApp and Google Maps apply their own privacy practices. They may collect information about your activity when you follow a link to their services.</p>
    <h2>Privacy questions and requests</h2><p>To ask about your information, request a copy or request deletion, email <a href={`mailto:${email}`}>{email}</a>. Some information may need to be retained for administrative, legal or security reasons.</p>
    <p><a className="text-link" href="https://cityvaidya.co.in/privacy-policy/">View the clinic’s published privacy policy</a></p>
  </article></>;
}
