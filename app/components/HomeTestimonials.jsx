'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

const reviewSource = 'https://chikitsak.com/wellness-centers/city-vaidya-ayurveda-clinic-and-panchkarma-centre-kanpur';

const reviews = [
  {
    name: 'Aman Solanki',
    quote: 'Very good treatment for Acne and Skin related issues',
    photo: '/home/testimonial-portrait.webp',
  },
  {
    name: 'Aviral Singh',
    quote: 'Authentic Ayurveda treatments with noticeable results. Highly recommended',
    initials: 'AS',
    source: reviewSource,
    sourceLabel: 'Published review',
  },
  {
    name: 'Supriya Patel',
    quote: "Good Ayurveda clinic. I'm satisfied with the medicine.",
    initials: 'SP',
    source: reviewSource,
    sourceLabel: 'Review excerpt',
  },
];

export default function HomeTestimonials() {
  const track = useRef(null);
  const [paused, setPaused] = useState(false);

  function move(direction, autoplay = false) {
    const element = track.current;
    const end = element.scrollWidth - element.clientWidth;
    const step = element.children[1].offsetLeft - element.firstElementChild.offsetLeft;
    const atEdge = direction > 0 ? element.scrollLeft >= end - 2 : element.scrollLeft <= 2;
    element.scrollTo({
      left: atEdge ? (direction > 0 ? 0 : end) : element.scrollLeft + direction * step,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches || (autoplay && atEdge) ? 'instant' : 'smooth',
    });
  }

  useEffect(() => {
    if (paused) return;
    const element = track.current;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .35 });
    observer.observe(element);
    const timer = window.setInterval(() => {
      if (visible && !document.hidden && !motion.matches && !element.matches(':hover, :focus-within')) move(1, true);
    }, 4500);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [paused]);

  return <section className="section home-testimonial" aria-labelledby="home-testimonial-title">
    <div className="shell">
      <div className="testimonial-heading">
        <h2 id="home-testimonial-title">Testimonials</h2>
        <div className="testimonial-controls" aria-label="Testimonial controls">
          <button type="button" aria-label="Previous testimonial" onClick={() => move(-1)}>←</button>
          <button type="button" aria-label={paused ? 'Play testimonials' : 'Pause testimonials'} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button>
          <button type="button" aria-label="Next testimonial" onClick={() => move(1)}>→</button>
        </div>
      </div>
      <div className="testimonial-track" ref={track} role="region" aria-label="Patient testimonials" tabIndex={0}
        onPointerDown={() => setPaused(true)}>
        {reviews.map(review => <figure className="testimonial-card" key={review.name}>
          <span className="testimonial-quote-mark" aria-hidden="true">“</span>
          <blockquote>{review.quote}</blockquote>
          <figcaption>
            {review.photo
              ? <Image className="testimonial-avatar" src={review.photo} alt="" width={52} height={52} />
              : <span className="testimonial-avatar" aria-hidden="true">{review.initials}</span>}
            <div>
              <strong>{review.name}</strong>
              {review.source && <a href={review.source} aria-label={`${review.sourceLabel} by ${review.name}`}>{review.sourceLabel}</a>}
            </div>
          </figcaption>
        </figure>)}
      </div>
    </div>
  </section>;
}
