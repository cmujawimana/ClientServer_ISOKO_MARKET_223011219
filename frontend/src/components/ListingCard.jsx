import { useNavigate } from 'react-router-dom';
import { formatPrice } from '../services/api';

const CATEGORY_IMAGES = {
  Electronics: '/images/phone-real.jpg',
  Furniture: '/images/sofa-real.jpg',
  Clothing: '/images/shirt-real.jpg',
  Books: '/images/book-stack-real.jpg',
  Home: '/images/lamp-real.jpg',
  Sports: '/images/sneakers-real.jpg',
  Music: '/images/guitar-real.jpg',
  Other: '/images/market-default.jpg',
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
          <img src={listing.image_url} alt={listing.title} loading="lazy" />
        ) : (
          <div className="noimg" style={{ backgroundColor: CATEGORY_TINTS[listing.category] || 'var(--picture-cream)' }}>
            <img src={CATEGORY_IMAGES[listing.category] || CATEGORY_IMAGES.Other} alt="" loading="lazy" />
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
