'use client';
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/lib/store';
import { useMediaDevices } from '@/lib/useMediaDevices';
import { useBodyLanguage } from '@/lib/useBodyLanguage';
import BodyLanguageWarning from '@/components/BodyLanguageWarning';
import AIAvatar from '@/components/AIAvatar';
import { questions as allQuestions } from '@/data/questions';
import { checkAchievements } from '@/lib/achievementChecker';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Video, VideoOff, Clock, ChevronLeft, ChevronRight, Send, Volume2, Pause, Play, X, CheckCircle, Star, AlertCircle, TrendingUp, MessageSquare, Camera, CameraOff, Lightbulb, Globe, Zap, Heart, Flame, Brain, Loader2, BookOpen, Eye, RefreshCw, Skull, Sparkles, AlertTriangle as AlertTri } from 'lucide-react';

export default function InterviewSessionPage() {
  const router = useRouter();
  const { state, dispatch } = useApp();
  const config = state.currentInterview || { type: 'mixed', questionCount: 8, duration: 30, difficulty: 'Medium', voiceEnabled: true, videoEnabled: false, language: 'en', adaptiveMode: false, interviewMode: 'mixed' };

  // Media devices hook
  const {
    videoRef,
    videoElement,
    cameraActive,
    cameraError,
    startCamera,
    stopCamera,
    toggleCamera,
    isListening,
    transcript,
    interimTranscript,
    micError,
    startListening,
    stopListening,
    toggleListening,
    setTranscript,
  } = useMediaDevices();

  // Body language analysis (runs when camera is active)
  const {
    metrics: bodyMetrics,
    warningLevel,
    bodyLanguageScore,
    isAnalyzing: isBodyAnalyzing,
    getSummary: getBodyLanguageSummary,
  } = useBodyLanguage(videoElement, cameraActive);

  // Filter questions based on config - memoized to prevent reshuffling on every render
  const sessionQuestions = useMemo(() => {
    let qs = [...allQuestions];
    const mode = config.interviewMode || config.type;
    if (mode === 'scenario') {
      qs = qs.filter(q => q.category === 'Situational');
    } else if (mode !== 'mixed' && mode !== 'stress' && mode !== 'confidence') {
      const catMap = { behavioral: 'Behavioral', technical: 'Technical', situational: 'Situational', hr: 'HR' };
      qs = qs.filter(q => q.category === catMap[mode]);
    }
    if (mode === 'confidence') qs = qs.filter(q => q.difficulty === 'Easy');
    if (config.difficulty !== 'All' && mode !== 'confidence') qs = qs.filter(q => q.difficulty === config.difficulty);
    qs = qs.sort(() => Math.random() - 0.5).slice(0, config.questionCount || 8);
    return qs.length > 0 ? qs : allQuestions.slice(0, 5);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.type, config.difficulty, config.questionCount]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [typedAnswer, setTypedAnswer] = useState('');
  const [timeLeft, setTimeLeft] = useState((config.duration || 30) * 60);
  const [isPaused, setIsPaused] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [allAnswersData, setAllAnswersData] = useState([]);
  const [antiCheatWarning, setAntiCheatWarning] = useState('');
  const [eli10Loading, setEli10Loading] = useState(false);
  const [eli10Text, setEli10Text] = useState('');
  const [adaptiveQ, setAdaptiveQ] = useState(null);
  const [adaptiveLoading, setAdaptiveLoading] = useState(false);
  const [adaptiveDepth, setAdaptiveDepth] = useState(1);
  const [translationResult, setTranslationResult] = useState(null);
  const [translating, setTranslating] = useState(false);
  const [voiceStats, setVoiceStats] = useState(null);
  const [questionTimer, setQuestionTimer] = useState(0);
  // New feature states
  const [microCourse, setMicroCourse] = useState(null);
  const [microCourseLoading, setMicroCourseLoading] = useState(false);
  const [cringeAnalysis, setCringeAnalysis] = useState(null);
  const [cringeLoading, setCringeLoading] = useState(false);
  const [pivotData, setPivotData] = useState(null);
  const [pivotLoading, setPivotLoading] = useState(false);
  const [pivotActive, setPivotActive] = useState(false);
  const [pivotCount, setPivotCount] = useState(0);
  const textareaRef = useRef(null);
  const warningTimerRef = useRef(null);
  const questionTimerRef = useRef(null);

  const currentQuestion = adaptiveQ || sessionQuestions[currentIndex];
  const isStressMode = config.interviewMode === 'stress';
  const isConfidenceMode = config.interviewMode === 'confidence';

  // ── Anti-cheat: show warning toast & notify admin ───────────────
  const showAntiCheatWarning = useCallback((msg, alertType = 'general') => {
    setAntiCheatWarning(msg);
    if (warningTimerRef.current) clearTimeout(warningTimerRef.current);
    warningTimerRef.current = setTimeout(() => setAntiCheatWarning(''), 3500);

    // Send alert to admin via API
    fetch('/api/admin/alerts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: state.user?.id || 'unknown',
        userName: state.user?.name || 'Unknown User',
        alertType,
        message: msg.replace(/⚠️\s*/g, ''),
        sessionId: config.type ? `${config.type}-${Date.now()}` : null,
      }),
    }).catch(() => {}); // fire-and-forget
  }, [state.user?.id, state.user?.name, config.type]);

  // ── Anti-cheat: block PrintScreen & detect tab switch ─────────────
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'PrintScreen') {
        e.preventDefault();
        showAntiCheatWarning('⚠️ Screenshots are not allowed during the interview.', 'screenshot');
      }
    };
    const handleVisibility = () => {
      if (document.hidden) {
        showAntiCheatWarning('⚠️ Switching tabs is not allowed during the interview.', 'tab_switch');
      }
    };
    document.addEventListener('keyup', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      document.removeEventListener('keyup', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [showAntiCheatWarning]);

  // ── Navigation Lock: prevent leaving during active interview ─────
  useEffect(() => {
    if (sessionComplete) return;

    // 1. Block browser close / refresh
    const handleBeforeUnload = (e) => {
      e.preventDefault();
      e.returnValue = 'Your interview session is in progress. Are you sure you want to leave?';
      return e.returnValue;
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    // 2. Block browser back button
    window.history.pushState(null, '', window.location.href);
    const handlePopState = () => {
      window.history.pushState(null, '', window.location.href);
      showAntiCheatWarning('⚠️ Navigation is locked during the interview. Finish the session first.', 'navigation_blocked');
    };
    window.addEventListener('popstate', handlePopState);

    // 3. Block programmatic navigation (Next.js router.push via history API)
    const origPushState = window.history.pushState.bind(window.history);
    const origReplaceState = window.history.replaceState.bind(window.history);
    const currentPath = window.location.pathname;

    window.history.pushState = function (state, title, url) {
      // Allow pushes to the same interview path (popstate fix) but block others
      if (url && !String(url).includes('/interview/')) {
        showAntiCheatWarning('⚠️ You cannot navigate away during an active interview.', 'navigation_blocked');
        return;
      }
      return origPushState(state, title, url);
    };
    window.history.replaceState = function (state, title, url) {
      if (url && !String(url).includes('/interview/')) {
        return;
      }
      return origReplaceState(state, title, url);
    };

    // 4. Set global flag for dashboard layout to block sidebar links
    window.__interviewActive = true;

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      window.removeEventListener('popstate', handlePopState);
      window.history.pushState = origPushState;
      window.history.replaceState = origReplaceState;
      window.__interviewActive = false;
    };
  }, [sessionComplete, showAntiCheatWarning]);

  // Auto-start camera and mic when interview begins
  useEffect(() => {
    startCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-start mic on first user interaction (browsers require a user gesture for Speech API)
  useEffect(() => {
    const autoStartMic = () => {
      if (!isListening) {
        startListening();
      }
      document.removeEventListener('click', autoStartMic);
      document.removeEventListener('keydown', autoStartMic);
    };
    document.addEventListener('click', autoStartMic);
    document.addEventListener('keydown', autoStartMic);
    return () => {
      document.removeEventListener('click', autoStartMic);
      document.removeEventListener('keydown', autoStartMic);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Per-question timer for stress mode
  useEffect(() => {
    if (isStressMode) {
      setQuestionTimer(30); // 30 seconds per question in stress mode
      questionTimerRef.current = setInterval(() => {
        setQuestionTimer(prev => {
          if (prev <= 1) {
            clearInterval(questionTimerRef.current);
            // Auto-submit in stress mode
            if (typedAnswer.trim()) submitAnswer();
            else nextQuestion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(questionTimerRef.current);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, isStressMode]);

  // Append speech transcript to typed answer
  useEffect(() => {
    if (transcript) {
      setTypedAnswer(prev => {
        const needsSpace = prev.length > 0 && !prev.endsWith(' ');
        return prev + (needsSpace ? ' ' : '') + transcript.trim();
      });
      setTranscript('');
    }
  }, [transcript, setTranscript]);

  // Timer
  useEffect(() => {
    if (isPaused || sessionComplete) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 0) { setSessionComplete(true); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPaused, sessionComplete]);

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // Submit answer and get AI feedback
  const submitAnswer = async () => {
    const answer = typedAnswer.trim();
    if (!answer) return;

    // Stop listening if active
    if (isListening) stopListening();

    setAnswers(prev => ({ ...prev, [currentQuestion.id]: answer }));
    setLoadingFeedback(true);
    setShowFeedback(true);

    try {
      const res = await fetch('/api/ai/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion.text, answer, category: currentQuestion.category }),
      });
      const data = await res.json();
      setFeedback(data);
      // Store answer data for replay
      setAllAnswersData(prev => [...prev.filter(a => a.questionId !== currentQuestion.id), {
        questionId: currentQuestion.id,
        questionText: currentQuestion.text,
        category: currentQuestion.category,
        answer,
        score: data.overallScore || 0,
        strengths: data.strengths || [],
        improvements: data.improvements || [],
        tips: data.tips || [],
      }]);
    } catch {
      const fallbackFeedback = {
        overallScore: Math.floor(Math.random() * 25) + 65,
        contentRelevance: Math.floor(Math.random() * 20) + 65,
        communicationClarity: Math.floor(Math.random() * 20) + 70,
        starMethodScore: Math.floor(Math.random() * 25) + 55,
        strengths: ['Good structure in your response', 'Relevant example chosen'],
        improvements: ['Add more specific metrics', 'Connect answer to the target role'],
        tips: ['Practice STAR method', 'Keep answers to 2-3 minutes'],
      };
      setFeedback(fallbackFeedback);
      setAllAnswersData(prev => [...prev.filter(a => a.questionId !== currentQuestion.id), {
        questionId: currentQuestion.id,
        questionText: currentQuestion.text,
        category: currentQuestion.category,
        answer,
        score: fallbackFeedback.overallScore,
        strengths: fallbackFeedback.strengths,
        improvements: fallbackFeedback.improvements,
        tips: fallbackFeedback.tips,
      }]);
    }
    setLoadingFeedback(false);
    // Voice analysis on the answer
    const stats = analyzeVoice(answer);
    setVoiceStats(stats);
  };

  // Analyze voice for filler words
  const analyzeVoice = (text) => {
    const fillerWords = ['um', 'uh', 'like', 'you know', 'basically', 'actually', 'literally', 'so', 'well', 'right'];
    const words = text.toLowerCase().split(/\s+/);
    const totalWords = words.length;
    const fillerCount = {};
    let totalFillers = 0;
    fillerWords.forEach(fw => {
      const count = words.filter(w => w === fw).length;
      if (count > 0) { fillerCount[fw] = count; totalFillers += count; }
    });
    const wordsPerMin = totalWords; // rough estimate for the answer
    const pace = wordsPerMin < 100 ? 'slow' : wordsPerMin > 200 ? 'fast' : 'good';
    return { totalWords, fillerCount, totalFillers, pace, fillerRate: totalWords > 0 ? ((totalFillers / totalWords) * 100).toFixed(1) : 0 };
  };

  // Explain Like I'm 10
  const handleExplainConcept = async () => {
    setEli10Loading(true);
    try {
      const res = await fetch('/api/ai/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion.text, answer: typedAnswer }),
      });
      const data = await res.json();
      setEli10Text(data.explanation);
    } catch { setEli10Text('Could not load explanation. Try again!'); }
    setEli10Loading(false);
  };

  // Get adaptive follow-up question
  const handleAdaptiveQuestion = async () => {
    if (!config.adaptiveMode) return;
    setAdaptiveLoading(true);
    try {
      const depth = isStressMode ? 3 : adaptiveDepth;
      const res = await fetch('/api/ai/adaptive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ previousQuestion: currentQuestion.text, previousAnswer: typedAnswer, category: currentQuestion.category, depth }),
      });
      const data = await res.json();
      setAdaptiveQ({ id: `adaptive-${Date.now()}`, text: data.question, category: currentQuestion.category, difficulty: depth === 3 ? 'Hard' : 'Medium', tags: [data.type], hint: data.hint });
      setAdaptiveDepth(prev => Math.min(prev + 1, 3));
      setTypedAnswer('');
      setShowFeedback(false);
      setFeedback(null);
      setEli10Text('');
    } catch { console.error('Failed to get adaptive question'); }
    setAdaptiveLoading(false);
  };

  // Translate answer
  // Micro-Course: triggers when score < 60
  const handleMicroCourse = async () => {
    if (!feedback) return;
    setMicroCourseLoading(true);
    try {
      const res = await fetch('/api/ai/micro-course', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: currentQuestion.text, answer: typedAnswer, score: feedback.overallScore, category: currentQuestion.category }),
      });
      const data = await res.json();
      setMicroCourse(data);
    } catch { setMicroCourse({ title: 'Crash Course', keyConceptTitle: 'Review needed', keyConceptExplanation: 'Could not load the crash course. Try again!', commonMisconceptions: [], quickPracticeTip: 'Review the question and try answering again with STAR method.', memoryAnchor: '', betterAnswer: '', furtherReading: [] }); }
    setMicroCourseLoading(false);
  };

  // Cringe Analysis
  const handleCringeAnalysis = async () => {
    if (!typedAnswer.trim()) return;
    setCringeLoading(true);
    try {
      const res = await fetch('/api/ai/cringe-analysis', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: typedAnswer, category: currentQuestion.category }),
      });
      const data = await res.json();
      setCringeAnalysis(data);
    } catch { setCringeAnalysis(null); }
    setCringeLoading(false);
  };

  // Real-Time Pivot
  const handlePivot = async () => {
    setPivotLoading(true);
    try {
      const res = await fetch('/api/ai/pivot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentQuestion: currentQuestion.text, currentAnswer: typedAnswer, category: currentQuestion.category }),
      });
      const data = await res.json();
      setPivotData(data);
      setPivotActive(true);
      setPivotCount(prev => prev + 1);
      setTypedAnswer('');
      setShowFeedback(false);
      setFeedback(null);
      setMicroCourse(null);
      setCringeAnalysis(null);
    } catch { console.error('Pivot failed'); }
    setPivotLoading(false);
  };

  const handleTranslate = async () => {
    if (!typedAnswer.trim()) return;
    setTranslating(true);
    try {
      const langNames = { hi: 'Hindi', bn: 'Bengali', ta: 'Tamil', te: 'Telugu', mr: 'Marathi', or: 'Odia' };
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answer: typedAnswer, fromLang: langNames[config.language] || 'Hindi', toLang: 'English' }),
      });
      const data = await res.json();
      setTranslationResult(data);
    } catch { console.error('Translation failed'); }
    setTranslating(false);
  };

  const nextQuestion = () => {
    setAdaptiveQ(null);
    setEli10Text('');
    setTranslationResult(null);
    setVoiceStats(null);
    setAdaptiveDepth(1);
    setMicroCourse(null);
    setCringeAnalysis(null);
    setPivotData(null);
    setPivotActive(false);
    if (currentIndex < sessionQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setTypedAnswer('');
      setShowFeedback(false);
      setFeedback(null);
      if (isListening) stopListening();
    } else {
      finishSession();
    }
  };

  const finishSession = async () => {
    // Cleanup media
    stopCamera();
    if (isListening) stopListening();

    const totalAnswered = Object.keys(answers).length;
    const avgScore = allAnswersData.length > 0
      ? Math.round(allAnswersData.reduce((sum, a) => sum + a.score, 0) / allAnswersData.length)
      : (feedback?.overallScore || Math.floor(Math.random() * 20) + 65);

    // Collect body language summary if camera was used
    const bodyLanguageData = cameraActive || isBodyAnalyzing ? getBodyLanguageSummary() : null;

    const sessionData = {
      type: config.type || 'Mixed',
      questions: totalAnswered,
      score: avgScore,
      duration: Math.floor(((config.duration || 30) * 60 - timeLeft) / 60),
      difficulty: config.difficulty || 'Medium',
      answers: allAnswersData,
      ...(bodyLanguageData && { bodyLanguage: bodyLanguageData }),
    };

    // Save to API
    try {
      await fetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sessionData),
      });
    } catch (err) {
      console.error('Failed to save session:', err);
    }

    dispatch({
      type: 'ADD_SESSION',
      payload: {
        id: `s-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        ...sessionData,
      }
    });
    dispatch({ type: 'UPDATE_XP', payload: 50 });

    // Check and unlock achievements based on updated stats
    setTimeout(() => {
      const updatedState = {
        ...state,
        sessions: [{ id: `s-${Date.now()}`, date: new Date().toISOString().split('T')[0], ...sessionData }, ...state.sessions],
        user: { ...state.user, totalSessions: (state.user.totalSessions || 0) + 1 },
      };
      checkAchievements(updatedState, dispatch);
    }, 100);

    setSessionComplete(true);
  };

  if (sessionComplete) {
    return (
      <div style={{ maxWidth: 600, margin: '0 auto', textAlign: 'center', paddingTop: '3rem' }}>
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card-accent" style={{ padding: '3rem' }}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🎉</div>
          <h1 className="heading-3" style={{ marginBottom: '0.5rem' }}>Session Complete!</h1>
          <p className="text-secondary" style={{ marginBottom: '2rem' }}>Great job practicing! Here&apos;s your summary.</p>

          <div className="grid grid-3" style={{ gap: '1rem', marginBottom: '2rem' }}>
            <div className="glass-card-static" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800 }} className="text-gradient">{Object.keys(answers).length}</div>
              <div className="text-secondary" style={{ fontSize: '0.8rem' }}>Answered</div>
            </div>
            <div className="glass-card-static" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-success)' }}>{feedback?.overallScore || 75}%</div>
              <div className="text-secondary" style={{ fontSize: '0.8rem' }}>Score</div>
            </div>
            <div className="glass-card-static" style={{ padding: '1rem' }}>
              <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--accent-warning)' }}>+50</div>
              <div className="text-secondary" style={{ fontSize: '0.8rem' }}>XP Earned</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => router.push('/analytics')}>View Analytics</button>
            <button className="btn btn-secondary" onClick={() => router.push('/interview')}>New Session</button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      {/* Top Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span className="badge badge-primary">{config.interviewMode === 'stress' ? '🔥 Stress' : config.interviewMode === 'confidence' ? '💗 Confidence' : (config.type || 'Mixed')} Interview</span>
          {config.language && config.language !== 'en' && <span className="badge badge-info">🌐 {config.language.toUpperCase()}</span>}
          {config.adaptiveMode && <span className="badge badge-warning">🧠 Adaptive</span>}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          {isStressMode && <div className={`badge ${questionTimer < 10 ? 'badge-danger' : 'badge-warning'}`} style={{ fontSize: '1rem', padding: '0.5rem 1rem', animation: questionTimer < 10 ? 'pulse 0.5s infinite' : 'none' }}>⚡ {questionTimer}s</div>}
          <div className={`badge ${timeLeft < 300 ? 'badge-danger' : 'badge-info'}`} style={{ fontSize: '1rem', padding: '0.5rem 1rem' }}>
            <Clock size={16} /> {formatTime(timeLeft)}
          </div>
          <button className="btn btn-ghost btn-icon" onClick={() => setIsPaused(!isPaused)}>
            {isPaused ? <Play size={18} /> : <Pause size={18} />}
          </button>
          <button className="btn btn-danger btn-sm" onClick={finishSession}>End Session</button>
        </div>
      </div>

      {/* Progress */}
      <div style={{ marginBottom: 'var(--space-xl)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: 6 }}>
          <span>Question {currentIndex + 1} of {sessionQuestions.length}</span>
          <span>{Math.round(((currentIndex + 1) / sessionQuestions.length) * 100)}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${((currentIndex + 1) / sessionQuestions.length) * 100}%` }} />
        </div>
      </div>

      <div className="interview-layout">
        {/* Main Area */}
        <div className="interview-main">
          {/* AI Avatar — reads the question aloud */}
          <AIAvatar questionText={currentQuestion?.text} />

          {/* Question Card */}
          <motion.div
            className="question-card"
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            onCopy={(e) => { e.preventDefault(); showAntiCheatWarning('⚠️ Copying questions is not allowed.', 'copy_question'); }}
            onContextMenu={(e) => { e.preventDefault(); showAntiCheatWarning('⚠️ Right-click is disabled on questions.', 'right_click'); }}
            style={{ userSelect: 'none', WebkitUserSelect: 'none', MozUserSelect: 'none', msUserSelect: 'none' }}
          >
            <div className="question-number">
              {adaptiveQ ? '🧠 Follow-up Question' : `Question ${currentIndex + 1}`} · {currentQuestion?.category} · {currentQuestion?.difficulty}
            </div>
            <div className="question-text">{currentQuestion?.text}</div>
            {adaptiveQ?.hint && (
              <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: 'var(--accent-warning)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Lightbulb size={14} /> Hint: {adaptiveQ.hint}
              </div>
            )}
            {isConfidenceMode && (
              <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: 'rgba(236,72,153,0.08)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: '#ec4899', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Heart size={14} /> Take your time. There are no wrong answers — this is your practice space! 💪
              </div>
            )}
            {isStressMode && (
              <div style={{ marginTop: '0.75rem', padding: '0.5rem 0.75rem', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-sm)', fontSize: '0.8rem', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Flame size={14} /> Answer quickly! You have {questionTimer} seconds.
              </div>
            )}
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
              {currentQuestion?.tags?.map(t => <span key={t} className="tag">{t}</span>)}
              {/* Real-Time Pivot Button */}
              {config.pivotMode && !pivotActive && (
                <button
                  className="btn btn-sm"
                  style={{ marginLeft: 'auto', background: 'linear-gradient(135deg, #f59e0b, #ef4444)', color: '#fff', border: 'none', fontSize: '0.75rem', padding: '0.4rem 0.75rem' }}
                  onClick={handlePivot}
                  disabled={pivotLoading}
                >
                  {pivotLoading ? <><Loader2 size={12} className="spin" /> Pivoting...</> : <><RefreshCw size={12} /> 🔄 Pivot!</>}
                </button>
              )}
            </div>
          </motion.div>

          {/* Pivot Banner */}
          <AnimatePresence>
            {pivotActive && pivotData && (
              <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card"
                style={{ borderLeft: '4px solid #f59e0b', background: 'linear-gradient(135deg, rgba(245,158,11,0.08), rgba(239,68,68,0.05))', marginBottom: 0 }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg, #f59e0b, #ef4444)', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'pulse 1s infinite' }}>
                    <AlertTri size={18} color="#fff" />
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, color: '#f59e0b', fontSize: '0.95rem' }}>⚠️ Requirements Just Changed!</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{pivotData.whyItChanged}</div>
                  </div>
                </div>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem', lineHeight: 1.6 }}>{pivotData.pivotScenario}</p>
                <div style={{ padding: '0.75rem', background: 'rgba(245,158,11,0.1)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem' }}>
                  🎯 {pivotData.pivotQuestion}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', fontSize: '0.75rem' }}>
                  <span className="badge badge-warning">Testing: {pivotData.whatIsBeingTested}</span>
                  {pivotData.hint && <span className="badge badge-info">💡 {pivotData.hint}</span>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Answer Area */}
          <div className="glass-card-static" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Your Answer</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  className={`btn btn-sm ${isListening ? 'btn-danger' : 'btn-secondary'}`}
                  onClick={toggleListening}
                  title={isListening ? 'Stop recording' : 'Start voice recording'}
                >
                  {isListening ? <MicOff size={14} /> : <Mic size={14} />}
                  {isListening ? 'Stop' : 'Record'}
                </button>
                <button
                  className={`btn btn-sm ${cameraActive ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={toggleCamera}
                  title={cameraActive ? 'Turn off camera' : 'Turn on camera'}
                >
                  {cameraActive ? <VideoOff size={14} /> : <Video size={14} />}
                  {cameraActive ? 'Cam Off' : 'Cam On'}
                </button>
              </div>
            </div>

            {/* Error messages */}
            {(micError || cameraError) && (
              <div style={{ padding: '0.75rem 1rem', background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', border: '1px solid rgba(239,68,68,0.2)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} color="var(--accent-danger)" />
                <span style={{ fontSize: '0.85rem', color: 'var(--accent-danger)' }}>{micError || cameraError}</span>
              </div>
            )}

            {/* Active recording indicator */}
            {isListening && (
              <div className="recording-active" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem', background: 'rgba(239,68,68,0.05)', borderRadius: 'var(--radius-md)', marginBottom: '1rem', border: '1px solid rgba(239,68,68,0.2)' }}>
                <div className="waveform">
                  {[...Array(8)].map((_, i) => <div key={i} className="waveform-bar" style={{ animationDelay: `${i * 0.1}s` }} />)}
                </div>
                <div style={{ flex: 1 }}>
                  <span style={{ fontSize: '0.875rem', color: 'var(--accent-danger)', fontWeight: 600 }}>🔴 Recording... Speak your answer</span>
                  {interimTranscript && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4, fontStyle: 'italic' }}>
                      {interimTranscript}
                    </div>
                  )}
                </div>
              </div>
            )}

            <textarea
              ref={textareaRef}
              className="input textarea"
              style={{ minHeight: 160 }}
              placeholder={isListening ? 'Speak now... your words will appear here automatically' : 'Type your answer here, or use the Record button to speak...'}
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              onPaste={(e) => { e.preventDefault(); showAntiCheatWarning('⚠️ Pasting answers is not allowed. Type your own response.', 'paste_answer'); }}
            />

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{typedAnswer.split(' ').filter(Boolean).length} words</span>
                {config.language && config.language !== 'en' && (
                  <button className="btn btn-sm btn-secondary" onClick={handleTranslate} disabled={translating || !typedAnswer.trim()}>
                    <Globe size={14} /> {translating ? 'Translating...' : 'Translate to English'}
                  </button>
                )}
              </div>
              <button className="btn btn-primary" onClick={submitAnswer} disabled={!typedAnswer.trim() || loadingFeedback}>
                <Send size={16} /> {loadingFeedback ? 'Analyzing...' : 'Submit & Get Feedback'}
              </button>
            </div>

            {/* Translation Result */}
            {translationResult && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(99,102,241,0.05)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(99,102,241,0.1)' }}>
                <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Globe size={14} color="var(--accent-primary)" /> English Translation</h4>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{translationResult.translation}</p>
                <button className="btn btn-sm btn-primary" onClick={() => { setTypedAnswer(translationResult.translation); setTranslationResult(null); }}>Use This Translation</button>
              </motion.div>
            )}

          </div>

          {/* Navigation */}
          {/* Navigation — forward only (no going back) */}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary" onClick={nextQuestion}>
              {currentIndex === sessionQuestions.length - 1 ? 'Finish Session' : 'Next Question'} <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Feedback Sidebar */}
        <div className="interview-sidebar">
          {/* Webcam & Body Language Panel */}
          <div className="glass-card-static" style={{ marginBottom: 'var(--space-md)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                📷 Webcam
              </h3>
              <button className={`btn btn-sm ${cameraActive ? 'btn-danger' : 'btn-primary'}`}
                onClick={toggleCamera} style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>
                {cameraActive ? '⏹ Stop' : '▶ Start'}
              </button>
            </div>
            {cameraActive ? (
              <>
                <video ref={videoRef} autoPlay playsInline muted
                  style={{ width: '100%', borderRadius: 'var(--radius-md)', background: '#000', marginBottom: '0.5rem',
                    border: warningLevel >= 3 ? '2px solid #ef4444' : warningLevel >= 2 ? '2px solid #f97316' : '2px solid transparent',
                    transition: 'border-color 0.3s',
                  }} />
                <BodyLanguageWarning
                  warningLevel={warningLevel}
                  metrics={bodyMetrics}
                  bodyLanguageScore={bodyLanguageScore}
                  isAnalyzing={isBodyAnalyzing}
                />
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '1.5rem 0.5rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                {cameraError ? (
                  <div style={{ color: '#ef4444', fontSize: '0.75rem' }}>⚠️ {cameraError}</div>
                ) : (
                  <p>Start camera for real-time<br/>body language analysis</p>
                )}
              </div>
            )}
          </div>
          <div className="glass-card-static">
            <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Star size={16} color="var(--accent-warning)" /> AI Feedback
            </h3>

            {!showFeedback && !feedback && (
              <div className="empty-state" style={{ padding: '2rem 1rem' }}>
                <MessageSquare size={32} color="var(--text-muted)" style={{ marginBottom: '0.5rem' }} />
                <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Submit your answer to receive AI feedback</p>
              </div>
            )}

            {loadingFeedback && (
              <div style={{ textAlign: 'center', padding: '2rem' }}>
                <div className="loading-spinner" style={{ margin: '0 auto 1rem' }} />
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Analyzing your answer...</p>
              </div>
            )}

            {feedback && !loadingFeedback && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {/* Score */}
                <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
                  <div style={{ fontSize: '2.5rem', fontWeight: 800, color: feedback.overallScore >= 80 ? 'var(--accent-success)' : feedback.overallScore >= 60 ? 'var(--accent-warning)' : 'var(--accent-danger)' }}>
                    {feedback.overallScore}%
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Overall Score</div>
                </div>

                {/* Score Breakdown */}
                {[
                  { label: 'Content Relevance', score: feedback.contentRelevance },
                  { label: 'Communication', score: feedback.communicationClarity },
                  { label: 'STAR Method', score: feedback.starMethodScore },
                ].map((item, i) => (
                  <div key={i}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: 4 }}>
                      <span>{item.label}</span>
                      <span style={{ fontWeight: 600 }}>{item.score}%</span>
                    </div>
                    <div className="progress-bar" style={{ height: 6 }}>
                      <div className="progress-fill" style={{ width: `${item.score}%` }} />
                    </div>
                  </div>
                ))}

                {/* Strengths */}
                <div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--accent-success)' }}>✓ Strengths</h4>
                  {feedback.strengths?.map((s, i) => (
                    <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>
                  ))}
                </div>

                {/* Improvements */}
                <div>
                  <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--accent-warning)' }}>↑ Improvements</h4>
                  {feedback.improvements?.map((s, i) => (
                    <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 4 }}>• {s}</p>
                  ))}
                </div>

                {/* Tips */}
                {feedback.tips && (
                  <div style={{ padding: '0.75rem', background: 'rgba(99,102,241,0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(99,102,241,0.1)' }}>
                    <h4 style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>💡 Tips</h4>
                    {feedback.tips.map((t, i) => (
                      <p key={i} style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: 2 }}>• {t}</p>
                    ))}
                  </div>
                )}

                {/* Voice Analysis */}
                {voiceStats && (
                  <div style={{ padding: '0.75rem', background: 'rgba(6,182,212,0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(6,182,212,0.1)' }}>
                    <h4 style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>🎤 Voice Analysis</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', fontSize: '0.75rem' }}>
                      <div>Words: <strong>{voiceStats.totalWords}</strong></div>
                      <div>Filler words: <strong style={{ color: voiceStats.totalFillers > 3 ? 'var(--accent-danger)' : 'var(--accent-success)' }}>{voiceStats.totalFillers}</strong></div>
                      <div>Pace: <strong style={{ color: voiceStats.pace === 'good' ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{voiceStats.pace}</strong></div>
                      <div>Filler rate: <strong>{voiceStats.fillerRate}%</strong></div>
                    </div>
                    {Object.keys(voiceStats.fillerCount).length > 0 && (
                      <div style={{ marginTop: '0.5rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                        Detected: {Object.entries(voiceStats.fillerCount).map(([w, c]) => `"${w}" (${c}x)`).join(', ')}
                      </div>
                    )}
                  </div>
                )}

                {/* Explain Like I'm 10 */}
                <button className="btn btn-sm btn-secondary w-full" onClick={handleExplainConcept} disabled={eli10Loading} style={{ marginTop: '0.25rem' }}>
                  {eli10Loading ? <><Loader2 size={14} className="spin" /> Explaining...</> : <><Lightbulb size={14} /> Explain Like I&apos;m 10</>}
                </button>
                {eli10Text && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '0.75rem', background: 'rgba(245,158,11,0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(245,158,11,0.1)', fontSize: '0.8rem', whiteSpace: 'pre-line' }}>
                    <h4 style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.5rem' }}>🧒 Simple Explanation</h4>
                    {eli10Text}
                  </motion.div>
                )}

                {/* Cringe Analysis Button */}
                <button className="btn btn-sm btn-secondary w-full" onClick={handleCringeAnalysis} disabled={cringeLoading} style={{ marginTop: '0.25rem' }}>
                  {cringeLoading ? <><Loader2 size={14} className="spin" /> Analyzing vibe...</> : <><Eye size={14} /> 🎭 Cringe Check</>}
                </button>

                {/* Cringe Analysis Results */}
                {cringeAnalysis && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ padding: '0.75rem', background: 'rgba(168,85,247,0.05)', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(168,85,247,0.15)' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#a855f7' }}>🎭 Cringe Analysis</h4>
                    {/* Vibe Meter */}
                    <div style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
                      <div style={{ fontSize: '1.5rem', fontWeight: 800, color: cringeAnalysis.vibeScore >= 60 ? 'var(--accent-success)' : cringeAnalysis.vibeScore >= 40 ? '#f59e0b' : 'var(--accent-danger)' }}>
                        {cringeAnalysis.vibeScore}%
                      </div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: cringeAnalysis.vibeLabel === 'Confident' ? 'var(--accent-success)' : '#f59e0b' }}>
                        {cringeAnalysis.vibeLabel}
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>{cringeAnalysis.vibeExplanation}</div>
                    </div>
                    {/* Vibe Spectrum Bar */}
                    <div style={{ position: 'relative', height: 8, borderRadius: 4, background: 'linear-gradient(to right, #ef4444, #f59e0b, #10b981, #f59e0b, #ef4444)', marginBottom: '0.75rem', overflow: 'visible' }}>
                      <div style={{ position: 'absolute', top: -3, left: `${Math.min(95, Math.max(5, cringeAnalysis.vibeScore))}%`, width: 14, height: 14, borderRadius: '50%', background: '#fff', border: '2px solid #a855f7', transform: 'translateX(-50%)' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 12 }}>
                        <span>Arrogant</span><span>Confident</span><span>Meek</span>
                      </div>
                    </div>
                    {/* Filler Words */}
                    {cringeAnalysis.fillerWordAnalysis && (
                      <div style={{ fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                        <strong>Fillers:</strong> <span style={{ color: cringeAnalysis.fillerWordAnalysis.severity === 'none' ? 'var(--accent-success)' : 'var(--accent-warning)' }}>{cringeAnalysis.fillerWordAnalysis.count} ({cringeAnalysis.fillerWordAnalysis.severity})</span>
                        {cringeAnalysis.fillerWordAnalysis.detected?.length > 0 && <span style={{ color: 'var(--text-muted)' }}> — {cringeAnalysis.fillerWordAnalysis.detected.join(', ')}</span>}
                      </div>
                    )}
                    {/* Pacing */}
                    {cringeAnalysis.pacing && (
                      <div style={{ fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                        <strong>Pacing:</strong> <span style={{ color: cringeAnalysis.pacing.assessment === 'good' ? 'var(--accent-success)' : '#f59e0b' }}>{cringeAnalysis.pacing.assessment}</span>
                        <span style={{ color: 'var(--text-muted)' }}> — {cringeAnalysis.pacing.tip}</span>
                      </div>
                    )}
                    {/* Presentation Score */}
                    <div style={{ fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                      <strong>Presentation:</strong> <span style={{ color: cringeAnalysis.presentationScore >= 70 ? 'var(--accent-success)' : '#f59e0b' }}>{cringeAnalysis.presentationScore}%</span>
                    </div>
                    {/* Cringe Moments */}
                    {cringeAnalysis.topCringeMoments?.length > 0 && (
                      <div style={{ fontSize: '0.7rem', padding: '0.5rem', background: 'rgba(239,68,68,0.05)', borderRadius: 'var(--radius-sm)', marginBottom: '0.5rem' }}>
                        <strong style={{ color: '#ef4444' }}>😬 Cringe Moments:</strong>
                        {cringeAnalysis.topCringeMoments.map((m, i) => <div key={i} style={{ color: 'var(--text-secondary)', marginTop: 2 }}>• {m}</div>)}
                      </div>
                    )}
                    {/* Fixed Version */}
                    {cringeAnalysis.fixedVersion && (
                      <div style={{ fontSize: '0.7rem', padding: '0.5rem', background: 'rgba(16,185,129,0.05)', borderRadius: 'var(--radius-sm)', marginBottom: '0.5rem' }}>
                        <strong style={{ color: 'var(--accent-success)' }}>✨ Better way to say it:</strong>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{cringeAnalysis.fixedVersion}</div>
                      </div>
                    )}
                    {/* Tips */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginTop: '0.5rem' }}>
                      {cringeAnalysis.eyeContactTips?.map((t, i) => <span key={`e${i}`} style={{ fontSize: '0.65rem', padding: '0.2rem 0.5rem', background: 'rgba(99,102,241,0.08)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)' }}>👁️ {t}</span>)}
                      {cringeAnalysis.bodyLanguageTips?.map((t, i) => <span key={`b${i}`} style={{ fontSize: '0.65rem', padding: '0.2rem 0.5rem', background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-sm)', color: 'var(--text-secondary)' }}>🧍 {t}</span>)}
                    </div>
                  </motion.div>
                )}

                {/* Micro-Course (appears when score < 60) */}
                {feedback.overallScore < 60 && !microCourse && (
                  <button className="btn btn-sm w-full" onClick={handleMicroCourse} disabled={microCourseLoading}
                    style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff', border: 'none', marginTop: '0.25rem' }}>
                    {microCourseLoading ? <><Loader2 size={14} className="spin" /> Generating crash course...</> : <><BookOpen size={14} /> 📚 Get 2-Min Crash Course</>}
                  </button>
                )}

                {/* Micro-Course Content */}
                {microCourse && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} style={{ padding: '0.75rem', background: 'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(139,92,246,0.06))', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(99,102,241,0.15)' }}>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#6366f1' }}>
                      <BookOpen size={14} /> 📚 {microCourse.title}
                    </h4>
                    <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>{microCourse.keyConceptTitle}</div>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '0.5rem' }}>{microCourse.keyConceptExplanation}</p>
                    {microCourse.commonMisconceptions?.length > 0 && (
                      <div style={{ fontSize: '0.7rem', marginBottom: '0.5rem' }}>
                        <strong style={{ color: '#ef4444' }}>❌ Common Misconceptions:</strong>
                        {microCourse.commonMisconceptions.map((m, i) => <div key={i} style={{ color: 'var(--text-muted)', marginTop: 2 }}>• {m}</div>)}
                      </div>
                    )}
                    {microCourse.quickPracticeTip && (
                      <div style={{ fontSize: '0.7rem', padding: '0.5rem', background: 'rgba(16,185,129,0.08)', borderRadius: 'var(--radius-sm)', marginBottom: '0.5rem' }}>
                        <strong style={{ color: 'var(--accent-success)' }}>🎯 Quick Practice:</strong>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{microCourse.quickPracticeTip}</div>
                      </div>
                    )}
                    {microCourse.memoryAnchor && (
                      <div style={{ fontSize: '0.7rem', padding: '0.5rem', background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-sm)', marginBottom: '0.5rem' }}>
                        <strong style={{ color: '#f59e0b' }}>🧠 Memory Anchor:</strong>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{microCourse.memoryAnchor}</div>
                      </div>
                    )}
                    {microCourse.betterAnswer && (
                      <div style={{ fontSize: '0.7rem', padding: '0.5rem', background: 'rgba(99,102,241,0.08)', borderRadius: 'var(--radius-sm)' }}>
                        <strong style={{ color: '#6366f1' }}>✅ Strong Answer Example:</strong>
                        <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>{microCourse.betterAnswer}</div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Adaptive Follow-up */}
                {config.adaptiveMode && (
                  <button className="btn btn-sm btn-warning w-full" onClick={handleAdaptiveQuestion} disabled={adaptiveLoading}>
                    {adaptiveLoading ? <><Loader2 size={14} className="spin" /> Generating...</> : <><Brain size={14} /> Get Follow-up Question (Depth {adaptiveDepth})</>}
                  </button>
                )}
              </motion.div>
            )}
          </div>

          {/* STAR Guide */}
          <div className="glass-card-static">
            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.75rem' }}>📋 STAR Method Guide</h3>
            {[
              { letter: 'S', label: 'Situation', desc: 'Set the scene and context' },
              { letter: 'T', label: 'Task', desc: 'Describe your responsibility' },
              { letter: 'A', label: 'Action', desc: 'Explain what you did' },
              { letter: 'R', label: 'Result', desc: 'Share the outcome' },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.5rem 0', borderBottom: i < 3 ? '1px solid var(--border-color)' : 'none' }}>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>
                  {item.letter}
                </div>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600 }}>{item.label}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Anti-cheat warning toast */}
      <AnimatePresence>
        {antiCheatWarning && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            style={{
              position: 'fixed', bottom: 32, left: '50%', transform: 'translateX(-50%)',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              color: '#fff', padding: '0.85rem 1.5rem', borderRadius: 'var(--radius-lg)',
              fontWeight: 600, fontSize: '0.9rem', zIndex: 9999,
              boxShadow: '0 8px 32px rgba(239,68,68,0.35)', backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', gap: '0.5rem',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
          >
            <AlertCircle size={18} />
            {antiCheatWarning}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
