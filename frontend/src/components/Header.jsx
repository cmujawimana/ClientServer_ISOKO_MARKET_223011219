import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const NAV_LINKS = [
  { to: '/', label: 'Browse' },
  { to: '/sellers', label: 'Sellers' },
  { to: '/about', label: 'About Us' },
];

export default function Header() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const link = (href, label, extra) => (
    <Link
      to={href}
      className={`navlink ${location.pathname === href ? 'active' : ''} ${extra || ''}`}
      onClick={() => { navigate(href); setMenuOpen(false); }}
    >
      {label}
    </Link>
  );

  const isLoggedIn = Boolean(user && !loading);

  const roleLinks = [];
  if (isLoggedIn) {
    if (user.role === 'seller') {
      roleLinks.push({ to: '/sell', label: 'Sell an item' });
      roleLinks.push({ to: '/my-listings', label: 'My listings' });
    }
    if (user.role === 'admin') roleLinks.push({ to: '/dashboard', label: 'Admin dashboard' });
    roleLinks.push({ to: '/messages', label: 'Messages' });
  }

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand" onClick={() => { navigate('/'); setMenuOpen(false); }}>
          <span className="brand-tag" aria-hidden="true" />
          <strong>Isoko</strong>
        </Link>

        <button
          className="menu-toggle"
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span aria-hidden="true" />
          <span aria-hidden="true" />
          <span aria-hidden="true" />
        </button>

        <nav className={`nav ${menuOpen ? 'nav-open' : ''}`} aria-label="Main">
          {NAV_LINKS.map((l) => link(l.to, l.label))}
          {roleLinks.map((l) => link(l.to, l.label))}
        </nav>

        <div className="who">
          {loading ? null : isLoggedIn ? (
            <>
              <span className="who-name">
                {user.full_name}
                <span className={`role role-${user.role}`}>{user.role}</span>
              </span>
              <button className="btn btn-ghost" onClick={logout}>Log out</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-dark" onClick={() => { navigate('/login'); setMenuOpen(false); }}>Log in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
