'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Crown, Medal, Loader2, ChevronUp, ChevronDown, RefreshCw } from 'lucide-react';

const RankIcon = ({ rank }) => {
  if (rank === 1) return <Crown size={20} color="#f59e0b" />;
  if (rank === 2) return <Medal size={20} color="#94a3b8" />;
  if (rank === 3) return <Medal size={20} color="#b45309" />;
  return <span style={{ fontWeight: 700, color: 'var(--text-secondary)' }}>{rank}</span>;
};

// Fallback mock data when no API data is available
const fallbackData = [
  { rank: 1, name: 'Sarah K.', initials: 'SK', xp: 4580, level: 12, streak: 22, totalSessions: 48, avgScore: 94 },
  { rank: 2, name: 'Alex M.', initials: 'AM', xp: 4120, level: 11, streak: 18, totalSessions: 42, avgScore: 91 },
  { rank: 3, name: 'Priya S.', initials: 'PS', xp: 3870, level: 10, streak: 15, totalSessions: 39, avgScore: 89 },
  { rank: 4, name: 'James L.', initials: 'JL', xp: 3450, level: 9, streak: 12, totalSessions: 35, avgScore: 87 },
  { rank: 5, name: 'Mia W.', initials: 'MW', xp: 2780, level: 8, streak: 9, totalSessions: 32, avgScore: 84 },
  { rank: 6, name: 'Ryan T.', initials: 'RT', xp: 2650, level: 7, streak: 5, totalSessions: 27, avgScore: 82 },
  { rank: 7, name: 'Emily R.', initials: 'ER', xp: 2410, level: 7, streak: 4, totalSessions: 25, avgScore: 80 },
  { rank: 8, name: 'David C.', initials: 'DC', xp: 2180, level: 6, streak: 3, totalSessions: 22, avgScore: 78 },
  { rank: 9, name: 'Lisa N.', initials: 'LN', xp: 1950, level: 6, streak: 2, totalSessions: 20, avgScore: 76 },
  { rank: 10, name: 'Tom H.', initials: 'TH', xp: 1700, level: 5, streak: 1, totalSessions: 18, avgScore: 74 },
];

export default function LeaderboardPage() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentUserRank, setCurrentUserRank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [usedFallback, setUsedFallback] = useState(false);

  const fetchLeaderboard = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/leaderboard');
      if (res.ok) {
        const data = await res.json();
        if (data.leaderboard && data.leaderboard.length > 0) {
          setLeaderboard(data.leaderboard);
          setCurrentUserRank(data.currentUserRank);
          setUsedFallback(false);
        } else {
          setLeaderboard(fallbackData);
          setUsedFallback(true);
        }
      } else {
        setLeaderboard(fallbackData);
        setUsedFallback(true);
      }
    } catch {
      setLeaderboard(fallbackData);
      setUsedFallback(true);
    }
    setLoading(false);
  };

  useEffect(() => { fetchLeaderboard(); }, []);

  const topThree = leaderboard.slice(0, 3);
  // Reorder for podium display: 2nd, 1st, 3rd
  const podiumOrder = topThree.length >= 3 ? [topThree[1], topThree[0], topThree[2]] : topThree;

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <Loader2 size={40} className="spin" style={{ color: 'var(--accent-primary)' }} />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">Leaderboard</h1>
            <p className="page-subtitle">
              {usedFallback ? 'Showing sample data — complete more sessions to appear here!' : 'See how you stack up against other candidates'}
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={fetchLeaderboard}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Current User Rank Banner */}
      {currentUserRank && (
        <motion.div className="glass-card" style={{ marginBottom: 'var(--space-xl)', borderLeft: '4px solid var(--accent-primary)', background: 'rgba(99,102,241,0.05)' }}
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-primary)' }}>#{currentUserRank.rank}</div>
              <div>
                <div style={{ fontWeight: 600 }}>Your Rank</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                  {currentUserRank.xp} XP · Level {currentUserRank.level} · 🔥 {currentUserRank.streak} streak
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Top 3 Podium */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)', alignItems: 'flex-end' }}>
        {podiumOrder.map((user, i) => {
          if (!user) return null;
          const heights = [180, 220, 150];
          const colors = ['#94a3b8', '#f59e0b', '#b45309'];
          return (
            <motion.div
              key={i}
              className="glass-card"
              style={{ width: 200, textAlign: 'center', height: heights[i], display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
            >
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: `${colors[i]}20`, border: `2px solid ${colors[i]}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1.2rem', margin: '0 auto 0.75rem' }}>
                {user.initials || user.name?.split(' ').map(n => n[0]).join('') || '?'}
              </div>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{user.name}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, color: colors[i], marginBottom: 4 }}>{user.xp?.toLocaleString()} XP</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Level {user.level} · 🔥{user.streak}</div>
              <div style={{ fontSize: '1.5rem', marginTop: '0.5rem' }}>{i === 1 ? '🥇' : i === 0 ? '🥈' : '🥉'}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Full Table */}
      <div className="glass-card-static" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrapper" style={{ border: 'none' }}>
          <table className="table">
            <thead>
              <tr>
                <th style={{ width: 60 }}>Rank</th>
                <th>User</th>
                <th>XP</th>
                <th>Sessions</th>
                <th>Streak</th>
                <th>Level</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((user, i) => (
                <tr key={i} style={{ background: currentUserRank && user.name === currentUserRank.name ? 'rgba(99,102,241,0.08)' : undefined }}>
                  <td style={{ textAlign: 'center' }}><RankIcon rank={user.rank} /></td>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div className="avatar avatar-sm">{user.initials || user.name?.split(' ').map(n => n[0]).join('') || '?'}</div>
                      <span>{user.name}</span>
                      {currentUserRank && user.name === currentUserRank.name && <span className="badge badge-primary" style={{ fontSize: '0.65rem' }}>You</span>}
                    </div>
                  </td>
                  <td><span style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{(user.xp || 0).toLocaleString()}</span></td>
                  <td>{user.totalSessions || 0}</td>
                  <td><span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>🔥 {user.streak || 0}</span></td>
                  <td>Lv.{user.level || 1}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
