'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { Icon } from './UI';

const clinicPhotos = [1, 2, 3].map((number) => ({
  src: '/clinic-' + number + '.webp',
  alt: 'City Vaidya Clinic gallery photo ' + number,
}));

export default function ClinicGallery({ photos: basePhotos = clinicPhotos, extraPhotos = [], label = 'Clinic photo viewer' }) {
  const photos = [...extraPhotos, ...basePhotos];
  const [index, setIndex] = useState(0);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const changePhoto = (offset) => setIndex((current) => (current + offset + photos.length) % photos.length);

  return <>
    <div className="gallery-grid">{photos.map((photo, position) => <button className={photo.credentials ? 'expert-card' : 'gallery-tile'} key={photo.src} type="button" aria-haspopup="dialog" aria-label={'Enlarge ' + photo.alt + (photo.credentials ? ' ' + photo.credentials : '')} onClick={(event) => {
      trigger.current = event.currentTarget;
      setIndex(position);
      dialog.current.showModal();
    }}>
      {photo.credentials ? <>
        <Image src={photo.src} alt={photo.alt} width={320} height={320} sizes="(max-width: 480px) 110px, 170px" />
        <span className="expert-info"><strong>{photo.alt}</strong> <span>{photo.credentials}</span></span>
      </> : <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 640px) 92vw, (max-width: 950px) 45vw, 380px" />}
      <span className="gallery-zoom"><Icon name="zoom" /></span>
    </button>)}</div>
    <dialog ref={dialog} className="gallery-dialog" aria-label={label} onClose={() => trigger.current?.focus()} onClick={(event) => {
      if (event.target === event.currentTarget) dialog.current.close();
    }} onKeyDown={(event) => {
      if (event.key === 'ArrowRight') changePhoto(1);
      if (event.key === 'ArrowLeft') changePhoto(-1);
    }}>
      <div className="dialog-inner">
        <button className="icon-button dialog-close" type="button" aria-label="Close photo viewer" onClick={() => dialog.current.close()}><Icon name="close" /></button>
        <div className="dialog-image"><Image src={photos[index].src} alt={photos[index].alt} fill sizes="(max-width: 980px) 92vw, 920px" /></div>
        {photos[index].credentials && <p className="expert-caption" aria-live="polite">{photos[index].alt} {photos[index].credentials}</p>}
        <div className="dialog-controls"><button type="button" className="button button-secondary" onClick={() => changePhoto(-1)}>Previous</button><span aria-live="polite">{index + 1} / {photos.length}</span><button type="button" className="button button-secondary" onClick={() => changePhoto(1)}>Next</button></div>
      </div>
    </dialog>
  </>;
}
