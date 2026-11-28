import { mapDirections, mapEmbed } from '../clinic';

export default function ClinicMap() {
  return <>
    <iframe
      className="home-map"
      title="Map showing City Vaidya Clinic near IIT Gate in Kanpur"
      src={mapEmbed}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
    <a className="footer-map-directions" href={mapDirections} target="_blank" rel="noopener noreferrer">Get directions <span aria-hidden="true">↗</span></a>
  </>;
}
