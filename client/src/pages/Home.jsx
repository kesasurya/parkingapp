import { Link } from 'react-router-dom';
import { getStoredToken } from '../utils/auth';
import './Home.css';

const Home = () => {
  const isLoggedIn = Boolean(getStoredToken());

  return (
    <div className="home-page-wrapper">
      <div className="home-hero-glow" />
      <section className="home-hero container-shell">
        <p className="home-kicker">Smart City Mobility</p>
        <h1>ParkNow makes parking predictable, fast, and stress-free.</h1>
        <p className="home-subtitle">
          Reserve verified slots in real time, manage tickets from one dashboard, and let admins monitor occupancy instantly.
        </p>
        <div className="home-actions">
          <Link to={isLoggedIn ? '/dashboard' : '/register'} className="home-btn home-btn-primary">
            {isLoggedIn ? 'Open Dashboard' : 'Get Started'}
          </Link>
          <Link to="/features" className="home-btn home-btn-secondary">Explore Features</Link>
        </div>
      </section>

      <section className="home-highlights container-shell">
        <article>
          <h3>Live Slot Visibility</h3>
          <p>All users see occupancy updates instantly with socket-driven events.</p>
        </article>
        <article>
          <h3>Role-Based Control</h3>
          <p>Separate workflows for drivers and admins with secure route protection.</p>
        </article>
        <article>
          <h3>Operational Analytics</h3>
          <p>Track utilization trends and reservation health to optimize infrastructure.</p>
        </article>
      </section>
    </div>
  );
};

export default Home;
