'use client';

import Image from 'next/image';
import { useMemo, useState } from 'react';
import { categories, conditions } from '../clinic';
import { conditionSlug } from '../services/condition-slug';
import Appointment from './Appointment';
import ServiceLink from './ServiceLink';
import { Icon } from './UI';

export default function ServiceDirectory({ images, customServices = [] }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const query = search.trim().toLowerCase();
  const groups = useMemo(() => {
    const all = categories.map(([label, start, end]) => [label, conditions.slice(start, end).map((name, index) => ({
      name, slug: conditionSlug(name), image: images[start + index],
    }))]);
    if (customServices.length) all.push(['Additional services', customServices]);
    return all.filter(([label]) => !category || label === category)
      .map(([label, items]) => [label, items.filter(({ name }) => name.toLowerCase().includes(query))])
      .filter(([, items]) => items.length);
  }, [category, query, images, customServices]);
  const count = groups.reduce((total, [, items]) => total + items.length, 0);

  function clearFilters() {
    setSearch('');
    setCategory('');
  }

  return (
    <>
      <section className="section shell service-index" aria-labelledby="service-index-title">
        <div className="service-index-intro">
          <span className="services-eyebrow"><Icon name="leaf" /> Care for your wellbeing</span>
          <h2 id="service-index-title">Find care for what’s troubling you</h2>
          <p>Explore conditions by name or body system. Choose a card for a detailed overview and care information.</p>
        </div>
        <div className="services-filter-box">
          <div className="services-search-col">
            <label htmlFor="service-search-input">Search conditions</label>
            <div className="search-field">
              <Icon name="search" />
              <input id="service-search-input" type="search" placeholder="Try asthma, migraine or arthritis" value={search} onChange={(event) => setSearch(event.target.value)} />
            </div>
          </div>
          <div className="services-category-col">
            <label htmlFor="service-category-select">Browse by body system</label>
            <select id="service-category-select" value={category} onChange={(event) => setCategory(event.target.value)}>
              <option value="">All conditions</option>
              {categories.map(([label]) => <option key={label}>{label}</option>)}
              {customServices.length > 0 && <option>Additional services</option>}
            </select>
          </div>
        </div>
        <div className="services-toolbar">
          <p className="results services-counter-text" role="status">{count} conditions</p>
          {(search || category) && <button type="button" className="button button-secondary" onClick={clearFilters}>Clear filters</button>}
        </div>
        {groups.length ? (
          <div className="service-category-grid">
            {groups.map(([label, items]) => (
              <section key={label} id={conditionSlug(label)} className="service-category">
                <h3><span className="service-category-icon"><Icon name="leaf" /></span>{label}<span className="category-count">{items.length}</span></h3>
                <ul className="condition-card-grid">
                  {items.map(({ name, slug, image }) => (
                    <li key={slug}>
                      <ServiceLink href={'/services/' + slug} className="illness-card" title={`Read about ${name}`}>
                        <span className="illness-card-photo">
                          <Image src={image} alt={name} fill unoptimized={image.startsWith('/services/cards/')} sizes="(max-width: 539px) 45vw, (max-width: 819px) 30vw, 220px" />
                        </span>
                        <span className="illness-card-name">{name}<span aria-hidden="true">→</span></span>
                      </ServiceLink>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <div className="empty-state"><p>No conditions match your search and filters.</p></div>
        )}
      </section>
      <Appointment />
    </>
  );
}
