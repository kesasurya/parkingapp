import { useCallback, useEffect, useMemo, useState } from 'react';
import API from '../api/axiosConfig';
import { getSocket } from '../socket/socketClient';
import './Notifications.css';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const unreadCount = useMemo(() => notifications.filter((item) => !item.isRead).length, [notifications]);

  const fetchNotifications = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const { data } = await API.get('/notifications');
      setNotifications(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return undefined;

    const onNewNotification = () => fetchNotifications();
    socket.on('notification:new', onNewNotification);

    return () => {
      socket.off('notification:new', onNewNotification);
    };
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      await API.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((item) => (item._id === id ? { ...item, isRead: true } : item)));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update notification.');
    }
  };

  const markAllRead = async () => {
    try {
      await API.patch('/notifications/mark-all-read');
      setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to mark all notifications as read.');
    }
  };

  return (
    <div className="notifications-wrapper">
      <div className="notifications-container">
        <div className="notifications-header">
          <h1>Notifications</h1>
          <div className="notifications-actions">
            <span className="notifications-unread">Unread: {unreadCount}</span>
            <button onClick={markAllRead} className="notifications-btn">Mark all as read</button>
          </div>
        </div>

        {error && <p className="notifications-error">{error}</p>}

        {loading ? (
          <p className="notifications-loading">Loading notifications...</p>
        ) : notifications.length === 0 ? (
          <p className="notifications-empty">No notifications yet.</p>
        ) : (
          <div className="notifications-list">
            {notifications.map((item) => (
              <div key={item._id} className={`notification-card ${item.isRead ? 'read' : 'unread'}`}>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.message}</p>
                  <small>{new Date(item.createdAt).toLocaleString()}</small>
                </div>
                {!item.isRead && (
                  <button className="notification-read-btn" onClick={() => markAsRead(item._id)}>
                    Mark read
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

export default Notifications;
