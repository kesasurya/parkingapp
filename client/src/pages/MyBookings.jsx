import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axiosConfig';
import './MyBookings.css'; // <-- Importing our new styles!

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');

  const filterOptions = [
    { value: 'active', label: 'Active' },
    { value: 'cancelled', label: 'Cancelled' },
    { value: 'all', label: 'All' },
  ];

  const fetchMyBookings = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const { data } = await API.get('/reservations/my-bookings', {
        params: { status: statusFilter },
      });
      setBookings(data);
    } catch (err) {
      console.error("Failed to fetch bookings", err);
      setError(err.response?.data?.message || 'Failed to fetch your bookings.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchMyBookings();
  }, [fetchMyBookings]);

  const handleCancel = async (id) => {
    if (cancellingId) return;

    const confirmCancel = window.confirm("Are you sure you want to cancel this booking? This will free up the slot for others.");
    if (!confirmCancel) return;

    try {
      setCancellingId(id);
      await API.delete(`/reservations/${id}`);
      alert("Booking cancelled successfully!");
      fetchMyBookings(); // Refresh the list so the cancelled booking disappears
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId('');
    }
  };

  if (loading) return <p style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Inter' }}>Loading your tickets...</p>;

  return (
    <div className="bookings-page-wrapper">
      <div className="bookings-container">
        <h1 className="bookings-title">My Tickets 🎟️</h1>

        <div className="booking-filters">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              className={`filter-btn ${statusFilter === option.value ? 'filter-active' : ''}`}
              onClick={() => setStatusFilter(option.value)}
              disabled={loading || Boolean(cancellingId)}
            >
              {option.label}
            </button>
          ))}
        </div>

        {error && <p style={{ color: '#b91c1c', textAlign: 'center' }}>{error}</p>}

        {bookings.length === 0 ? (
          <div className="empty-state">
            <h3>No {statusFilter === 'all' ? '' : `${statusFilter} `}Bookings</h3>
            <p>You don't have bookings in this category yet.</p>
            <Link to="/dashboard" className="book-now-btn">Find a Parking Spot</Link>
          </div>
        ) : (
          <div className="bookings-grid">
            {bookings.map((booking) => (
              <div key={booking._id} className="booking-ticket">
                
                <div>
                  <div className="ticket-header">
                    <h3>{booking.parkingArea?.name || 'Unknown Lot'}</h3>
                    <span className={`status-badge ${booking.status === 'cancelled' ? 'status-cancelled' : ''}`}>
                      {booking.status}
                    </span>
                  </div>

                  <div className="ticket-body">
                    <div className="ticket-detail">
                      <span>📍</span>
                      <span>{booking.parkingArea?.location || 'Location Unavailable'}</span>
                    </div>
                    <div className="ticket-detail">
                      <span>🚗</span>
                      <span>Slot <strong>{booking.slotNumber}</strong></span>
                    </div>
                    <div className="ticket-detail">
                      <span>📅</span>
                      <span>Booked at {new Date(booking.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="ticket-detail">
                      <span>⏰</span>
                      <span>
                        {new Date(booking.startTime).toLocaleString()} - {new Date(booking.endTime).toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>

                {booking.status === 'active' && (
                  <button 
                    onClick={() => handleCancel(booking._id)} 
                    className="cancel-btn"
                    disabled={Boolean(cancellingId)}
                  >
                    {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Reservation'}
                  </button>
                )}

              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;