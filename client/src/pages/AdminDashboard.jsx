import { useState, useEffect, useCallback } from 'react';
import API from '../api/axiosConfig';
import { getSocket } from '../socket/socketClient';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Cell,
} from 'recharts';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [parkingAreas, setParkingAreas] = useState([]);
  const [stats, setStats] = useState(null);
  const [allReservations, setAllReservations] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [working, setWorking] = useState(false);
  const [analyticsDays, setAnalyticsDays] = useState(7);
  const [liveStatus, setLiveStatus] = useState('Connecting...');
  
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [totalSlots, setTotalSlots] = useState('');

  const fetchData = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      const [areaRes, statsRes, reservationsRes, analyticsRes] = await Promise.all([
        API.get('/parking'),
        API.get('/reservations/admin-stats'),
        API.get('/reservations/all'),
        API.get('/reservations/admin-analytics', { params: { days: analyticsDays } }),
      ]);
      
      setParkingAreas(areaRes.data);
      setStats(statsRes.data);
      setAllReservations(reservationsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      console.error("Fetch error", err);
      setError(err.response?.data?.message || 'Failed to load admin dashboard data.');
    } finally {
      setLoading(false);
    }
  }, [analyticsDays]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) {
      setLiveStatus('Offline');
      return undefined;
    }

    const onConnect = () => setLiveStatus('Live');
    const onDisconnect = () => setLiveStatus('Reconnecting...');
    const onRealtimeChange = () => fetchData();

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('admin:stats-changed', onRealtimeChange);
    socket.on('reservation:created', onRealtimeChange);
    socket.on('reservation:cancelled', onRealtimeChange);
    socket.on('parking:area-changed', onRealtimeChange);

    if (socket.connected) {
      setLiveStatus('Live');
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('admin:stats-changed', onRealtimeChange);
      socket.off('reservation:created', onRealtimeChange);
      socket.off('reservation:cancelled', onRealtimeChange);
      socket.off('parking:area-changed', onRealtimeChange);
    };
  }, [fetchData]);

  const handleAddArea = async (e) => {
    e.preventDefault();
    try {
      setWorking(true);
      await API.post('/parking', { name, location, totalSlots: Number(totalSlots) });
      alert("Parking area added!");
      setName(''); setLocation(''); setTotalSlots('');
      fetchData(); 
    } catch (err) {
      alert(err.response?.data?.message || 'Error adding lot');
    } finally {
      setWorking(false);
    }
  };

  const handleDeleteArea = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this parking area?");
    if (!confirmDelete) return;
    try {
      setWorking(true);
      await API.delete(`/parking/${id}`);
      alert("Parking area deleted!");
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || 'Error deleting lot');
    } finally {
      setWorking(false);
    }
  };

  if (loading) {
    return <p style={{ textAlign: 'center', marginTop: '50px', fontFamily: 'Inter' }}>Loading admin dashboard...</p>;
  }

  const occupancyData = analytics
    ? [
        { name: 'Available', value: analytics.occupancyBreakdown.available },
        { name: 'Occupied', value: analytics.occupancyBreakdown.occupied },
      ]
    : [];

  const occupancyColors = ['#10b981', '#ef4444'];

  const reservationsByDayData = (analytics?.reservationsByDay || []).map((item) => ({
    ...item,
    label: item.date.slice(5),
  }));

  return (
    <div className="admin-page-wrapper">
      <div className="admin-container">
        <h1 className="admin-title">Admin Control Center</h1>
        <div className="admin-live-status">Real-time: {liveStatus}</div>
        {error && <p style={{ color: '#b91c1c' }}>{error}</p>}

        {/* --- MODULE 6: SYSTEM STATISTICS --- */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{stats.totalAreas}</h3>
              <p>Total Lots</p>
            </div>
            <div className="stat-card">
              <h3>{stats.totalSlots}</h3>
              <p>Total Slots</p>
            </div>
            <div className="stat-card stat-available">
              <h3 style={{color: '#166534'}}>{stats.availableSlots}</h3>
              <p style={{color: '#166534'}}>Available</p>
            </div>
            <div className="stat-card stat-occupied">
              <h3 style={{color: '#991b1b'}}>{stats.occupiedSlots}</h3>
              <p style={{color: '#991b1b'}}>Occupied</p>
            </div>
          </div>
        )}

        {analytics && (
          <div className="section-card">
            <div className="analytics-header-row">
              <h3 className="section-title">Analytics & Insights</h3>
              <div className="analytics-days-switch">
                {[7, 30, 90].map((days) => (
                  <button
                    key={days}
                    className={`days-btn ${analyticsDays === days ? 'days-btn-active' : ''}`}
                    onClick={() => setAnalyticsDays(days)}
                    disabled={loading}
                  >
                    {days}d
                  </button>
                ))}
              </div>
            </div>

            <div className="analytics-summary-grid">
              <div className="mini-stat-card">
                <span>Total Reservations</span>
                <strong>{analytics.summary.totalReservations}</strong>
              </div>
              <div className="mini-stat-card">
                <span>Cancelled</span>
                <strong>{analytics.summary.cancelledReservations}</strong>
              </div>
              <div className="mini-stat-card">
                <span>Cancellation Rate</span>
                <strong>{analytics.summary.cancellationRatePercent}%</strong>
              </div>
            </div>

            <div className="charts-grid">
              <div className="chart-card">
                <h4>Daily Booking Trend</h4>
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={reservationsByDayData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="label" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="active" stroke="#16a34a" strokeWidth={2} />
                    <Line type="monotone" dataKey="cancelled" stroke="#dc2626" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card">
                <h4>Top Lot Utilization</h4>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={analytics.lotUtilization}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="lotName" hide />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="bookings" fill="#2563eb" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="cancellations" fill="#ef4444" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-card chart-card-wide">
                <h4>Current Occupancy</h4>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={occupancyData} dataKey="value" nameKey="name" outerRadius={110} label>
                      {occupancyData.map((entry, index) => (
                        <Cell key={entry.name} fill={occupancyColors[index % occupancyColors.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* --- MODULE 2: ADD NEW PARKING AREA --- */}
        <div className="section-card">
           <h3 className="section-title">➕ Add New Parking Lot</h3>
           <form onSubmit={handleAddArea} className="add-lot-form">
              <input type="text" placeholder="Lot Name (e.g. North Wing)" value={name} onChange={(e)=>setName(e.target.value)} required className="input-field"/>
              <input type="text" placeholder="Location" value={location} onChange={(e)=>setLocation(e.target.value)} required className="input-field"/>
              <input type="number" placeholder="Total Slots" value={totalSlots} onChange={(e)=>setTotalSlots(e.target.value)} required className="input-field" style={{maxWidth: '120px'}}/>
                <button type="submit" className="btn btn-primary" disabled={working}>{working ? 'Working...' : 'Create Lot'}</button>
           </form>
        </div>

        <div className="dashboard-columns">
          
          {/* --- MODULE 2: MANAGE PARKING AREAS --- */}
          <div className="column section-card">
            <h3 className="section-title">🏢 Current Parking Lots</h3>
            {parkingAreas.length === 0 && <p>No parking areas found.</p>}
            <div>
              {parkingAreas.map((area) => (
                <div key={area._id} className="list-item">
                  <div>
                    <h4>{area.name}</h4>
                    <p>📍 {area.location} | 🚗 {area.totalSlots} Slots</p>
                  </div>
                  <button onClick={() => handleDeleteArea(area._id)} className="btn btn-danger" disabled={working}>{working ? 'Working...' : 'Delete'}</button>
                </div>
              ))}
            </div>
          </div>

          {/* --- MODULE 6: MONITOR ALL RESERVATIONS --- */}
          <div className="column section-card">
            <h3 className="section-title">📋 Global Reservations</h3>
            {allReservations.length === 0 && <p>No reservations found.</p>}
            <div>
              {allReservations.map((res) => (
                <div key={res._id} className="reservation-card">
                  <p><strong>👤 {res.user?.name || 'Unknown User'}</strong> ({res.user?.email})</p>
                  <p>🚗 {res.parkingArea?.name || 'Deleted Lot'} - <strong>Slot {res.slotNumber}</strong></p>
                  <p className="res-status">Status: {res.status}</p>
                  <p className="res-date">📅 Booked: {new Date(res.createdAt).toLocaleString()}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;