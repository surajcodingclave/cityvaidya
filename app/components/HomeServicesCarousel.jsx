'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { categories, conditions } from '../clinic';
import { conditionSlug } from '../services/condition-slug';
import ServiceLink from './ServiceLink';

const featuredImages = new Map([
  ['Rheumatoid Arthritis', '/home/arthritis.webp'],
  ['Asthma', '/home/asthma.webp'],
  ['Diabetes', '/home/diabetes.webp'],
  ['Insomnia', '/home/insomnia.webp'],
]);

const categoryImages = new Map([
  ['Joints & mobility', 'mobility'],
  ['Heart & circulation', 'circulation'],
  ['De-addiction', 'counseling'],
  ['Digestion', 'digestion'],
  ['Metabolic health', 'metabolic'],
  ['Women’s health', 'womens-health'],
  ['Kidney & liver', 'kidney-liver'],
  ['Sleep, mood & nerves', 'sleep-mood'],
  ['Respiratory health', 'respiratory'],
  ['Men’s health', 'mens-health'],
  ['Skin health', 'skin'],
  ['Urinary health', 'urinary'],
]);

const featuredOrder = [...featuredImages.keys()];
const initialPhotoCount = 4;
const builtInServices = conditions.map((name, index) => {
  const slug = conditionSlug(name);
  const [category, start, end] = categories.find(([, start, end]) => index >= start && index < end)
    || ['Clinic services', 0, conditions.length];
  const categoryImage = categoryImages.get(category);
  const image = featuredImages.get(name) || (categoryImage ? `/home/services/${categoryImage}.webp` : '/home/slide-ayurveda-botanicals.webp');
  const featuredIndex = featuredOrder.indexOf(name);
  // Space out cards that share the same category photo.
  const order = featuredIndex >= 0 ? featuredIndex - featuredOrder.length : (index - start + 0.5) / (end - start);
  return { name, category, image, slug, href: `/services/${slug}`, order };
}).sort((first, second) => first.order - second.order);

function advanceServices(track) {
  const firstCard = track.firstElementChild;
  if (!firstCard) return;
  const end = track.scrollWidth - track.clientWidth;
  const gap = parseFloat(getComputedStyle(track).columnGap);
  const step = firstCard.getBoundingClientRect().width + gap;
  if (track.scrollLeft >= end - 2) {
    track.scrollTo({ left: 0, behavior: 'instant' });
    return;
  }
  track.scrollBy({ left: step, behavior: 'smooth' });
}

export default function HomeServicesCarousel({ managedServices = [] }) {
  const overrides = new Map(managedServices.map(service => [service.slug, service.image]));
  const services = [
    ...builtInServices.map(service => ({ ...service, image: overrides.get(service.slug) || service.image })),
    ...managedServices.filter(service => service.description).map(service => ({
      ...service, category: 'Additional services', href: '/services/' + service.slug,
    })),
  ];
  const viewport = useRef(null);
  const [inView, setInView] = useState(false);
  const [visiblePhotos, setVisiblePhotos] = useState(() => new Set());
  const lastInteraction = useRef(0);
  const gesture = useRef(null);

  useEffect(() => {
    const track = viewport.current;
    const photoObserver = new IntersectionObserver((entries, observer) => {
      const visible = entries.filter(entry => entry.isIntersecting);
      if (!visible.length) return;
      for (const { target } of visible) observer.unobserve(target);
      setVisiblePhotos(current => new Set([...current, ...visible.map(({ target }) => target.dataset.servicePhoto)]));
    }, { root: track, rootMargin: '0px 300px' });
    for (const card of track.querySelectorAll('[data-service-photo]')) photoObserver.observe(card);
    return () => photoObserver.disconnect();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.intersectionRatio >= 0.4), { threshold: 0.4 });
    observer.observe(viewport.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const track = viewport.current;
    const timer = window.setInterval(() => {
      if (document.hidden || motion.matches || gesture.current?.dragging || track.matches(':hover, :focus-within')) return;
      if (Date.now() - lastInteraction.current < 4500) return;
      advanceServices(track);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [inView]);

  function startDrag(event) {
    lastInteraction.current = Date.now();
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    gesture.current = { id: event.pointerId, x: event.clientX, left: event.currentTarget.scrollLeft, dragging: false };
  }

  function moveDrag(event) {
    const start = gesture.current;
    if (start?.id !== event.pointerId) return;
    const distance = event.clientX - start.x;
    const track = event.currentTarget;
    if (!start.dragging) {
      if (Math.abs(distance) < 7) return;
      start.dragging = true;
      track.setPointerCapture(event.pointerId);
      track.classList.add('is-dragging');
      if (track.contains(document.activeElement)) document.activeElement.blur();
    }
    track.scrollLeft = start.left - distance;
  }

  function endDrag(event) {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    lastInteraction.current = Date.now();
    event.currentTarget.classList.remove('is-dragging');
  }

  return (
    <div className="home-services-carousel">
      <div className="home-services-track" ref={viewport} role="region" aria-label="Health conditions treated at the clinic"
        onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
        onPointerCancel={endDrag} onLostPointerCapture={endDrag}
        onPointerLeave={event => { if (!gesture.current?.dragging) endDrag(event); }}
        onDragStart={event => event.preventDefault()}>
        {services.map(({ name, category, image, href }, index) => (
          <article className="home-service-card" key={href} data-service-photo={index >= initialPhotoCount ? name : undefined}>
            <ServiceLink href={href} className="home-service-card-link" aria-label={`Learn about ${name}`}>
              <div className="home-service-photo">
                {(index < initialPhotoCount || visiblePhotos.has(name)) &&
                  <Image src={image} alt={name} fill sizes="(max-width: 620px) min(72vw, 270px), (max-width: 900px) 33vw, 290px" />}
              </div>
              <div className="card-copy"><span className="home-service-category">{category}</span><h3>{name}</h3><span className="home-service-more">View condition</span></div>
            </ServiceLink>
          </article>
        ))}
      </div>
      <p className="home-services-count">Browse all {services.length} conditions</p>
    </div>
  );
}
