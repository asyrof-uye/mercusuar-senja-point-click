// Mercusuar Senja — all sound is synthesized with WebAudio. No audio files, no network.
let audioCtx = null;
function ensureAudio() {
  if (audioCtx) { if (audioCtx.state === 'suspended') audioCtx.resume(); return; }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    startWaves();
  } catch (e) { audioCtx = null; }
}
function startWaves() {
  const len = audioCtx.sampleRate * 2;
  const buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const filt = audioCtx.createBiquadFilter();
  filt.type = 'lowpass'; filt.frequency.value = 420;
  const gain = audioCtx.createGain();
  gain.gain.value = 0.045;
  const lfo = audioCtx.createOscillator();
  lfo.frequency.value = 0.08;
  const lfoGain = audioCtx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain);
  src.connect(filt); filt.connect(gain); gain.connect(audioCtx.destination);
  src.start(); lfo.start();
}

function blip(freq, dur, type, vol) {
  if (!audioCtx) return;
  const o = audioCtx.createOscillator();
  const g = audioCtx.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq || 660;
  g.gain.setValueAtTime(vol || 0.08, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (dur || 0.12));
  o.connect(g); g.connect(audioCtx.destination);
  o.start(); o.stop(audioCtx.currentTime + (dur || 0.12));
}
function playClick() { blip(520, 0.07, 'triangle', 0.06); }
function playPickup() { blip(660, 0.1, 'sine', 0.09); setTimeout(() => blip(990, 0.14, 'sine', 0.07), 90); }
function playChime() { [523, 659, 784].forEach((f, i) => setTimeout(() => blip(f, 0.5, 'sine', 0.09), i * 120)); }
function playWinChord() {
  [392, 494, 587, 784].forEach((f, i) => setTimeout(() => blip(f, 1.2, 'sine', 0.08), i * 160));
}
