'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Sparkles, Loader2, TrendingUp, Target, BookOpen, DollarSign, ArrowRight, Briefcase, GraduationCap, Code, BarChart3, Lightbulb, CheckCircle } from 'lucide-react';

const workStyles = ['Remote', 'Hybrid', 'On-site', 'Flexible'];
const experienceLevels = ['Student', 'Fresher', '1-3 Years', '3-5 Years', '5+ Years'];

export default function CareerRecommenderPage() {
  const [profile, setProfile] = useState({ interests: '', skills: '', education: '', experience: 'Fresher', workStyle: 'Flexible' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/career', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(profile) });
      if (res.ok) { const data = await res.json(); setResult(data); setStep(3); }
    } catch (e) { console.error('Failed to get career recommendation:', e); }
    finally { setLoading(false); }
  };

  const difficultyColor = (d) => d === 'easy' ? '#10b981' : d === 'moderate' ? '#f59e0b' : '#ef4444';
  const growthIcon = (g) => g === 'high' ? '🚀' : g === 'medium' ? '📈' : '📊';

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AI Career Recommender</h1>
        <p className="page-subtitle">Discover the best career paths tailored to your skills and interests</p>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
            <div className="glass-card-static" style={{ maxWidth: 700, margin: '0 auto' }}>
              <h2 className="heading-5" style={{ marginBottom: 'var(--space-xl)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <GraduationCap size={20} /> Tell us about yourself
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="input-group">
                  <label>What are your interests? (e.g., coding, design, data, business)</label>
                  <textarea className="input" rows={3} value={profile.interests} onChange={(e) => setProfile({ ...profile, interests: e.target.value })}
                    placeholder="I love building websites, solving puzzles, working with data, designing user interfaces..." />
                </div>
                <div className="input-group">
                  <label>What skills do you have?</label>
                  <textarea className="input" rows={2} value={profile.skills} onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                    placeholder="Python, Excel, HTML/CSS, Communication, Problem Solving..." />
                </div>
                <div className="input-group">
                  <label>Education Background</label>
                  <input className="input" value={profile.education} onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                    placeholder="B.Tech CSE, MBA Finance, BCA, 12th Science..." />
                </div>
                <div className="grid grid-2" style={{ gap: '1rem' }}>
                  <div className="input-group">
                    <label>Experience Level</label>
                    <select className="input select" value={profile.experience} onChange={(e) => setProfile({ ...profile, experience: e.target.value })}>
                      {experienceLevels.map(l => <option key={l}>{l}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label>Preferred Work Style</label>
                    <select className="input select" value={profile.workStyle} onChange={(e) => setProfile({ ...profile, workStyle: e.target.value })}>
                      {workStyles.map(w => <option key={w}>{w}</option>)}
                    </select>
                  </div>
                </div>
                <button className="btn btn-primary btn-lg" onClick={() => setStep(2)} disabled={!profile.interests && !profile.skills}
                  style={{ marginTop: '0.5rem' }}>
                  Next <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
            style={{ textAlign: 'center', maxWidth: 500, margin: '0 auto' }}>
            <div className="glass-card-static">
              <Sparkles size={48} style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }} />
              <h2 className="heading-5" style={{ marginBottom: '0.5rem' }}>Ready to discover your ideal career?</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                Our AI will analyze your profile and suggest the best career paths with salary estimates, required skills, and actionable next steps.
              </p>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className="btn btn-secondary" onClick={() => setStep(1)}>Back</button>
                <button className="btn btn-primary btn-lg" onClick={handleSubmit} disabled={loading}>
                  {loading ? <><Loader2 size={18} className="spin" /> Analyzing...</> : <><Compass size={18} /> Get Recommendations</>}
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && result && (
          <motion.div key="step3" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Career Paths */}
            <div className="grid grid-2" style={{ gap: 'var(--space-lg)', marginBottom: 'var(--space-2xl)' }}>
              {result.careerPaths?.map((career, i) => (
                <motion.div key={i} className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h3 style={{ fontWeight: 700, fontSize: '1.1rem' }}>{career.title}</h3>
                    <div style={{ width: 48, height: 48, borderRadius: '50%', background: `hsl(${career.match * 1.2}, 70%, 50%, 0.15)`, color: `hsl(${career.match * 1.2}, 70%, 50%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.85rem' }}>
                      {career.match}%
                    </div>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1rem' }}>{career.description}</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                    {career.requiredSkills?.map((s, j) => <span key={j} className="badge badge-info" style={{ fontSize: '0.7rem' }}>{s}</span>)}
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
                    <div style={{ textAlign: 'center', padding: '0.5rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem' }}>
                      <DollarSign size={14} style={{ margin: '0 auto 2px' }} /> {career.salaryRange}
                    </div>
                    <div style={{ textAlign: 'center', padding: '0.5rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem' }}>
                      {growthIcon(career.growthOutlook)} Growth: {career.growthOutlook}
                    </div>
                    <div style={{ textAlign: 'center', padding: '0.5rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-sm)', fontSize: '0.75rem' }}>
                      <span style={{ color: difficultyColor(career.interviewDifficulty) }}>●</span> {career.interviewDifficulty}
                    </div>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Next Steps:</span>
                    {career.nextSteps?.map((s, j) => (
                      <div key={j} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: 6, alignItems: 'center', marginTop: 4 }}>
                        <ArrowRight size={12} color="var(--accent-primary)" /> {s}
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-2" style={{ gap: 'var(--space-lg)' }}>
              {/* Skill Gaps */}
              <div className="glass-card-static">
                <h3 className="heading-5" style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Target size={18} color="#ef4444" /> Skill Gaps to Fill
                </h3>
                {result.skillGaps?.map((g, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 0', borderBottom: i < result.skillGaps.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                    <span style={{ color: '#ef4444' }}>○</span>
                    <span style={{ fontSize: '0.9rem' }}>{g}</span>
                  </div>
                ))}
              </div>

              {/* Suggested Projects */}
              <div className="glass-card-static">
                <h3 className="heading-5" style={{ marginBottom: 'var(--space-md)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Lightbulb size={18} color="#f59e0b" /> Suggested Projects
                </h3>
                {result.suggestedProjects?.map((p, i) => (
                  <div key={i} style={{ padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', marginBottom: '0.5rem' }}>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{p.title}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: '0.25rem' }}>
                        {p.skills?.map((s, j) => <span key={j} className="badge badge-primary" style={{ fontSize: '0.65rem' }}>{s}</span>)}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{p.duration}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Overall Advice */}
            {result.overallAdvice && (
              <motion.div className="glass-card" style={{ marginTop: 'var(--space-xl)', borderLeft: '4px solid var(--accent-success)', background: 'rgba(16,185,129,0.05)' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <CheckCircle size={24} style={{ color: 'var(--accent-success)', flexShrink: 0 }} />
                  <p style={{ fontSize: '0.95rem' }}>{result.overallAdvice}</p>
                </div>
              </motion.div>
            )}

            <div style={{ textAlign: 'center', marginTop: 'var(--space-xl)' }}>
              <button className="btn btn-secondary" onClick={() => { setStep(1); setResult(null); }}>
                Start Over
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
