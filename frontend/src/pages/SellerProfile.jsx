import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, formatPrice } from '../services/api';
import ListingCard from '../components/ListingCard';
import { EmptyState, ErrorState, Notice } from '../components/States';

export default function SellerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [seller, setSeller] = useState(null);
  const [listings, setListings] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setError('');
    api
      .get(`/sellers/${id}/`)
      .then((res) => {
        setSeller(res.data.seller);
        setListings(res.data.listings);
      })
      .catch((e) => setError(e.response?.data?.error || e.message));
  }, [id]);

  useEffect(load, [load]);

  if (error) return <ErrorState message={error} onRetry={load} />;
  if (!seller) return <div className="wrap section"><p className="muted">Loading seller…</p></div>;

  return (
    <div className="wrap section">
      <div className="section-head">
        <Link to="/sellers" onClick={() => navigate('/sellers')} className="btn btn-ghost">← Back to sellers</Link>
        <p className="muted">{listings && listings.length} item{listings && listings.length !== 1 ? 's' : ''} for sale</p>
      </div>

      <div className="seller-profile">
        <div className="seller-card">
          <div className="seller-avatar" aria-hidden="true">
            <span className="avatar-letter">{seller.full_name ? seller.full_name.charAt(0) : seller.email.charAt(0)}</span>
          </div>
          <div>
            <h1 className="seller-name">{seller.full_name || seller.email}</h1>
            <p className="seller-email muted">{seller.email}</p>
            <span className={`role role-${seller.role}`}>Seller</span>
          </div>
          <div className="seller-actions">
            <a className="btn btn-dark" href={`mailto:${seller.email}`}>Contact via email</a>
          </div>
          <p className="seller-since muted">Member since {new Date(seller.created_at).toLocaleDateString()}</p>
        </div>

        <div className="seller-listings">
          <h2 className="seller-listings-title">Items for sale</h2>
          {listings.length === 0 && (
            <EmptyState title="This seller has no items listed" text="Check back later, or browse all items for sale.">
              <Link to="/browse" className="btn btn-dark">Browse all items</Link>
            </EmptyState>
          )}
          {listings.length > 0 && (
            <div className="grid seller-grid">
              {listings.map((l) => <ListingCard key={l.id} listing={l} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
