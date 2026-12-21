import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import ListingCard from '../components/ListingCard';
import { LoadingGrid, EmptyState, ErrorState, Notice } from '../components/States';

const HERO_IMAGES = [
  { src: 'https://images.unsplash.com/photo-1576446688351-2936b8f848d6?q=80&w=800&auto=format&fit=crop', alt: 'bicycle', fallback: '/images/bicycle.svg' },
  { src: 'https://images.unsplash.com/photo-1552434497-2d329c1f1692?q=80&w=800&auto=format&fit=crop', alt: 'guitar', fallback: '/images/guitar.svg' },
  { src: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800&auto=format&fit=crop', alt: 'sneakers', fallback: '/images/sneakers.svg' },
];

const STEPS = [
  {
    title: 'Browse what you need',
    body: 'Search listings by keyword or category. Anything from phones to furniture, posted by people nearby.',
  },
  {
    title: 'Contact the seller',
    body: 'Signed in? Send the seller a message straight from the listing page. Your conversation lives in Messages.',
  },
  {
    title: 'Meet and complete the deal',
    body: 'Agree on price and pickup, then mark the item sold so it disappears from the marketplace.',
  },
];

const CATEGORY_IMAGES: Record<string, { src: string; fallback: string }> = {
  Electronics: { src: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400&auto=format&fit=crop', fallback: '/images/phone.svg' },
  Furniture: { src: 'https://images.unsplash.com/photo-1555040945-d9761ff82b78?q=80&w=400&auto=format&fit=crop', fallback: '/images/sofa.svg' },
  Clothing: { src: 'https://images.unsplash.com/photo-1523381294817-50f9b740f459?q=80&w=400&auto=format&fit=crop', fallback: '/images/shirt.svg' },
  Books: { src: 'https://images.unsplash.com/photo-1507842217129-2e9749cbbf03?q=80&w=400&auto=format&fit=crop', fallback: '/images/books.svg' },
  Home: { src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop', fallback: '/images/lamp.svg' },
  Sports: { src: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=400&auto=format&fit=crop', fallback: '/images/sneakers.svg' },
  Music: { src: 'https://images.unsplash.com/photo-1552434497-2d329c1f1692?q=80&w=400&auto=format&fit=crop', fallback: '/images/guitar.svg' },
  Other: { src: 'https://images.unsplash.com/photo-1556742049-0cfed4f7a06d?q=80&w=400&auto=format&fit=crop', fallback: '/images/market-default.svg' },
};

const WHY_SELL = [
  { title: 'Post in under a minute', body: 'Title, price, category, photo. Your listing is live right away.' },
  { title: 'Reach local buyers', body: 'Listings show your name and city so neighbours can find you.' },
  { title: 'You stay in control', body: 'Edit, delete, or mark your items sold whenever you want.' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [featured, setFeatured] = useState({ status: 'idle', data: null, error: '' });

  const loadFeatured = useCallback(() => {
    setFeatured((s) => ({ ...s, status: 'loading' }));
    api
      .get('/listings/', { params: { page: 1, page_size: 6 } })
      .then((res) => setFeatured({ status: 'ok', data: res.data, error: '' }))
      .catch((e) => setFeatured({ status: 'error', data: null, error: '' }));
  }, []);

  useEffect(() => {
    loadFeatured();
  }, [loadFeatured]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!q.trim()) return;
    navigate(`/browse?q=${encodeURIComponent(q.trim())}`);
  };

  const data = featured.data;

  return (
    <>
      <section className="landing-hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Isoko Marketplace</span>
            <h1>Good things deserve a second owner.</h1>
            <p className="lead">
              Buy and sell second-hand goods near you &mdash; phones, furniture, clothes, books and more.
              Message the seller directly and close the deal in person.
            </p>
            <form className="search" onSubmit={handleSearch}>
              <span className="search-icon" aria-hidden="true" />
              <input
                type="search"
                name="q"
                placeholder="Search for a bicycle, sofa, phone&hellip;"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
              <button type="submit" className="btn btn-yellow">Search</button>
            </form>
            <div className="ctas" style={{ marginTop: '1rem' }}>
              <Link to="/browse" className="btn btn-dark">Browse items</Link>
              <Link to="/login" className="btn btn-ghost" style={{ marginLeft: '0.5rem' }}>Post an item</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            {HERO_IMAGES.map((img, i) => (
              <div key={img.alt} className={`art-card ${i === 0 ? 'art-card-main' : 'art-card-small'}`}>
                <img src={img.src} alt={img.alt} onError={(e) => { e.target.src = img.fallback; }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section landing-steps">
        <div className="section-head">
          <h2>How it works</h2>
        </div>
        <div className="steps">
          {STEPS.map((step, i) => (
            <div key={i} className="step">
              <div className="step-num">{i + 1}</div>
              <div>
                <h3>{step.title}</h3>
                <p className="muted">{step.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="wrap section landing-categories">
        <div className="section-head">
          <h2>Shop by category</h2>
          <Link to="/browse" className="btn btn-ghost">View all categories</Link>
        </div>
        <div className="category-grid">
          {Object.entries(CATEGORY_IMAGES).map(([name, img]) => (
            <Link key={name} to={`/browse?category=${name}`} className="category-tile">
              <div className="category-tile-icon">
                <img src={img.src} alt={name} onError={(e) => { e.target.src = img.fallback; }} />
              </div>
              <span className="category-tile-label">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section landing-featured">
        <div className="section-head">
          <h2>Featured items</h2>
          {data && <span className="muted">{data.count} item{data.count !== 1 ? 's' : ''} available</span>}
        </div>

        {featured.status === 'loading' && <LoadingGrid count={6} />}
        {featured.status === 'error' && <ErrorState message="Could not load featured items." onRetry={loadFeatured} />}
        {data && data.results.length === 0 && (
          <EmptyState title="No items yet" text="Be the first to post something for sale.">
            <Link to="/login" className="btn btn-dark">Post an item</Link>
          </EmptyState>
        )}
        {data && data.results.length > 0 && (
          <div className="grid featured-grid">
            {data.results.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        )}
      </section>

      <section className="wrap section landing-why">
        <div className="section-head">
          <h2>Why sell on Isoko?</h2>
        </div>
        <div className="why-grid">
          {WHY_SELL.map((w, i) => (
            <div key={i} className="why-card">
              <h3>{w.title}</h3>
              <p className="muted">{w.body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="landing-footer">
        <div className="wrap">
          <div className="footer-inner">
            <div className="footer-brand">
              <span className="brand-tag" aria-hidden="true" />
              <strong>Isoko</strong>
              <p className="muted" style={{ marginTop: '0.35rem', fontSize: '0.8rem' }}>
                Second-hand goods, bought and sold nearby.
              </p>
            </div>
            <nav className="footer-nav" aria-label="Footer">
              <div className="footer-col">
                <h4>For buyers</h4>
                <ul>
                  <li><Link to="/browse">Browse listings</Link></li>
                  <li><Link to="/messages">Messages</Link></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>For sellers</h4>
                <ul>
                  <li><Link to="/login">Post an item</Link></li>
                  <li><Link to="/my-listings">Manage listings</Link></li>
                </ul>
              </div>
              <div className="footer-col">
                <h4>Account</h4>
                <ul>
                  <li><Link to="/login">Log in</Link></li>
                  <li><Link to="/sellers">Seller directory</Link></li>
                </ul>
              </div>
            </nav>
          </div>
          <p className="footer-note" style={{ marginTop: '1rem', fontSize: '0.8rem', opacity: 0.6 }}>
            &copy; {new Date().getFullYear()} Isoko Marketplace. All rights reserved.
          </p>
        </div>
      </footer>
    </>
  );
}
