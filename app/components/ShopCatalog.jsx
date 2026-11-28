'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { formatPrice, productOrder, products } from '../clinic';
import { Icon, WhatsAppIcon } from './UI';

export default function ShopCatalog() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sort, setSort] = useState('featured');
  const [search, setSearch] = useState('');
  const [priceRange, setPriceRange] = useState('all');
  const [preview, setPreview] = useState(null);
  const [actualSize, setActualSize] = useState(false);
  const dialog = useRef(null);
  const searchInput = useRef(null);

  // Collect unique categories
  const categoriesList = useMemo(() => {
    const cats = Array.from(new Set(products.map(p => p.category)));
    return ['All', ...cats];
  }, []);

  // Featured highlight products (top featured kits)
  const featuredKits = useMemo(() => {
    return products.slice(0, 2);
  }, []);

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLowerCase().replaceAll("'", '’');
    let list = products.filter(product => {
      const matchSearch = (product.name + ' ' + product.category + ' ' + product.description).toLowerCase().includes(query);
      const matchCategory = selectedCategory === 'All' || product.category === selectedCategory;
      const matchPrice =
        priceRange === 'all'
          ? true
          : priceRange === 'under-2500'
          ? product.price < 2500
          : product.price >= 2500;
      return matchSearch && matchCategory && matchPrice;
    });

    if (sort === 'low') {
      list.sort((a, b) => a.price - b.price);
    } else if (sort === 'high') {
      list.sort((a, b) => b.price - a.price);
    } else if (sort === 'alpha') {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [search, selectedCategory, priceRange, sort]);

  function openPhoto(product) {
    setPreview(product);
    setActualSize(false);
    dialog.current?.showModal();
  }

  const clearAllFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setPriceRange('all');
    setSort('featured');
    if (searchInput.current) searchInput.current.focus();
  };

  const isFiltered = search !== '' || selectedCategory !== 'All' || priceRange !== 'all' || sort !== 'featured';

  return (
    <div className="shop-catalog-wrapper">
      {/* Featured Kits Spotlight Section */}
      {!search && selectedCategory === 'All' && priceRange === 'all' && (
        <section className="shop-spotlight-section" aria-label="Featured Herbal Kits">
          <div className="spotlight-header">
            <span className="spotlight-tag">
              <Icon name="leaf" /> Handcrafted Formulations
            </span>
            <h2 className="spotlight-title">Featured Treatment Kits</h2>
            <p className="spotlight-desc">Specially formulated holistic combinations for targeted wellness and sustained rejuvenation.</p>
          </div>
          <div className="spotlight-grid">
            {featuredKits.map((item) => (
              <div className="spotlight-card" key={item.slug}>
                <div className="spotlight-badge">Featured</div>
                <div className="spotlight-image-wrap">
                  <Image
                    src={`/products/${item.image}.jpg`}
                    alt={item.name}
                    width={400}
                    height={400}
                    className="spotlight-image"
                  />
                  <button
                    className="spotlight-zoom-btn"
                    type="button"
                    title="Enlarge photo"
                    onClick={() => openPhoto(item)}
                  >
                    <Icon name="zoom" />
                  </button>
                </div>
                <div className="spotlight-info">
                  <span className="spotlight-cat">{item.category}</span>
                  <h3 className="spotlight-name">
                    <Link href={`/product/${item.slug}`}>{item.name}</Link>
                  </h3>
                  <p className="spotlight-text">{item.description}</p>
                  <div className="spotlight-footer">
                    <span className="spotlight-price">{formatPrice(item.price)}</span>
                    <a className="button button-accent spotlight-btn" href={productOrder(item)}>
                      <WhatsAppIcon /> Order Now
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Controls & Filters */}
      <div className="shop-controls-panel">
        <div className="shop-search-sort-row">
          <div className="search-field shop-search-input">
            <Icon name="search" />
            <input
              type="search"
              ref={searchInput}
              value={search}
              placeholder="Search herbal kit, e.g. Immunity, Hair, Sleep..."
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search products"
            />
            {search && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearch('')}
                title="Clear text"
              >
                ✕
              </button>
            )}
          </div>

          <div className="shop-sort-controls">
            <label className="shop-dropdown-label">
              <span className="label-caption">Price Filter:</span>
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="shop-select"
              >
                <option value="all">All Prices</option>
                <option value="under-2500">Under ₹2,500</option>
                <option value="above-2500">₹2,500 and above</option>
              </select>
            </label>

            <label className="shop-dropdown-label">
              <span className="label-caption">Sort by:</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="shop-select"
              >
                <option value="featured">Featured First</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="alpha">Alphabetical (A-Z)</option>
              </select>
            </label>
          </div>
        </div>

        {/* Interactive Category Chips */}
        <div className="shop-categories-tabs" role="tablist" aria-label="Product Categories">
          {categoriesList.map((cat) => {
            const count = cat === 'All' 
              ? products.length 
              : products.filter(p => p.category === cat).length;
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`category-chip ${isActive ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                <span>{cat}</span>
                <span className="category-chip-count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Active Filter Status & Reset */}
        <div className="shop-status-bar">
          <p className="shop-results-count" role="status">
            Showing <strong>{filteredProducts.length}</strong> {filteredProducts.length === 1 ? 'kit' : 'kits'}
            {selectedCategory !== 'All' && <span> in <em>{selectedCategory}</em></span>}
          </p>

          {isFiltered && (
            <button
              type="button"
              className="shop-reset-link"
              onClick={clearAllFilters}
            >
              Reset all filters ↺
            </button>
          )}
        </div>
      </div>

      {/* Main Catalog Grid */}
      {filteredProducts.length ? (
        <div className="shop-grid">
          {filteredProducts.map((product) => (
            <article className="product-card enhanced-product-card" key={product.slug}>
              <div className="product-card-top">
                <Link className="product-image" href={`/product/${product.slug}`} aria-label={product.name}>
                  <Image
                    src={`/products/${product.image}.jpg`}
                    alt={product.name}
                    width={1280}
                    height={1280}
                    quality={90}
                    sizes="(max-width: 480px) calc(100vw - 34px), (max-width: 980px) 47vw, (max-width: 1272px) 31vw, 388px"
                  />
                </Link>
                <button
                  className="quick-zoom-action"
                  type="button"
                  aria-label={`Enlarge photo of ${product.name}`}
                  onClick={() => openPhoto(product)}
                >
                  <Icon name="zoom" />
                  <span>Quick View</span>
                </button>
              </div>

              <div className="card-copy">
                <div className="product-meta">
                  <span className="featured-label-pill">{product.category}</span>
                  <span className="verified-badge">
                    <Icon name="leaf" /> 100% Ayurvedic
                  </span>
                </div>
                <h2>
                  <Link href={`/product/${product.slug}`}>{product.name}</Link>
                </h2>
                <p className="product-brief">{product.description}</p>
                <div className="product-price-row">
                  <div>
                    <span className="price-sub">Clinic Price</span>
                    <p className="price">{formatPrice(product.price)}</p>
                  </div>
                  <span className="delivery-note">Free WhatsApp Enquiry</span>
                </div>
                <div className="product-card-actions">
                  <a className="button" href={productOrder(product)}>
                    <WhatsAppIcon /> Enquire & Order
                  </a>
                  <Link className="button button-outline view-details-btn" href={`/product/${product.slug}`}>
                    Details
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state shop-empty-state">
          <div className="empty-state-icon">
            <Icon name="search" />
          </div>
          <h3>No matching Ayurvedic products found</h3>
          <p>We couldn't find any treatment kit matching your exact filters. Try adjusting your search query or clear selected categories.</p>
          <button
            type="button"
            className="button button-secondary"
            onClick={clearAllFilters}
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Modal Dialog for Product Image Zoom */}
      <dialog
        className="product-dialog"
        ref={dialog}
        aria-labelledby="product-photo-title"
        onClose={() => setPreview(null)}
        onClick={(event) => {
          if (event.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="product-preview">
          <div className="preview-bar">
            <div>
              <span className="featured-label-pill">{preview?.category}</span>
              <h2 id="product-photo-title">{preview?.name}</h2>
            </div>
            <button
              className="icon-button"
              type="button"
              aria-label="Close photo"
              onClick={() => dialog.current?.close()}
            >
              <Icon name="close" />
            </button>
          </div>
          {preview && (
            <>
              <div
                className="photo-viewport"
                data-actual-size={actualSize}
                tabIndex={0}
                role="region"
                aria-label={preview.name + ' photo'}
              >
                <Image
                  src={`/products/${preview.image}.jpg`}
                  alt={preview.name}
                  width={1280}
                  height={1280}
                  unoptimized
                  loading="eager"
                />
              </div>
              <div className="preview-actions">
                <button
                  className="button button-secondary"
                  type="button"
                  onClick={() => setActualSize(!actualSize)}
                >
                  {actualSize ? 'Fit image' : 'View actual size'}
                </button>
                <div className="preview-order-cta">
                  <span className="price">{formatPrice(preview.price)}</span>
                  <a className="button" href={productOrder(preview)}>
                    <WhatsAppIcon /> Order on WhatsApp
                  </a>
                </div>
              </div>
            </>
          )}
        </div>
      </dialog>
    </div>
  );
}
