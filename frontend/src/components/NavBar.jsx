import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <Link to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'} className="navbar-brand">
        SwiftParcel
      </Link>

      <div className="navbar-links">
        {!token ? (
          <Link to="/">Login / Register</Link>
        ) : (
          <>
            {role === 'customer' && (
              <>
                <Link to="/book">Book Parcel</Link>
                <Link to="/my-parcels">My Parcels</Link>
              </>
            )}
            {role === 'agent' && <Link to="/agent">Agent Panel</Link>}
            <span className="navbar-user">
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn btn-secondary" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
