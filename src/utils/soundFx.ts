// Procedural Web Audio API synthesizer — zero external audio files required

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playFilteredNoise(
  ctx: AudioContext,
  durationSec: number,
  filterFreq: number,
  q: number,
  gainPeak: number,
  startDelay = 0
) {
  const sampleRate = ctx.sampleRate;
  const frameCount = Math.floor(sampleRate * durationSec);
  const buffer = ctx.createBuffer(1, frameCount, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frameCount; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = q;

  const gain = ctx.createGain();
  const t0 = ctx.currentTime + startDelay;
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(t0);
  noise.stop(t0 + durationSec + 0.02);
}

function playTone(
  ctx: AudioContext,
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  startDelay = 0,
  endFreq?: number
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + startDelay;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + durationSec + 0.02);
}

export function playErrorFx(muted: boolean) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  playTone(ctx, 195, 0.14, 'sawtooth', 0.055, 0, 145);
  playTone(ctx, 140, 0.16, 'triangle', 0.06, 0.07, 110);
}

export function playStepFx(stepIndex: number, muted: boolean) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  // Pleasant confirmation ping
  const baseFreqs = [523.25, 587.33, 659.25, 783.99, 880];
  const f = baseFreqs[stepIndex] ?? 523.25;
  playTone(ctx, f, 0.16, 'sine', 0.07, 0);
  playTone(ctx, f * 1.25, 0.22, 'triangle', 0.055, 0.06);

  // Step-specific foley texture
  if (stepIndex === 0) {
    // Degreaser spray + wipe
    playFilteredNoise(ctx, 0.45, 3200, 1.4, 0.06, 0.05);
    playFilteredNoise(ctx, 0.35, 1100, 2.2, 0.045, 0.45);
  } else if (stepIndex === 1) {
    // Penetrant spray + capillary droplet
    playFilteredNoise(ctx, 0.5, 2400, 1.8, 0.06, 0.05);
    playTone(ctx, 420, 0.28, 'sine', 0.04, 0.55, 720);
  } else if (stepIndex === 2) {
    // Rinse & wipe
    playFilteredNoise(ctx, 0.55, 1800, 1.1, 0.055, 0.08);
  } else if (stepIndex === 3) {
    // Powder chalk cloud
    playFilteredNoise(ctx, 0.65, 3800, 0.9, 0.05, 0.05);
  } else if (stepIndex === 4) {
    // Inspection lock + victory fanfare
    playTone(ctx, 523.25, 0.18, 'sine', 0.065, 0.1);
    playTone(ctx, 659.25, 0.18, 'sine', 0.065, 0.22);
    playTone(ctx, 783.99, 0.22, 'sine', 0.07, 0.34);
    playTone(ctx, 1046.5, 0.42, 'triangle', 0.08, 0.48);
  }
}
