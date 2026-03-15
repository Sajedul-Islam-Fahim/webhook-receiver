import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { ArrowLeft, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

const methodColors = {
  GET: '#10b981', POST: '#6366f1', PUT: '#f59e0b',
  PATCH: '#3b82f6', DELETE: '#ef4444', HEAD: '#94a3b8', OPTIONS: '#475569',
};

const Section = ({ title, children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', marginBottom: '1rem', overflow: 'hidden' }}>
      <button onClick={() => setOpen(!open)} style={{
        width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '1rem 1.5rem', background: 'none', border: 'none', color: 'white', cursor: 'pointer',
        fontSize: '1rem', fontWeight: '600',
      }}>
        {title}
        {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>
      {open && <div style={{ padding: '0 1.5rem 1.5rem' }}>{children}</div>}
    </div>
  );
};

const JsonViewer = ({ data }) => {
  let formatted;
  try {
    const parsed = typeof data === 'string' ? JSON.parse(data) : data;
    formatted = JSON.stringify(parsed, null, 2);
  } catch {
    formatted = data;
  }
  return (
    <pre style={{
      backgroundColor: '#0f172a', padding: '1rem', borderRadius: '8px',
      color: '#10b981', fontSize: '0.8rem', overflowX: 'auto', maxHeight: '400px', overflowY: 'auto',
    }}>
      {formatted || 'Empty'}
    </pre>
  );
};

export default function LogDetail() {
  const { endpointId, logId } = useParams();
  const navigate = useNavigate();
  const [log, setLog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [retryUrl, setRetryUrl] = useState('');
  const [retrying, setRetrying] = useState(false);

  useEffect(() => {
    api.get(`/endpoints/${endpointId}/logs/${logId}`)
      .then((res) => {
        setLog(res.data);
        setRetryUrl(res.data.endpoint?.retry_url || '');
      })
      .catch(() => toast.error('Failed to load log'))
      .finally(() => setLoading(false));
  }, [endpointId, logId]);

  const handleRetry = async () => {
    if (!retryUrl) {
      toast.error('Please enter a retry URL');
      return;
    }
    setRetrying(true);
    try {
      const res = await api.post(`/endpoints/${endpointId}/logs/${logId}/retry`, { retry_url: retryUrl });
      toast.success(`Retried! Status: ${res.data.retry_log.response_status}`);
      // Refresh log
      const updated = await api.get(`/endpoints/${endpointId}/logs/${logId}`);
      setLog(updated.data);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Retry failed');
    } finally {
      setRetrying(false);
    }
  };

  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '4rem' }}>Loading...</div>;
  if (!log) return null;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', padding: '2rem' }}>
      <button onClick={() => navigate(`/endpoints/${endpointId}/logs`)} style={{
        display: 'flex', alignItems: 'center', gap: '0.5rem',
        background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer',
        fontSize: '1rem', marginBottom: '1.5rem',
      }}>
        <ArrowLeft size={18} /> Back to Logs
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <span style={{
          backgroundColor: (methodColors[log.method] ?? '#475569') + '22',
          color: methodColors[log.method] ?? '#475569',
          padding: '0.4rem 1rem', borderRadius: '6px', fontSize: '1rem', fontWeight: '700',
        }}>
          {log.method}
        </span>
        <div>
          <h1 style={{ color: 'white', margin: 0, fontSize: '1.25rem' }}>Request Inspector</h1>
          <p style={{ color: '#475569', margin: 0, fontSize: '0.8rem' }}>
            {new Date(log.created_at).toLocaleString()} • {log.ip_address}
          </p>
        </div>
      </div>

      <Section title="Request Headers">
        <JsonViewer data={log.headers} />
      </Section>

      <Section title="Query Parameters">
        <JsonViewer data={log.query_params} />
      </Section>

      <Section title="Request Body">
        <JsonViewer data={log.body} />
      </Section>

      <Section title="Retry Webhook" defaultOpen={false}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={{ color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
              Target URL
            </label>
            <input type="url" value={retryUrl} onChange={(e) => setRetryUrl(e.target.value)}
              placeholder="https://your-server.com/webhook"
              style={{
                width: '100%', padding: '0.75rem', borderRadius: '8px',
                border: '1px solid #334155', backgroundColor: '#0f172a',
                color: 'white', boxSizing: 'border-box',
              }} />
          </div>
          <button onClick={handleRetry} disabled={retrying} style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.75rem 1.5rem', backgroundColor: '#6366f1',
            color: 'white', border: 'none', borderRadius: '8px',
            cursor: retrying ? 'not-allowed' : 'pointer', opacity: retrying ? 0.7 : 1,
            whiteSpace: 'nowrap',
          }}>
            <RefreshCw size={16} />
            {retrying ? 'Retrying...' : 'Retry'}
          </button>
        </div>
      </Section>

      {log.retry_logs?.length > 0 && (
        <Section title={`Retry History (${log.retry_logs.length})`} defaultOpen={false}>
          {log.retry_logs.map((retry) => (
            <div key={retry.id} style={{
              backgroundColor: '#0f172a', borderRadius: '8px', padding: '1rem', marginBottom: '0.75rem',
              borderLeft: `4px solid ${retry.success ? '#10b981' : '#ef4444'}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span style={{ color: retry.success ? '#10b981' : '#ef4444', fontWeight: '600', fontSize: '0.875rem' }}>
                  {retry.success ? '✓ Success' : '✗ Failed'} — Status: {retry.response_status ?? 'N/A'}
                </span>
                <span style={{ color: '#475569', fontSize: '0.75rem' }}>
                  {new Date(retry.created_at).toLocaleString()}
                </span>
              </div>
              <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.8rem' }}>{retry.retry_url}</p>
              {retry.response_body && (
                <pre style={{ color: '#94a3b8', margin: '0.5rem 0 0', fontSize: '0.75rem', overflowX: 'auto' }}>
                  {retry.response_body.substring(0, 200)}
                  {retry.response_body.length > 200 ? '...' : ''}
                </pre>
              )}
            </div>
          ))}
        </Section>
      )}
    </div>
  );
}
