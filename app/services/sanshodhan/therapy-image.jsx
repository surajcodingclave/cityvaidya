import Image from 'next/image';

export default function TherapyImage({ slug }) {
  return <div className="therapy-image">
    <Image src={`/services/therapies/${slug}.webp`} alt="" fill sizes="(max-width: 580px) 92vw, (max-width: 980px) 45vw, 380px" />
  </div>;
}
