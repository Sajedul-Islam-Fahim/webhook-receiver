import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Webhook, Activity, Bell, BellOff, Calendar, ExternalLink } from 'lucide-react';

const StatCard = ({ icon, label, value, color }) => (
  <div style={{
    backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.5rem',
    display: 'flex', alignItems: 'center', gap: '1rem', borderLeft: `4px solid ${color}`,
  }}>
    <div style={{ color }}>{icon}</div>
    <div>
      <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.875rem' }}>{label}</p>
      <p style={{ color: 'white', margin: 0, fontSize: '1.75rem', fontWeight: 'bold' }}>{value}</p>
    </div>
  </div>
);

const methodColors = {
  GET: '#10b981', POST: '#6366f1', PUT: '#f59e0b',
  PATCH: '#3b82f6', DELETE: '#ef4444', HEAD: '#94a3b8', OPTIONS: '#475569',
};

export default function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard')
      .then((res) => setStats(res.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ color: 'white', textAlign: 'center', marginTop: '4rem' }}>Loading...</div>;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', padding: '2rem' }}>
      <h1 style={{ color: 'white', marginBottom: '0.5rem' }}>Dashboard</h1>
      <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>Overview of your webhook endpoints</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <StatCard icon={<Webhook size={28} />}   label="Total Endpoints"  value={stats?.total_endpoints ?? 0}  color="#6366f1" />
        <StatCard icon={<Activity size={28} />}  label="Active Endpoints" value={stats?.active_endpoints ?? 0} color="#10b981" />
        <StatCard icon={<Activity size={28} />}  label="Total Logs"       value={stats?.total_logs ?? 0}       color="#f59e0b" />
        <StatCard icon={<Bell size={28} />}      label="Unread Logs"      value={stats?.unread_logs ?? 0}      color="#ef4444" />
        <StatCard icon={<Calendar size={28} />}  label="Today's Logs"     value={stats?.today_logs ?? 0}       color="#3b82f6" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
        {stats?.method_stats?.length > 0 && (
          <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.5rem' }}>
            <h2 style={{ color: 'white', marginTop: 0, marginBottom: '1rem' }}>Requests by Method</h2>
            {stats.method_stats.map((m) => (
              <div key={m.method} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <span style={{
                  backgroundColor: (methodColors[m.method] ?? '#475569') + '22',
                  color: methodColors[m.method] ?? '#475569',
                  padding: '0.2rem 0.6rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: '600',
                }}>
                  {m.method}
                </span>
                <span style={{ color: 'white', fontWeight: '600' }}>{m.count}</span>
              </div>
            ))}
          </div>
        )}

        {stats?.recent_logs?.length > 0 && (
          <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.5rem' }}>
            <h2 style={{ color: 'white', marginTop: 0, marginBottom: '1rem' }}>Recent Logs</h2>
            {stats.recent_logs.map((log) => (
              <div key={log.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '0.6rem 0', borderBottom: '1px solid #334155',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span style={{
                    backgroundColor: (methodColors[log.method] ?? '#475569') + '22',
                    color: methodColors[log.method] ?? '#475569',
                    padding: '0.15rem 0.5rem', borderRadius: '4px', fontSize: '0.75rem', fontWeight: '600',
                  }}>
                    {log.method}
                  </span>
                  <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{log.endpoint?.name}</span>
                  {!log.is_read && (
                    <span style={{ backgroundColor: '#ef444422', color: '#ef4444', padding: '0.1rem 0.4rem', borderRadius: '4px', fontSize: '0.7rem' }}>
                      NEW
                    </span>
                  )}
                </div>
                <button onClick={() => navigate(`/endpoints/${log.endpoint?.id}/logs/${log.id}`)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1' }}>
                  <ExternalLink size={14} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
