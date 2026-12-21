import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, CATEGORIES, formatPrice, getApiErrorMessage } from '../services/api';
import ListingCard from '../components/ListingCard';
import { LoadingGrid, EmptyState, ErrorState, Notice } from '../components/States';

const CATEGORY_ICONS = {
  Electronics: '/images/electronics.png',
  Furniture: '/images/sofa.svg',
  Clothing: '/images/clothings.png',
  Books: '/images/books.png',
  Home: '/images/home.png',
  Sports: '/images/sport.png',
  Music: '/images/music.png',
  Other: '/images/backpack.svg',
};

const HERO_ART = [
  { src: '/images/sport.png', alt: 'sports', cls: 'art-card-main' },
  { src: '/images/guitar.svg', alt: 'guitar', cls: 'art-card-small art-card-guitar' },
  { src: '/images/sneakers.svg', alt: 'sneakers', cls: 'art-card-small art-card-sneakers' },
];

export default function Home() {
  const [q, setQ] = useState('');
  const [debouncedQ, setDebouncedQ] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({ status: 'loading', data: null, error: '' });

  useEffect(() => {
    const t = setTimeout(() => { setDebouncedQ(q.trim()); setPage(1); }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const load = useCallback(() => {
    setState((s) => ({ ...s, status: 'loading' }));
    api
      .get('/listings/', { params: { page, category, q: debouncedQ, page_size: 8 } })
      .then((res) => setState({ status: 'ok', data: res.data, error: '' }))
      .catch((e) => setState({ status: 'error', data: null, error: getApiErrorMessage(e) }));
  }, [page, category, debouncedQ]);

  useEffect(load, [load]);

  const data = state.data;

  return (
    <>
      <section className="hero">
        <div className="wrap hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Marketplace for everyday finds</span>
            <h1>Good things deserve a second owner.</h1>
            <p className="lead">Find a bicycle, a sofa or a school bag from someone nearby, then message the seller in one tap.</p>
            <label className="search">
              <span className="search-icon" aria-hidden="true"></span>
              <input
                type="search"
                placeholder="Search for a bicycle, sofa, phone…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            <div className="chips" role="group" aria-label="Filter by category">
              <button className={!category ? 'chip on' : 'chip'} onClick={() => { setCategory(''); setPage(1); }}>All</button>
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  className={category === c ? 'chip on' : 'chip'}
                  onClick={() => { setCategory(c); setPage(1); }}
                >
                  <img src={CATEGORY_ICONS[c]} alt={c} className="chip-icon" />
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            {HERO_ART.map((a) => (
              <div key={a.alt} className={`art-card ${a.cls}`}>
                <img src={a.src} alt={a.alt} />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>{category || 'All'} listings</h2>
          {data && <span className="muted">{data.count} {data.count === 1 ? 'item' : 'items'}</span>}
        </div>

        {state.status === 'loading' && !data && <LoadingGrid />}
        {state.status === 'error' && <ErrorState message={state.error} onRetry={load} />}
        {data && data.results.length === 0 && (
          <EmptyState title="Nothing matches yet" text={debouncedQ || category ? 'Try a different word or clear the filter.' : 'No one has posted an item yet.'}>
            {(debouncedQ || category) && (
              <button className="btn btn-dark" onClick={() => { setQ(''); setCategory(''); }}>Clear search and filter</button>
            )}
          </EmptyState>
        )}
        {data && data.results.length > 0 && (
          <div className={state.status === 'loading' ? 'grid dim' : 'grid'}>
            {data.results.map((l) => <ListingCard key={l.id} listing={l} />)}
          </div>
        )}

        {data && data.total_pages > 1 && (
          <nav className="pager" aria-label="Pages">
            <button className="btn btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span>Page {data.page} of {data.total_pages}</span>
            <button className="btn btn-ghost" disabled={page >= data.total_pages} onClick={() => setPage(page + 1)}>Next</button>
          </nav>
        )}
      </section>
    </>
  );
}
