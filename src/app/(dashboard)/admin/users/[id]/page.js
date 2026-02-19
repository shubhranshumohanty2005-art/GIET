'use client';
import { useState, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { useRouter, useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Crown, Trash2, BarChart3, Clock, Star, Target, Mail, Calendar } from 'lucide-react';

export default function AdminUserDetailPage() {
  const { state } = useApp();
  const router = useRouter();
  const params = useParams();
  const [user, setUser] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (state.user?.role !== 'admin') { router.push('/dashboard'); return; }
    fetch(`/api/admin/users/${params.id}`)
      .then(r => r.json())
      .then(data => { setUser(data.user); setSessions(data.sessions || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, [params.id, state.user?.role, router]);

  const changeRole = async (newRole) => {
    await fetch('/api/admin/users', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: user.id, role: newRole }),
    });
    setUser(prev => ({ ...prev, role: newRole }));
  };

  const deleteUser = async () => {
    if (!confirm(`Delete ${user.email}? This cannot be undone.`)) return;
    await fetch(`/api/admin/users/${user.id}`, { method: 'DELETE' });
    router.push('/admin');
  };

  if (loading) return <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>Loading...</div>;
  if (!user) return <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>User not found</div>;

  const categoryScores = user.categoryScores || {};

  return (
    <div>
      <button className="btn btn-secondary btn-sm" onClick={() => router.push('/admin')} style={{ marginBottom: 'var(--space-lg)' }}>
        <ArrowLeft size={16} /> Back to Admin
      </button>

      {/* User Profile Card */}
      <motion.div className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.25rem' }}>{user.name}</h2>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.75rem' }}>
              <Mail size={14} style={{ color: 'var(--text-muted)' }} />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{user.email}</span>
              <span className={`badge ${user.role === 'admin' ? 'badge-danger' : 'badge-info'}`}>
                {user.role === 'admin' ? '👑 Admin' : 'User'}
              </span>
            </div>
            <div style={{ display: 'flex', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              <span><Calendar size={12} /> Joined {user.joinedDate ? new Date(user.joinedDate).toLocaleDateString() : 'N/A'}</span>
              <span>Provider: {user.provider || 'credentials'}</span>
              <span>Level: {user.experienceLevel}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-sm btn-secondary" onClick={() => changeRole(user.role === 'admin' ? 'user' : 'admin')}>
              <Crown size={14} /> {user.role === 'admin' ? 'Demote' : 'Promote'}
            </button>
            <button className="btn btn-sm btn-secondary" onClick={deleteUser} style={{ color: 'var(--accent-danger)' }}>
              <Trash2 size={14} /> Delete
            </button>
          </div>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-4" style={{ gap: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
        {[
          { label: 'XP', value: user.xp || 0, icon: <Star size={18} />, color: '#f59e0b' },
          { label: 'Level', value: user.level || 1, icon: <Target size={18} />, color: '#6366f1' },
          { label: 'Sessions', value: user.totalSessions || 0, icon: <Clock size={18} />, color: '#06b6d4' },
          { label: 'Avg Score', value: `${user.avgScore || 0}%`, icon: <BarChart3 size={18} />, color: '#10b981' },
        ].map((stat, i) => (
          <motion.div key={i} className="glass-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ color: stat.color }}>{stat.icon}</div>
            <div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{stat.value}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{stat.label}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Category Scores */}
      {Object.keys(categoryScores).length > 0 && (
        <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
          <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>📊 Category Scores</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {Object.entries(categoryScores).map(([cat, score]) => (
              <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ width: 100, fontSize: '0.8rem' }}>{cat}</span>
                <div className="progress-bar" style={{ flex: 1 }}>
                  <div className="progress-fill" style={{ width: `${score}%` }} />
                </div>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, width: 40, textAlign: 'right' }}>{score}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sessions History */}
      <div className="glass-card">
        <h3 style={{ fontWeight: 700, marginBottom: '1rem' }}>📝 Session History ({sessions.length})</h3>
        {sessions.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No sessions yet.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                  <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Date</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Type</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Score</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Duration</th>
                  <th style={{ textAlign: 'left', padding: '0.5rem', color: 'var(--text-muted)' }}>Questions</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map(s => (
                  <tr key={s.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={{ padding: '0.5rem' }}>{s.date ? new Date(s.date).toLocaleDateString() : '-'}</td>
                    <td style={{ padding: '0.5rem' }}><span className="badge badge-info">{s.type}</span></td>
                    <td style={{ padding: '0.5rem', fontWeight: 600, color: (s.score || 0) >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{s.score || 0}%</td>
                    <td style={{ padding: '0.5rem' }}>{s.duration || '-'} min</td>
                    <td style={{ padding: '0.5rem' }}>{s.questions || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
