'use client';

/**
 * Siren Audio Utility — Web Audio API
 * Generates escalating warning tones for body language alerts.
 * Level 1: Soft double-beep (gentle reminder)
 * Level 2: Medium-pitch pulsing tone
 * Level 3: Full siren oscillation (urgent)
 */

let audioCtx = null;
let activeOscillator = null;
let activeGain = null;
let sirenInterval = null;

function getAudioContext() {
  if (!audioCtx && typeof window !== 'undefined') {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

// Stop any currently playing siren
export function stopSiren() {
  if (activeOscillator) {
    try { activeOscillator.stop(); } catch {}
    activeOscillator = null;
  }
  if (activeGain) {
    activeGain.disconnect();
    activeGain = null;
  }
  if (sirenInterval) {
    clearInterval(sirenInterval);
    sirenInterval = null;
  }
}

// Play a short beep
function playBeep(ctx, frequency, duration, volume = 0.6) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = frequency;
  osc.type = 'sine';
  gain.gain.value = volume;
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
  osc.start(ctx.currentTime);
  osc.stop(ctx.currentTime + duration);
}

// Level 1: Soft double beep
function playLevel1() {
  const ctx = getAudioContext();
  if (!ctx) return;
  playBeep(ctx, 440, 0.15, 0.6);
  setTimeout(() => playBeep(ctx, 440, 0.15, 0.6), 200);
}

// Level 2: Pulsing mid-pitch tone
function playLevel2() {
  const ctx = getAudioContext();
  if (!ctx) return;
  stopSiren();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.frequency.value = 600;
  osc.type = 'triangle';
  gain.gain.value = 0.7;
  osc.start();
  activeOscillator = osc;
  activeGain = gain;

  // Pulse the volume
  let on = true;
  sirenInterval = setInterval(() => {
    gain.gain.value = on ? 0.7 : 0.15;
    on = !on;
  }, 300);

  // Auto-stop after 2 seconds
  setTimeout(() => stopSiren(), 2000);
}

// Level 3: Full siren oscillation
function playLevel3() {
  const ctx = getAudioContext();
  if (!ctx) return;
  stopSiren();

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sawtooth';
  gain.gain.value = 0.85;
  osc.frequency.value = 500;
  osc.start();
  activeOscillator = osc;
  activeGain = gain;

  // Oscillate frequency for siren effect
  let rising = true;
  sirenInterval = setInterval(() => {
    const freq = osc.frequency.value;
    if (rising) {
      osc.frequency.value = Math.min(freq + 30, 900);
      if (freq >= 900) rising = false;
    } else {
      osc.frequency.value = Math.max(freq - 30, 400);
      if (freq <= 400) rising = true;
    }
  }, 50);

  // Auto-stop after 3 seconds
  setTimeout(() => stopSiren(), 3000);
}

/**
 * Play siren at the specified warning level.
 * @param {number} level - 1 (soft), 2 (medium), 3 (critical)
 */
export function playSiren(level) {
  if (level <= 1) {
    playLevel1();
  } else if (level === 2) {
    playLevel2();
  } else {
    playLevel3();
  }
}
