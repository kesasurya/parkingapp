import { useState, useEffect, useCallback } from 'react';
import API from '../api/axiosConfig';
import { useNavigate } from 'react-router-dom';
import { getSocket } from '../socket/socketClient';
import './Dashboard.css'; // <-- Importing our new styles!

const Dashboard = () => {
  const durationOptions = [30, 60, 120, 180];
  const [parkingAreas, setParkingAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [bookingSlot, setBookingSlot] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [liveStatus, setLiveStatus] = useState('Connecting...');
  const navigate = useNavigate();

  const fetchParkingAreas = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const { data } = await API.get('/parking');
      setParkingAreas(data);
    } catch (err) {
      console.error("Failed to fetch parking areas", err);
      setError(err.response?.data?.message || 'Failed to load parking areas. Please refresh.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchParkingAreas();
  }, [fetchParkingAreas]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) {
      setLiveStatus('Offline');
      return undefined;
    }

    const onConnect = () => setLiveStatus('Live');
    const onDisconnect = () => setLiveStatus('Reconnecting...');
    const onParkingUpdate = () => fetchParkingAreas();
    const onAreaChange = () => fetchParkingAreas();

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('parking:slot-updated', onParkingUpdate);
    socket.on('parking:area-changed', onAreaChange);

    if (socket.connected) {
      setLiveStatus('Live');
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('parking:slot-updated', onParkingUpdate);
      socket.off('parking:area-changed', onAreaChange);
    };
  }, [fetchParkingAreas]);

  const handleBookSlot = async (areaId, slotNumber) => {
    if (bookingSlot) return;

    const confirmBooking = window.confirm(`Reserve Slot ${slotNumber}?`);
    if (!confirmBooking) return;

    try {
      setBookingSlot(`${areaId}-${slotNumber}`);
      const startDate = new Date();
      const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000);

      await API.post('/reservations', {
        parkingAreaId: areaId,
        slotNumber: slotNumber,
        startTime: startDate.toISOString(),
        endTime: endDate.toISOString(),
      });

      alert(`Successfully booked Slot ${slotNumber}!`);
      navigate('/my-bookings');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to book the slot.');
    } finally {
      setBookingSlot('');
    }
  };

  if (loading) return <p style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Inter' }}>Loading parking maps...</p>;

  const totalSlots = parkingAreas.reduce((acc, area) => acc + area.slots.length, 0);
  const availableSlots = parkingAreas.reduce(
    (acc, area) => acc + area.slots.filter((slot) => slot.isAvailable).length,
    0
  );

  return (
    <div className="dashboard-page-wrapper">
      <div className="dashboard-container">
        
        <div className="dashboard-header">
          <h1>Find Your Perfect Spot 🎯</h1>
          <p>Select a green slot below to instantly reserve your parking space.</p>
          <span className="live-status-chip">Real-time: {liveStatus}</span>
        </div>

        <div className="booking-toolbar">
          <div className="booking-duration-box">
            <label htmlFor="duration">Booking Duration</label>
            <select
              id="duration"
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              disabled={Boolean(bookingSlot)}
            >
              {durationOptions.map((minutes) => (
                <option key={minutes} value={minutes}>
                  {minutes} minutes
                </option>
              ))}
            </select>
          </div>

          <div className="availability-pill">
            <strong>{availableSlots}</strong> / {totalSlots} slots available
          </div>

          <button className="refresh-btn" onClick={fetchParkingAreas} disabled={loading || Boolean(bookingSlot)}>
            Refresh Status
          </button>
        </div>

        {error && <p style={{ textAlign: 'center', color: '#b91c1c', marginBottom: '24px' }}>{error}</p>}

        {parkingAreas.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#64748b' }}>No parking areas are currently available.</p>
        ) : (
          parkingAreas.map((area) => (
            <div key={area._id} className="parking-lot-card">
              
              <div className="lot-header">
                <h2>🏢 {area.name}</h2>
                <span className="lot-location">📍 {area.location}</span>
              </div>

              <div className="slots-grid">
                {area.slots.map((slot) => (
                  <button
                    key={slot._id}
                    disabled={!slot.isAvailable || Boolean(bookingSlot)}
                    onClick={() => handleBookSlot(area._id, slot.slotNumber)}
                    className={`slot-btn ${slot.isAvailable ? 'slot-available' : 'slot-occupied'}`}
                    title={slot.isAvailable ? 'Click to Book!' : 'Currently Occupied'}
                  >
                    <span className="slot-icon">{slot.isAvailable ? '🚗' : '🔒'}</span>
                    <span>{bookingSlot === `${area._id}-${slot.slotNumber}` ? '...' : slot.slotNumber}</span>
                  </button>
                ))}
              </div>
              
            </div>
          ))
        )}

      </div>
    </div>
  );
};

export default Dashboard;