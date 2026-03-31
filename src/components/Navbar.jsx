import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-brand">
        <div className="logo-icon">✨</div>
        <span>AI Shorts</span>
      </Link>

      <div className="nav-links">
        <Link to="/" className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}>
          Dashboard
        </Link>
        <Link to="/create" className={`nav-link ${location.pathname === '/create' ? 'active' : ''}`}>
          ✦ Create
        </Link>
      </div>

      <div className="navbar-right">
        <div className="navbar-credits">
          ⚡ <span className="credits-count">{user?.credits ?? 0}</span> Credits
        </div>
        
        {user?.picture && (
          <div className="navbar-avatar">
            <img src={user.picture} alt={user.name} referrerPolicy="no-referrer" />
          </div>
        )}

        <button className="btn-logout" onClick={logout}>
          Logout
        </button>
      </div>
    </nav>
  );
}
