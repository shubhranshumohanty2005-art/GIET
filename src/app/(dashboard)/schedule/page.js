'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Clock, Plus, Trash2, Bell, BellOff, ChevronLeft, ChevronRight, X } from 'lucide-react';

const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function SchedulePage() {
  const { state, dispatch } = useApp();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [newSession, setNewSession] = useState({ date: '', time: '10:00', type: 'Mixed', duration: { m: 30, s: 0 }, reminder: true });

  const getDaysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const getFirstDay = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const days = getDaysInMonth(currentMonth);
  const firstDay = getFirstDay(currentMonth);
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));

  const updateSessions = async (newSessions) => {
    try {
      const res = await fetch('/api/user', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scheduledSessions: newSessions }),
      });
      if (!res.ok) throw new Error('Failed to update sessions');
      return true;
    } catch (error) {
      console.error(error);
      alert('Failed to save changes');
      return false;
    }
  };

  const addSession = async () => {
    if (!newSession.date) return;
    
    // Format duration string
    const durationStr = `${newSession.duration.m}m ${newSession.duration.s > 0 ? newSession.duration.s + 's' : ''}`;
    const sessionToAdd = { 
      id: `sch-${Date.now()}`, 
      ...newSession, 
      duration: durationStr.trim() 
    };

    const updatedSessions = [...state.scheduledSessions, sessionToAdd];
    const success = await updateSessions(updatedSessions);

    if (success) {
      dispatch({ 
        type: 'ADD_SCHEDULED_SESSION', 
        payload: sessionToAdd 
      });
      setShowModal(false);
      setNewSession({ date: '', time: '10:00', type: 'Mixed', duration: { m: 30, s: 0 }, reminder: true });
    }
  };

  const removeSession = async (sessionId) => {
    if (!confirm('Are you sure you want to cancel this session?')) return;
    
    const updatedSessions = state.scheduledSessions.filter(s => s.id !== sessionId);
    const success = await updateSessions(updatedSessions);

    if (success) {
      dispatch({ type: 'REMOVE_SCHEDULED_SESSION', payload: sessionId });
    }
  };

  const getSessionsForDate = (day) => {
    const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return state.scheduledSessions.filter(s => s.date === dateStr);
  };

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 className="page-title">Schedule Practice</h1>
            <p className="page-subtitle">Plan and track your interview practice sessions</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}><Plus size={18} /> Schedule Session</button>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 'var(--space-xl)' }}>
        {/* Calendar */}
        <div className="glass-card-static">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
            <button className="btn btn-ghost btn-icon" onClick={prevMonth}><ChevronLeft size={18} /></button>
            <h3 style={{ fontWeight: 600 }}>{months[currentMonth.getMonth()]} {currentMonth.getFullYear()}</h3>
            <button className="btn btn-ghost btn-icon" onClick={nextMonth}><ChevronRight size={18} /></button>
          </div>

          <div className="calendar-grid">
            {daysOfWeek.map(d => (
              <div key={d} style={{ padding: '0.5rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)', background: 'var(--bg-secondary)' }}>{d}</div>
            ))}
            {[...Array(firstDay)].map((_, i) => <div key={`empty-${i}`} className="calendar-cell" style={{ opacity: 0.3 }} />)}
            {[...Array(days)].map((_, i) => {
              const day = i + 1;
              const dateStr = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isToday = dateStr === today;
              const daySessions = getSessionsForDate(day);

              return (
                <div key={day} className={`calendar-cell ${isToday ? 'today' : ''}`}>
                  <div className="calendar-day-num">{day}</div>
                  {daySessions.map(s => (
                    <div key={s.id} style={{ marginTop: 4, padding: '2px 4px', background: 'rgba(99,102,241,0.15)', borderRadius: 4, fontSize: '0.65rem', color: 'var(--accent-primary-light)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {s.time} {s.type}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Upcoming Sessions */}
        <div>
          <div className="glass-card-static" style={{ marginBottom: 'var(--space-lg)' }}>
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Upcoming Sessions</h3>
            {state.scheduledSessions.length === 0 ? (
              <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                <Calendar size={32} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
                <p className="text-secondary" style={{ fontSize: '0.875rem' }}>No sessions scheduled yet</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {state.scheduledSessions.map(session => (
                  <div key={session.id} style={{ padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                      <span className="badge badge-primary">{session.type}</span>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        {session.reminder ? <Bell size={14} color="var(--accent-success)" /> : <BellOff size={14} color="var(--text-muted)" />}
                        <button className="btn btn-ghost" style={{ padding: 2 }} onClick={() => removeSession(session.id)}>
                          <Trash2 size={14} color="var(--accent-danger)" />
                        </button>
                      </div>
                    </div>
                    <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{session.date}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', gap: '0.75rem' }}>
                      <span><Clock size={12} /> {session.time}</span>
                      <span>{typeof session.duration === 'number' ? `${session.duration} min` : session.duration}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Schedule Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <motion.div className="modal" onClick={e => e.stopPropagation()} initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}>
              <div className="modal-header">
                <h2 className="heading-5">Schedule Practice Session</h2>
                <button className="modal-close" onClick={() => setShowModal(false)}><X size={18} /></button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="input-group">
                  <label>Date</label>
                  <input type="date" className="input" value={newSession.date} onChange={(e) => setNewSession({ ...newSession, date: e.target.value })} />
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <div className="input-group" style={{ flex: 1 }}>
                    <label>Time</label>
                    <input type="time" className="input" value={newSession.time} onChange={(e) => setNewSession({ ...newSession, time: e.target.value })} />
                  </div>
                  <div className="input-group" style={{ flex: 1.5 }}>
                    <label>Duration (Min & Sec)</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <div style={{ position: 'relative', flex: 1 }}>
                        <input 
                          type="number" 
                          className="input" 
                          value={newSession.duration.m} 
                          onChange={(e) => setNewSession({ ...newSession, duration: { ...newSession.duration, m: parseInt(e.target.value) || 0 } })} 
                          min="0"
                          placeholder="Min"
                        />
                        <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>min</span>
                      </div>
                      <div style={{ position: 'relative', flex: 1 }}>
                        <input 
                          type="number" 
                          className="input" 
                          value={newSession.duration.s} 
                          onChange={(e) => setNewSession({ ...newSession, duration: { ...newSession.duration, s: parseInt(e.target.value) || 0 } })} 
                          min="0" max="59"
                          placeholder="Sec"
                        />
                        <span style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', fontSize: '0.7rem', color: 'var(--text-muted)' }}>sec</span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="input-group">
                  <label>Interview Type</label>
                  <select className="input select" value={newSession.type} onChange={(e) => setNewSession({ ...newSession, type: e.target.value })}>
                    <option>Mixed</option>
                    <option>Behavioral</option>
                    <option>Technical</option>
                    <option>Situational</option>
                    <option>HR</option>
                  </select>
                </div>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem' }}>
                  <input type="checkbox" checked={newSession.reminder} onChange={() => setNewSession({ ...newSession, reminder: !newSession.reminder })} style={{ accentColor: 'var(--accent-primary)' }} />
                  <Bell size={14} /> Enable reminder notifications
                </label>
                <button className="btn btn-primary w-full" onClick={addSession}>Schedule Session</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
