import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api, formatPrice } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ErrorState, Notice } from '../components/States';

export default function ListingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [msgError, setMsgError] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    api
      .get(`/listings/${id}/`)
      .then((res) => setListing(res.data))
      .catch((e) => setError(e.response?.data?.error || e.message));
  }, [id]);

  async function send(e) {
    e.preventDefault();
    setSending(true);
    setMsgError('');
    try {
      await api.post(`/listings/${id}/messages/`, { body });
      setSent(true);
      setBody('');
    } catch (err) {
      setMsgError(err.response?.data?.error || err.message);
    } finally {
      setSending(false);
    }
  }

  if (error) return <ErrorState message={error} onRetry={() => window.location.reload()} />;
  if (!listing) return <div className="wrap section" aria-busy="true"><p className="muted">Loading…</p></div>;

  const isOwner = user && String(user._id) === String(listing.seller_id);

  return (
    <div className="wrap section">
      <p><Link to="/" onClick={() => navigate('/')}>← Back to all listings</Link></p>
      <div className="detail">
        <div className="detail-img">
          {listing.image_url ? (
            <img src={listing.image_url} alt={listing.title} />
          ) : (
            <div className="noimg">No photo</div>
          )}
        </div>
        <div className="detail-info">
          <p className="muted">{listing.category}</p>
          <h1>{listing.title}</h1>
          <p className="big-price"><span className="price-tag">{formatPrice(listing.price)}</span></p>
          {listing.sold && <Notice kind="info">This item is marked as sold.</Notice>}
          <p className="desc">{listing.description || 'The seller did not add a description.'}</p>
          <p className="muted">Sold by <strong>{listing.seller_name || 'a seller'}</strong></p>

          <div className="actions">
            {isOwner ? (
              <>
                <Link to={`/listings/${listing.id}/edit`} onClick={() => navigate(`/listings/${listing.id}/edit`)} className="btn btn-dark">Edit listing</Link>
                <Link to="/my-listings" onClick={() => navigate('/my-listings')} className="btn btn-ghost">Manage my listings</Link>
              </>
            ) : !user ? (
              <Link to="/login" className="btn btn-yellow" onClick={() => navigate('/login')}>Log in to contact seller</Link>
            ) : user.role === 'buyer' ? (
              <button className="btn btn-yellow" onClick={() => { setOpen(true); setSent(false); setMsgError(''); }}>Contact seller</button>
            ) : (
              <Notice kind="info">Only buyer accounts can message sellers.</Notice>
            )}
          </div>
        </div>
      </div>

      {open && (
        <div className="overlay" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Message {listing.seller_name || 'the seller'}</h2>
            <p className="muted">About: {listing.title}</p>
            {sent ? (
              <>
                <Notice kind="ok">Message sent. The seller will see it in their Messages page.</Notice>
                <div className="actions"><button className="btn btn-dark" onClick={() => setOpen(false)}>Close</button></div>
              </>
            ) : (
              <form onSubmit={send}>
                {msgError && <Notice kind="error">{msgError}</Notice>}
                <div className="field">
                  <label htmlFor="msg">Your message</label>
                  <textarea id="msg" rows={4} value={body} onChange={(e) => setBody(e.target.value)} maxLength={1000} placeholder="Hello! Is this still available?" autoFocus />
                </div>
                <div className="actions">
                  <button className="btn btn-yellow" disabled={sending}>{sending ? 'Sending…' : 'Send message'}</button>
                  <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
