import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import ListingCard from '../components/ListingCard';
import { LoadingGrid, EmptyState, ErrorState, Notice } from '../components/States';

const HERO_IMAGES = [
  { src: '/images/byscle.png', alt: 'bicycle' },
  { src: '/images/guital.png', alt: 'guitar' },
  { src: '/images/image.png', alt: 'sneakers' },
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

const CATEGORY_IMAGES = {
  Electronics: '/images/electronics.png',
  Furniture: '/images/sofa.svg',
  Clothing: '/images/clothings.png',
  Books: '/images/books.png',
  Home: '/images/home.png',
  Sports: '/images/sport.png',
  Music: '/images/music.png',
  Other: '/images/backpack.svg',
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
  const [activeSlide, setActiveSlide] = useState(0);
  const [timer, setTimer] = useState(null);

  const nextSlide = () => setActiveSlide((i) => (i + 1) % HERO_IMAGES.length);
  const prevSlide = () => setActiveSlide((i) => (i - 1 + HERO_IMAGES.length) % HERO_IMAGES.length);

  const resetTimer = () => {
    if (timer) clearInterval(timer);
    const t = setInterval(nextSlide, 5000);
    setTimer(t);
  };

  const loadFeatured = useCallback(() => {
    setFeatured((s) => ({ ...s, status: 'loading' }));
    api
      .get('/listings/', { params: { page: 1, page_size: 6 } })
      .then((res) => setFeatured({ status: 'ok', data: res.data, error: '' }))
      .catch((e) => setFeatured({ status: 'error', data: null, error: '' }));
  }, []);

  useEffect(() => {
    loadFeatured();
    resetTimer();
    return () => { if (timer) clearInterval(timer); };
  }, [loadFeatured, timer]);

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
            <div className="ctas" style={{ marginTop: '1.5rem' }}>
              <Link to="/browse" className="btn btn-dark">Browse items</Link>
              <Link to="/login" className="btn btn-ghost" style={{ marginLeft: '0.75rem' }}>Post an item</Link>
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="carousel-wrap">
              <div className="carousel-track">
                {HERO_IMAGES.map((img, i) => (
                  <div key={img.alt} className={`carousel-slide${activeSlide === i ? ' active' : ''}`}>
                    <img src={img.src} alt={img.alt} />
                  </div>
                ))}
              </div>
              <div className="carousel-dots">
                {HERO_IMAGES.map((_, i) => (
                  <button
                    key={i}
                    className={`carousel-dot${activeSlide === i ? ' active' : ''}`}
                    onClick={() => { setActiveSlide(i); resetTimer(); }}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
              <button className="carousel-btn carousel-prev" onClick={() => { prevSlide(); resetTimer(); }} aria-label="Previous">‹</button>
              <button className="carousel-btn carousel-next" onClick={() => { nextSlide(); resetTimer(); }} aria-label="Next">›</button>
            </div>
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
          <div>
            <h2>Shop by category</h2>
            <p className="muted">Browse second-hand goods by type</p>
          </div>
          <Link to="/browse" className="btn btn-dark">View all categories</Link>
        </div>
        <div className="category-grid">
          <Link to="/browse" className="category-tile category-tile-all">
            <div className="category-tile-image"><span aria-hidden="true">☰</span></div>
            <span className="category-tile-label">All categories</span>
          </Link>
          {Object.entries(CATEGORY_IMAGES).map(([name, src]) => (
            <Link
              key={name}
              to={`/browse?category=${name}`}
              className={`category-tile category-tile-${name.toLocaleLowerCase()}`}
            >
              <div className="category-tile-image">
                <img src={src} alt={name} />
              </div>
              <span className="category-tile-label">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="wrap section landing-featured">
        <div className="section-head">
          <div>
            <h2>Featured items</h2>
            <p className="muted">Recently added listings</p>
          </div>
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
          <div className="featured-grid">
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
