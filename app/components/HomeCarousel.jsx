'use client';

import Image from 'next/image';
import { useEffect, useState } from 'react';

const slides = [
  {
    src: '/home/slide-ayurveda-botanicals.webp',
    alt: 'Tulsi leaves, amla, and turmeric beside a brass mortar and pestle',
  },
  {
    src: '/home/slide-herbs-hd.webp',
    alt: 'Yoga practice and a selection of Ayurvedic herbs',
  },
  {
    src: '/home/slide-mortar-hd.webp',
    alt: 'Traditional mortar and pestle, herbs and flowing water',
  },
];

export default function HomeCarousel() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState([]);
  const [paused, setPaused] = useState(false);
  const [canPlay, setCanPlay] = useState(false);
  const next = (active + 1) % slides.length;
  const firstIsReady = ready.includes(0);
  const nextIsReady = ready.includes(next);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    function updatePlayback() {
      setCanPlay(!motion.matches && !document.hidden);
    }
    updatePlayback();
    motion.addEventListener('change', updatePlayback);
    document.addEventListener('visibilitychange', updatePlayback);
    return () => {
      motion.removeEventListener('change', updatePlayback);
      document.removeEventListener('visibilitychange', updatePlayback);
    };
  }, []);

  useEffect(() => {
    if (!canPlay || paused || !nextIsReady) return;
    const timer = window.setTimeout(() => setActive(next), 5500);
    return () => window.clearTimeout(timer);
  }, [canPlay, next, nextIsReady, paused]);

  return (
    <section className="home-carousel" aria-label="Ayurveda images" aria-roledescription="carousel">
      <div className="home-slides" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        {slides.map((slide, index) => {
          const isActive = active === index;
          const loadImage = index === 0 || ready.includes(index) || (canPlay && firstIsReady && index === next);
          return (
            <div className={isActive ? 'home-slide is-active' : 'home-slide'} key={slide.src} aria-hidden={!isActive}>
              {loadImage && <Image
                src={slide.src}
                alt={slide.alt}
                fill
                sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1272px) 63vw, 760px"
                priority={index === 0}
                loading={index === 0 ? undefined : 'eager'}
                fetchPriority={index === 0 ? undefined : 'low'}
                onLoad={() => setReady(current => current.includes(index) ? current : [...current, index])}
              />}
            </div>
          );
        })}
      </div>
    </section>
  );
}
