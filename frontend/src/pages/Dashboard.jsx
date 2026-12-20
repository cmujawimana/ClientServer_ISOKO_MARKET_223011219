import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { EmptyState, ErrorState } from '../components/States';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [listings, setListings] = useState(null);
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    Promise.all([
      api.get('/admin/dashboard/'),
      api.get('/admin/users/'),
      api.get('/admin/listings/'),
      api.get('/admin/messages/'),
    ])
      .then(([s, u, l, m]) => {
        setStats(s.data);
        setUsers(u.data.results);
        setListings(l.data.results);
        setMessages(m.data.results);
      })
      .catch((e) => setError(e.response?.data?.error || e.message));
  }, []);

  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!stats || !users || !listings || !messages) return <div className="wrap section"><p className="muted">Loading admin dashboard…</p></div>;

  const categories = Object.entries(stats.analytics.by_category || {});
  const overTime = stats.analytics.over_time || [];
  const maxCategoryCount = categories.length > 0 ? Math.max(...categories.map(([, c]) => c)) : 1;
  const maxTimeCount = overTime.length > 0 ? Math.max(...overTime.map((d) => d.count)) : 1;

  return (
    <div className="wrap section">
      <div className="section-head">
        <h1 className="page-title">Admin dashboard</h1>
        <Link to="/" className="btn btn-ghost">Back to browsing</Link>
      </div>

      <section className="cards">
        <div className="card stat">
          <h3>Users</h3>
          <div className="big">{stats.users.total}</div>
          <p className="muted">Sellers: {stats.users.by_role.seller} · Buyers: {stats.users.by_role.buyer} · Admins: {stats.users.by_role.admin}</p>
        </div>
        <div className="card stat">
          <h3>Listings</h3>
          <div className="big">{stats.listings.total}</div>
          <p className="muted">For sale: {stats.listings.active} · Sold: {stats.listings.sold}</p>
        </div>
        <div className="card stat">
          <h3>Messages</h3>
          <div className="big">{stats.messages}</div>
          <p className="muted">Total messages</p>
        </div>
      </section>

      <div className="grid-wrap" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <h2>Listings by Category</h2>
          <p className="muted">Breakdown of all listings across categories.</p>
        </div>
        {categories.length === 0 && <EmptyState title="No category data" text="No listings have been posted yet." />}
        {categories.length > 0 && (
          <div className="analytics-grid">
            {categories.map(([cat, count]) => {
              const pct = ((count / maxCategoryCount) * 100).toFixed(0);
              return (
                <div key={cat} className="analytics-item">
                  <div className="analytics-label">{cat}</div>
                  <div className="analytics-bar">
                    <div className="analytics-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="analytics-value">{count}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid-wrap" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <h2>Listings Over Time (Last 30 Days)</h2>
          <p className="muted">New listings posted per day.</p>
        </div>
        {overTime.length === 0 && <EmptyState title="No activity yet" text="No listings posted in the last 30 days." />}
        {overTime.length > 0 && (
          <div className="analytics-grid">
            {overTime.map((d) => {
              const pct = ((d.count / maxTimeCount) * 100).toFixed(0);
              return (
                <div key={d._id} className="analytics-item">
                  <div className="analytics-label">{d._id}</div>
                  <div className="analytics-bar">
                    <div className="analytics-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div className="analytics-value">{d.count}</div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="grid-wrap" style={{ marginTop: '2rem' }}>
        <div className="section-head">
          <h2>All sellers</h2>
          <p className="muted">{users.length} seller accounts</p>
        </div>
        {users.length === 0 && <EmptyState title="No sellers yet" text="No one has signed up as a seller." />}
        {users.length > 0 && (
          <ul className="rows">
            {users.map((u) => (
              <li key={u.user_id} className="rowitem">
                <div className="grow">
                  <strong>{u.full_name || u.email}</strong>
                  <p className="muted">{u.email} · <span className={`role role-${u.role}`}>{u.role}</span></p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
