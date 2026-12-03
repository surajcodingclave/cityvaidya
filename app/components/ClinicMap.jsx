import { address, mapDirections, mapEmbed } from '../clinic';
import { Icon } from './UI';

export default function ClinicMap() {
  return <div className="footer-map-card">
    <iframe
      className="home-map"
      title="Map showing City Vaidya Clinic near IIT Gate in Kanpur"
      src={mapEmbed}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
    <div className="footer-map-details">
      <p><Icon name="pin" /><span>{address}</span></p>
      <a className="footer-map-directions" href={mapDirections} target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
    </div>
  </div>;
}
