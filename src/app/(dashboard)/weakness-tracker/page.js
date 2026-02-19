'use client';
import { useState, useEffect } from 'react';
import { useApp } from '@/lib/store';
import { motion } from 'framer-motion';
import { AlertTriangle, TrendingUp, Target, CheckCircle, Brain, Flame, ArrowRight, Loader2, BarChart3, Calendar, Lightbulb } from 'lucide-react';

export default function WeaknessTrackerPage() {
  const { state } = useApp();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnalysis() {
      try {
        const res = await fetch('/api/ai/weakness');
        if (res.ok) {
          const data = await res.json();
          setAnalysis(data);
        }
      } catch (e) {
        console.error('Failed to load weakness analysis:', e);
      } finally {
        setLoading(false);
      }
    }
    fetchAnalysis();
  }, []);

  const severityColor = (s) => s === 'high' ? '#ef4444' : s === 'medium' ? '#f59e0b' : '#10b981';
  const severityBg = (s) => s === 'high' ? 'rgba(239,68,68,0.1)' : s === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(16,185,129,0.1)';

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 size={40} className="spin" style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }} />
          <p style={{ color: 'var(--text-secondary)' }}>Analyzing your interview patterns...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">AI Weakness Tracker</h1>
        <p className="page-subtitle">AI-powered analysis of your interview patterns and personalized improvement plan</p>
      </div>

      {/* Overall Insight */}
      {analysis?.overallInsight && (
        <motion.div className="glass-card" style={{ marginBottom: 'var(--space-xl)', borderLeft: '4px solid var(--accent-primary)', background: 'rgba(99,102,241,0.05)' }}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <Brain size={24} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
            <div>
              <h3 style={{ fontWeight: 600, marginBottom: 4 }}>AI Insight</h3>
              <p style={{ color: 'var(--text-secondary)' }}>{analysis.overallInsight}</p>
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-2" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-2xl)' }}>
        {/* Top Weaknesses */}
        <motion.div className="glass-card-static" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <AlertTriangle size={18} color="#ef4444" /> Top Weaknesses
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {analysis?.topWeaknesses?.map((w, i) => (
              <div key={i} style={{ padding: '1rem', borderRadius: 'var(--radius-md)', background: severityBg(w.severity), border: `1px solid ${severityColor(w.severity)}20` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{w.area}</span>
                  <span className="badge" style={{ background: `${severityColor(w.severity)}20`, color: severityColor(w.severity), fontSize: '0.7rem' }}>
                    {w.severity.toUpperCase()}
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 8 }}>{w.evidence}</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Lightbulb size={14} color="#f59e0b" />
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-warning)' }}>{w.suggestion}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Strengths */}
        <motion.div className="glass-card-static" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle size={18} color="#10b981" /> Your Strengths
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: 'var(--space-xl)' }}>
            {analysis?.strengths?.map((s, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', background: 'rgba(16,185,129,0.08)', borderRadius: 'var(--radius-md)' }}>
                <CheckCircle size={16} color="#10b981" />
                <span style={{ fontSize: '0.9rem' }}>{s}</span>
              </div>
            ))}
          </div>

          <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Target size={18} color="#6366f1" /> Filler Word Tips
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {analysis?.fillerWordTips?.map((tip, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                <ArrowRight size={14} color="var(--accent-primary)" />
                {tip}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* 4-Week Improvement Plan */}
      <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <Calendar size={18} color="var(--accent-primary)" /> 4-Week Improvement Plan
      </h2>
      <div className="grid grid-4" style={{ gap: 'var(--space-md)' }}>
        {analysis?.improvementPlan?.map((week, i) => (
          <motion.div key={i} className="glass-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent-primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem' }}>
                {week.week}
              </div>
              <span style={{ fontWeight: 600 }}>Week {week.week}</span>
            </div>
            <div className="badge badge-primary" style={{ marginBottom: '0.75rem', fontSize: '0.7rem' }}>{week.focus}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {week.tasks?.map((task, j) => (
                <div key={j} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                  <span style={{ color: 'var(--accent-primary)' }}>•</span> {task}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
