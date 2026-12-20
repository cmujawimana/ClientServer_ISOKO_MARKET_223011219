import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const link = (href, label) => (
    <Link
      to={href}
      className={location.pathname === href ? 'navlink active' : 'navlink'}
      onClick={() => navigate(href)}
    >
      {label}
    </Link>
  );

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link to="/" className="brand" onClick={() => navigate('/')}>
          <span className="brand-tag" aria-hidden="true" />
          Isoko
        </Link>
        <nav className="nav" aria-label="Main">
          {link('/', 'Browse')}
          {link('/sellers', 'Sellers')}
          {user?.role === 'seller' && link('/sell', 'Sell an item')}
          {user?.role === 'seller' && link('/my-listings', 'My listings')}
          {user?.role === 'admin' && link('/dashboard', 'Admin dashboard')}
          {user && link('/messages', 'Messages')}
        </nav>
        <div className="who">
          {loading ? null : user ? (
            <>
              <span className="who-name">
                {user.full_name}
                <span className={`role role-${user.role}`}>{user.role}</span>
              </span>
              <button className="btn btn-ghost" onClick={logout}>Log out</button>
            </>
          ) : (
            <Link to="/login" className="btn btn-dark" onClick={() => navigate('/login')}>Log in</Link>
          )}
        </div>
      </div>
    </header>
  );
}
