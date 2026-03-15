import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { ArrowLeft, Trash2, Eye, RefreshCw, CheckCheck, X } from 'lucide-react';

const methodColors = {
  GET: '#10b981', POST: '#6366f1', PUT: '#f59e0b',
  PATCH: '#3b82f6', DELETE: '#ef4444', HEAD: '#94a3b8', OPTIONS: '#475569',
};

export default function Logs() {
  const { endpointId } = useParams();
  const navigate = useNavigate();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [endpoint, setEndpoint] = useState(null);
  const [filters, setFilters] = useState({ method: '', is_read: '', date: '' });
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const pollingRef = useRef(null);

  const fetchEndpoint = useCallback(async () => {
    try {
      const res = await api.get(`/endpoints/${endpointId}`);
      setEndpoint(res.data);
    } catch (error) {
      // silent
    }
  }, [endpointId]);

  const fetchLogs = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const params = { page };
      if (filters.method)  params.method  = filters.method;
      if (filters.is_read !== '') params.is_read = filters.is_read;
      if (filters.date)    params.date    = filters.date;

      const res = await api.get(`/endpoints/${endpointId}/logs`, { params });
      setLogs(res.data.data);
      setLastPage(res.data.last_page);
    } catch (error) {
      if (!silent) toast.error('Failed to load logs');
    } finally {
      if (!silent) setLoading(false);
    }
  }, [endpointId, filters, page]);

  useEffect(() => {
    fetchEndpoint();
  }, [fetchEndpoint]);

  useEffect(() => {
    fetchLogs();
    // Polling every 3 seconds
    pollingRef.current = setInterval(() => fetchLogs(true), 3000);
    return () => clearInterval(pollingRef.current);
  }, [fetchLogs]);

  const handleDelete = async (logId) => {
    try {
      await api.delete(`/endpoints/${endpointId}/logs/${logId}`);
      toast.success('Log deleted');
      fetchLogs();
    } catch (error) {
      toast.error('Failed to delete log');
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Are you sure you want to clear all logs?')) return;
    try {
      await api.delete(`/endpoints/${endpointId}/logs`);
      toast.success('All logs cleared');
      fetchLogs();
    } catch (error) {
      toast.error('Failed to clear logs');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post(`/endpoints/${endpointId}/logs/mark-read`);
      toast.success('All logs marked as read');
      fetchLogs();
    } catch (error) {
      toast.error('Failed to mark logs as read');
    }
  };

  const selectStyle = {
    padding: '0.5rem 0.75rem', borderRadius: '8px',
    border: '1px solid #334155', backgroundColor: '#1e293b',
    color: 'white', cursor: 'pointer', fontSize: '0.875rem',
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', padding: '2rem' }}>
      <button onClick={() => navigate('/endpoints')} style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer',
        fontSize: '1rem', marginBottom: '1.5rem',
      }}>
        <ArrowLeft size={18} /> Back to Endpoints
      </button>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ color: 'white', margin: 0 }}>{endpoint?.name || 'Logs'}</h1>
          <p style={{ color: '#6366f1', margin: '0.25rem 0 0', fontSize: '0.875rem', fontFamily: 'monospace' }}>
            {endpoint?.endpoint_url}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button onClick={handleMarkAllRead} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.5rem 1rem', backgroundColor: '#1e293b',
            color: '#94a3b8', border: '1px solid #334155', borderRadius: '8px', cursor: 'pointer',
          }}>
            <CheckCheck size={16} /> Mark All Read
          </button>
          <button onClick={handleClearAll} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.5rem 1rem', backgroundColor: '#ef444422',
            color: '#ef4444', border: '1px solid #ef444444', borderRadius: '8px', cursor: 'pointer',
          }}>
            <X size={16} /> Clear All
          </button>
        </div>
      </div>

      <p style={{ color: '#94a3b8', marginBottom: '1.5rem' }}>
        Auto-refreshing every 3 seconds <span style={{ color: '#10b981' }}>●</span>
      </p>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <select value={filters.method} onChange={(e) => setFilters({ ...filters, method: e.target.value })} style={selectStyle}>
          <option value="">All Methods</option>
          {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <select value={filters.is_read} onChange={(e) => setFilters({ ...filters, is_read: e.target.value })} style={selectStyle}>
          <option value="">All</option>
          <option value="false">Unread</option>
          <option value="true">Read</option>
        </select>
        <input type="date" value={filters.date}
          onChange={(e) => setFilters({ ...filters, date: e.target.value })}
          style={selectStyle} />
        <button onClick={() => setFilters({ method: '', is_read: '', date: '' })} style={{ ...selectStyle, color: '#94a3b8' }}>
          Clear Filters
        </button>
      </div>

      {loading ? (
        <p style={{ color: '#94a3b8', textAlign: 'center' }}>Loading logs...</p>
      ) : logs.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: '4rem' }}>
          <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>No logs yet.</p>
          <p style={{ color: '#475569' }}>Send a request to your endpoint to see logs here.</p>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {logs.map((log) => (
              <div key={log.id} style={{
                backgroundColor: '#1e293b', borderRadius: '10px', padding: '1rem',
                borderLeft: `4px solid ${methodColors[log.method] ?? '#475569'}`,
                opacity: log.is_read ? 0.7 : 1,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{
                      backgroundColor: (methodColors[log.method] ?? '#475569') + '22',
                      color: methodColors[log.method] ?? '#475569',
                      padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '700',
                    }}>
                      {log.method}
                    </span>
                    {!log.is_read && (
                      <span style={{ backgroundColor: '#ef444422', color: '#ef4444', padding: '0.1rem 0.4rem', borderRadius: '4px', fontSize: '0.7rem', fontWeight: '600' }}>
                        NEW
                      </span>
                    )}
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{log.ip_address}</span>
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{log.content_type}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <span style={{ color: '#475569', fontSize: '0.75rem' }}>
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                    <button onClick={() => navigate(`/endpoints/${endpointId}/logs/${log.id}`)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1' }} title="View">
                      <Eye size={16} />
                    </button>
                    <button onClick={() => handleDelete(log.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }} title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {lastPage > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '1.5rem' }}>
              <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={{
                padding: '0.5rem 1rem', backgroundColor: '#1e293b', color: page === 1 ? '#475569' : 'white',
                border: '1px solid #334155', borderRadius: '8px', cursor: page === 1 ? 'not-allowed' : 'pointer',
              }}>
                Previous
              </button>
              <span style={{ color: '#94a3b8', padding: '0.5rem 1rem' }}>{page} / {lastPage}</span>
              <button onClick={() => setPage(p => Math.min(lastPage, p + 1))} disabled={page === lastPage} style={{
                padding: '0.5rem 1rem', backgroundColor: '#1e293b', color: page === lastPage ? '#475569' : 'white',
                border: '1px solid #334155', borderRadius: '8px', cursor: page === lastPage ? 'not-allowed' : 'pointer',
              }}>
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
