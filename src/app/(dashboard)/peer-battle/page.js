'use client';
import { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Trophy, Clock, Brain, Loader2, TrendingUp, CheckCircle, Star, Play, ArrowRight, BarChart3, Zap, Target, RefreshCw } from 'lucide-react';

// AI-simulated opponent data
const aiOpponents = [
  { name: 'Priya S.', avatar: 'PS', level: 12, avgScore: 78, style: 'Methodical & structured' },
  { name: 'Arjun K.', avatar: 'AK', level: 15, avgScore: 82, style: 'Quick & concise' },
  { name: 'Sarah M.', avatar: 'SM', level: 10, avgScore: 71, style: 'Detailed & thorough' },
  { name: 'Rahul V.', avatar: 'RV', level: 18, avgScore: 85, style: 'Technical expert' },
  { name: 'Nina T.', avatar: 'NT', level: 8, avgScore: 68, style: 'Creative thinker' },
  { name: 'Dev P.', avatar: 'DP', level: 14, avgScore: 79, style: 'Balanced approach' },
];

const battleQuestions = [
  "Tell me about a time you led a team through a difficult situation.",
  "How do you handle conflicting priorities from multiple stakeholders?",
  "Describe a situation where you had to learn something new quickly.",
  "Tell me about your biggest professional failure and what you learned.",
  "How would you explain a complex technical concept to a non-technical person?",
  "Describe a time when you disagreed with your manager. How did you handle it?",
];

