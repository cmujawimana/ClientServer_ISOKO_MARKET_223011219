import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, formatPrice } from '../services/api';
import { EmptyState, ErrorState, Notice } from '../components/States';

export default function MyListings() {
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [note, setNote] = useState(null);

  const load = useCallback(() => {
    setError('');
    api
      .get('/listings/my/listings/')
      .then((res) => setItems(res.data.results))
      .catch((e) => setError(e.response?.data?.error || e.message));
  }, []);

  useEffect(load, [load]);

  async function toggleSold(l) {
    setNote(null);
    try {
      await api.patch(`/listings/${l.id}/`, { sold: !l.sold });
      setNote({ kind: 'ok', text: l.sold ? 'Listing is visible again.' : 'Marked as sold. It is now hidden from buyers.' });
      load();
    } catch (e) { setNote({ kind: 'error', text: e.response?.data?.error || e.message }); }
  }

  async function remove(l) {
    if (!window.confirm(`Delete "${l.title}"? This cannot be undone.`)) return;
    setNote(null);
    try {
      await api.delete(`/listings/${l.id}/`);
      setNote({ kind: 'ok', text: 'Listing deleted.' });
      load();
    } catch (e) { setNote({ kind: 'error', text: e.response?.data?.error || e.message }); }
  }

  return (
    <div className="wrap section">
      <div className="section-head">
        <h1 className="page-title">My listings</h1>
        <Link to="/sell" className="btn btn-yellow">Sell an item</Link>
      </div>
      {note && <Notice kind={note.kind}>{note.text}</Notice>}
      {error && <ErrorState message={error} onRetry={load} />}
      {!items && !error && <p className="muted">Loading…</p>}
      {items && items.length === 0 && (
        <EmptyState title="You have not posted anything yet" text="Your first listing takes about a minute.">
          <Link to="/sell" className="btn btn-dark">Post your first item</Link>
        </EmptyState>
      )}
      {items && items.length > 0 && (
        <ul className="rows">
          {items.map((l) => (
            <li key={l.id} className={l.sold ? 'rowitem sold' : 'rowitem'}>
              {l.image_url ? <img src={l.image_url} alt="" /> : <div className="noimg sm">No photo</div>}
              <div className="grow">
                <Link to={`/listings/${l.id}`} onClick={() => navigate(`/listings/${l.id}`)}><strong>{l.title}</strong></Link>
                <p className="muted">{formatPrice(l.price)} · {l.category} {l.sold && <span className="badge">Sold</span>}</p>
              </div>
              <div className="actions">
                <Link to={`/listings/${l.id}/edit`} onClick={() => navigate(`/listings/${l.id}/edit`)} className="btn btn-ghost">Edit</Link>
                <button className="btn btn-ghost" onClick={() => toggleSold(l)}>{l.sold ? 'Show again' : 'Mark sold'}</button>
                <button className="btn btn-danger" onClick={() => remove(l)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
