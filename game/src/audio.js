// Module 7: The Orbital Greenhouse — every sound is synthesized here with
// WebAudio. No audio files, no network: oscillators and filtered noise only.

let ctx = null;
let master = null;
let enabled = true;
let ambientNodes = null;

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function setSoundEnabled(on) {
  enabled = on;
  if (!on) stopAmbient();
  if (master) master.gain.value = on ? 0.5 : 0;
}
export function soundEnabled() { return enabled; }

// One short pitched blip with an exponential decay envelope.
function tone(freq, { type = 'sine', dur = 0.15, gain = 0.25, at = 0, slideTo = null } = {}) {
  if (!enabled || !ensureContext()) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

// Filtered white noise — the airlock hiss, the shutter's leafy rustle.
function noise({ dur = 0.5, gain = 0.2, at = 0, from = 400, to = 2400 } = {}) {
  if (!enabled || !ensureContext()) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.8;
  filter.frequency.setValueAtTime(from, t0);
  filter.frequency.exponentialRampToValueAtTime(to, t0 + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + dur * 0.25);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  click()      { tone(660, { type: 'triangle', dur: 0.06, gain: 0.12 }); },
  examine()    { tone(440, { type: 'sine', dur: 0.1, gain: 0.1 }); tone(587, { dur: 0.12, gain: 0.08, at: 0.07 }); },
  pickup()     { [523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.16, gain: 0.18, at: i * 0.07 })); },
  ratchet()    { for (let i = 0; i < 7; i++) tone(180 + i * 22, { type: 'square', dur: 0.045, gain: 0.07, at: i * 0.09 }); noise({ dur: 0.7, gain: 0.1, from: 900, to: 300 }); },
  dialTick()   { tone(1180, { type: 'square', dur: 0.03, gain: 0.06 }); },
  dialSet()    { tone(392, { type: 'triangle', dur: 0.12, gain: 0.16 }); tone(784, { dur: 0.14, gain: 0.12, at: 0.05 }); },
  keyBeep()    { tone(988, { type: 'sine', dur: 0.09, gain: 0.14 }); },
  error()      { tone(160, { type: 'sawtooth', dur: 0.28, gain: 0.14, slideTo: 110 }); },
  unlock()     { [392, 523, 659, 784].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.3, gain: 0.18, at: i * 0.1 })); },
  fuseSeat()   { tone(220, { type: 'square', dur: 0.08, gain: 0.12 }); tone(880, { dur: 0.25, gain: 0.12, at: 0.1, slideTo: 1320 }); },
  cardSwipe()  { noise({ dur: 0.28, gain: 0.16, from: 2600, to: 700 }); tone(1046, { dur: 0.16, gain: 0.14, at: 0.26 }); },
  airlock()    { noise({ dur: 1.6, gain: 0.3, from: 300, to: 3200 }); tone(98, { type: 'sine', dur: 1.4, gain: 0.22, slideTo: 65 }); },
  win()        { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, { type: 'triangle', dur: 0.55, gain: 0.18, at: i * 0.14 })); },
};

// A low station hum with a slow breathing filter, started on first input
// (browsers refuse audio before a gesture anyway).
export function startAmbient() {
  if (!enabled || ambientNodes || !ensureContext()) return;
  if (ctx.state === 'suspended') ctx.resume();
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = 58;
  const osc2 = ctx.createOscillator();
  osc2.type = 'triangle';
  osc2.frequency.value = 116.5;
  const g = ctx.createGain();
  g.gain.value = 0.028;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.012;
  lfo.connect(lfoGain).connect(g.gain);
  osc.connect(g); osc2.connect(g); g.connect(master);
  osc.start(); osc2.start(); lfo.start();
  ambientNodes = { osc, osc2, lfo, g };
}

function stopAmbient() {
  if (!ambientNodes) return;
  for (const n of [ambientNodes.osc, ambientNodes.osc2, ambientNodes.lfo]) {
    try { n.stop(); } catch { /* already stopped */ }
  }
  ambientNodes = null;
}
