import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api, CATEGORIES, formatPrice } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Notice } from './States';

const SAMPLE_PICTURES = [
  { name: 'bicycle', url: '/images/byscle.png' },
  { name: 'guitar', url: '/images/guital.png' },
  { name: 'image', url: '/images/image.png' },
  { name: 'clothing', url: '/images/clothings.png' },
  { name: 'phone', url: '/images/phone.svg' },
  { name: 'sofa', url: '/images/sofa.svg' },
  { name: 'lamp', url: '/images/lamp.svg' },
  { name: 'books', url: '/images/books.svg' },
  { name: 'sneakers', url: '/images/sneakers.svg' },
  { name: 'music', url: '/images/guitar.svg' },
];

export default function ListingForm({ listing }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const editing = Boolean(listing);
  const [form, setForm] = useState({
    title: listing?.title || '',
    category: listing?.category || 'Other',
    price: listing?.price ?? '',
    description: listing?.description || '',
    image_url: listing?.image_url || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function uploadImage(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      return setError('Please choose an image file (JPG, PNG, WebP).');
    }
    if (file.size > 5 * 1024 * 1024) {
      return setError('That image is larger than 5 MB. Choose a smaller one.');
    }
    setError('');
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch('/api/uploads/', {
        method: 'POST',
        body: formData,
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Upload failed.');
      }
      const data = await res.json();
      setForm({ ...form, image_url: data.image_url });
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setBusy(true);
    try {
      const body = { ...form, price: form.price === '' ? '' : Number(form.price) };
      if (editing) {
        await api.patch(`/listings/${listing.id}/`, body);
        navigate(`/listings/${listing.id}`);
      } else {
        const res = await api.post('/listings/', body);
        navigate('/my-listings');
      }
    } catch (err) {
      if (err.response?.data?.details) {
        const details = err.response.data.details;
        if (details.title) setFieldErrors({ title: details.title });
        if (details.price) setFieldErrors({ price: details.price });
        if (details.category) setFieldErrors({ category: details.category });
        if (details.image_url) setFieldErrors({ image_url: details.image_url });
      }
      setError(err.response?.data?.error || 'Something went wrong.');
      setBusy(false);
    }
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      {error && <Notice kind="error">{error}</Notice>}

      <div className="field">
        <label htmlFor="title">Title</label>
        <input id="title" value={form.title} onChange={set('title')} maxLength={120} placeholder="e.g. City commuter bicycle" />
        {fieldErrors.title && <p className="ferr">{fieldErrors.title}</p>}
      </div>

      <div className="row2">
        <div className="field">
          <label htmlFor="price">Price (RWF)</label>
          <input id="price" type="number" min="1" step="any" value={form.price} onChange={set('price')} placeholder="50000" />
          {fieldErrors.price && <p className="ferr">{fieldErrors.price}</p>}
        </div>
        <div className="field">
          <label htmlFor="category">Category</label>
          <select id="category" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          {fieldErrors.category && <p className="ferr">{fieldErrors.category}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea id="description" rows={4} value={form.description} onChange={set('description')} placeholder="Condition, size, why you are selling…" />
        {fieldErrors.description && <p className="ferr">{fieldErrors.description}</p>}
      </div>

      <div className="field">
        <label htmlFor="photo">Photo</label>
        <div className="upload">
          <input
            id="photo"
            type="file"
            accept="image/*"
            onChange={uploadImage}
            disabled={uploading}
          />
          {uploading && <p className="hint">Uploading…</p>}
          <p className="hint">JPG, PNG or WebP, up to 5 MB.</p>

          <div className="upload-preview">
            {form.image_url ? (
              <img src={form.image_url} alt="Preview" />
            ) : (
              <span className="muted">No photo yet</span>
            )}
          </div>

          <p className="hint">Or pick a sample picture:</p>
          <div className="samples">
            {SAMPLE_PICTURES.map((item) => {
              const url = item.url;
              return (
                <button
                  key={item.name}
                  className={form.image_url === url ? 'sample on' : 'sample'}
                  onClick={() => setForm({ ...form, image_url: url })}
                  aria-label={`Use the ${item.name} picture`}
                >
                  <img src={url} alt={item.name} />
                </button>
              );
            })}
          </div>
          {fieldErrors.image_url && <p className="ferr">{fieldErrors.image_url}</p>}

{uploading && <p className="hint">Uploading…</p>}
        </div>
      </div>

      <div className="actions">
        <button className="btn btn-yellow" disabled={busy || uploading}>
          {busy ? 'Saving…' : editing ? 'Save changes' : 'Post listing'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => navigate(-1)}>Cancel</button>
      </div>
    </form>
  );
}
