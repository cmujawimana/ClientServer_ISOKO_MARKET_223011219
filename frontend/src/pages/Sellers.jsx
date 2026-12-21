import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { EmptyState, ErrorState } from '../components/States';

export default function Sellers() {
  const [sellers, setSellers] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api
      .get('/sellers/')
      .then((res) => setSellers(res.data.results))
      .catch((e) => setError(e.response?.data?.error || e.message));
  }, []);

  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!sellers) return <div className="wrap section"><p className="muted">Loading sellers…</p></div>;

  return (
    <div className="wrap section">
      <div className="section-head">
        <h1 className="page-title">Sellers</h1>
        <Link to="/" className="btn btn-yellow">Browse all items for sale</Link>
        <p className="muted">{sellers.length} seller{sellers.length === 1 ? '' : 's'} ready to hear from you.</p>
      </div>
      {sellers.length === 0 && (
        <EmptyState title="No sellers yet" text="No one has signed up as a seller. Be the first!" />
      )}
      {sellers.length > 0 && (
        <ul className="rows">
          {sellers.map((s) => (
            <li key={s.user_id} className="rowitem">
              <div className="grow">
                <Link to={`/sellers/${s.user_id}`}>
                  <strong>{s.full_name || s.email}</strong>
                </Link>
                <p className="muted">{s.email} · <span className={`role role-${s.role}`}>{s.role}</span></p>
              </div>
              <div className="actions">
                <a className="btn btn-dark" href={`mailto:${s.email}`}>Contact</a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
