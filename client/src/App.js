import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';

function App() {
  return (
    <Router>
      <Routes>
        {/* This tells React: If someone visits the main site, send them to /login */}
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* This renders our Login component when the URL is /login */}
        <Route path="/login" element={<Login />} />
        
        {/* Later, we will add routes for /dashboard and /my-bookings here */}
      </Routes>
    </Router>
  );
}

export default App;
