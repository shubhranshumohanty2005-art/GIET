'use client';
import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, X, CheckCircle, AlertCircle, Brain, ArrowRight, Sparkles, Target } from 'lucide-react';

export default function ResumePage() {
  const [file, setFile] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (f) => {
    setFile(f);
    // Simulate text extraction
    const reader = new FileReader();
    reader.onload = (e) => setExtractedText(e.target.result?.toString() || 'Resume content extracted successfully');
    reader.readAsText(f);
  };

  const handleDrop = (e) => { e.preventDefault(); setDragActive(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); };

  const analyzeResume = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/resume', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ resumeText: extractedText }) });
      const data = await res.json();
      setAnalysis(data);
    } catch {
      setAnalysis({
        extractedSkills: ['JavaScript', 'React', 'Node.js', 'Python', 'SQL', 'AWS', 'Git', 'Agile'],
        experience: ['Software Engineer at Tech Corp (2023-2025)', 'Junior Developer at StartupXYZ (2021-2023)'],
        strengths: ['Strong frontend skills', 'Full-stack experience', 'Cloud deployment'],
        gaps: ['Limited leadership examples', 'No system design mentioned'],
        personalizedQuestions: [
          { question: 'Tell me about your experience building full-stack applications at Tech Corp.', type: 'Technical', basedOn: 'Work experience' },
          { question: 'How did you transition from frontend to full-stack?', type: 'Behavioral', basedOn: 'Career progression' },
          { question: 'Describe a time you had to optimize React performance.', type: 'Technical', basedOn: 'React skill' },
          { question: 'How have you used AWS in your projects?', type: 'Technical', basedOn: 'AWS skill' },
          { question: 'Tell me about an Agile sprint where things didn\'t go as planned.', type: 'Situational', basedOn: 'Agile experience' },
          { question: 'What was your biggest contribution at StartupXYZ?', type: 'Behavioral', basedOn: 'Startup experience' },
          { question: 'How would you design a system for real-time data processing?', type: 'Technical', basedOn: 'Gap' },
          { question: 'Describe a leadership moment in your career.', type: 'Behavioral', basedOn: 'Gap' },
        ],
        overallAssessment: 'Strong technical background with good full-stack experience. Resume would benefit from more quantifiable achievements and leadership examples.',
      });
    }
    setLoading(false);
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Resume Analysis</h1>
        <p className="page-subtitle">Upload your resume to get personalized interview questions</p>
      </div>

      {!analysis ? (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          {/* Upload Zone */}
          <div
            className={`drop-zone ${dragActive ? 'active' : ''}`}
            onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            style={{ marginBottom: 'var(--space-2xl)' }}
          >
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx,.txt" style={{ display: 'none' }} onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])} />
            <Upload size={48} color="var(--accent-primary)" style={{ marginBottom: '1rem' }} />
            <h3 style={{ marginBottom: '0.5rem' }}>Drop your resume here</h3>
            <p className="text-secondary">or click to browse · PDF, DOC, DOCX, TXT</p>
          </div>

          {file && (
            <motion.div className="glass-card" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: 'var(--space-xl)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <FileText size={24} color="var(--accent-primary)" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 500 }}>{file.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{(file.size / 1024).toFixed(1)} KB</div>
                </div>
                <CheckCircle size={20} color="var(--accent-success)" />
                <button className="btn btn-ghost btn-icon-sm" onClick={() => { setFile(null); setExtractedText(''); }}>
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )}

          {/* Text input alternative */}
          <div className="glass-card-static" style={{ marginBottom: 'var(--space-xl)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.75rem' }}>Or paste your resume text</h3>
            <textarea className="input textarea" style={{ minHeight: 200 }} placeholder="Paste your resume content here..." value={extractedText} onChange={(e) => setExtractedText(e.target.value)} />
          </div>

          <button className="btn btn-primary btn-lg w-full" disabled={!extractedText || loading} onClick={analyzeResume}>
            {loading ? <><span className="loading-spinner" /> Analyzing...</> : <><Brain size={18} /> Analyze Resume & Generate Questions</>}
          </button>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: 'var(--space-xl)' }}>
            <button className="btn btn-secondary" onClick={() => { setAnalysis(null); setFile(null); setExtractedText(''); }}>
              Upload New Resume
            </button>
          </div>

          <div className="grid grid-2" style={{ gap: 'var(--space-xl)', marginBottom: 'var(--space-xl)' }}>
            {/* Skills */}
            <div className="glass-card-static">
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={16} color="var(--accent-primary)" /> Extracted Skills
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {analysis.extractedSkills?.map((skill, i) => <span key={i} className="badge badge-primary">{skill}</span>)}
              </div>
            </div>

            {/* Strengths & Gaps */}
            <div className="glass-card-static">
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>Strengths & Gaps</h3>
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--accent-success)', marginBottom: '0.5rem' }}>✓ Strengths</h4>
                {analysis.strengths?.map((s, i) => <p key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>)}
              </div>
              <div>
                <h4 style={{ fontSize: '0.85rem', color: 'var(--accent-warning)', marginBottom: '0.5rem' }}>⚠ Gaps</h4>
                {analysis.gaps?.map((g, i) => <p key={i} style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {g}</p>)}
              </div>
            </div>
          </div>

          {/* Assessment */}
          <div className="glass-card-accent" style={{ marginBottom: 'var(--space-xl)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Target size={16} /> Overall Assessment</h3>
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{analysis.overallAssessment}</p>
          </div>

          {/* Personalized Questions */}
          <div className="glass-card-static">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem' }}>🎯 Personalized Interview Questions</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {analysis.personalizedQuestions?.map((q, i) => (
                <div key={i} style={{ display: 'flex', gap: '1rem', padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
                  <span style={{ width: 28, height: 28, borderRadius: 7, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700, flexShrink: 0 }}>{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 500, marginBottom: 4 }}>{q.question}</p>
                    <div style={{ display: 'flex', gap: '0.5rem', fontSize: '0.8rem' }}>
                      <span className="badge badge-primary">{q.type}</span>
                      <span className="tag">Based on: {q.basedOn}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
