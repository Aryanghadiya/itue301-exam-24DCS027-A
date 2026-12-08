import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link
          to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'}
          className="navbar-brand"
        >
          <span className="brand-mark">SP</span>
          <span>SwiftParcel</span>
        </Link>

        <nav className="navbar-links">
          {!token ? (
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'nav-link-active' : ''}`}
            >
              Sign in
            </Link>
          ) : (
            <>
              {role === 'customer' && (
                <>
                  <Link
                    to="/book"
                    className={`nav-link ${location.pathname === '/book' ? 'nav-link-active' : ''}`}
                  >
                    Book Parcel
                  </Link>
                  <Link
                    to="/my-parcels"
                    className={`nav-link ${location.pathname === '/my-parcels' ? 'nav-link-active' : ''}`}
                  >
                    My Parcels
                  </Link>
                </>
              )}
              {role === 'agent' && (
                <Link
                  to="/agent"
                  className={`nav-link ${location.pathname === '/agent' ? 'nav-link-active' : ''}`}
                >
                  Agent Panel
                </Link>
              )}
              <span className="navbar-divider" aria-hidden="true" />
              <span className="navbar-user">
                {customer?.name} · {role}
              </span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
