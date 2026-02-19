'use client';
import { useState, useEffect } from 'react';
import { X, Play, FileText, Star, ThumbsUp, Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';

export default function SessionDetailView({ sessionId, onClose }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) fetchSession();
  }, [sessionId]);

  const fetchSession = async () => {
    try {
      const res = await fetch(`/api/admin/sessions/${sessionId}`);
      const data = await res.json();
      setSession(data.session);
    } catch (e) {
      console.error(e);
    }
    setLoading(false);
  };

  if (!sessionId) return null;

  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh',
      background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(5px)', zIndex: 100,
      display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem'
    }}>
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="glass-card"
        style={{ width: '100%', maxWidth: '900px', height: '90vh', display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}
      >
        {/* Header */}
        <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.03)' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.25rem' }}>Session Review</h2>
            {loading ? <div className="skeleton" style={{ width: 200, height: 16 }} /> : (
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                {session?.userName} · {new Date(session?.date).toLocaleString()} · {session?.type} Interview
              </div>
            )}
          </div>
          <button className="btn btn-icon btn-ghost" onClick={onClose}><X size={24} /></button>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem' }}>Loading session details...</div>
          ) : !session ? (
            <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>Failed to load session</div>
          ) : (
            <>
              {/* Score Overview */}
              <div className="grid grid-4" style={{ gap: '1rem', marginBottom: '2rem' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-primary)' }}>{session.score}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Overall Score</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{session.duration}m</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Duration</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{session.difficulty}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Difficulty</div>
                </div>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>{session.questions}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Questions</div>
                </div>
              </div>

              {/* Questions List */}
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>Questions & AI Feedback</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {session.answers?.map((ans, i) => (
                  <div key={i} style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-lg)', padding: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: 600, flex: 1 }}>{i + 1}. {ans.questionText}</h4>
                      <span className={`badge ${ans.score >= 80 ? 'badge-success' : ans.score >= 60 ? 'badge-warning' : 'badge-danger'}`}>
                        Score: {ans.score}
                      </span>
                    </div>

                    <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                      <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: 600 }}>User Answer</div>
                      <p style={{ fontSize: '0.95rem', lineHeight: '1.5', color: '#e2e8f0' }}>"{ans.answer}"</p>
                    </div>

                    <div className="grid grid-2" style={{ gap: '1rem' }}>
                      {ans.strengths?.length > 0 && (
                        <div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--accent-success)', marginBottom: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <ThumbsUp size={14} /> Strengths
                          </div>
                          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            {ans.strengths.map((s, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{s}</li>)}
                          </ul>
                        </div>
                      )}
                      {ans.improvements?.length > 0 && (
                        <div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--accent-warning)', marginBottom: '0.5rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Lightbulb size={14} /> Improvements
                          </div>
                          <ul style={{ paddingLeft: '1.25rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                            {ans.improvements.map((s, idx) => <li key={idx} style={{ marginBottom: '4px' }}>{s}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {(!session.answers || session.answers.length === 0) && (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    No detailed answers recorded for this session.
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
