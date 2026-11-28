// All sound is synthesised with WebAudio: no audio files, no network.
// A gobble, a jump whoosh, pickup chirps, a dinner bell, a win fanfare,
// and a quiet autumn pluck-loop under the run. M toggles mute.
export function createAudio() {
  return { ctx: null, muted: false, musicTimer: 0, musicStep: 0, started: false };
}

function ctxOf(audio) {
  if (!audio.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audio.ctx = new AC();
  }
  if (audio.ctx.state === 'suspended') audio.ctx.resume();
  return audio.ctx;
}

function tone(audio, freq, dur, type, vol, when = 0, slideTo = null) {
  if (audio.muted) return;
  const ctx = ctxOf(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(audio, dur, vol, when = 0, low = 400) {
  if (audio.muted) return;
  const ctx = ctxOf(audio);
  if (!ctx) return;
  const t0 = ctx.currentTime + when;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = low;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  start(audio) { tone(audio, 523, 0.12, 'triangle', 0.25); tone(audio, 784, 0.18, 'triangle', 0.25, 0.1); },
  jump(audio) { tone(audio, 300, 0.16, 'sine', 0.2, 0, 620); },
  land(audio) { noise(audio, 0.08, 0.12, 0, 300); },
  pickup(audio) { tone(audio, 880, 0.08, 'triangle', 0.22); tone(audio, 1318, 0.12, 'triangle', 0.2, 0.07); },
  feather(audio) { tone(audio, 1046, 0.1, 'sine', 0.22); tone(audio, 1568, 0.16, 'sine', 0.2, 0.09); },
  stumble(audio) { noise(audio, 0.25, 0.35, 0, 500); tone(audio, 160, 0.25, 'sawtooth', 0.18, 0, 70); },
  gobble(audio) {
    // Biscuit's own gobble: two low chuckles.
    tone(audio, 220, 0.09, 'square', 0.12); tone(audio, 185, 0.09, 'square', 0.12, 0.1);
    tone(audio, 220, 0.09, 'square', 0.12, 0.2); tone(audio, 165, 0.14, 'square', 0.12, 0.3);
  },
  gravy(audio) { tone(audio, 392, 0.12, 'triangle', 0.22, 0, 784); tone(audio, 1046, 0.18, 'triangle', 0.2, 0.1); },
  hide(audio) { noise(audio, 0.3, 0.1, 0, 900); },
  bell(audio) {
    // The dinner bell: three tolls.
    for (let i = 0; i < 3; i += 1) {
      tone(audio, 392, 0.9, 'sine', 0.3, i * 0.45);
      tone(audio, 587, 0.7, 'sine', 0.12, i * 0.45);
    }
  },
  caught(audio) { tone(audio, 392, 0.3, 'sawtooth', 0.2, 0, 196); tone(audio, 196, 0.6, 'sawtooth', 0.2, 0.3, 98); },
  win(audio) {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((f, i) => tone(audio, f, 0.22, 'triangle', 0.25, i * 0.13));
  },
};

// One quiet plucked note per step; called from the game loop.
const BASS = [110, 0, 130.8, 0, 98, 0, 146.8, 0, 110, 0, 130.8, 0, 164.8, 146.8, 130.8, 0];
export function musicStep(audio, dt) {
  if (audio.muted || !audio.ctx) return;
  audio.musicTimer += dt;
  if (audio.musicTimer < 0.42) return;
  audio.musicTimer = 0;
  const f = BASS[audio.musicStep % BASS.length];
  audio.musicStep += 1;
  if (f) tone(audio, f, 0.4, 'triangle', 0.07);
}
