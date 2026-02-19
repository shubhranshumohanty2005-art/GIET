'use client';
import { useEffect } from 'react';
import { useApp } from '@/lib/store';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import AnnouncementBanner from './AnnouncementBanner';
import {
  Mic, Brain, BarChart3, FileText, MessageCircle, Trophy, TrendingUp,
  Clock, Target, Flame, ArrowRight, Play, Calendar, Star, Zap, CheckCircle,
  Layers, Building, BookOpen, Lightbulb, Swords, Eye, RefreshCw
} from 'lucide-react';

const quickActions = [
  { href: '/interview', icon: <Play size={22} />, label: 'Start Interview', desc: 'Begin a practice session', color: '#6366f1' },
  { href: '/daily-challenge', icon: <Flame size={22} />, label: 'Daily Challenge', desc: 'Today\'s question awaits', color: '#f59e0b' },
  { href: '/ai-coach', icon: <MessageCircle size={22} />, label: 'AI Coach', desc: 'Chat with your coach', color: '#06b6d4' },
  { href: '/resume', icon: <FileText size={22} />, label: 'Upload Resume', desc: 'Get personalized questions', color: '#8b5cf6' },
];

const featureShortcuts = [
  { href: '/flashcards', icon: <Layers size={18} />, label: 'Flashcards', color: '#10b981' },
  { href: '/company-simulator', icon: <Building size={18} />, label: 'Company Sim', color: '#f97316' },
  { href: '/study-plan', icon: <BookOpen size={18} />, label: 'Study Plan', color: '#8b5cf6' },
  { href: '/tips', icon: <Lightbulb size={18} />, label: 'Tips Library', color: '#eab308' },
  { href: '/peer-battle', icon: <Swords size={18} />, label: 'Peer Battle', color: '#ef4444' },
  { href: '/questions', icon: <Brain size={18} />, label: 'Questions', color: '#06b6d4' },
];

const dailyGoals = [
  { text: 'Complete 1 practice session', done: true, xp: 25 },
  { text: 'Answer 5 questions', done: false, xp: 30 },
  { text: 'Review 3 past answers', done: false, xp: 15 },
  { text: 'Chat with AI Coach', done: true, xp: 20 },
];

const dailyTips = [
  "Always structure behavioral answers using the STAR method — it impresses every interviewer.",
  "Before answering, take a 2-second pause. It makes you sound more thoughtful and composed.",
  "Quantify achievements: 'Improved performance by 30%' beats 'Made things faster.'",
  "Research the company culture — mention it naturally in your answers to show genuine interest.",
  "Use 'I' not 'We' — interviewers want to know YOUR contribution.",
  "Mirror the interviewer's communication style to build unconscious rapport.",
  "Prepare 3 smart questions for the end — this is your chance to interview THEM.",
  "The first 60 seconds set the tone. Nail your 'Tell me about yourself' answer.",
  "Record yourself answering questions — you'll spot filler words and pacing issues immediately.",
  "Every weakness answer should end with what you're doing to improve.",
];

function getDailyTip() {
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return dailyTips[dayOfYear % dailyTips.length];
}

