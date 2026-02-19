'use client';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * AIAvatar — Animated AI interviewer avatar that reads questions aloud via TTS.
 *
 * Features:
 * - Animated avatar face with speaking animation
 * - Web Speech Synthesis API for text-to-speech
 * - Auto-reads question on mount or when text changes
 * - Visual speaking indicator (mouth animation, sound waves)
 *
 * @param {{ questionText: string, onSpeakEnd?: () => void, autoSpeak?: boolean }} props
 */
export default function AIAvatar({ questionText, onSpeakEnd, autoSpeak = true }) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const utteranceRef = useRef(null);
  const prevQuestionRef = useRef('');

  // Stop any ongoing speech
  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  }, []);

  // Speak the given text
  const speak = useCallback((text) => {
    if (typeof window === 'undefined' || !window.speechSynthesis || !text) return;

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95; // Slightly slower for clarity
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Try to find a good English voice
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v =>
      v.name.includes('Google') && v.lang.startsWith('en')
    ) || voices.find(v =>
      v.lang.startsWith('en') && v.name.includes('Female')
    ) || voices.find(v =>
      v.lang.startsWith('en')
    );
    if (preferred) utterance.voice = preferred;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      onSpeakEnd?.();
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [onSpeakEnd]);

  // Toggle pause/resume
  const togglePause = useCallback(() => {
    if (!window.speechSynthesis) return;
    if (window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else if (window.speechSynthesis.speaking) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  }, []);

  const [userHasInteracted, setUserHasInteracted] = useState(false);
  const pendingTextRef = useRef(null);

  // Auto-speak when question changes
  useEffect(() => {
    if (autoSpeak && questionText && questionText !== prevQuestionRef.current) {
      prevQuestionRef.current = questionText;
      if (userHasInteracted) {
        // User already interacted — speak immediately
        const timer = setTimeout(() => speak(questionText), 400);
        return () => clearTimeout(timer);
      } else {
        // Queue it for when user first interacts
        pendingTextRef.current = questionText;
      }
    }
  }, [questionText, autoSpeak, speak, userHasInteracted]);

  // Listen for first user interaction to unlock speech
  useEffect(() => {
    const unlock = () => {
      setUserHasInteracted(true);
      // Speak the queued question
      if (pendingTextRef.current) {
        setTimeout(() => speak(pendingTextRef.current), 300);
        pendingTextRef.current = null;
      }
      document.removeEventListener('click', unlock);
      document.removeEventListener('keydown', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    document.addEventListener('click', unlock);
    document.addEventListener('keydown', unlock);
    document.addEventListener('touchstart', unlock);
    return () => {
      document.removeEventListener('click', unlock);
      document.removeEventListener('keydown', unlock);
      document.removeEventListener('touchstart', unlock);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Load voices (some browsers load them async)
  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices();
    }
    return () => stopSpeaking();
  }, [stopSpeaking]);

  // Sound wave bars for speaking animation
  const SoundWaves = () => (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 16 }}>
      {[0, 1, 2, 3, 4].map(i => (
        <motion.div
          key={i}
          animate={isSpeaking && !isPaused ? {
            height: [4, 12 + Math.random() * 8, 4],
          } : { height: 4 }}
          transition={{
            repeat: Infinity,
            duration: 0.4 + i * 0.1,
            ease: 'easeInOut',
          }}
          style={{
            width: 3,
            borderRadius: 2,
            background: isSpeaking ? 'var(--accent-primary)' : 'var(--text-muted)',
          }}
        />
      ))}
    </div>
  );

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '0.75rem',
      padding: '0.6rem 0.85rem',
      background: isSpeaking
        ? 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))'
        : 'var(--bg-glass)',
      border: `1px solid ${isSpeaking ? 'rgba(99,102,241,0.25)' : 'var(--border-subtle)'}`,
      borderRadius: 14,
      transition: 'all 0.3s ease',
      marginBottom: '0.75rem',
    }}>
      {/* Avatar face */}
      <motion.div
        animate={isSpeaking && !isPaused ? { scale: [1, 1.05, 1] } : {}}
        transition={{ repeat: Infinity, duration: 1.5 }}
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          position: 'relative',
          boxShadow: isSpeaking ? '0 0 20px rgba(99,102,241,0.3)' : 'none',
        }}
      >
        {/* Face */}
        <div style={{ position: 'relative', width: 28, height: 28 }}>
          {/* Eyes */}
          <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 2px', marginTop: 4 }}>
            <motion.div
              animate={isSpeaking ? { scaleY: [1, 0.2, 1] } : {}}
              transition={{ repeat: Infinity, duration: 3, delay: 0 }}
              style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }}
            />
            <motion.div
              animate={isSpeaking ? { scaleY: [1, 0.2, 1] } : {}}
              transition={{ repeat: Infinity, duration: 3, delay: 0.1 }}
              style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff' }}
            />
          </div>
          {/* Mouth */}
          <AnimatePresence mode="wait">
            {isSpeaking && !isPaused ? (
              <motion.div
                key="speaking"
                animate={{
                  height: [4, 8, 4, 6, 4],
                  width: [10, 12, 8, 14, 10],
                }}
                transition={{ repeat: Infinity, duration: 0.5 }}
                style={{
                  background: '#fff',
                  borderRadius: 6,
                  margin: '4px auto 0',
                }}
              />
            ) : (
              <motion.div
                key="idle"
                style={{
                  width: 10,
                  height: 4,
                  background: '#fff',
                  borderRadius: 4,
                  margin: '6px auto 0',
                  opacity: 0.7,
                }}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Speaking ring */}
        {isSpeaking && (
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.2 }}
            style={{
              position: 'absolute',
              inset: -4,
              borderRadius: '50%',
              border: '2px solid rgba(99,102,241,0.4)',
            }}
          />
        )}
      </motion.div>

      {/* Label + status */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          fontSize: '0.8rem',
          fontWeight: 700,
          color: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
        }}>
          🤖 AI Interviewer
          {isSpeaking && <SoundWaves />}
        </div>
        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 1 }}>
          {isSpeaking ? (isPaused ? '⏸ Paused' : '🔊 Reading question...') : '✓ Ready for your answer'}
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '0.35rem' }}>
        {isSpeaking && (
          <button
            onClick={togglePause}
            style={{
              width: 30, height: 30, borderRadius: 8,
              background: 'rgba(99,102,241,0.1)',
              border: '1px solid rgba(99,102,241,0.2)',
              color: 'var(--accent-primary)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem',
            }}
            title={isPaused ? 'Resume' : 'Pause'}
          >
            {isPaused ? '▶' : '⏸'}
          </button>
        )}
        <button
          onClick={() => isSpeaking ? stopSpeaking() : speak(questionText)}
          style={{
            width: 30, height: 30, borderRadius: 8,
            background: isSpeaking ? 'rgba(239,68,68,0.1)' : 'rgba(99,102,241,0.1)',
            border: `1px solid ${isSpeaking ? 'rgba(239,68,68,0.2)' : 'rgba(99,102,241,0.2)'}`,
            color: isSpeaking ? '#ef4444' : 'var(--accent-primary)',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.75rem',
          }}
          title={isSpeaking ? 'Stop' : 'Read aloud'}
        >
          {isSpeaking ? '⏹' : '🔊'}
        </button>
      </div>
    </div>
  );
}
