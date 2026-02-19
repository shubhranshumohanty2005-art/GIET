'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { categories, difficulties } from '@/data/questions';
import { motion } from 'framer-motion';
import { Play, Clock, HelpCircle, Zap, Settings, Mic, Video, Brain, ArrowRight, Flame, Heart, Globe, Target, AlertTriangle, Sparkles, RefreshCw } from 'lucide-react';

const interviewTypes = [
  { id: 'behavioral', label: 'Behavioral', icon: <Brain size={24} />, desc: 'STAR method questions about past experiences', color: '#6366f1', category: 'Behavioral' },
  { id: 'technical', label: 'Technical', icon: <Zap size={24} />, desc: 'Role-specific technical questions', color: '#06b6d4', category: 'Technical' },
  { id: 'situational', label: 'Situational', icon: <HelpCircle size={24} />, desc: 'Hypothetical scenario-based questions', color: '#8b5cf6', category: 'Situational' },
  { id: 'hr', label: 'HR / General', icon: <Settings size={24} />, desc: 'Common HR and general interview questions', color: '#10b981', category: 'HR' },
  { id: 'mixed', label: 'Mixed Practice', icon: <Play size={24} />, desc: 'Questions from all categories', color: '#f59e0b', category: 'Mixed' },
  { id: 'stress', label: 'Stress Interview', icon: <Flame size={24} />, desc: 'Rapid-fire pressure questions with tight timer', color: '#ef4444', category: 'Mixed' },
  { id: 'confidence', label: 'Confidence Builder', icon: <Heart size={24} />, desc: 'Encouraging, slow-paced for beginners', color: '#ec4899', category: 'Mixed' },
  { id: 'scenario', label: 'Real-World Scenarios', icon: <Target size={24} />, desc: 'Practical situation-based problems', color: '#14b8a6', category: 'Situational' },
];

const durations = [
  { value: 5, label: '5 min', desc: 'Quick drill' },
  { value: 15, label: '15 min', desc: 'Quick warmup' },
  { value: 30, label: '30 min', desc: 'Standard practice' },
  { value: 45, label: '45 min', desc: 'Deep practice' },
  { value: 60, label: '60 min', desc: 'Full interview' },
];

const languages = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'Hindi' },
  { code: 'bn', label: 'Bengali' },
  { code: 'ta', label: 'Tamil' },
  { code: 'te', label: 'Telugu' },
  { code: 'mr', label: 'Marathi' },
  { code: 'or', label: 'Odia' },
];

const careerTracks = [
  { id: 'general', label: 'General / IT' },
  { id: 'engineering', label: 'Engineering (CSE/ECE)' },
  { id: 'mba', label: 'MBA / Management' },
  { id: 'government', label: 'Government / Banking' },
  { id: 'startup', label: 'Startup / Freelancer' },
  { id: 'non-tech', label: 'Non-Technical' },
];

