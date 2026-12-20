import * as THREE from 'three';

// Positional Web Audio ambience and mechanical fixture sounds (never voice/meme replacements).
// Keeps interior fluorescent hum, cooking grill sizzle, outdoor breeze/night crickets and shop
// soundscapes independent from music, effects and NPC speech.

export type AmbienceFrame = {
  position: THREE.Vector3;
  cookingGrills: THREE.Vector3[];
  night: boolean;
  lightsOn: boolean;
  washerActive: boolean;
};

export type MechanicalCue =
  | 'sale'
  | 'pop'
  | 'ding'
  | 'switch'
  | 'flush'
  | 'clunk'
  | 'cash'
  | 'dryer'
  | 'arcade'
  | 'vault'
  | 'coffee';

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let fxGain: GainNode | null = null;
let humGain: GainNode | null = null;
let sizzleGain: GainNode | null = null;
let outdoorGain: GainNode | null = null;
let cricketGain: GainNode | null = null;
let shopGain: GainNode | null = null;
let shopOsc: OscillatorNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let ambienceLevel = 0.45;
let effectsLevel = 0.55;
let active = false;
let lastCricket = 0;

function ensureAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (ctx) return ctx;
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
  } catch {
    return null;
  }

  // Reusable two-second noise buffer for sizzle, outdoor breeze, flush and hand dryer.
  const rate = ctx.sampleRate;
  const buf = ctx.createBuffer(1, rate * 2, rate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.04 * white) / 1.04;
    data[i] = white * 0.45 + last * 1.8;
  }
  noiseBuffer = buf;

  masterGain = ctx.createGain();
  masterGain.gain.value = ambienceLevel;
  masterGain.connect(ctx.destination);

  fxGain = ctx.createGain();
  fxGain.gain.value = effectsLevel;
  fxGain.connect(ctx.destination);

  // 1. Restaurant fluorescent & cooler hum (soft 60 Hz + 120 Hz).
  humGain = ctx.createGain();
  humGain.gain.value = 0;
  const humFilter = ctx.createBiquadFilter();
  humFilter.type = 'lowpass';
  humFilter.frequency.value = 240;
  humFilter.connect(humGain);
  humGain.connect(masterGain);
  for (const [freq, amp] of [
    [60, 0.055],
    [120, 0.025],
  ] as const) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.value = amp;
    osc.connect(g);
    g.connect(humFilter);
    osc.start();
  }

  // 2. Positional grill sizzle (bandpass-filtered noise).
  sizzleGain = ctx.createGain();
  sizzleGain.gain.value = 0;
  const sizzleFilter = ctx.createBiquadFilter();
  sizzleFilter.type = 'bandpass';
  sizzleFilter.frequency.value = 3200;
  sizzleFilter.Q.value = 1.1;
  const sizzleSrc = ctx.createBufferSource();
  sizzleSrc.buffer = noiseBuffer;
  sizzleSrc.loop = true;
  sizzleSrc.connect(sizzleFilter);
  sizzleFilter.connect(sizzleGain);
  sizzleGain.connect(masterGain);
  sizzleSrc.start();

  // 3. Outdoor street breeze (gentle lowpass noise).
  outdoorGain = ctx.createGain();
  outdoorGain.gain.value = 0;
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'lowpass';
  windFilter.frequency.value = 340;
  const windSrc = ctx.createBufferSource();
  windSrc.buffer = noiseBuffer;
  windSrc.loop = true;
  windSrc.connect(windFilter);
  windFilter.connect(outdoorGain);
  outdoorGain.connect(masterGain);
  windSrc.start();

  // 4. Night cricket bus (triggered gently on update).
  cricketGain = ctx.createGain();
  cricketGain.gain.value = 0;
  cricketGain.connect(masterGain);

  // 5. Enterable shop interior ambience (subtle pitch shift per shop).
  shopGain = ctx.createGain();
  shopGain.gain.value = 0;
  const shopFilter = ctx.createBiquadFilter();
  shopFilter.type = 'lowpass';
  shopFilter.frequency.value = 310;
  shopOsc = ctx.createOscillator();
  shopOsc.type = 'triangle';
  shopOsc.frequency.value = 84;
  shopOsc.connect(shopFilter);
  shopFilter.connect(shopGain);
  shopGain.connect(masterGain);
  shopOsc.start();

  return ctx;
}

