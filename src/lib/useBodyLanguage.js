'use client';
import { useState, useRef, useCallback, useEffect } from 'react';
import { playSiren, stopSiren } from './siren';

/**
 * useBodyLanguage — Real-time body language analysis via webcam canvas diffing.
 *
 * Captures frames from a <video> element, computes pixel-level motion between
 * consecutive frames, and derives metrics like shaking, fidgeting, and stillness.
 *
 * @param {HTMLVideoElement|null} videoElement - The live webcam <video> DOM element
 * @param {boolean} enabled - Whether analysis should run
 * @returns {{ metrics, warningLevel, bodyLanguageScore, isAnalyzing, shakeEvents, resetMetrics }}
 */
export function useBodyLanguage(videoElement, enabled = true) {
  const canvasRef = useRef(null);
  const prevFrameRef = useRef(null);
  const animFrameRef = useRef(null);
  const intervalRef = useRef(null);
  const motionHistoryRef = useRef([]); // rolling window of motion deltas
  const shakeCountRef = useRef(0);
  const warningCooldownRef = useRef(0);
  const timelineRef = useRef([]); // per-minute breakdown
  const startTimeRef = useRef(null);
  const lastSirenTimeRef = useRef(0);

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [metrics, setMetrics] = useState({
    motionScore: 0,       // current frame motion 0-100
    avgMotion: 0,         // rolling average
    stillnessPercent: 100, // % of time below threshold
    shakeCount: 0,        // total body-shake episodes
    fidgetScore: 0,       // 0-100 fidget intensity
  });
  const [warningLevel, setWarningLevel] = useState(0); // 0=calm, 1=mild, 2=moderate, 3=critical
  const [shakeEvents, setShakeEvents] = useState([]);

  // Calculate body language score (higher = better, calmer)
  const bodyLanguageScore = Math.max(0, Math.min(100,
    Math.round(100 - metrics.avgMotion * 0.5 - metrics.shakeCount * 5 - metrics.fidgetScore * 0.3)
  ));

  // Compute pixel difference between two ImageData arrays
  const computeMotionDelta = useCallback((current, previous, width, height) => {
    let diffSum = 0;
    const len = width * height * 4; // RGBA
    const sampleStep = 4; // sample every 4th pixel for performance

    for (let i = 0; i < len; i += 4 * sampleStep) {
      const dr = Math.abs(current[i] - previous[i]);
      const dg = Math.abs(current[i + 1] - previous[i + 1]);
      const db = Math.abs(current[i + 2] - previous[i + 2]);
      diffSum += (dr + dg + db) / 3;
    }

    const sampledPixels = Math.floor(len / (4 * sampleStep));
    const avgDiff = diffSum / sampledPixels;
    // Normalize to 0-100 scale (avgDiff typically ranges 0-50 for shaking)
    return Math.min(100, (avgDiff / 40) * 100);
  }, []);

  // Main analysis loop
  const analyzeFrame = useCallback(() => {
    if (!videoElement || !enabled) return;
    if (videoElement.readyState < 2) return; // not ready

    // Lazy-create canvas
    if (!canvasRef.current) {
      canvasRef.current = document.createElement('canvas');
    }

    const canvas = canvasRef.current;
    const w = 160; // downscale for performance
    const h = 120;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(videoElement, 0, 0, w, h);
    const currentFrame = ctx.getImageData(0, 0, w, h).data;

    if (prevFrameRef.current) {
      const motionDelta = computeMotionDelta(currentFrame, prevFrameRef.current, w, h);
      const history = motionHistoryRef.current;
      history.push(motionDelta);
      if (history.length > 25) history.shift(); // keep last ~5 seconds (at ~5fps)

      // Rolling average
      const avgMotion = history.reduce((a, b) => a + b, 0) / history.length;

      // Stillness: % of recent frames with low motion
      const stillFrames = history.filter(d => d < 15).length;
      const stillnessPercent = Math.round((stillFrames / history.length) * 100);

      // Fidget score: sustained mid-level motion
      const fidgetFrames = history.filter(d => d > 10 && d < 40).length;
      const fidgetScore = Math.round((fidgetFrames / history.length) * 100);

      // Shake detection: sudden high motion
      const isShaking = motionDelta > 40;
      const recentHighMotion = history.slice(-3).filter(d => d > 35).length;

      if (isShaking && recentHighMotion >= 2) {
        // Sustained shaking (not just a one-off movement)
        if (warningCooldownRef.current <= 0) {
          shakeCountRef.current++;
          warningCooldownRef.current = 5; // cooldown: 5 frames before counting again
          setShakeEvents(prev => [...prev.slice(-9), {
            time: Date.now(),
            intensity: motionDelta,
          }]);
        }
      }
      if (warningCooldownRef.current > 0) warningCooldownRef.current--;

      // Determine warning level
      let newWarningLevel = 0;
      if (motionDelta > 65 || recentHighMotion >= 3) {
        newWarningLevel = 3; // CRITICAL
      } else if (motionDelta > 45 || avgMotion > 35) {
        newWarningLevel = 2; // MODERATE
      } else if (motionDelta > 25 || avgMotion > 20) {
        newWarningLevel = 1; // MILD
      }

      // Play siren when escalating (with cooldown to avoid spam)
      const now = Date.now();
      if (newWarningLevel >= 2 && now - lastSirenTimeRef.current > 3000) {
        playSiren(newWarningLevel);
        lastSirenTimeRef.current = now;
      } else if (newWarningLevel === 0) {
        stopSiren();
      }

      // Track per-minute timeline
      if (startTimeRef.current) {
        const elapsedMin = Math.floor((Date.now() - startTimeRef.current) / 60000);
        const timeline = timelineRef.current;
        if (!timeline[elapsedMin]) {
          timeline[elapsedMin] = { minute: elapsedMin, scores: [] };
        }
        timeline[elapsedMin].scores.push(motionDelta);
      }

      setWarningLevel(newWarningLevel);
      setMetrics({
        motionScore: Math.round(motionDelta),
        avgMotion: Math.round(avgMotion),
        stillnessPercent,
        shakeCount: shakeCountRef.current,
        fidgetScore,
      });
    }

    prevFrameRef.current = currentFrame;
  }, [videoElement, enabled, computeMotionDelta]);

  // Start / stop analysis loop
  useEffect(() => {
    if (enabled && videoElement) {
      setIsAnalyzing(true);
      startTimeRef.current = Date.now();
      // Run at ~5fps (every 200ms)
      intervalRef.current = setInterval(analyzeFrame, 200);
    } else {
      setIsAnalyzing(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      stopSiren();
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      stopSiren();
    };
  }, [enabled, videoElement, analyzeFrame]);

  // Reset all metrics
  const resetMetrics = useCallback(() => {
    motionHistoryRef.current = [];
    shakeCountRef.current = 0;
    warningCooldownRef.current = 0;
    timelineRef.current = [];
    prevFrameRef.current = null;
    startTimeRef.current = Date.now();
    setMetrics({ motionScore: 0, avgMotion: 0, stillnessPercent: 100, shakeCount: 0, fidgetScore: 0 });
    setWarningLevel(0);
    setShakeEvents([]);
    stopSiren();
  }, []);

  // Get final summary for saving to session
  const getSummary = useCallback(() => {
    const timeline = timelineRef.current.map(t => ({
      minute: t.minute,
      motionScore: Math.round(t.scores.reduce((a, b) => a + b, 0) / t.scores.length),
    }));

    return {
      avgMotionScore: metrics.avgMotion,
      shakeCount: shakeCountRef.current,
      fidgetScore: metrics.fidgetScore,
      stillnessPercent: metrics.stillnessPercent,
      warningCount: shakeEvents.length,
      bodyLanguageScore,
      timeline,
    };
  }, [metrics, shakeEvents, bodyLanguageScore]);

  return {
    metrics,
    warningLevel,
    bodyLanguageScore,
    isAnalyzing,
    shakeEvents,
    resetMetrics,
    getSummary,
  };
}
