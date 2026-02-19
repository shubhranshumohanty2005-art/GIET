'use client';
import { useState, useEffect } from 'react';
import { Megaphone, Trash2, Plus, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AnnouncementsPanel() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', message: '', type: 'info' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const res = await fetch('/api/admin/announcements');
      const data = await res.json();
      setAnnouncements(data.announcements || []);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setFormData({ title: '', message: '', type: 'info' });
        setShowForm(false);
        fetchAnnouncements();
      }
    } catch (e) { console.error(e); }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this announcement?')) return;
    try {
      await fetch(`/api/admin/announcements/${id}`, { method: 'DELETE' });
      fetchAnnouncements();
    } catch (e) { console.error(e); }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'warning': return <AlertTriangle size={16} />;
      case 'success': return <CheckCircle size={16} />;
      case 'danger': return <XCircle size={16} />;
      default: return <Info size={16} />;
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'warning': return 'var(--accent-warning)';
      case 'success': return 'var(--accent-success)';
      case 'danger': return 'var(--accent-danger)';
      default: return 'var(--accent-info)';
    }
  };

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h3 style={{ fontWeight: 700, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Megaphone size={20} color="var(--accent-primary)" /> Announcements
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Manage global announcements visible to all users.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : <><Plus size={16} /> New Announcement</>}
        </button>
      </div>

      {showForm && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: '2rem', background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border-subtle)' }}
        >
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="grid grid-2" style={{ gap: '1rem' }}>
              <div>
                <label className="label">Title</label>
                <input className="input" required placeholder="e.g., System Maintenance" 
                  value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} />
              </div>
              <div>
                <label className="label">Type</label>
                <select className="input" value={formData.type} onChange={e => setFormData({ ...formData, type: e.target.value })}>
                  <option value="info">ℹ️ Info</option>
                  <option value="success">✅ Success</option>
                  <option value="warning">⚠️ Warning</option>
                  <option value="danger">🚨 Danger</option>
                </select>
              </div>
            </div>
            <div>
              <label className="label">Message</label>
              <textarea className="input" required placeholder="Detailed message..." rows={3}
                value={formData.message} onChange={e => setFormData({ ...formData, message: e.target.value })} />
            </div>
            <div style={{ display: 'flex', justifySelf: 'flex-end' }}>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Publishing...' : 'Publish Announcement'}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {loading ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>Loading...</div>
        ) : announcements.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem', border: '1px dashed var(--border-subtle)', borderRadius: 'var(--radius-md)' }}>
            No announcements yet.
          </div>
        ) : (
          announcements.map(ann => (
            <div key={ann._id} style={{ 
              padding: '1rem', 
              background: `rgba(255,255,255,0.03)`, 
              borderLeft: `4px solid ${getTypeColor(ann.type)}`,
              borderRadius: 'var(--radius-md)',
              display: 'flex',
              gap: '1rem'
            }}>
              <div style={{ color: getTypeColor(ann.type), marginTop: '3px' }}>
                {getTypeIcon(ann.type)}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                  <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>{ann.title}</h4>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {new Date(ann.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>{ann.message}</p>
              </div>
              <button className="btn-icon btn-ghost-danger" onClick={() => handleDelete(ann._id)} title="Delete">
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
