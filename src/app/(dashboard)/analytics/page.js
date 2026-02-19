'use client';
import { useApp } from '@/lib/store';
import { motion } from 'framer-motion';
import { BarChart3, TrendingUp, Target, Activity, Calendar, ArrowUp, ArrowDown } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid, Legend, Area, AreaChart } from 'recharts';

const skillData = [
  { skill: 'Communication', score: 78 },
  { skill: 'Problem Solving', score: 72 },
  { skill: 'Leadership', score: 65 },
  { skill: 'Technical', score: 68 },
  { skill: 'Adaptability', score: 80 },
  { skill: 'Teamwork', score: 82 },
];

export default function AnalyticsPage() {
  const { state } = useApp();
  const { user, sessions } = state;

  // Compute category scores from sessions
  const computedCategoryScores = {};
  sessions.forEach(s => {
    if (!s.type) return;
    if (!computedCategoryScores[s.type]) {
      computedCategoryScores[s.type] = { total: 0, count: 0 };
    }
    computedCategoryScores[s.type].total += (s.score || 0);
    computedCategoryScores[s.type].count += 1;
  });
  const categoryData = Object.entries(computedCategoryScores).map(([name, data]) => ({
    name,
    score: Math.round(data.total / data.count),
  }));

  // Compute weekly scores from sessions (group by week)
  const weekMap = {};
  sessions.forEach(s => {
    if (!s.date) return;
    const d = new Date(s.date);
    const weekStart = new Date(d);
    weekStart.setDate(d.getDate() - d.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    if (!weekMap[weekKey]) {
      weekMap[weekKey] = { total: 0, count: 0 };
    }
    weekMap[weekKey].total += (s.score || 0);
    weekMap[weekKey].count += 1;
  });
  const computedWeeklyScores = Object.entries(weekMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, data]) => ({
      week: new Date(week).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: Math.round(data.total / data.count),
    }));

  // Fallback: if no real data, show store data or placeholder
  const weeklyData = computedWeeklyScores.length > 0
    ? computedWeeklyScores
    : (state.weeklyScores?.length > 0 ? state.weeklyScores : [{ week: 'No data', score: 0 }]);

  const catBarData = categoryData.length > 0
    ? categoryData
    : Object.entries(state.categoryScores || {}).map(([name, score]) => ({ name, score }));

  const readinessScore = Math.round((user.avgScore * 0.4) + (Math.min(user.totalSessions, 50) / 50 * 30) + (user.streak > 7 ? 30 : user.streak / 7 * 30));

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Performance Analytics</h1>
        <p className="page-subtitle">Track your progress and identify areas for improvement</p>
      </div>

      {/* Top Stats */}
      <div className="grid grid-4" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        {[
          { label: 'Overall Score', value: `${user.avgScore}%`, icon: <Target size={20} />, color: '#6366f1', change: '+4%' },
          { label: 'Total Sessions', value: user.totalSessions, icon: <Activity size={20} />, color: '#06b6d4', change: '+3' },
          { label: 'Readiness Score', value: `${readinessScore}%`, icon: <TrendingUp size={20} />, color: '#10b981', change: '+8%' },
          { label: 'Questions Practiced', value: sessions.reduce((sum, s) => sum + s.questions, 0), icon: <BarChart3 size={20} />, color: '#f59e0b', change: '+12' },
        ].map((stat, i) => (
          <motion.div key={i} className="glass-card stat-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${stat.color}15`, color: stat.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{stat.icon}</div>
              <span className="stat-change positive"><ArrowUp size={12} /> {stat.change}</span>
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-2" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
        {/* Performance Trend */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Performance Trend</h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="week" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1a2035', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 8 }} />
                <Area type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skill Radar */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Skill Assessment</h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <RadarChart data={skillData}>
                <PolarGrid stroke="rgba(148,163,184,0.15)" />
                <PolarAngleAxis dataKey="skill" stroke="#94a3b8" fontSize={11} />
                <PolarRadiusAxis domain={[0, 100]} stroke="rgba(148,163,184,0.1)" fontSize={10} />
                <Radar dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-2" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
        {/* Category Breakdown */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Category Breakdown</h3>
          <div style={{ height: 280 }}>
            <ResponsiveContainer>
              <BarChart data={catBarData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.1)" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <Tooltip contentStyle={{ background: '#1a2035', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 8 }} />
                <Bar dataKey="score" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Readiness Gauge */}
        <div className="glass-card-static" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Interview Readiness</h3>
          <div style={{ position: 'relative', width: 160, height: 160, marginBottom: '1rem' }}>
            <svg width="160" height="160" viewBox="0 0 160 160">
              <circle cx="80" cy="80" r="70" fill="none" stroke="rgba(148,163,184,0.1)" strokeWidth="12" />
              <circle cx="80" cy="80" r="70" fill="none" stroke="url(#readinessGradient)" strokeWidth="12" strokeDasharray={`${readinessScore * 4.4} 440`} strokeLinecap="round" transform="rotate(-90 80 80)" style={{ transition: 'stroke-dasharray 1s ease' }} />
              <defs>
                <linearGradient id="readinessGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: 800 }} className="text-gradient">{readinessScore}%</span>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Ready</span>
            </div>
          </div>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', textAlign: 'center' }}>
            {readinessScore >= 80 ? 'You\'re well-prepared! Keep polishing.' : readinessScore >= 60 ? 'Good progress! Focus on weaker areas.' : 'Keep practicing to increase your readiness.'}
          </p>
        </div>
      </div>

      {/* Session History */}
      <div className="glass-card-static">
        <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Session History</h3>
        <div className="table-wrapper" style={{ border: 'none' }}>
          <table className="table">
            <thead>
              <tr><th>Date</th><th>Type</th><th>Questions</th><th>Score</th><th>Difficulty</th><th>Duration</th></tr>
            </thead>
            <tbody>
              {sessions.map(s => (
                <tr key={s.id}>
                  <td>{s.date}</td>
                  <td><span className="badge badge-primary">{s.type}</span></td>
                  <td>{s.questions}</td>
                  <td><span style={{ fontWeight: 600, color: s.score >= 80 ? 'var(--accent-success)' : s.score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>{s.score}%</span></td>
                  <td><span className={`badge ${s.difficulty === 'Easy' ? 'badge-success' : s.difficulty === 'Hard' ? 'badge-danger' : 'badge-warning'}`}>{s.difficulty}</span></td>
                  <td>{s.duration} min</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