export default function DashboardPage() {
  const { state } = useApp();
  const router = useRouter();
  const { user, sessions, categoryScores } = state;
  const completedGoals = dailyGoals.filter(g => g.done).length;
  const tip = getDailyTip();

  // Redirect admin users to admin dashboard
  useEffect(() => {
    if (user?.role === 'admin') {
      router.replace('/admin');
    }
  }, [user?.role, router]);

  // Don't render user dashboard for admin users
  if (user?.role === 'admin') return null;

  return (
    <div>
      {/* Welcome Section */}
      <div className="page-header">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="page-title">
            Welcome back, <span className="text-gradient">{user.name ? user.name.split(' ')[0] : 'there'}</span> 👋
          </h1>
          <p className="page-subtitle">Ready to ace your next interview? Let&apos;s practice!</p>
        </motion.div>
      </div>

      {/* Announcements */}
      <AnnouncementBanner />

      {/* Daily Tip Banner */}
      <motion.div className="glass-card" style={{ marginBottom: 'var(--space-xl)', borderLeft: '4px solid #f59e0b', background: 'rgba(245,158,11,0.03)' }}
        initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
          <Lightbulb size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.8rem', color: '#f59e0b', marginBottom: 4 }}>TIP OF THE DAY</div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{tip}</div>
          </div>
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-4" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
        {[
          { icon: <Target size={20} />, label: 'Avg Score', value: `${user.avgScore || 0}%`, change: user.totalSessions > 0 ? 'Keep improving!' : 'Start practicing!', positive: true, color: '#6366f1' },
          { icon: <Clock size={20} />, label: 'Sessions', value: user.totalSessions || 0, change: user.totalSessions > 0 ? `${user.totalSessions} total` : 'None yet', positive: true, color: '#06b6d4' },
          { icon: <Flame size={20} />, label: 'Streak', value: `${user.streak || 0} days`, change: user.streak > 0 ? 'Keep going!' : 'Start today!', positive: true, color: '#f59e0b' },
          { icon: <Zap size={20} />, label: 'XP', value: (user.xp || 0).toLocaleString(), change: `Level ${user.level || 1}`, positive: true, color: '#10b981' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            className="glass-card stat-card"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${stat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: stat.color }}>
                {stat.icon}
              </div>
              <span className={`stat-change ${stat.positive ? 'positive' : 'negative'}`}>
                <TrendingUp size={12} /> {stat.change}
              </span>
            </div>
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="section-header">
        <h2 className="heading-5">Quick Actions</h2>
      </div>
      <div className="grid grid-4" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
        {quickActions.map((action, i) => (
          <Link key={i} href={action.href} style={{ textDecoration: 'none' }}>
            <motion.div
              className="glass-card"
              style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '1rem' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              whileHover={{ scale: 1.02 }}
            >
              <div style={{ width: 48, height: 48, borderRadius: 12, background: `${action.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: action.color, flexShrink: 0 }}>
                {action.icon}
              </div>
              <div>
                <div style={{ fontWeight: 600, marginBottom: 2 }}>{action.label}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>{action.desc}</div>
              </div>
              <ArrowRight size={16} color="var(--text-muted)" style={{ marginLeft: 'auto' }} />
            </motion.div>
          </Link>
        ))}
      </div>

      {/* Explore Features */}
      <div className="section-header">
        <h2 className="heading-5">Explore Features</h2>
      </div>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(6, 1fr)', gap: 'var(--space-md)', marginBottom: 'var(--space-2xl)' }}>
        {featureShortcuts.map((f, i) => (
          <Link key={i} href={f.href} style={{ textDecoration: 'none' }}>
            <motion.div className="glass-card" style={{ cursor: 'pointer', textAlign: 'center', padding: '1rem 0.5rem' }}
              whileHover={{ scale: 1.05, y: -4 }} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 + i * 0.06 }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: `${f.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: f.color, margin: '0 auto 0.5rem' }}>
                {f.icon}
              </div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{f.label}</div>
            </motion.div>
          </Link>
        ))}
      </div>

      {/* New Features Highlight */}
      <motion.div className="glass-card" style={{ marginBottom: 'var(--space-2xl)', borderLeft: '4px solid #a855f7', background: 'linear-gradient(135deg, rgba(168,85,247,0.04), rgba(99,102,241,0.04))' }}
        initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
          <span className="badge badge-warning" style={{ fontSize: '0.65rem' }}>NEW</span>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700 }}>Power-Up Your Interviews</h3>
        </div>
        <div className="grid grid-3" style={{ gap: 'var(--space-md)' }}>
          <Link href="/interview" style={{ textDecoration: 'none' }}>
            <div className="glass-card-static" style={{ cursor: 'pointer', padding: '0.75rem', textAlign: 'center' }}>
              <BookOpen size={20} color="#6366f1" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 2 }}>Micro-Course Pivot</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Fail a question? Get an instant 2-min crash course.</div>
            </div>
          </Link>
          <Link href="/interview" style={{ textDecoration: 'none' }}>
            <div className="glass-card-static" style={{ cursor: 'pointer', padding: '0.75rem', textAlign: 'center' }}>
              <Eye size={20} color="#a855f7" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 2 }}>Cringe Analysis</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Analyze your vibe, fillers & body language.</div>
            </div>
          </Link>
          <Link href="/interview" style={{ textDecoration: 'none' }}>
            <div className="glass-card-static" style={{ cursor: 'pointer', padding: '0.75rem', textAlign: 'center' }}>
              <RefreshCw size={20} color="#f59e0b" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 2 }}>Real-Time Pivot</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>AI changes requirements mid-interview!</div>
            </div>
          </Link>
        </div>
      </motion.div>

      <div className="grid" style={{ gridTemplateColumns: '1fr 380px', gap: 'var(--space-xl)' }}>
        {/* Recent Sessions */}
        <div>
          <div className="section-header">
            <h2 className="heading-5">Recent Sessions</h2>
            <Link href="/analytics" className="btn btn-ghost btn-sm">View All <ArrowRight size={14} /></Link>
          </div>
          <div className="glass-card-static" style={{ padding: 0, overflow: 'hidden' }}>
            <div className="table-wrapper" style={{ border: 'none' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Questions</th>
                    <th>Score</th>
                    <th>Duration</th>
                  </tr>
                </thead>
                <tbody>
                  {sessions.length > 0 ? sessions.slice(0, 5).map(session => (
                    <tr key={session.id}>
                      <td>{session.date}</td>
                      <td><span className="badge badge-primary">{session.type}</span></td>
                      <td>{session.questions}</td>
                      <td>
                        <span style={{ fontWeight: 600, color: session.score >= 80 ? 'var(--accent-success)' : session.score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>
                          {session.score}%
                        </span>
                      </td>
                      <td>{session.duration} min</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="5" style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                        No sessions yet. Start a practice interview to see your results here!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Category Scores */}
          <div style={{ marginTop: 'var(--space-xl)' }}>
            <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Category Performance</h2>
            <div className="glass-card-static" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {Object.entries(categoryScores).map(([cat, score]) => (
                <div key={cat}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: '0.875rem' }}>
                    <span style={{ fontWeight: 500 }}>{cat}</span>
                    <span style={{ fontWeight: 600, color: score >= 80 ? 'var(--accent-success)' : score >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>{score}%</span>
                  </div>
                  <div className="progress-bar">
                    <div className="progress-fill" style={{ width: `${score}%`, background: score >= 80 ? 'var(--gradient-success)' : score >= 60 ? 'linear-gradient(90deg, #f59e0b, #f97316)' : 'var(--gradient-danger)' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div>
          {/* Daily Goals */}
          <div className="glass-card-accent" style={{ marginBottom: 'var(--space-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Daily Goals</h3>
              <span className="badge badge-success">{completedGoals}/{dailyGoals.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {dailyGoals.map((goal, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', opacity: goal.done ? 0.6 : 1 }}>
                  <CheckCircle size={18} color={goal.done ? 'var(--accent-success)' : 'var(--text-muted)'} />
                  <span style={{ flex: 1, fontSize: '0.875rem', textDecoration: goal.done ? 'line-through' : 'none' }}>{goal.text}</span>
                  <span className="badge badge-primary" style={{ fontSize: '0.7rem' }}>+{goal.xp} XP</span>
                </div>
              ))}
            </div>
            <div className="progress-bar" style={{ marginTop: '1rem' }}>
              <div className="progress-fill" style={{ width: `${(completedGoals / dailyGoals.length) * 100}%` }} />
            </div>
          </div>

          {/* Upcoming Sessions */}
          <div className="glass-card-static" style={{ marginBottom: 'var(--space-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Upcoming Sessions</h3>
              <Link href="/schedule" className="btn btn-ghost btn-sm"><Calendar size={14} /></Link>
            </div>
            {state.scheduledSessions.slice(0, 3).map(session => (
              <div key={session.id} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 0', borderBottom: '1px solid var(--border-color)' }}>
                <div style={{ width: 40, height: 40, borderRadius: 8, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)' }}>
                  <Calendar size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.875rem', fontWeight: 500 }}>{session.type} Practice</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{session.date} at {session.time} · {typeof session.duration === 'number' ? `${session.duration}min` : session.duration}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Achievement Widget */}
          <div className="glass-card-static">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Achievements</h3>
              <Link href="/achievements" className="btn btn-ghost btn-sm">View All</Link>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800 }} className="text-gradient">{state.unlockedAchievements.length}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Unlocked</div>
              <div className="progress-bar" style={{ marginTop: '0.75rem' }}>
                <div className="progress-fill" style={{ width: `${(state.unlockedAchievements.length / 25) * 100}%` }} />
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{state.unlockedAchievements.length}/25 achievements</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
