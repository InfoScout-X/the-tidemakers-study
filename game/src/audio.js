// Procedural WebAudio for The Tidemaker's Study: clicks with weight,
// a keypad that beeps, a bolt that clunks. No files, no network.
let audioCtx = null;
let audioMaster = null;

export function ensureAudio(muted) {
  if (muted) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
    audioMaster = audioCtx.createGain();
    audioMaster.gain.value = 0.5;
    audioMaster.connect(audioCtx.destination);
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  if (!audioCtx || !audioMaster) return;
  const t0 = audioCtx.currentTime + delay;
  const osc = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(audioMaster);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, gain = 0.12, delay = 0) {
  if (!audioCtx || !audioMaster) return;
  const t0 = audioCtx.currentTime + delay;
  const len = Math.max(1, Math.floor(audioCtx.sampleRate * dur));
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = audioCtx.createBufferSource(); src.buffer = buf;
  const g = audioCtx.createGain(); g.gain.value = gain;
  const filter = audioCtx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
  src.connect(filter); filter.connect(g); g.connect(audioMaster);
  src.start(t0);
}

export function playCue(name, muted) {
  if (!ensureAudio(muted)) return;
  switch (name) {
    case 'click': tone(660, 0.07, 'triangle', 0.10); noiseBurst(0.04, 0.05); break;
    case 'pickup': tone(523, 0.12, 'triangle', 0.14); tone(784, 0.16, 'triangle', 0.14, null, 0.08); break;
    case 'unlock': noiseBurst(0.08, 0.16); tone(392, 0.14, 'square', 0.06); tone(587, 0.22, 'triangle', 0.16, null, 0.1); break;
    case 'deny': tone(196, 0.22, 'sawtooth', 0.08, 147); break;
    case 'key': tone(880 + Math.random() * 120, 0.07, 'sine', 0.12); break;
    case 'dial': tone(440, 0.06, 'triangle', 0.09); noiseBurst(0.03, 0.04); break;
    case 'power': tone(110, 0.4, 'sawtooth', 0.05, 220); tone(660, 0.3, 'sine', 0.10, null, 0.12); break;
    case 'clunk': noiseBurst(0.16, 0.22); tone(98, 0.3, 'sine', 0.22, 65); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'triangle', 0.16, null, i * 0.14)); break;
    case 'lose': tone(330, 0.7, 'triangle', 0.14, 196); break;
    default: tone(520, 0.08, 'triangle', 0.08);
  }
}
