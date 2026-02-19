'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Shield, Activity, Eye, Gauge } from 'lucide-react';

/**
 * BodyLanguageWarning — Visual overlay for body language warnings during interviews.
 *
 * Renders:
 * - Real-time metrics panel (always visible when analyzing)
 * - Warning banner at level >= 1
 * - Critical siren overlay at level 3
 *
 * @param {{ warningLevel, metrics, bodyLanguageScore, isAnalyzing }} props
 */
export default function BodyLanguageWarning({ warningLevel, metrics, bodyLanguageScore, isAnalyzing }) {
  if (!isAnalyzing) return null;

  const statusConfig = {
    0: { label: 'Calm', color: '#10b981', icon: '✅', bg: 'rgba(16,185,129,0.1)' },
    1: { label: 'Mild Movement', color: '#f59e0b', icon: '⚠️', bg: 'rgba(245,158,11,0.1)' },
    2: { label: 'Excessive Movement', color: '#f97316', icon: '🔶', bg: 'rgba(249,115,22,0.15)' },
    3: { label: 'SHAKING DETECTED', color: '#ef4444', icon: '🚨', bg: 'rgba(239,68,68,0.15)' },
  };

  const status = statusConfig[warningLevel] || statusConfig[0];

  return (
    <>
      {/* Real-time Metrics Bar */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          padding: '0.5rem 0.75rem',
          background: status.bg,
          border: `1px solid ${status.color}30`,
          borderRadius: 10,
          fontSize: '0.72rem',
          marginBottom: '0.5rem',
        }}
      >
        {/* Status indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 700, color: status.color }}>
          <motion.div
            animate={warningLevel >= 2 ? { scale: [1, 1.3, 1] } : {}}
            transition={{ repeat: Infinity, duration: 0.6 }}
          >
            {status.icon}
          </motion.div>
          {status.label}
        </div>

        <div style={{ width: 1, height: 16, background: 'var(--border-subtle)' }} />

        {/* Motion gauge */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)' }}>
          <Activity size={12} />
          <span>Motion: <b style={{ color: metrics.motionScore > 40 ? '#ef4444' : metrics.motionScore > 20 ? '#f59e0b' : '#10b981' }}>{metrics.motionScore}%</b></span>
        </div>

        {/* Stillness */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-secondary)' }}>
          <Shield size={12} />
          <span>Still: <b style={{ color: metrics.stillnessPercent > 70 ? '#10b981' : '#f59e0b' }}>{metrics.stillnessPercent}%</b></span>
        </div>

        {/* Shake count */}
        {metrics.shakeCount > 0 && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#ef4444', fontWeight: 600 }}>
            <AlertTriangle size={12} />
            {metrics.shakeCount} shake{metrics.shakeCount !== 1 ? 's' : ''}
          </div>
        )}

        {/* Body Language Score */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
          <Gauge size={12} style={{ color: bodyLanguageScore >= 70 ? '#10b981' : bodyLanguageScore >= 40 ? '#f59e0b' : '#ef4444' }} />
          <span style={{ fontWeight: 700, color: bodyLanguageScore >= 70 ? '#10b981' : bodyLanguageScore >= 40 ? '#f59e0b' : '#ef4444' }}>
            {bodyLanguageScore}/100
          </span>
        </div>
      </motion.div>

      {/* Warning Banner (level 2+) */}
      <AnimatePresence>
        {warningLevel >= 2 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
              padding: '0.6rem 1rem',
              background: warningLevel === 3
                ? 'linear-gradient(135deg, rgba(239,68,68,0.25), rgba(220,38,38,0.2))'
                : 'linear-gradient(135deg, rgba(249,115,22,0.2), rgba(245,158,11,0.15))',
              border: `1px solid ${warningLevel === 3 ? 'rgba(239,68,68,0.4)' : 'rgba(249,115,22,0.3)'}`,
              borderRadius: 10,
              marginBottom: '0.5rem',
              textAlign: 'center',
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {/* Animated pulse background for critical */}
            {warningLevel === 3 && (
              <motion.div
                animate={{ opacity: [0.1, 0.3, 0.1] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                style={{
                  position: 'absolute', inset: 0,
                  background: 'radial-gradient(circle, rgba(239,68,68,0.3) 0%, transparent 70%)',
                }}
              />
            )}

            <div style={{ position: 'relative', zIndex: 1 }}>
              <motion.div
                animate={warningLevel === 3 ? { x: [-2, 2, -2, 0] } : {}}
                transition={{ repeat: Infinity, duration: 0.3 }}
                style={{ fontSize: '0.85rem', fontWeight: 700, color: warningLevel === 3 ? '#ef4444' : '#f97316' }}
              >
                {warningLevel === 3 ? '🚨 BODY SHAKING DETECTED — Stay Calm & Breathe' : '⚠️ Too Much Movement — Try To Stay Still'}
              </motion.div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                Take a deep breath. Place your hands on the desk. Maintain a steady posture.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Critical: Video border pulse */}
      <AnimatePresence>
        {warningLevel === 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: 'fixed',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 9999,
            }}
          >
            <motion.div
              animate={{ opacity: [0.05, 0.15, 0.05] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              style={{
                position: 'absolute',
                inset: 0,
                border: '4px solid #ef4444',
                borderRadius: 'var(--radius-lg)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
