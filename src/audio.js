/**
 * Shared Athariq audio preferences + zero-dependency Web Audio ambient pad & UI SFX.
 */
const PREFS_KEY = 'athariq_audio_prefs';

let prefs = loadPrefs();
let ctx = null;
let masterGain = null;
let ambientStarted = false;
let unlocked = false;
const listeners = new Set();

function loadPrefs() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      return {
        muted: Boolean(p.muted),
        volume: typeof p.volume === 'number' && p.volume >= 0 && p.volume <= 1 ? p.volume : 0.65,
      };
    }
  } catch { /* ignore */ }
  return { muted: false, volume: 0.65 };
}

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch { /* ignore */ }
}

function ensureContext() {
  if (ctx) return ctx;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  ctx = new AudioCtx();
  masterGain = ctx.createGain();
  masterGain.gain.value = prefs.muted ? 0 : prefs.volume * 0.25;
  masterGain.connect(ctx.destination);
  return ctx;
}

function startAmbientPad() {
  if (ambientStarted) return;
  const c = ensureContext();
  if (!c || !masterGain) return;
  ambientStarted = true;

  const filter = c.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 340;
  filter.Q.value = 0.8;
  filter.connect(masterGain);

  // Soft dark-fantasy fifth + octave pad (D2, A2, F3)
  const freqs = [73.42, 110.0, 174.61];
  freqs.forEach((f, idx) => {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = idx === 0 ? 'sine' : 'triangle';
    osc.frequency.value = f;
    g.gain.value = idx === 0 ? 0.35 : 0.14;
    osc.connect(g);
    g.connect(filter);
    osc.start();
  });
}

function applyGain() {
  if (!ctx || !masterGain) return;
  const target = prefs.muted ? 0 : prefs.volume * 0.25;
  masterGain.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
}

export function unlockAudio() {
  if (unlocked) return;
  unlocked = true;
  const c = ensureContext();
  if (!c) return;
  if (c.state === 'suspended') {
    c.resume().catch(() => {});
  }
  startAmbientPad();
  applyGain();
}

export function isMuted() {
  return prefs.muted;
}

export function toggleMute() {
  prefs = { ...prefs, muted: !prefs.muted };
  savePrefs();
  if (!prefs.muted) unlockAudio();
  applyGain();
  listeners.forEach((fn) => fn(prefs));
  return prefs.muted;
}

export function onAudioPrefsChange(fn) {
  listeners.add(fn);
  fn(prefs);
  return () => listeners.delete(fn);
}

export function playChoiceSfx() {
  if (prefs.muted) return;
  const c = ensureContext();
  if (!c || !masterGain) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const now = c.currentTime;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(528, now);
  osc.frequency.exponentialRampToValueAtTime(396, now + 0.11);
  g.gain.setValueAtTime(0.001, now);
  g.gain.linearRampToValueAtTime(Math.max(0.08, prefs.volume * 0.2), now + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(now);
  osc.stop(now + 0.15);
}

export function bindAudioGestureUnlock() {
  const once = () => {
    unlockAudio();
    window.removeEventListener('pointerdown', once);
    window.removeEventListener('keydown', once);
  };
  window.addEventListener('pointerdown', once, { passive: true });
  window.addEventListener('keydown', once, { passive: true });
}
