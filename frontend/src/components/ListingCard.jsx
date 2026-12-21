import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../services/api';

const CATEGORY_IMAGES = {
  Electronics: '/images/phone.svg',
  Furniture: '/images/sofa.svg',
  Clothing: '/images/clothings.png',
  Books: '/images/books.svg',
  Home: '/images/lamp.svg',
  Sports: '/images/sneakers.svg',
  Music: '/images/guitar.svg',
  Other: '/images/backpack.svg',
};

const CATEGORY_TINTS = {
  Electronics: 'var(--picture-sky)',
  Furniture: 'var(--picture-peach)',
  Clothing: 'var(--picture-lavender)',
  Books: 'var(--picture-green)',
  Home: 'var(--picture-yellow)',
  Sports: 'var(--picture-pink)',
  Music: 'var(--picture-sand)',
  Other: 'var(--picture-mint)',
};

export default function ListingCard({ listing }) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/listings/${listing.id}`);
  };

  return (
    <div className="card" onClick={handleClick} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && handleClick()}>
      <div className="card-img">
        {listing.image_url ? (
          <img src={listing.image_url} alt={listing.title} loading="lazy" onError={(e) => { e.target.src = CATEGORY_IMAGES[listing.category] || CATEGORY_IMAGES.Other; }} />
        ) : (
          <div className="noimg" style={{ backgroundColor: CATEGORY_TINTS[listing.category] || 'var(--picture-cream)' }}>
            <img src={CATEGORY_IMAGES[listing.category] || CATEGORY_IMAGES.Other} alt="" loading="lazy" onError={(e) => { e.target.style.display = 'none'; }} />
          </div>
        )}
        <span className="price-tag">{formatPrice(listing.price)}</span>
      </div>
      <div className="card-body">
        <h3>{listing.title}</h3>
        <p className="muted">{listing.category} · {listing.seller_name || 'Seller'}</p>
      </div>
    </div>
  );
}
