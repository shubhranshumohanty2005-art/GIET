'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History, Clock, Filter, Search, ChevronRight, BarChart3,
  Calendar, Mic, Zap, HelpCircle, Play, TrendingUp
} from 'lucide-react';

const typeColors = {
  Behavioral: '#6366f1',
  Technical: '#06b6d4',
  Situational: '#8b5cf6',
  HR: '#10b981',
  Mixed: '#f59e0b',
  behavioral: '#6366f1',
  technical: '#06b6d4',
  situational: '#8b5cf6',
  hr: '#10b981',
  mixed: '#f59e0b',
};

export default function HistoryPage() {
  const router = useRouter();
  const { state } = useApp();
  const isAdmin = state.user?.role === 'admin';
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAllUsers, setShowAllUsers] = useState(false);

  useEffect(() => {
    async function loadSessions() {
      try {
        let endpoint = '/api/sessions';
        if (isAdmin && showAllUsers) {
          endpoint = '/api/admin/sessions?limit=100';
        }
        const res = await fetch(endpoint);
        if (res.ok) {
          const data = await res.json();
          const apiSessions = data.sessions || [];
          if (isAdmin && showAllUsers) {
            setSessions(apiSessions);
          } else {
            // Merge API sessions with store sessions (de-duplicate by id)
            const storeS = (state.sessions || []).map(s => ({
              ...s,
              id: s.id || s._id,
              date: s.date || new Date().toISOString().split('T')[0],
            }));
            const apiIds = new Set(apiSessions.map(s => s.id));
            const merged = [...apiSessions, ...storeS.filter(s => !apiIds.has(s.id))];
            setSessions(merged);
          }
        } else {
          setSessions(state.sessions || []);
        }
      } catch (err) {
        console.error('Failed to load sessions:', err);
        setSessions(state.sessions || []);
      }
      setLoading(false);
    }
    loadSessions();
  }, [state.sessions, showAllUsers, isAdmin]);

  const filteredSessions = sessions.filter(s => {
    if (filterType !== 'All' && s.type?.toLowerCase() !== filterType.toLowerCase()) return false;
    if (searchTerm && !s.type?.toLowerCase().includes(searchTerm.toLowerCase()) && !s.date?.includes(searchTerm)) return false;
    return true;
  });

  const totalDuration = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  const avgScore = sessions.length > 0
    ? Math.round(sessions.reduce((sum, s) => sum + (s.score || 0), 0) / sessions.length)
    : 0;

  return (
    <div>
      <div className="page-header">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <h1 className="page-title">Interview History</h1>
              <p className="page-subtitle">Review and replay your past interview sessions</p>
            </div>
            {isAdmin && (
              <button className={`btn btn-sm ${showAllUsers ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setShowAllUsers(!showAllUsers)}>
                👥 {showAllUsers ? 'Showing All Users' : 'My Sessions'}
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-4" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        {[
          { icon: <History size={20} />, label: 'Total Sessions', value: sessions.length, color: '#6366f1' },
          { icon: <TrendingUp size={20} />, label: 'Avg Score', value: `${avgScore}%`, color: '#10b981' },
          { icon: <Clock size={20} />, label: 'Total Time', value: `${totalDuration} min`, color: '#06b6d4' },
          { icon: <Zap size={20} />, label: 'Best Score', value: sessions.length > 0 ? `${Math.max(...sessions.map(s => s.score || 0))}%` : '—', color: '#f59e0b' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            className="glass-card stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div style={{ width: 40, height: 40, borderRadius: 10, background: `${stat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color, marginBottom: '0.75rem' }}>
              {stat.icon}
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 'var(--space-md)', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', alignItems: 'center' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: 200, maxWidth: 350 }}>
          <Search size={16} color="var(--text-muted)" />
          <input placeholder="Search sessions..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {['All', 'Behavioral', 'Technical', 'Situational', 'HR', 'Mixed'].map(type => (
            <button
              key={type}
              className={`btn btn-sm ${filterType === type ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setFilterType(type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Sessions List */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="loading-spinner" style={{ margin: '0 auto 1rem' }} />
          <p className="text-secondary">Loading sessions...</p>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="glass-card-static" style={{ textAlign: 'center', padding: '3rem' }}>
          <History size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No sessions found</h3>
          <p className="text-secondary" style={{ marginBottom: '1.5rem' }}>
            {sessions.length === 0 ? 'Start your first practice interview to see it here!' : 'Try adjusting your filters.'}
          </p>
          {sessions.length === 0 && (
            <button className="btn btn-primary" onClick={() => router.push('/interview')}>
              <Play size={16} /> Start Interview
            </button>
          )}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          <AnimatePresence>
            {filteredSessions.map((session, i) => (
              <motion.div
                key={session.id}
                className="glass-card"
                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}
                onClick={() => router.push(`/history/${session.id}`)}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ scale: 1.01 }}
              >
                {/* Type Badge */}
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  background: `${typeColors[session.type] || '#6366f1'}15`,
                  color: typeColors[session.type] || '#6366f1',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>
                  <Mic size={22} />
                </div>

                {/* Details */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: 4 }}>
                    {showAllUsers && session.userName && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-primary)', fontWeight: 600 }}>👤 {session.userName} ·</span>
                    )}
                    <span style={{ fontWeight: 600 }}>{session.type} Interview</span>
                    <span className={`badge badge-${session.difficulty === 'Hard' ? 'danger' : session.difficulty === 'Easy' ? 'success' : 'warning'}`} style={{ fontSize: '0.7rem' }}>
                      {session.difficulty || 'Medium'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar size={13} /> {session.date}
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <HelpCircle size={13} /> {session.questions} questions
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={13} /> {session.duration} min
                    </span>
                  </div>
                </div>

                {/* Score */}
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{
                    fontSize: '1.5rem', fontWeight: 800,
                    color: session.score >= 80 ? 'var(--accent-success)' : session.score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)',
                  }}>
                    {session.score}%
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Score</div>
                </div>

                <ChevronRight size={18} color="var(--text-muted)" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
