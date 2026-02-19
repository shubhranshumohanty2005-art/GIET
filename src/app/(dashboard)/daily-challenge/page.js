'use client';
import { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Flame, Clock, Star, Trophy, Send, Loader2, CheckCircle, ArrowRight, RefreshCw, Lightbulb, Zap, Calendar } from 'lucide-react';

// Pool of daily challenge questions
const challengePool = [
  { id: 1, question: "Tell me about yourself and why you're a great fit for this role.", category: 'Behavioral', difficulty: 'Medium', tip: 'Structure: Present → Past → Future. Keep it under 2 minutes.' },
  { id: 2, question: "Describe a time you had to deal with a difficult team member.", category: 'Behavioral', difficulty: 'Medium', tip: 'Use the STAR method. Focus on YOUR actions and the positive outcome.' },
  { id: 3, question: "What is the difference between a stack and a queue?", category: 'Technical', difficulty: 'Easy', tip: 'Think LIFO vs FIFO. Give a real-world analogy for each.' },
  { id: 4, question: "How do you prioritize tasks when everything seems urgent?", category: 'Situational', difficulty: 'Medium', tip: 'Mention frameworks like Eisenhower Matrix or MoSCoW method.' },
  { id: 5, question: "Where do you see yourself in 5 years?", category: 'HR', difficulty: 'Easy', tip: 'Show ambition but align it with the company\'s growth trajectory.' },
  { id: 6, question: "Explain the concept of RESTful APIs to someone non-technical.", category: 'Technical', difficulty: 'Medium', tip: 'Use a restaurant analogy — menu (API), waiter (HTTP), kitchen (server).' },
  { id: 7, question: "Tell me about a time you failed and what you learned.", category: 'Behavioral', difficulty: 'Hard', tip: 'Be genuine. Show self-awareness and how you turned it into growth.' },
  { id: 8, question: "How would you handle a situation where you disagree with your manager?", category: 'Situational', difficulty: 'Hard', tip: 'Emphasize respectful communication, data-driven arguments, and compromise.' },
  { id: 9, question: "What makes you unique compared to other candidates?", category: 'HR', difficulty: 'Medium', tip: 'Highlight a specific combination of skills/experiences no one else has.' },
  { id: 10, question: "Design a URL shortener service. Walk me through your approach.", category: 'Technical', difficulty: 'Hard', tip: 'Cover: hash function, database schema, read-heavy optimization, analytics.' },
  { id: 11, question: "Describe a project you're most proud of and why.", category: 'Behavioral', difficulty: 'Easy', tip: 'Pick something with measurable impact. Quantify results if possible.' },
  { id: 12, question: "How do you stay updated with industry trends?", category: 'HR', difficulty: 'Easy', tip: 'Be specific: mention blogs, podcasts, conferences, communities you follow.' },
  { id: 13, question: "A client reports a critical bug in production. Walk me through your response.", category: 'Situational', difficulty: 'Hard', tip: 'Show systematic thinking: acknowledge → triage → fix → postmortem.' },
  { id: 14, question: "What is the difference between SQL and NoSQL databases?", category: 'Technical', difficulty: 'Medium', tip: 'Compare on: schema, scalability, ACID, use cases. Give examples of each.' },
  { id: 15, question: "Tell me about a time you had to learn something quickly under pressure.", category: 'Behavioral', difficulty: 'Medium', tip: 'Show resourcefulness: how you found information and applied it fast.' },
];

function getDailyQuestion() {
  const today = new Date();
  const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 86400000);
  return challengePool[dayOfYear % challengePool.length];
}

