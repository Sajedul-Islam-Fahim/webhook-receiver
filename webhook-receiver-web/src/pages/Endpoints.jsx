import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, X, Pencil, Trash2, List, Copy, ToggleLeft, ToggleRight } from 'lucide-react';

const inputStyle = {
  width: '100%', padding: '0.75rem', borderRadius: '8px',
  border: '1px solid #334155', backgroundColor: '#0f172a',
  color: 'white', boxSizing: 'border-box', marginBottom: '1rem',
};

const labelStyle = { color: '#94a3b8', display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem' };

function EndpointForm({ onSuccess, editEndpoint = null }) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name:             editEndpoint?.name             || '',
    retry_url:        editEndpoint?.retry_url        || '',
    auto_delete_days: editEndpoint?.auto_delete_days || 7,
  });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editEndpoint) {
        await api.put(`/endpoints/${editEndpoint.id}`, form);
        toast.success('Endpoint updated successfully');
      } else {
        await api.post('/endpoints', form);
        toast.success('Endpoint created successfully');
      }
      onSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <label style={labelStyle}>Endpoint Name *</label>
        <input type="text" name="name" value={form.name} onChange={handleChange} required placeholder="My Webhook" style={inputStyle} />
      </div>
      <div>
        <label style={labelStyle}>Default Retry URL (optional)</label>
        <input type="url" name="retry_url" value={form.retry_url} onChange={handleChange} placeholder="https://your-server.com/webhook" style={inputStyle} />
      </div>
      <div>
        <label style={labelStyle}>Auto Delete Logs After (days)</label>
        <input type="number" name="auto_delete_days" value={form.auto_delete_days} onChange={handleChange} min="1" max="90" style={inputStyle} />
      </div>
      <button type="submit" disabled={loading} style={{
        width: '100%', padding: '0.75rem', backgroundColor: '#6366f1',
        color: 'white', border: 'none', borderRadius: '8px',
        cursor: loading ? 'not-allowed' : 'pointer', fontSize: '1rem', opacity: loading ? 0.7 : 1,
      }}>
        {loading ? 'Saving...' : editEndpoint ? 'Update Endpoint' : 'Create Endpoint'}
      </button>
    </form>
  );
}

export default function Endpoints() {
  const navigate = useNavigate();
  const [endpoints, setEndpoints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editEndpoint, setEditEndpoint] = useState(null);

  const fetchEndpoints = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/endpoints');
      setEndpoints(res.data);
    } catch (error) {
      toast.error('Failed to load endpoints');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEndpoints(); }, [fetchEndpoints]);

  const handleDelete = async (id) => {
    if (!confirm('Are you sure? This will delete all logs too.')) return;
    try {
      await api.delete(`/endpoints/${id}`);
      toast.success('Endpoint deleted successfully');
      fetchEndpoints();
    } catch (error) {
      toast.error('Failed to delete endpoint');
    }
  };

  const handleToggle = async (endpoint) => {
    try {
      await api.put(`/endpoints/${endpoint.id}`, { is_active: !endpoint.is_active });
      toast.success(`Endpoint ${!endpoint.is_active ? 'activated' : 'deactivated'}`);
      fetchEndpoints();
    } catch (error) {
      toast.error('Failed to update endpoint');
    }
  };

  const handleCopy = (endpointUrl) => {
    navigator.clipboard.writeText(endpointUrl);
    toast.success('Endpoint URL copied to clipboard');
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditEndpoint(null);
    fetchEndpoints();
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f172a', padding: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
        <h1 style={{ color: 'white', margin: 0 }}>Webhook Endpoints</h1>
        <button onClick={() => { setShowForm(!showForm); setEditEndpoint(null); }} style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          padding: '0.6rem 1.2rem', backgroundColor: '#6366f1',
          color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer',
        }}>
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? 'Close' : 'New Endpoint'}
        </button>
      </div>

      <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>{endpoints.length} endpoint{endpoints.length !== 1 ? 's' : ''}</p>

      {showForm && (
        <div style={{ backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.5rem', marginBottom: '2rem' }}>
          <h2 style={{ color: 'white', marginTop: 0, marginBottom: '1.5rem' }}>
            {editEndpoint ? 'Edit Endpoint' : 'Create New Endpoint'}
          </h2>
          <EndpointForm onSuccess={handleFormSuccess} editEndpoint={editEndpoint} />
        </div>
      )}

      {loading ? (
        <p style={{ color: '#94a3b8', textAlign: 'center' }}>Loading endpoints...</p>
      ) : endpoints.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: '4rem' }}>
          <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>No endpoints found.</p>
          <p style={{ color: '#475569' }}>Create your first webhook endpoint!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {endpoints.map((endpoint) => (
            <div key={endpoint.id} style={{
              backgroundColor: '#1e293b', borderRadius: '12px', padding: '1.25rem',
              borderLeft: `4px solid ${endpoint.is_active ? '#10b981' : '#475569'}`,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ color: 'white', margin: 0 }}>{endpoint.name}</h3>
                    <span style={{
                      backgroundColor: endpoint.is_active ? '#10b98122' : '#47556922',
                      color: endpoint.is_active ? '#10b981' : '#94a3b8',
                      padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.75rem',
                    }}>
                      {endpoint.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p style={{ color: '#6366f1', margin: '0 0 0.25rem', fontSize: '0.875rem', fontFamily: 'monospace' }}>
                    {endpoint.endpoint_url}
                  </p>
                  <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                      Total: <strong style={{ color: 'white' }}>{endpoint.total_requests}</strong> requests
                    </span>
                    <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                      Auto-delete: <strong style={{ color: 'white' }}>{endpoint.auto_delete_days}d</strong>
                    </span>
                    {endpoint.retry_url && (
                      <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>
                        Retry URL set ✓
                      </span>
                    )}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <button onClick={() => handleCopy(endpoint.endpoint_url)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1' }} title="Copy URL">
                    <Copy size={16} />
                  </button>
                  <button onClick={() => navigate(`/endpoints/${endpoint.id}/logs`)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#3b82f6' }} title="View Logs">
                    <List size={16} />
                  </button>
                  <button onClick={() => handleToggle(endpoint)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: endpoint.is_active ? '#10b981' : '#475569' }} title="Toggle">
                    {endpoint.is_active ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                  </button>
                  <button onClick={() => { setEditEndpoint(endpoint); setShowForm(true); }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6366f1' }}>
                    <Pencil size={16} />
                  </button>
                  <button onClick={() => handleDelete(endpoint.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444' }}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
