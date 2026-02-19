'use client';
import { useState, useMemo } from 'react';
import { companies } from '@/data/companies';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Building2, Star, BookOpen, Users, ArrowRight, ChevronDown, ChevronUp, CheckCircle, ExternalLink, Lightbulb } from 'lucide-react';

export default function CompanyPrepPage() {
  const [search, setSearch] = useState('');
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [expandedQIdx, setExpandedQIdx] = useState(null);

  const filtered = useMemo(() => companies.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.industry.toLowerCase().includes(search.toLowerCase())), [search]);

  if (selectedCompany) {
    const c = selectedCompany;
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: 'var(--space-2xl)' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => { setSelectedCompany(null); setExpandedQIdx(null); }}>← Back</button>
          <div style={{ fontSize: '2rem' }}>{c.logo}</div>
          <div>
            <h1 className="page-title" style={{ marginBottom: 0 }}>{c.name}</h1>
            <span className="badge badge-primary">{c.industry}</span>
          </div>
        </div>

        <div className="tabs" style={{ marginBottom: 'var(--space-xl)' }}>
          {['overview', 'questions', 'tips', 'format'].map(t => (
            <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => { setActiveTab(t); setExpandedQIdx(null); }}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-2" style={{ gap: 'var(--space-xl)' }}>
            <div className="glass-card-static">
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Culture & Values</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.7 }}>{c.culture}</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {c.values.map((v, i) => <span key={i} className="badge badge-primary">{v}</span>)}
              </div>
            </div>
            <div className="glass-card-static">
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Interview Style</h3>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{c.interviewStyle}</p>
            </div>
          </div>
        )}

        {activeTab === 'questions' && (
          <div className="glass-card-static">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Common Interview Questions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {c.commonQuestions.map((q, i) => {
                const qText = typeof q === 'string' ? q : q.question;
                const qAnswer = typeof q === 'string' ? null : q.answer;
                const isExpanded = expandedQIdx === i;
                return (
                  <div key={i} style={{ background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                    <div style={{ display: 'flex', gap: '0.75rem', padding: '1rem', alignItems: 'center' }}>
                      <div style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</div>
                      <p style={{ fontWeight: 500, flex: 1 }}>{qText}</p>
                      {qAnswer && (
                        <button
                          onClick={() => setExpandedQIdx(isExpanded ? null : i)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            color: isExpanded ? 'var(--accent-primary)' : 'var(--text-secondary)',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            padding: '0.35rem 0.75rem',
                            borderRadius: 'var(--radius-sm)',
                            transition: 'all 0.2s ease',
                            flexShrink: 0,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          <Lightbulb size={14} />
                          {isExpanded ? 'Hide' : 'Answer'}
                          {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      )}
                    </div>
                    <AnimatePresence>
                      {isExpanded && qAnswer && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: 'easeInOut' }}
                          style={{ overflow: 'hidden' }}
                        >
                          <div style={{
                            padding: '1rem 1.25rem',
                            margin: '0 1rem 1rem',
                            background: 'rgba(99, 102, 241, 0.06)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid rgba(99, 102, 241, 0.15)',
                            fontSize: '0.9rem',
                            lineHeight: 1.7,
                            color: 'var(--text-secondary)',
                          }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', color: 'var(--accent-primary)', fontWeight: 600, fontSize: '0.8rem' }}>
                              <Lightbulb size={14} /> Sample Answer
                            </div>
                            {qAnswer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'tips' && (
          <div className="glass-card-static">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Interview Tips</h3>
            {c.tips.map((tip, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.75rem 0', borderBottom: i < c.tips.length - 1 ? '1px solid var(--border-color)' : 'none' }}>
                <CheckCircle size={18} color="var(--accent-success)" />
                <span style={{ color: 'var(--text-secondary)' }}>{tip}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'format' && (
          <div className="glass-card-static">
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Interview Rounds</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {c.rounds.map((round, i) => (
                <div key={i} style={{ display: 'flex', gap: '1rem', alignItems: 'center', padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', flexShrink: 0 }}>{i + 1}</div>
                  <span style={{ fontWeight: 500 }}>{round}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Company-Specific Preparation</h1>
        <p className="page-subtitle">Research companies and prepare for their specific interview process</p>
      </div>

      <div className="search-bar" style={{ width: '100%', maxWidth: 500, marginBottom: 'var(--space-2xl)' }}>
        <Search size={16} color="var(--text-muted)" />
        <input placeholder="Search companies..." value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
        {filtered.map((company, i) => (
          <motion.div
            key={company.id}
            className="glass-card"
            style={{ cursor: 'pointer' }}
            onClick={() => setSelectedCompany(company)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.02 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
              <span style={{ fontSize: '2rem' }}>{company.logo}</span>
              <div>
                <h3 style={{ fontWeight: 600 }}>{company.name}</h3>
                <span className="badge badge-info">{company.industry}</span>
              </div>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.6 }}>{company.culture}</p>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {company.values.slice(0, 3).map((v, vi) => <span key={vi} className="tag">{v}</span>)}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
