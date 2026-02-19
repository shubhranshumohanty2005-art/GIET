'use client';
import { useState, useEffect, useMemo } from 'react';
import { useApp } from '@/lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, Plus, Bookmark, BookmarkCheck, Star, Clock, BarChart2, X, ChevronDown, ChevronUp, Eye, EyeOff, Lightbulb, Edit2, Trash2 } from 'lucide-react';

const categories = ["Behavioral", "Technical", "Situational", "HR"];
const difficulties = ["Easy", "Medium", "Hard"];
const industries = ["General", "Technology", "Finance", "Healthcare", "Marketing", "Consulting", "Education"];

export default function QuestionsPage() {
  const { state, dispatch } = useApp();
  const isAdmin = state.user?.role === 'admin';
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [showAnswer, setShowAnswer] = useState({});
  const [showFilters, setShowFilters] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [formData, setFormData] = useState({ title: '', category: 'Behavioral', difficulty: 'Medium', industry: 'General', hint: '', answer: '', tags: '' });

  // Fetch questions from API
  useEffect(() => {
    fetch('/api/questions')
      .then(r => r.json())
      .then(data => { setQuestions(data.questions || []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return questions.filter(q => {
      if (selectedCategory !== 'All' && q.category !== selectedCategory) return false;
      if (selectedDifficulty !== 'All' && q.difficulty !== selectedDifficulty) return false;
      if (search && !q.title.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [questions, search, selectedCategory, selectedDifficulty]);

  const openAddModal = () => {
    setEditingQuestion(null);
    setFormData({ title: '', category: 'Behavioral', difficulty: 'Medium', industry: 'General', hint: '', answer: '', tags: '' });
    setShowModal(true);
  };

  const openEditModal = (q) => {
    setEditingQuestion(q);
    setFormData({ title: q.title, category: q.category, difficulty: q.difficulty, industry: q.industry || 'General', hint: q.hint || '', answer: q.answer || '', tags: (q.tags || []).join(', ') });
    setShowModal(true);
  };

  const handleSave = async () => {
    const payload = { ...formData, tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean) };
    if (editingQuestion) {
      payload.id = editingQuestion.id;
      const res = await fetch('/api/questions', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        setQuestions(prev => prev.map(q => q.id === editingQuestion.id ? { ...q, ...payload } : q));
      }
    } else {
      const res = await fetch('/api/questions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (res.ok) {
        const data = await res.json();
        setQuestions(prev => [{ id: data.question?.id || Date.now().toString(), ...payload }, ...prev]);
      }
    }
    setShowModal(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this question?')) return;
    const res = await fetch(`/api/questions?id=${id}`, { method: 'DELETE' });
    if (res.ok) setQuestions(prev => prev.filter(q => q.id !== id));
  };

  const diffColor = (d) => d === 'Easy' ? 'var(--accent-success)' : d === 'Medium' ? 'var(--accent-warning)' : 'var(--accent-danger)';

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="page-title">📚 Question Bank</h1>
            <p className="page-subtitle">{filtered.length} questions available</p>
          </div>
          {isAdmin && (
            <button className="btn btn-primary" onClick={openAddModal}>
              <Plus size={16} /> Add Question
            </button>
          )}
        </div>
      </div>

      {/* Search & Filters */}
      <div className="glass-card" style={{ marginBottom: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input className="input" placeholder="Search questions..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => setShowFilters(!showFilters)}>
            <Filter size={14} /> Filters {showFilters ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
        {showFilters && (
          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1rem', flexWrap: 'wrap' }}>
            <select className="input" style={{ width: 'auto' }} value={selectedCategory} onChange={e => setSelectedCategory(e.target.value)}>
              <option value="All">All Categories</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="input" style={{ width: 'auto' }} value={selectedDifficulty} onChange={e => setSelectedDifficulty(e.target.value)}>
              <option value="All">All Difficulties</option>
              {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Questions List */}
      {loading ? (
        <div className="glass-card" style={{ textAlign: 'center', padding: '3rem' }}>Loading questions...</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
          {filtered.map((q, i) => (
            <motion.div key={q.id} className="glass-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', lineHeight: 1.4 }}>{q.title}</h3>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="badge badge-info" style={{ fontSize: '0.65rem' }}>{q.category}</span>
                    <span className="badge" style={{ fontSize: '0.65rem', color: diffColor(q.difficulty), background: `${diffColor(q.difficulty)}15` }}>{q.difficulty}</span>
                    {q.industry && q.industry !== 'General' && <span className="badge" style={{ fontSize: '0.65rem' }}>{q.industry}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.3rem', alignItems: 'center' }}>
                  <button className="btn btn-sm btn-secondary" onClick={() => setShowAnswer(prev => ({ ...prev, [q.id]: !prev[q.id] }))}>
                    {showAnswer[q.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                  {isAdmin && (
                    <>
                      <button className="btn btn-sm btn-secondary" onClick={() => openEditModal(q)} title="Edit">
                        <Edit2 size={14} />
                      </button>
                      <button className="btn btn-sm btn-secondary" onClick={() => handleDelete(q.id)} title="Delete" style={{ color: 'var(--accent-danger)' }}>
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
              {showAnswer[q.id] && q.answer && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
                  style={{ marginTop: '0.75rem', padding: '0.75rem', background: 'rgba(99,102,241,0.05)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', lineHeight: 1.6, color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--accent-primary)' }}>💡 Answer:</strong> {q.answer}
                </motion.div>
              )}
              {showAnswer[q.id] && q.hint && (
                <div style={{ marginTop: '0.5rem', padding: '0.5rem 0.75rem', background: 'rgba(245,158,11,0.06)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--accent-warning)' }}>
                  <Lightbulb size={12} style={{ display: 'inline', marginRight: 6 }} /> {q.hint}
                </div>
              )}
            </motion.div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}
            onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}
              className="glass-card-static" style={{ width: '100%', maxWidth: 500, maxHeight: '90vh', overflowY: 'auto' }}
              onClick={e => e.stopPropagation()}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h3 style={{ fontWeight: 700 }}>{editingQuestion ? 'Edit Question' : 'Add New Question'}</h3>
                <button className="btn btn-sm btn-secondary" onClick={() => setShowModal(false)}><X size={16} /></button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Question</label>
                  <textarea className="input textarea" style={{ minHeight: 80 }} value={formData.title} onChange={e => setFormData(p => ({ ...p, title: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Category</label>
                    <select className="input" value={formData.category} onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Difficulty</label>
                    <select className="input" value={formData.difficulty} onChange={e => setFormData(p => ({ ...p, difficulty: e.target.value }))}>
                      {difficulties.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Industry</label>
                  <select className="input" value={formData.industry} onChange={e => setFormData(p => ({ ...p, industry: e.target.value }))}>
                    {industries.map(ind => <option key={ind} value={ind}>{ind}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Hint</label>
                  <input className="input" value={formData.hint} onChange={e => setFormData(p => ({ ...p, hint: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Answer</label>
                  <textarea className="input textarea" style={{ minHeight: 100 }} value={formData.answer} onChange={e => setFormData(p => ({ ...p, answer: e.target.value }))} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 4, display: 'block' }}>Tags (comma-separated)</label>
                  <input className="input" placeholder="leadership, teamwork" value={formData.tags} onChange={e => setFormData(p => ({ ...p, tags: e.target.value }))} />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={!formData.title.trim()}>
                  {editingQuestion ? 'Save Changes' : 'Add Question'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