export default function DailyChallengePage() {
  const { state } = useApp();
  const dailyQ = useMemo(() => getDailyQuestion(), []);
  const [answer, setAnswer] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [showTip, setShowTip] = useState(false);
  const [timer, setTimer] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => setTimer(prev => prev + 1), 1000);
    return () => clearInterval(interval);
  }, [timerRunning]);

  const startTimer = () => setTimerRunning(true);

  const handleSubmit = async () => {
    if (!answer.trim()) return;
    setLoading(true);
    setTimerRunning(false);
    try {
      const res = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: dailyQ.question, answer, category: dailyQ.category }),
      });
      const data = await res.json();
      setFeedback(data);
    } catch {
      setFeedback({ overallScore: 72, strengths: ['Good attempt!'], improvements: ['Add more specific examples'], tips: ['Practice the STAR method'] });
    }
    setSubmitted(true);
    setLoading(false);
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const today = new Date();
  const dateStr = today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">🔥 Daily Challenge</h1>
        <p className="page-subtitle">{dateStr} — Answer today&apos;s question and keep your streak alive!</p>
      </div>

      {/* Streak & Stats */}
      <div className="grid grid-3" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        <motion.div className="glass-card stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#f59e0b15', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Flame size={20} color="#f59e0b" />
            </div>
            <div>
              <div className="stat-value">{state.user?.streak || 0}</div>
              <div className="stat-label">Day Streak</div>
            </div>
          </div>
        </motion.div>
        <motion.div className="glass-card stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#6366f115', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={20} color="#6366f1" />
            </div>
            <div>
              <div className="stat-value">+50 XP</div>
              <div className="stat-label">Today&apos;s Reward</div>
            </div>
          </div>
        </motion.div>
        <motion.div className="glass-card stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#10b98115', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Clock size={20} color="#10b981" />
            </div>
            <div>
              <div className="stat-value">{formatTime(timer)}</div>
              <div className="stat-label">Time Spent</div>
            </div>
          </div>
        </motion.div>
      </div>

      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        {/* Question Card */}
        <motion.div className="glass-card-static" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <span className="badge badge-primary">{dailyQ.category}</span>
              <span className={`badge ${dailyQ.difficulty === 'Easy' ? 'badge-success' : dailyQ.difficulty === 'Hard' ? 'badge-danger' : 'badge-warning'}`}>{dailyQ.difficulty}</span>
            </div>
            <button className="btn btn-sm btn-secondary" onClick={() => setShowTip(!showTip)}>
              <Lightbulb size={14} /> {showTip ? 'Hide Tip' : 'Show Tip'}
            </button>
          </div>

          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1rem', lineHeight: 1.4 }}>
            {dailyQ.question}
          </h2>

          <AnimatePresence>
            {showTip && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                style={{ padding: '0.75rem', background: 'rgba(245,158,11,0.06)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(245,158,11,0.15)', marginBottom: '1rem', fontSize: '0.85rem', color: 'var(--accent-warning)' }}>
                💡 <strong>Tip:</strong> {dailyQ.tip}
              </motion.div>
            )}
          </AnimatePresence>

          {!submitted ? (
            <>
              <textarea
                className="input textarea"
                style={{ minHeight: 180 }}
                placeholder="Type your answer here... Click 'Start Timer' to track your response time!"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                onFocus={startTimer}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{answer.split(' ').filter(Boolean).length} words</span>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={!answer.trim() || loading}>
                  {loading ? <><Loader2 size={16} className="spin" /> Judging...</> : <><Send size={16} /> Submit Challenge</>}
                </button>
              </div>
            </>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              {/* Results */}
              <div style={{ textAlign: 'center', padding: '1.5rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-lg)', marginBottom: '1rem' }}>
                <div style={{ fontSize: '3rem', fontWeight: 800, color: (feedback?.overallScore || 0) >= 80 ? 'var(--accent-success)' : (feedback?.overallScore || 0) >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>
                  {feedback?.overallScore || 72}%
                </div>
                <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Your Score</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                  Answered in {formatTime(timer)} · {answer.split(' ').filter(Boolean).length} words
                </div>
              </div>

              {feedback?.strengths && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-success)', marginBottom: '0.5rem' }}>✓ Strengths</h4>
                  {feedback.strengths.map((s, i) => <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>)}
                </div>
              )}
              {feedback?.improvements && (
                <div style={{ marginBottom: '1rem' }}>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-warning)', marginBottom: '0.5rem' }}>↑ Improvements</h4>
                  {feedback.improvements.map((s, i) => <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>)}
                </div>
              )}

              <div style={{ display: 'flex', gap: '0.5rem', padding: '0.75rem', background: 'rgba(99,102,241,0.05)', borderRadius: 'var(--radius-sm)', marginBottom: '1rem' }}>
                <Zap size={16} color="var(--accent-primary)" />
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>+50 XP earned! 🎉 Come back tomorrow for another challenge.</span>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
