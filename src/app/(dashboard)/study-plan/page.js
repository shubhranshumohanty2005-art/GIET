'use client';
import { useState } from 'react';
import { useApp } from '@/lib/store';
import { motion } from 'framer-motion';
import { Brain, Loader2, Calendar, Target, Clock, CheckCircle, RefreshCw, Zap, BookOpen, Play } from 'lucide-react';

export default function StudyPlanPage() {
  const { state } = useApp();
  const [generating, setGenerating] = useState(false);
  const [plan, setPlan] = useState(null);
  const [profile, setProfile] = useState({
    targetRole: '',
    weeksAvailable: '4',
    hoursPerDay: '2',
    weakAreas: '',
    interviewDate: '',
  });

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const res = await fetch('/api/ai/study-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      const data = await res.json();
      setPlan(data);
    } catch {
      // Fallback mock plan
      setPlan({
        overview: 'Your personalized 4-week study plan focuses on strengthening core interview skills.',
        weeks: [
          { week: 1, theme: 'Foundation Building', dailyTasks: [
            { day: 'Mon-Tue', task: 'Review STAR method & practice 3 behavioral questions', duration: '2h', resources: ['Question Bank', 'Flashcards'] },
            { day: 'Wed-Thu', task: 'Study data structures fundamentals', duration: '2h', resources: ['Flashcards', 'Daily Challenge'] },
            { day: 'Fri', task: 'Mock interview simulation + review feedback', duration: '2h', resources: ['Practice Interview', 'AI Coach'] },
            { day: 'Weekend', task: 'Review weak areas from week analysis', duration: '1h', resources: ['Weakness Tracker'] },
          ]},
          { week: 2, theme: 'Deep Practice', dailyTasks: [
            { day: 'Mon-Tue', task: 'Situational questions + SOAR method practice', duration: '2h', resources: ['Question Bank'] },
            { day: 'Wed-Thu', task: 'Technical concepts deep dive', duration: '2h', resources: ['Flashcards', 'Company Prep'] },
            { day: 'Fri', task: 'Company-specific mock interview', duration: '2h', resources: ['Company Simulator'] },
            { day: 'Weekend', task: 'Peer battle + self-assessment', duration: '1h', resources: ['Peer Battle'] },
          ]},
          { week: 3, theme: 'Advanced Scenarios', dailyTasks: [
            { day: 'Mon-Tue', task: 'Stress interview practice + time pressure drills', duration: '2h', resources: ['Stress Mode', 'Daily Challenge'] },
            { day: 'Wed-Thu', task: 'System design & case study prep', duration: '2h', resources: ['Company Simulator'] },
            { day: 'Fri', task: 'Full mock interview with all question types', duration: '2h', resources: ['Practice Interview'] },
            { day: 'Weekend', task: 'Resume refinement based on feedback', duration: '1h', resources: ['Resume Analysis'] },
          ]},
          { week: 4, theme: 'Final Polish', dailyTasks: [
            { day: 'Mon-Tue', task: 'Focus on top 3 weak areas from tracker', duration: '2h', resources: ['Weakness Tracker'] },
            { day: 'Wed-Thu', task: 'Company-specific preparation for target role', duration: '2h', resources: ['Company Prep', 'Company Simulator'] },
            { day: 'Fri', task: 'Final mock interview + confidence builder', duration: '2h', resources: ['Confidence Mode'] },
            { day: 'Weekend', task: 'Light review, relax, and prepare mentally', duration: '1h', resources: ['AI Coach'] },
          ]},
        ],
        dailyReminders: ['Practice out loud, not just in your head', 'Record yourself and replay', 'Focus on quality over quantity'],
        keyMetrics: [
          { metric: 'Target practice sessions', value: '20+' },
          { metric: 'Questions to cover', value: '80+' },
          { metric: 'Daily commitment', value: `${profile.hoursPerDay || 2}h/day` },
        ],
      });
    }
    setGenerating(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">📚 Smart Study Plan</h1>
        <p className="page-subtitle">AI-generated personalized interview preparation schedule</p>
      </div>

      {!plan ? (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="glass-card-static" style={{ maxWidth: 600, margin: '0 auto' }}>
          <h3 style={{ fontWeight: 600, marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Brain size={20} color="var(--accent-primary)" /> Tell us about your goals
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-lg)' }}>
            <div className="input-group">
              <label>Target Role / Position</label>
              <input className="input" placeholder="e.g., Frontend Developer, Data Analyst, MBA Finance" value={profile.targetRole} onChange={(e) => setProfile({...profile, targetRole: e.target.value})} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-lg)' }}>
              <div className="input-group">
                <label>Weeks Available</label>
                <select className="input select" value={profile.weeksAvailable} onChange={(e) => setProfile({...profile, weeksAvailable: e.target.value})}>
                  <option value="1">1 week</option><option value="2">2 weeks</option><option value="4">4 weeks</option><option value="6">6 weeks</option><option value="8">8 weeks</option>
                </select>
              </div>
              <div className="input-group">
                <label>Hours per Day</label>
                <select className="input select" value={profile.hoursPerDay} onChange={(e) => setProfile({...profile, hoursPerDay: e.target.value})}>
                  <option value="1">1 hour</option><option value="2">2 hours</option><option value="3">3 hours</option><option value="4">4+ hours</option>
                </select>
              </div>
            </div>

            <div className="input-group">
              <label>Weak Areas (optional)</label>
              <input className="input" placeholder="e.g., technical questions, body language, confidence" value={profile.weakAreas} onChange={(e) => setProfile({...profile, weakAreas: e.target.value})} />
            </div>

            <div className="input-group">
              <label>Interview Date (optional)</label>
              <input className="input" type="date" value={profile.interviewDate} onChange={(e) => setProfile({...profile, interviewDate: e.target.value})} />
            </div>

            <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={generating || !profile.targetRole.trim()}>
              {generating ? <><Loader2 size={18} className="spin" /> Generating Plan...</> : <><Brain size={18} /> Generate My Study Plan</>}
            </button>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          {/* Overview */}
          <div className="glass-card" style={{ marginBottom: 'var(--space-xl)', borderLeft: '4px solid var(--accent-primary)' }}>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)' }}>{plan.overview}</p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-3" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-xl)' }}>
            {plan.keyMetrics?.map((m, i) => (
              <div key={i} className="glass-card stat-card">
                <div className="stat-value" style={{ fontSize: '1.5rem' }}>{m.value}</div>
                <div className="stat-label">{m.metric}</div>
              </div>
            ))}
          </div>

          {/* Weekly Plans */}
          {plan.weeks?.map((week, i) => (
            <motion.div key={i} className="glass-card-static" style={{ marginBottom: 'var(--space-lg)' }}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: 'var(--space-lg)' }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.9rem', color: '#fff' }}>
                  W{week.week}
                </div>
                <div>
                  <div style={{ fontWeight: 600 }}>Week {week.week}: {week.theme}</div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {week.dailyTasks?.map((task, j) => (
                  <div key={j} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ minWidth: 70, fontWeight: 600, fontSize: '0.8rem', color: 'var(--accent-primary)' }}>{task.day}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '0.85rem', marginBottom: 4 }}>{task.task}</div>
                      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {task.resources?.map((r, k) => <span key={k} className="badge badge-info" style={{ fontSize: '0.6rem' }}>{r}</span>)}
                        <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}><Clock size={10} /> {task.duration}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}

          {/* Daily Reminders */}
          {plan.dailyReminders && (
            <div className="glass-card-static" style={{ marginBottom: 'var(--space-lg)' }}>
              <h3 style={{ fontWeight: 600, marginBottom: '0.75rem', fontSize: '1rem' }}>💡 Daily Reminders</h3>
              {plan.dailyReminders.map((r, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <CheckCircle size={14} color="var(--accent-success)" />
                  <span style={{ fontSize: '0.85rem' }}>{r}</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button className="btn btn-secondary" onClick={() => setPlan(null)}>
              <RefreshCw size={16} /> Generate New Plan
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
