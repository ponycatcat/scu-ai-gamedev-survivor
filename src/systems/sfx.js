// 以 WebAudio 即時合成的音效（不需要音檔）。
let ctx = null;
let master = null;
let muted = false;
const lastPlayed = {};

function ensure() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone({ type = 'square', from = 440, to = from, dur = 0.1, vol = 0.5, noise = false }) {
  const c = ensure();
  if (!c || muted) return;
  const t0 = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  g.connect(master);
  if (noise) {
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.setValueAtTime(from, t0);
    f.frequency.exponentialRampToValueAtTime(Math.max(40, to), t0 + dur);
    src.connect(f);
    f.connect(g);
    src.start(t0);
    src.stop(t0 + dur);
    return;
  }
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(from, t0);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur);
  o.connect(g);
  o.start(t0);
  o.stop(t0 + dur);
}

const SOUNDS = {
  fire: () => tone({ type: 'sawtooth', from: 520, to: 180, dur: 0.12, vol: 0.18 }),
  ice: () => tone({ type: 'triangle', from: 1400, to: 900, dur: 0.1, vol: 0.2 }),
  zap: () => tone({ noise: true, from: 6000, to: 800, dur: 0.16, vol: 0.35 }),
  hit: () => tone({ type: 'square', from: 220, to: 90, dur: 0.06, vol: 0.15 }),
  kill: () => tone({ noise: true, from: 1800, to: 200, dur: 0.12, vol: 0.2 }),
  gem: () => tone({ type: 'sine', from: 900, to: 1500, dur: 0.07, vol: 0.18 }),
  hurt: () => tone({ type: 'square', from: 160, to: 60, dur: 0.22, vol: 0.4 }),
  levelup: () => {
    tone({ type: 'triangle', from: 523, to: 523, dur: 0.12, vol: 0.3 });
    setTimeout(() => tone({ type: 'triangle', from: 659, to: 659, dur: 0.12, vol: 0.3 }), 90);
    setTimeout(() => tone({ type: 'triangle', from: 784, to: 1046, dur: 0.25, vol: 0.3 }), 180);
  },
  resonance: () => tone({ type: 'sawtooth', from: 300, to: 1200, dur: 0.2, vol: 0.22 }),
  boom: () => tone({ noise: true, from: 900, to: 60, dur: 0.45, vol: 0.6 }),
  slam: () => tone({ noise: true, from: 400, to: 40, dur: 0.6, vol: 0.8 }),
  roar: () => tone({ type: 'sawtooth', from: 90, to: 45, dur: 1.2, vol: 0.5 }),
  heal: () => tone({ type: 'sine', from: 600, to: 1200, dur: 0.25, vol: 0.25 }),
  click: () => tone({ type: 'square', from: 700, to: 700, dur: 0.04, vol: 0.15 }),
  arrow: () => tone({ type: 'triangle', from: 900, to: 400, dur: 0.08, vol: 0.12 }),
};

export function sfx(name, minGapMs = 45) {
  const now = performance.now();
  if (lastPlayed[name] && now - lastPlayed[name] < minGapMs) return;
  lastPlayed[name] = now;
  const fn = SOUNDS[name];
  if (fn) fn();
}
