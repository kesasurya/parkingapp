import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar'; 
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard'; 
import MyBookings from './pages/MyBookings'; 
import AdminDashboard from './pages/AdminDashboard'; // <-- 1. ADDED THIS IMPORT
import Vehicles from './pages/Vehicles';
import Notifications from './pages/Notifications';
import AuditLogs from './pages/AuditLogs';
import Home from './pages/Home';
import Features from './pages/Features';
import Support from './pages/Support';
import { clearAuthSession, getCurrentUserRole, getStoredToken, isTokenExpired } from './utils/auth';

const RequireAuth = () => {
  const token = getStoredToken();

  if (!token || isTokenExpired(token)) {
    clearAuthSession();
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

const RequireAdmin = () => {
  const role = getCurrentUserRole();

  if (role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

function App() {
  return (
    <Router>
      
      {/* Place Navbar inside Router, but above Routes so it shows on every page */}
      <Navbar /> 
      
      <Routes>
        {/* Public marketing/info pages */}
        <Route path="/" element={<Navigate to="/home" />} />
        <Route path="/home" element={<Home />} />
        <Route path="/features" element={<Features />} />
        <Route path="/support" element={<Support />} />

        {/* Public authentication pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Authenticated user pages */}
        <Route element={<RequireAuth />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/my-bookings" element={<MyBookings />} />
          <Route path="/vehicles" element={<Vehicles />} />
          <Route path="/notifications" element={<Notifications />} />

          {/* Admin-only pages */}
          <Route element={<RequireAdmin />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/audit-logs" element={<AuditLogs />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/home" replace />} />
      </Routes>
    </Router>
  );
}

export default App;