export default function InterviewSetupPage() {
  const router = useRouter();
  const { dispatch } = useApp();
  const [selectedType, setSelectedType] = useState('behavioral');
  const [duration, setDuration] = useState(30);
  const [questionCount, setQuestionCount] = useState(8);
  const [difficulty, setDifficulty] = useState('Medium');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(false);
  const [language, setLanguage] = useState('en');
  const [careerTrack, setCareerTrack] = useState('general');
  const [adaptiveMode, setAdaptiveMode] = useState(false);
  const [pivotMode, setPivotMode] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const startInterview = () => {
    if (!selectedType) return;
    const sessionId = `session-${Date.now()}`;
    dispatch({
      type: 'SET_CURRENT_INTERVIEW',
      payload: {
        id: sessionId,
        type: selectedType,
        duration: selectedType === 'stress' ? Math.min(duration, 15) : selectedType === 'confidence' ? Math.max(duration, 30) : duration,
        questionCount: selectedType === 'stress' ? Math.max(questionCount, 10) : selectedType === 'confidence' ? Math.min(questionCount, 5) : questionCount,
        difficulty: selectedType === 'confidence' ? 'Easy' : difficulty,
        voiceEnabled,
        videoEnabled,
        language,
        careerTrack,
        adaptiveMode,
        pivotMode,
        interviewMode: selectedType,
      }
    });
    router.push(`/interview/${sessionId}`);
  };

  const isModeSelected = (id) => selectedType === id;
  const selectedModeInfo = interviewTypes.find(t => t.id === selectedType);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Start Practice Interview</h1>
        <p className="page-subtitle">Configure your interview session and begin practicing</p>
      </div>

      {/* Interview Type Selection */}
      <h2 className="heading-5" style={{ marginBottom: 'var(--space-lg)' }}>Choose Interview Type</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 'var(--space-md)', marginBottom: 'var(--space-2xl)' }}>
        {interviewTypes.map((type, i) => (
          <motion.div
            key={type.id}
            className={`glass-card ${isModeSelected(type.id) ? 'glass-card-accent' : ''}`}
            style={{ cursor: 'pointer', textAlign: 'center', border: isModeSelected(type.id) ? `2px solid ${type.color}` : undefined, position: 'relative' }}
            onClick={() => setSelectedType(type.id)}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            whileHover={{ scale: 1.03 }}
          >
            {(type.id === 'stress' || type.id === 'confidence' || type.id === 'scenario') && (
              <div style={{ position: 'absolute', top: 8, right: 8 }}>
                <span className="badge badge-warning" style={{ fontSize: '0.6rem' }}>NEW</span>
              </div>
            )}
            <div style={{ width: 48, height: 48, borderRadius: 12, background: `${type.color}15`, color: type.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
              {type.icon}
            </div>
            <h3 style={{ fontWeight: 600, marginBottom: 4, fontSize: '0.9rem' }}>{type.label}</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{type.desc}</p>
          </motion.div>
        ))}
      </div>

      {/* Mode-specific banners */}
      {selectedType === 'stress' && (
        <motion.div className="glass-card" style={{ marginBottom: 'var(--space-xl)', borderLeft: '4px solid #ef4444', background: 'rgba(239,68,68,0.05)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <AlertTriangle size={20} color="#ef4444" />
            <div>
              <strong>Stress Mode:</strong> Rapid-fire questions with a 30-second timer per question. Expect interruptions and tough follow-ups. Not for the faint-hearted! 🔥
            </div>
          </div>
        </motion.div>
      )}
      {selectedType === 'confidence' && (
        <motion.div className="glass-card" style={{ marginBottom: 'var(--space-xl)', borderLeft: '4px solid #ec4899', background: 'rgba(236,72,153,0.05)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Heart size={20} color="#ec4899" />
            <div>
              <strong>Confidence Builder:</strong> Gentle, encouraging mode with easy questions and extra time. Perfect for first-time interviewers and building your confidence step by step. 💪
            </div>
          </div>
        </motion.div>
      )}

      <div className="grid grid-2" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
        {/* Duration */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Clock size={18} /> Duration
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '0.5rem' }}>
            {durations.map(d => (
              <button
                key={d.value}
                className={`btn ${duration === d.value ? 'btn-primary' : 'btn-secondary'}`}
                style={{ flexDirection: 'column', padding: '0.75rem 0.25rem', height: 'auto', fontSize: '0.85rem' }}
                onClick={() => setDuration(d.value)}
                suppressHydrationWarning
              >
                <span style={{ fontSize: '1.1rem', fontWeight: 700 }}>{d.label}</span>
                <span style={{ fontSize: '0.65rem', opacity: 0.8 }}>{d.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Settings */}
        <div className="glass-card-static">
          <h3 className="heading-5" style={{ marginBottom: 'var(--space-lg)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Settings size={18} /> Settings
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label>Number of Questions</label>
              <input type="number" className="input" min={3} max={20} value={questionCount} onChange={(e) => setQuestionCount(parseInt(e.target.value) || 5)} suppressHydrationWarning />
            </div>
            <div className="input-group">
              <label>Difficulty</label>
              <select className="input select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)} suppressHydrationWarning>
                {difficulties.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', flex: 1, padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <input type="checkbox" checked={voiceEnabled} onChange={() => setVoiceEnabled(!voiceEnabled)} style={{ accentColor: 'var(--accent-primary)' }} />
                <Mic size={16} /> Voice
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', flex: 1, padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                <input type="checkbox" checked={videoEnabled} onChange={() => setVideoEnabled(!videoEnabled)} style={{ accentColor: 'var(--accent-primary)' }} />
                <Video size={16} /> Video
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Settings */}
      <div className="glass-card-static" style={{ marginBottom: 'var(--space-2xl)' }}>
        <button className="btn btn-ghost" onClick={() => setShowAdvanced(!showAdvanced)} style={{ width: '100%', justifyContent: 'space-between' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Sparkles size={18} /> Advanced Settings</span>
          <span>{showAdvanced ? '▲' : '▼'}</span>
        </button>
        {showAdvanced && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} style={{ marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="grid grid-3" style={{ gap: '1rem' }}>
              <div className="input-group">
                <label><Globe size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> Language</label>
                <select className="input select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                  {languages.map(l => <option key={l.code} value={l.code}>{l.label}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label><Target size={14} style={{ display: 'inline', verticalAlign: 'middle' }} /> Career Track</label>
                <select className="input select" value={careerTrack} onChange={(e) => setCareerTrack(e.target.value)}>
                  {careerTracks.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>AI Mode</label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <input type="checkbox" checked={adaptiveMode} onChange={() => setAdaptiveMode(!adaptiveMode)} style={{ accentColor: 'var(--accent-primary)' }} />
                  <Brain size={16} /> Adaptive Follow-ups
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontSize: '0.875rem', padding: '0.75rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', marginTop: '0.5rem' }}>
                  <input type="checkbox" checked={pivotMode} onChange={() => setPivotMode(!pivotMode)} style={{ accentColor: '#f59e0b' }} />
                  <RefreshCw size={16} /> Real-Time Pivots
                </label>
              </div>
            </div>
            {language !== 'en' && (
              <div style={{ padding: '0.75rem', background: 'rgba(99,102,241,0.08)', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Globe size={16} color="var(--accent-primary)" />
                Questions will be in English. You can answer in {languages.find(l => l.code === language)?.label}. A &quot;Translate to English&quot; button will appear to convert your answer.
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Start Button */}
      <motion.button
        className="btn btn-primary btn-lg w-full"
        style={{ padding: '1.25rem', fontSize: '1.1rem', maxWidth: 500, margin: '0 auto', display: 'flex' }}
        disabled={!selectedType}
        onClick={startInterview}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Play size={22} /> Start {selectedModeInfo?.label || 'Interview'} <ArrowRight size={18} />
      </motion.button>
    </div>
  );
}
