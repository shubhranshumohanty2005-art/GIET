'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Bell, RefreshCw } from 'lucide-react';

export default function AlertsPanel() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAlerts = () => {
    fetch('/api/admin/alerts?limit=50')
      .then(r => r.json())
      .then(data => { setAlerts(data.alerts || []); setLoading(false); })
      .catch(() => setLoading(false));
  };

  // Initial load + poll every 10 seconds
  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 10000);
    return () => clearInterval(interval);
  }, []);

  const alertTypeConfig = {
    screenshot:     { color: '#ef4444', emoji: '📸', label: 'Screenshot' },
    tab_switch:     { color: '#f59e0b', emoji: '🔄', label: 'Tab Switch' },
    copy_question:  { color: '#8b5cf6', emoji: '📋', label: 'Copy Attempt' },
    paste_answer:   { color: '#06b6d4', emoji: '📝', label: 'Paste Attempt' },
    right_click:    { color: '#ec4899', emoji: '🖱️', label: 'Right Click' },
    general:        { color: '#6366f1', emoji: '⚠️', label: 'General' },
  };

  const formatTime = (ts) => {
    const d = new Date(ts);
    return d.toLocaleString();
  };

  return (
    <div className="glass-card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'rgba(239,68,68,0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <AlertTriangle size={18} color="#ef4444" />
        </div>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>🚨 Interview Alerts</h3>
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Real-time anti-cheat alerts from practice sessions (auto-refreshes every 10s)</p>
        </div>
        <button className="btn btn-sm btn-secondary" onClick={() => { setLoading(true); fetchAlerts(); }} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '2rem' }}>
          <div className="spin" style={{ width: 28, height: 28, border: '3px solid var(--border-subtle)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', margin: '0 auto 0.75rem' }} />
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Loading alerts...</span>
        </div>
      ) : alerts.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2.5rem 1rem' }}>
          <Bell size={32} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>No alerts yet. Alerts will appear here when users trigger anti-cheat warnings.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '500px', overflowY: 'auto' }}>
          {alerts.map((alert, i) => {
            const cfg = alertTypeConfig[alert.alertType] || alertTypeConfig.general;
            return (
              <motion.div
                key={alert._id || i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                style={{
                  padding: '0.75rem 1rem',
                  background: `${cfg.color}08`,
                  border: `1px solid ${cfg.color}20`,
                  borderLeft: `4px solid ${cfg.color}`,
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                <span style={{ fontSize: '1.25rem' }}>{cfg.emoji}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>{alert.userName || 'Unknown'}</span>
                    <span className="badge" style={{ fontSize: '0.6rem', padding: '1px 6px', background: `${cfg.color}20`, color: cfg.color, border: 'none' }}>{cfg.label}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{alert.message}</p>
                </div>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{formatTime(alert.timestamp)}</span>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
