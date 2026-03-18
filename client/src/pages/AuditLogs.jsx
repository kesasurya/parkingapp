import { useCallback, useEffect, useState } from 'react';
import API from '../api/axiosConfig';
import './AuditLogs.css';

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchLogs = useCallback(async () => {
    try {
      setError('');
      setLoading(true);
      const { data } = await API.get('/audit-logs', { params: { limit: 150 } });
      setLogs(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load audit logs.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return (
    <div className="audit-wrapper">
      <div className="audit-container">
        <h1>Admin Audit Logs</h1>
        {error && <p className="audit-error">{error}</p>}

        {loading ? (
          <p className="audit-loading">Loading audit logs...</p>
        ) : logs.length === 0 ? (
          <p className="audit-empty">No audit logs yet.</p>
        ) : (
          <div className="audit-list">
            {logs.map((log) => (
              <div key={log._id} className="audit-card">
                <p><strong>{log.action}</strong></p>
                <p>Entity: {log.entityType} {log.entityId ? `| ${log.entityId}` : ''}</p>
                <p>Actor: {log.actor?.email || 'System'} ({log.actorRole})</p>
                <p className="audit-time">{new Date(log.createdAt).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditLogs;