export function connectAmbience(slider: HTMLInputElement) {
  const apply = () => {
    ambienceLevel = Number(slider.value) / 100;
    if (masterGain && ctx) {
      masterGain.gain.setTargetAtTime(ambienceLevel, ctx.currentTime, 0.05);
    }
  };
  apply();
  slider.addEventListener('input', apply);
}

export function setMechanicalVolume(level: number) {
  effectsLevel = level;
  if (fxGain && ctx) {
    fxGain.gain.setTargetAtTime(effectsLevel, ctx.currentTime, 0.04);
  }
}

export function resumeAmbience() {
  active = true;
  const audio = ensureAudio();
  if (audio && audio.state === 'suspended') void audio.resume().catch(() => {});
}

export function pauseAmbience() {
  active = false;
  if (ctx && ctx.state === 'running') void ctx.suspend().catch(() => {});
}

function insideBranch(p: THREE.Vector3) {
  return Math.abs(p.x) < 11.2 && p.z > -1.3 && p.z < 17.3;
}

// Back-road shops sit at z in [-32.6, -25.4] around x = -23, -9, 9, 23.
function currentShop(p: THREE.Vector3): 'bank' | 'loaf' | 'bytes' | 'suds' | null {
  if (p.z < -32.8 || p.z > -25.3) return null;
  if (Math.abs(p.x + 23) < 6) return 'bank';
  if (Math.abs(p.x + 9) < 6) return 'loaf';
  if (Math.abs(p.x - 9) < 6) return 'bytes';
  if (Math.abs(p.x - 23) < 6) return 'suds';
  return null;
}

function chirp(audio: AudioContext, dest: GainNode) {
  const now = audio.currentTime;
  for (let i = 0; i < 3; i++) {
    const start = now + i * 0.065;
    const osc = audio.createOscillator();
    const env = audio.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(4150 + (i % 2) * 140, start);
    env.gain.setValueAtTime(0.0001, start);
    env.gain.exponentialRampToValueAtTime(0.045, start + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, start + 0.052);
    osc.connect(env);
    env.connect(dest);
    osc.start(start);
    osc.stop(start + 0.056);
  }
}

export function updateAmbience(frame: AmbienceFrame) {
  if (!active || !ctx || ctx.state !== 'running') return;
  const now = ctx.currentTime;
  const inside = insideBranch(frame.position);
  const shop = currentShop(frame.position);

  // Branch hum softens when the ceiling lights are turned off and fades out outside.
  const targetHum = inside ? (frame.lightsOn ? 0.42 : 0.14) : 0;
  humGain?.gain.setTargetAtTime(targetHum, now, 0.14);

  // Grill sizzle scales by proximity to the nearest actively cooking grill.
  let sizzle = 0;
  for (const g of frame.cookingGrills) {
    const dist = frame.position.distanceTo(g);
    sizzle = Math.max(sizzle, THREE.MathUtils.clamp(1 - dist / 14, 0, 1));
  }
  sizzleGain?.gain.setTargetAtTime(sizzle * (inside ? 0.34 : 0.08), now, 0.08);

  // Outdoor breeze & night crickets.
  const outside = !inside && !shop;
  outdoorGain?.gain.setTargetAtTime(outside ? (frame.night ? 0.075 : 0.055) : 0.008, now, 0.2);
  cricketGain?.gain.setTargetAtTime(outside && frame.night ? 0.48 : 0, now, 0.2);
  if (outside && frame.night && ambienceLevel > 0.02 && now - lastCricket > 2.2 + Math.random() * 2.4) {
    lastCricket = now;
    if (cricketGain) chirp(ctx, cricketGain);
  }

  // Distinct low interior hum per back-road shop.
  if (shop && shopOsc && shopGain) {
    const freq =
      shop === 'loaf' ? 74 : shop === 'bank' ? 54 : shop === 'bytes' ? 118 : frame.washerActive ? 98 : 66;
    shopOsc.frequency.setTargetAtTime(freq, now, 0.15);
    shopGain.gain.setTargetAtTime(shop === 'suds' && frame.washerActive ? 0.12 : 0.055, now, 0.15);
  } else {
    shopGain?.gain.setTargetAtTime(0, now, 0.15);
  }
}

