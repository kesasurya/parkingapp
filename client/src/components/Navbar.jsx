import { Link, useNavigate } from 'react-router-dom';
import './Navbar.css'; // <-- Importing our beautiful new styles!
import { clearAuthSession, getCurrentUserRole, getStoredToken } from '../utils/auth';

const Navbar = () => {
  const navigate = useNavigate();
  const token = getStoredToken();
  const role = getCurrentUserRole();

  const handleLogout = () => {
    clearAuthSession();
    navigate('/login'); 
  };

  return (
    <nav className="navbar">
      {/* Brand Logo */}
      <Link to={token ? '/dashboard' : '/home'} className="nav-brand">
        🚗 ParkNow
      </Link>
      
      <div className="nav-links-container">
        {/* Logged In View */}
        {token ? (
          <>
            <Link to="/dashboard" className="nav-link">Dashboard</Link>
            <Link to="/my-bookings" className="nav-link">My Bookings</Link>
            <Link to="/vehicles" className="nav-link">Vehicles</Link>
            <Link to="/notifications" className="nav-link">Notifications</Link>
            <Link to="/features" className="nav-link">Features</Link>
            <Link to="/support" className="nav-link">Support</Link>
            {role === 'admin' && (
              <>
                <Link to="/admin" className="nav-link-admin">⚡ Admin Panel</Link>
                <Link to="/admin/audit-logs" className="nav-link-admin">Logs</Link>
              </>
            )}
            
            <button onClick={handleLogout} className="nav-logout-btn">
              Logout
            </button>
          </>
        ) : (
          /* Logged Out View */
          <>
            <Link to="/home" className="nav-link">Home</Link>
            <Link to="/features" className="nav-link">Features</Link>
            <Link to="/support" className="nav-link">Support</Link>
            <Link to="/login" className="nav-link">Login</Link>
            <Link to="/register" className="nav-login-btn">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;