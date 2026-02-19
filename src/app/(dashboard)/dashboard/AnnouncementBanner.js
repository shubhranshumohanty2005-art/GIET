'use client';
import { useState, useEffect } from 'react';
import { Info, AlertTriangle, CheckCircle, XCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AnnouncementBanner() {
  const [announcements, setAnnouncements] = useState([]);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    fetch('/api/announcements')
      .then(r => r.json())
      .then(data => setAnnouncements(data.announcements || []))
      .catch(console.error);
  }, []);

  if (!visible || announcements.length === 0) return null;

  // Show only the latest one for now, or stack them?
  // Let's show the most recent one to avoid clutter, or carousel.
  // Stacking is fine if they are dismissible distinctively.
  // For simplicity, let's just map them.

  const getTypeStyle = (type) => {
    switch (type) {
      case 'warning': return { bg: 'rgba(245,158,11,0.15)', border: '#f59e0b', icon: <AlertTriangle size={18} color="#f59e0b" /> };
      case 'success': return { bg: 'rgba(16,185,129,0.15)', border: '#10b981', icon: <CheckCircle size={18} color="#10b981" /> };
      case 'danger': return { bg: 'rgba(239,68,68,0.15)', border: '#ef4444', icon: <XCircle size={18} color="#ef4444" /> };
      default: return { bg: 'rgba(59,130,246,0.15)', border: '#3b82f6', icon: <Info size={18} color="#3b82f6" /> };
    }
  };

  const handleDismiss = (id) => {
    setAnnouncements(prev => prev.filter(a => a._id !== id));
  };

  return (
    <div style={{ marginBottom: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <AnimatePresence>
        {announcements.map(ann => {
          const style = getTypeStyle(ann.type);
          return (
            <motion.div
              key={ann._id}
              initial={{ opacity: 0, height: 0, scale: 0.95 }}
              animate={{ opacity: 1, height: 'auto', scale: 1 }}
              exit={{ opacity: 0, height: 0, scale: 0.95 }}
              style={{
                background: style.bg,
                border: `1px solid ${style.border}40`,
                borderLeft: `4px solid ${style.border}`,
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                display: 'flex',
                gap: '1rem',
                alignItems: 'start'
              }}
            >
              <div style={{ marginTop: 2 }}>{style.icon}</div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontWeight: 600, fontSize: '0.95rem', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                  {ann.title}
                </h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                  {ann.message}
                </p>
              </div>
              <button 
                className="btn-icon btn-ghost" 
                onClick={() => handleDismiss(ann._id)}
                style={{ marginTop: -4, marginRight: -8 }}
              >
                <X size={16} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