export function playMechanical(cue: MechanicalCue, combo = 1, perfect = false) {
  if (effectsLevel <= 0.005) return;
  const audio = ensureAudio();
  if (!audio || !fxGain) return;
  if (audio.state === 'suspended') void audio.resume().catch(() => {});
  const now = audio.currentTime;

  const tone = (
    type: OscillatorType,
    f0: number,
    f1: number,
    dur: number,
    amp: number,
    offset = 0,
  ) => {
    const t0 = now + offset;
    const osc = audio.createOscillator();
    const env = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t0);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env);
    env.connect(fxGain!);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  };

  const burst = (filterType: BiquadFilterType, freq: number, q: number, dur: number, amp: number, offset = 0) => {
    if (!noiseBuffer) return;
    const t0 = now + offset;
    const src = audio.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = audio.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(freq, t0);
    filter.Q.value = q;
    const env = audio.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(amp, t0 + 0.025);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(env);
    env.connect(fxGain!);
    src.start(t0);
    src.stop(t0 + dur + 0.03);
  };

  if (cue === 'sale') {
    const root = 523 * 2 ** (Math.min(8, combo - 1) / 12);
    tone('triangle', root, root, 0.16, 0.14);
    tone('sine', root * 1.5, root * 1.5, 0.23, 0.15, 0.07);
    if (perfect) tone('sine', root * 2, root * 2, 0.34, 0.13, 0.14);
  } else if (cue === 'pop') {
    tone('sine', 210, 510, 0.09, 0.13);
  } else if (cue === 'ding') {
    tone('sine', 1960, 1955, 0.75, 0.24);
    tone('triangle', 3920, 3910, 0.35, 0.09);
  } else if (cue === 'switch') {
    tone('square', 680, 190, 0.045, 0.16);
    tone('square', 420, 120, 0.04, 0.11, 0.045);
  } else if (cue === 'clunk') {
    tone('triangle', 175, 68, 0.14, 0.28);
    tone('square', 110, 52, 0.16, 0.14, 0.11);
  } else if (cue === 'cash') {
    tone('sine', 1175, 1175, 0.18, 0.18, 0);
    tone('sine', 1568, 1568, 0.32, 0.2, 0.09);
  } else if (cue === 'flush') {
    burst('bandpass', 650, 1.4, 1.1, 0.32);
    tone('sine', 240, 82, 0.95, 0.12, 0.12);
  } else if (cue === 'dryer') {
    burst('bandpass', 920, 0.9, 1.4, 0.26);
    tone('sawtooth', 148, 132, 1.35, 0.06);
  } else if (cue === 'arcade') {
    tone('square', 440, 440, 0.07, 0.12, 0);
    tone('square', 587, 587, 0.07, 0.12, 0.08);
    tone('square', 880, 880, 0.14, 0.13, 0.16);
  } else if (cue === 'vault') {
    tone('sawtooth', 92, 55, 0.36, 0.22);
    tone('triangle', 260, 140, 0.16, 0.16, 0.24);
  } else if (cue === 'coffee') {
    burst('bandpass', 1800, 1.6, 0.55, 0.22);
    tone('sine', 520, 690, 0.24, 0.08, 0.15);
  }
}
