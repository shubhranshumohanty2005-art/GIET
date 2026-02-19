'use client';
import { useState, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, Play, Clock, Users, Star, ArrowRight, Loader2, Send, CheckCircle, Trophy, Briefcase, Target, BarChart3, ChevronRight, Plus, Edit2, Trash2, X } from 'lucide-react';

export default function CompanySimulatorPage() {
  const { state } = useApp();
  const isAdmin = state.user?.role === 'admin';
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [roundScores, setRoundScores] = useState([]);
  const [simComplete, setSimComplete] = useState(false);
  const [simStarted, setSimStarted] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [formData, setFormData] = useState({ name: '', logo: '🏢', color: '#6366f1', rounds: '', difficulty: 'Medium', interviewStyle: '', culture: '', techStack: '', sampleQuestions: '' });

  // Fetch companies
  useEffect(() => {
    fetch('/api/companies')
      .then(r => r.json())
      .then(data => { setCompanies(data.companies || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const startSimulation = (company) => {
    setSelectedCompany(company);
    setCurrentRound(0);
    setQuestionIndex(0);
    setAnswer('');
    setFeedback(null);
    setRoundScores([]);
    setSimComplete(false);
    setSimStarted(true);
  };

  const handleSubmit = async () => {
    if (!answer.trim()) return;
    setFeedbackLoading(true);
    try {
      const res = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: selectedCompany.sampleQuestions[questionIndex], answer, category: 'Mixed' }),
      });
      const data = await res.json();
      setFeedback(data);
      setRoundScores(prev => [...prev, data.overallScore || 70]);
    } catch {
      const mockScore = Math.floor(Math.random() * 25) + 60;
      setFeedback({ overallScore: mockScore, strengths: ['Good attempt'], improvements: ['Add more detail'] });
      setRoundScores(prev => [...prev, mockScore]);
    }
    setFeedbackLoading(false);
  };

  const nextRound = () => {
    const nextQ = questionIndex + 1;
    if (nextQ >= selectedCompany.sampleQuestions.length) {
      setSimComplete(true);
    } else {
      setQuestionIndex(nextQ);
      setCurrentRound(prev => Math.min(prev + 1, selectedCompany.rounds.length - 1));
      setAnswer('');
      setFeedback(null);
    }
  };

  // Admin CRUD
  const openAddModal = () => {
    setEditingCompany(null);
    setFormData({ name: '', logo: '🏢', color: '#6366f1', rounds: '', difficulty: 'Medium', interviewStyle: '', culture: '', techStack: '', sampleQuestions: '' });
    setShowModal(true);
  };

  const openEditModal = (c) => {
    setEditingCompany(c);
    setFormData({
      name: c.name, logo: c.logo, color: c.color, rounds: (c.rounds || []).join(', '),
      difficulty: c.difficulty, interviewStyle: c.interviewStyle || '', culture: c.culture || '',
      techStack: (c.techStack || []).join(', '), sampleQuestions: (c.sampleQuestions || []).join('\n'),
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    const payload = {
      ...formData,
      rounds: formData.rounds.split(',').map(s => s.trim()).filter(Boolean),
      techStack: formData.techStack.split(',').map(s => s.trim()).filter(Boolean),
      sampleQuestions: formData.sampleQuestions.split('\n').map(s => s.trim()).filter(Boolean),
    };
    if (editingCompany) {
      payload.id = editingCompany.id;
      const res = await fetch('/api/companies', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) setCompanies(prev => prev.map(c => c.id === editingCompany.id ? { ...c, ...payload } : c));
    } else {
      const res = await fetch('/api/companies', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        const data = await res.json();
        setCompanies(prev => [...prev, { id: data.company?.id || Date.now().toString(), ...payload }]);
      }
    }
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this company profile?')) return;
    const res = await fetch(`/api/companies?id=${id}`, { method: 'DELETE' });
    if (res.ok) setCompanies(prev => prev.filter(c => c.id !== id));
  };

  const avgScore = roundScores.length > 0 ? Math.round(roundScores.reduce((a, b) => a + b, 0) / roundScores.length) : 0;

  if (loading) return <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>Loading companies...</div>;

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">🏢 Company Interview Simulator</h1>
            <p className="page-subtitle">Practice with real company interview patterns</p>
          </div>
          {isAdmin && !simStarted && (
            <button className="btn btn-primary" onClick={openAddModal}>
              <Plus size={16} /> Add Company
            </button>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!simStarted ? (
          <motion.div key="select" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="grid grid-3" style={{ gap: 'var(--space-lg)' }}>
              {companies.map((company, i) => (
                <motion.div key={company.id || i} className="glass-card" style={{ cursor: 'pointer', position: 'relative' }} whileHover={{ scale: 1.02 }}
                  onClick={() => startSimulation(company)} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                  {isAdmin && (
                    <div style={{ position: 'absolute', top: 8, right: 8, display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                      <button className="btn btn-sm btn-secondary" onClick={() => openEditModal(company)} title="Edit"><Edit2 size={12} /></button>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleDelete(company.id)} title="Delete" style={{ color: 'var(--accent-danger)' }}><Trash2 size={12} /></button>
                    </div>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                    <div style={{ fontSize: '2rem' }}>{company.logo}</div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{company.name}</div>
                      <span className={`badge ${company.difficulty === 'Hard' ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>{company.difficulty}</span>
                    </div>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{company.interviewStyle}</p>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    {(company.rounds || []).map((r, j) => <span key={j} className="badge badge-info" style={{ fontSize: '0.6rem' }}>{r}</span>)}
                  </div>
                  <button className="btn btn-primary btn-sm w-full"><Play size={14} /> Start Simulation</button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ) : simComplete ? (
          <motion.div key="complete" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            style={{ maxWidth: 600, margin: '0 auto' }}>
            <div className="glass-card-static" style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>{avgScore >= 80 ? '🎉' : avgScore >= 60 ? '👍' : '💪'}</div>
              <h2 className="heading-4" style={{ marginBottom: '0.5rem' }}>{selectedCompany.name} Simulation Complete!</h2>
              <div style={{ fontSize: '3rem', fontWeight: 800, color: avgScore >= 80 ? 'var(--accent-success)' : avgScore >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)', marginBottom: '0.5rem' }}>
                {avgScore}%
              </div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>Average score across {roundScores.length} rounds</p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', justifyContent: 'center', marginBottom: '1.5rem' }}>
                {roundScores.map((score, i) => (
                  <div key={i} className="badge" style={{ background: score >= 80 ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)', color: score >= 80 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>
                    Round {i + 1}: {score}%
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                <button className="btn btn-primary" onClick={() => startSimulation(selectedCompany)}>🔄 Retry</button>
                <button className="btn btn-secondary" onClick={() => { setSimStarted(false); setSelectedCompany(null); }}>← Choose Another</button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="playing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ maxWidth: 700, margin: '0 auto' }}>
            <div className="glass-card" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 'var(--space-lg)' }}>
              <div style={{ fontSize: '1.5rem' }}>{selectedCompany.logo}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{selectedCompany.name} — {selectedCompany.rounds[currentRound]}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Round {currentRound + 1} of {selectedCompany.rounds.length} · Question {questionIndex + 1}/{selectedCompany.sampleQuestions.length}</div>
              </div>
              <div className="progress-bar" style={{ width: 100 }}><div className="progress-fill" style={{ width: `${((questionIndex + 1) / selectedCompany.sampleQuestions.length) * 100}%` }} /></div>
            </div>
            <div className="glass-card-static" style={{ marginBottom: 'var(--space-lg)' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem', lineHeight: 1.4 }}>
                {selectedCompany.sampleQuestions[questionIndex]}
              </h3>
            </div>
            {!feedback ? (
              <div className="glass-card-static">
                <textarea className="input textarea" style={{ minHeight: 160 }} placeholder="Type your answer..." value={answer} onChange={(e) => setAnswer(e.target.value)} />
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
                  <button className="btn btn-primary" onClick={handleSubmit} disabled={!answer.trim() || feedbackLoading}>
                    {feedbackLoading ? <><Loader2 size={16} className="spin" /> Evaluating...</> : <><Send size={16} /> Submit</>}
                  </button>
                </div>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card-static">
                <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', marginBottom: '1rem' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 800, color: feedback.overallScore >= 80 ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{feedback.overallScore}%</div>
                </div>
                {feedback.strengths && <div style={{ marginBottom: '0.75rem' }}><h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-success)', marginBottom: 4 }}>✓ Strengths</h4>{feedback.strengths.map((s, i) => <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>• {s}</p>)}</div>}
                {feedback.improvements && <div style={{ marginBottom: '1rem' }}><h4 style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-warning)', marginBottom: 4 }}>↑ Improve</h4>{feedback.improvements.map((s, i) => <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>• {s}</p>)}</div>}
                <button className="btn btn-primary w-full" onClick={nextRound}>
                  {questionIndex + 1 >= selectedCompany.sampleQuestions.length ? 'View Results' : 'Next Round'} <ChevronRight size={16} />
                </button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add/Edit Company Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
            onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="glass-card-static" style={{ width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }}
              onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 700 }}>{editingCompany ? 'Edit Company' : 'Add Company'}</h3>
                <button className="btn btn-sm btn-secondary" onClick={() => setShowModal(false)}><X size={16} /></button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Company Name</label>
                    <input className="input" value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} />
                  </div>
                  <div style={{ width: 80 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Logo</label>
                    <input className="input" value={formData.logo} onChange={e => setFormData(p => ({ ...p, logo: e.target.value }))} />
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Difficulty</label>
                    <select className="input" value={formData.difficulty} onChange={e => setFormData(p => ({ ...p, difficulty: e.target.value }))}>
                      <option value="Easy">Easy</option><option value="Medium">Medium</option><option value="Hard">Hard</option>
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Color</label>
                    <input className="input" type="color" value={formData.color} onChange={e => setFormData(p => ({ ...p, color: e.target.value }))} />
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Interview Rounds (comma-separated)</label>
                  <input className="input" placeholder="Phone Screen, Technical, Behavioral" value={formData.rounds} onChange={e => setFormData(p => ({ ...p, rounds: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Interview Style</label>
                  <input className="input" value={formData.interviewStyle} onChange={e => setFormData(p => ({ ...p, interviewStyle: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, display: 'block', marginBottom: 4 }}>Sample Questions (one per line)</label>
                  <textarea className="input textarea" style={{ minHeight: 100 }} value={formData.sampleQuestions} onChange={e => setFormData(p => ({ ...p, sampleQuestions: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={!formData.name.trim()}>
                  {editingCompany ? 'Save Changes' : 'Add Company'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
