'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { motion } from 'framer-motion';
import {
  ChevronLeft, ChevronRight, Play, Pause, Clock, Star, CheckCircle,
  AlertTriangle, Lightbulb, TrendingUp, RotateCcw
} from 'lucide-react';

export default function InterviewReplayPage({ params }) {
  const router = useRouter();
  const { state } = useApp();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [resolvedParams, setResolvedParams] = useState(null);

  useEffect(() => {
    async function resolve() {
      const p = await params;
      setResolvedParams(p);
    }
    resolve();
  }, [params]);

  useEffect(() => {
    if (!resolvedParams?.id) return;
    async function load() {
      const id = resolvedParams.id;
      // Check if this is a store-only session (non-MongoDB ID)
      const isStoreId = id.startsWith('s-');
      
      if (isStoreId) {
        // Look up from store
        const storeSession = (state.sessions || []).find(s => (s.id || s._id) === id);
        if (storeSession) {
          setSession({
            ...storeSession,
            id: storeSession.id || storeSession._id,
            date: storeSession.date || new Date().toISOString().split('T')[0],
            answers: storeSession.answers || [],
          });
        }
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/history/${id}`);
        if (res.ok) {
          const data = await res.json();
          setSession(data.session);
        }
      } catch (err) {
        console.error('Failed to load session:', err);
      }
      setLoading(false);
    }
    load();
  }, [resolvedParams, state.sessions]);

  // Auto-play timer
  useEffect(() => {
    if (!autoPlay || !session?.answers?.length) return;
    const timer = setInterval(() => {
      setCurrentIndex(prev => {
        if (prev >= session.answers.length - 1) {
          setAutoPlay(false);
          return prev;
        }
        return prev + 1;
      });
    }, 5000);
    return () => clearInterval(timer);
  }, [autoPlay, session]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem' }}>
        <div className="loading-spinner" style={{ margin: '0 auto 1rem' }} />
        <p className="text-secondary">Loading replay...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="glass-card-static" style={{ textAlign: 'center', padding: '3rem', maxWidth: 500, margin: '2rem auto' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Session not found</h3>
        <p className="text-secondary" style={{ marginBottom: '1rem' }}>This session may not exist or doesn&apos;t have replay data.</p>
        <button className="btn btn-primary" onClick={() => router.push('/history')}>
          <ChevronLeft size={16} /> Back to History
        </button>
      </div>
    );
  }

  const answers = session.answers || [];
  const current = answers[currentIndex];
  const hasAnswers = answers.length > 0;

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => router.push('/history')}>
            <ChevronLeft size={16} /> Back
          </button>
          <div>
            <h1 className="heading-4">{session.type} Interview Replay</h1>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', gap: '1rem', marginTop: 4 }}>
              <span><Clock size={13} style={{ verticalAlign: -2 }} /> {session.date}</span>
              <span>{session.duration} min</span>
              <span>{session.questions} questions</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{
            fontSize: '1.75rem', fontWeight: 800,
            color: session.score >= 80 ? 'var(--accent-success)' : session.score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)',
          }}>
            {session.score}%
          </div>
          <span className="text-muted" style={{ fontSize: '0.85rem' }}>Overall</span>
        </div>
      </div>

      {!hasAnswers ? (
        <div className="glass-card-static" style={{ textAlign: 'center', padding: '3rem' }}>
          <RotateCcw size={48} color="var(--text-muted)" style={{ marginBottom: '1rem' }} />
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No replay data</h3>
          <p className="text-secondary">This session was recorded before replay data was available. New sessions will include full Q&A replay.</p>
        </div>
      ) : (
        <>
          {/* Progress & Controls */}
          <div style={{ marginBottom: 'var(--space-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem', marginBottom: 8 }}>
              <span>Question {currentIndex + 1} of {answers.length}</span>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <button
                  className={`btn btn-sm ${autoPlay ? 'btn-danger' : 'btn-secondary'}`}
                  onClick={() => setAutoPlay(!autoPlay)}
                >
                  {autoPlay ? <Pause size={14} /> : <Play size={14} />}
                  {autoPlay ? 'Pause' : 'Auto-play'}
                </button>
              </div>
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${((currentIndex + 1) / answers.length) * 100}%` }} />
            </div>
          </div>

          {/* Timeline dots */}
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: 'var(--space-xl)', flexWrap: 'wrap' }}>
            {answers.map((a, i) => (
              <button
                key={i}
                onClick={() => { setCurrentIndex(i); setAutoPlay(false); }}
                style={{
                  width: 36, height: 36, borderRadius: 'var(--radius-md)',
                  border: i === currentIndex ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
                  background: i === currentIndex ? 'rgba(99,102,241,0.15)' : 'var(--bg-glass)',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.8rem', fontWeight: 600,
                  color: a.score >= 80 ? 'var(--accent-success)' : a.score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)',
                }}
                title={`Q${i + 1}: ${a.score}%`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          {/* Current Q&A Card */}
          {current && (
            <motion.div key={currentIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
              <div className="grid" style={{ gridTemplateColumns: '1fr 340px', gap: 'var(--space-xl)' }}>
                {/* Main Content */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
                  {/* Question */}
                  <div className="question-card">
                    <div className="question-number">Question {currentIndex + 1} · {current.category}</div>
                    <div className="question-text">{current.questionText}</div>
                  </div>

                  {/* Answer */}
                  <div className="glass-card-static">
                    <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle size={16} color="var(--accent-success)" /> Your Answer
                    </h3>
                    <div style={{
                      padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)',
                      border: '1px solid var(--border-color)', lineHeight: 1.7, fontSize: '0.95rem',
                    }}>
                      {current.answer}
                    </div>
                  </div>
                </div>

                {/* Feedback Sidebar */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                  {/* Score */}
                  <div className="glass-card-accent" style={{ textAlign: 'center' }}>
                    <div style={{
                      fontSize: '2.5rem', fontWeight: 800,
                      color: current.score >= 80 ? 'var(--accent-success)' : current.score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)',
                    }}>
                      {current.score || 0}%
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Question Score</div>
                  </div>

                  {/* Strengths */}
                  {current.strengths?.length > 0 && (
                    <div className="glass-card-static">
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--accent-success)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Star size={14} /> Strengths
                      </h4>
                      {current.strengths.map((s, i) => (
                        <p key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6, paddingLeft: '0.5rem', borderLeft: '2px solid var(--accent-success)' }}>
                          {s}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Improvements */}
                  {current.improvements?.length > 0 && (
                    <div className="glass-card-static">
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <AlertTriangle size={14} /> Areas to Improve
                      </h4>
                      {current.improvements.map((s, i) => (
                        <p key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 6, paddingLeft: '0.5rem', borderLeft: '2px solid var(--accent-warning)' }}>
                          {s}
                        </p>
                      ))}
                    </div>
                  )}

                  {/* Tips */}
                  {current.tips?.length > 0 && (
                    <div className="glass-card-static" style={{ background: 'rgba(99,102,241,0.05)', border: '1px solid rgba(99,102,241,0.15)' }}>
                      <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Lightbulb size={14} color="var(--accent-primary-light)" /> Tips
                      </h4>
                      {current.tips.map((t, i) => (
                        <p key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                          • {t}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* Navigation */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 'var(--space-xl)' }}>
            <button
              className="btn btn-secondary"
              disabled={currentIndex === 0}
              onClick={() => { setCurrentIndex(prev => prev - 1); setAutoPlay(false); }}
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              className="btn btn-primary"
              disabled={currentIndex === answers.length - 1}
              onClick={() => { setCurrentIndex(prev => prev + 1); setAutoPlay(false); }}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