export default function PeerBattlePage() {
  const { state } = useApp();
  const [gameState, setGameState] = useState('lobby'); // lobby, playing, results
  const [opponent, setOpponent] = useState(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [timer, setTimer] = useState(120);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [round, setRound] = useState(1);
  const [scores, setScores] = useState({ player: 0, opponent: 0 });

  const randomOpponent = useMemo(() => aiOpponents[Math.floor(Math.random() * aiOpponents.length)], []);

  useEffect(() => {
    if (gameState !== 'playing') return;
    const interval = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) { handleSubmit(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState]);

  const startBattle = () => {
    setOpponent(randomOpponent);
    setQuestion(battleQuestions[Math.floor(Math.random() * battleQuestions.length)]);
    setTimer(120);
    setAnswer('');
    setGameState('playing');
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, answer, category: 'Behavioral' }),
      });
      const data = await res.json();
      const playerScore = data.overallScore || Math.floor(Math.random() * 20) + 65;
      // Simulate opponent score with some randomness around their average
      const opponentScore = Math.min(100, Math.max(40, opponent.avgScore + Math.floor(Math.random() * 20) - 10));

      setResults({
        playerScore,
        opponentScore,
        feedback: data,
        winner: playerScore >= opponentScore ? 'player' : 'opponent',
      });
      setScores(prev => ({
        player: prev.player + (playerScore >= opponentScore ? 1 : 0),
        opponent: prev.opponent + (playerScore < opponentScore ? 1 : 0),
      }));
      setGameState('results');
    } catch {
      const playerScore = Math.floor(Math.random() * 20) + 65;
      const opponentScore = Math.min(100, Math.max(40, opponent.avgScore + Math.floor(Math.random() * 20) - 10));
      setResults({ playerScore, opponentScore, winner: playerScore >= opponentScore ? 'player' : 'opponent' });
      setGameState('results');
    }
    setSubmitting(false);
  };

  const nextRound = () => {
    setRound(prev => prev + 1);
    setQuestion(battleQuestions[Math.floor(Math.random() * battleQuestions.length)]);
    setTimer(120);
    setAnswer('');
    setResults(null);
    setGameState('playing');
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">⚔️ Peer Battle Mode</h1>
        <p className="page-subtitle">Compete against AI-simulated opponents and test your interview skills</p>
      </div>

      <AnimatePresence mode="wait">
        {gameState === 'lobby' && (
          <motion.div key="lobby" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ maxWidth: 600, margin: '0 auto' }}>
            <div className="glass-card-static" style={{ textAlign: 'center' }}>
              <Swords size={48} style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }} />
              <h2 className="heading-4" style={{ marginBottom: '0.5rem' }}>Ready to Battle?</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                You&apos;ll be matched against an AI opponent. Both of you answer the same question. The AI judges who gave a better answer!
              </p>

              {/* Opponent Preview */}
              <div className="glass-card" style={{ margin: '0 auto 1.5rem', display: 'flex', alignItems: 'center', gap: '1rem', maxWidth: 350 }}>
                <div className="avatar" style={{ background: 'var(--gradient-primary)' }}>{randomOpponent.avatar}</div>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ fontWeight: 600 }}>{randomOpponent.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Level {randomOpponent.level} · Avg: {randomOpponent.avgScore}% · {randomOpponent.style}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '1.5rem' }}>
                <div className="badge badge-info">🎯 2 min per question</div>
                <div className="badge badge-warning">⚡ Best of 3 rounds</div>
                <div className="badge badge-primary">🏆 +100 XP for winning</div>
              </div>

              <button className="btn btn-primary btn-lg" onClick={startBattle}>
                <Play size={20} /> Start Battle <ArrowRight size={18} />
              </button>
            </div>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div key="playing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            {/* Battle Header */}
            <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div className="avatar avatar-sm" style={{ background: 'var(--accent-success)' }}>
                  {(state.user?.name || 'You').split(' ').map(n => n[0]).join('').toUpperCase()}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>You</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Score: {scores.player}</div>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div className="badge badge-primary" style={{ fontSize: '0.8rem' }}>Round {round}/3</div>
                <div className={`badge ${timer < 30 ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '1.25rem', padding: '0.5rem 1rem', marginTop: '0.25rem' }}>
                  <Clock size={16} /> {formatTime(timer)}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{opponent?.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Score: {scores.opponent}</div>
                </div>
                <div className="avatar avatar-sm" style={{ background: 'var(--accent-danger)' }}>{opponent?.avatar}</div>
              </div>
            </div>

            {/* Question */}
            <div className="glass-card-static" style={{ marginBottom: 'var(--space-lg)' }}>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Interview Question:</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{question}</div>
            </div>

            {/* Answer Area */}
            <div className="glass-card-static">
              <textarea
                className="input textarea"
                style={{ minHeight: 180 }}
                placeholder="Type your best answer here..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{answer.split(' ').filter(Boolean).length} words</span>
                <button className="btn btn-primary" onClick={handleSubmit} disabled={!answer.trim() || submitting}>
                  {submitting ? <><Loader2 size={16} className="spin" /> Judging...</> : <><Zap size={16} /> Submit Answer</>}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {gameState === 'results' && results && (
          <motion.div key="results" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
            <div className="glass-card-static" style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
                {results.winner === 'player' ? '🏆' : '😤'}
              </div>
              <h2 className="heading-4" style={{ marginBottom: '0.5rem' }}>
                {results.winner === 'player' ? 'You Won This Round!' : `${opponent?.name} Won This Round`}
              </h2>

              {/* Score Comparison */}
              <div className="grid grid-2" style={{ gap: '1rem', margin: '1.5rem 0' }}>
                <div className="glass-card" style={{ borderColor: results.winner === 'player' ? 'var(--accent-success)' : undefined }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Your Score</div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: results.playerScore >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>
                    {results.playerScore}%
                  </div>
                </div>
                <div className="glass-card" style={{ borderColor: results.winner === 'opponent' ? 'var(--accent-danger)' : undefined }}>
                  <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{opponent?.name}</div>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: results.opponentScore >= 70 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>
                    {results.opponentScore}%
                  </div>
                </div>
              </div>

              {/* Overall Score */}
              <div className="badge badge-info" style={{ fontSize: '0.9rem', padding: '0.5rem 1rem', marginBottom: '1rem' }}>
                Series: You {scores.player} - {scores.opponent} {opponent?.name}
              </div>

              {round < 3 ? (
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                  <button className="btn btn-primary btn-lg" onClick={nextRound}>
                    Next Round <ArrowRight size={18} />
                  </button>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '1rem' }}>
                    {scores.player > scores.opponent ? '🎉 You Won the Battle!' : scores.player === scores.opponent ? '🤝 It\'s a Tie!' : '💪 Better Luck Next Time!'}
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <button className="btn btn-primary" onClick={() => { setGameState('lobby'); setRound(1); setScores({ player: 0, opponent: 0 }); }}>
                      <RefreshCw size={16} /> New Battle
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
