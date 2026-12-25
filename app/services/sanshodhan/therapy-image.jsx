import Image from 'next/image';

export default function TherapyImage({ slug, name }) {
  return <div className="therapy-image">
    <Image src={`/services/therapies/${slug}.webp`} alt={name ? `${name} therapy illustration` : 'Ayurvedic therapy illustration'} fill sizes="(max-width: 580px) 92vw, (max-width: 980px) 45vw, 380px" />
  </div>;
}
