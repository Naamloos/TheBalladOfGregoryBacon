export type VoiceGender = 'male' | 'female';

// Pitch multiplier and speaking rate, relative to each base voice.
const delivery: Record<string, [number, number]> = {
  'Gregory Bacon': [0.81, 0.89], 'Beverly Talon': [0.94, 1.16],
  'Sal Monella': [1.08, 0.96], 'Francine Fork': [0.89, 0.94],
  'Randall Roo': [1.05, 1.13], 'Petrik Hop': [1.14, 1.09],
  'Rita Rummage': [1.07, 1.14], 'William Meow': [0.94, 0.93],
  'Glen Ribbit': [0.85, 1.04], 'Chad Chomp': [0.9, 1.13],
  'Douglas Tusk': [0.83, 0.95], 'Harold Hamster': [1.21, 1.18],
  'Nancy Trash': [0.92, 1.09], 'Howard Honk': [1.12, 1.17],
  'Ronald Roadcone': [0.97, 0.88], 'Sean Prawn': [1.16, 1.02],
  'Peter Crumb': [1.03, 1.08], 'Elliott Eel': [0.96, 1.15],
  'Paul Paperjam': [1.09, 1.12], 'Neil Moon': [1.06, 0.87],
  'Iris Blink': [1.02, 0.96], 'Patrick Fine': [0.91, 1.05],
  'Betty Plank': [0.87, 1.02], 'Phil Flipper': [1.11, 1.06],
  'Shirley Shears': [1.12, 1.15], 'Duke Barkley': [0.86, 1.11],
  'Terry Toast': [1.04, 0.98], 'Olive Hoot': [0.93, 0.89],
  'Al Snooze': [0.88, 0.82], 'Lola Claw': [1.08, 1.03],
  'Gary Grease': [0.91, 0.97], 'Donna Mop': [0.96, 1.12],
  'Burt Bulb': [1.13, 0.94], 'Wanda Wick': [1.04, 0.92],
  'Trevor Trolley': [0.98, 1.17], 'Tanya Tuba': [0.85, 0.98],
  'Milo Microwave': [1.15, 1.16], 'Cora Coral': [1.09, 0.91],
  Mousebert: [1.23, 1.19], 'Barnaby Bucket': [0.89, 0.91],
  'Patty Puddle': [1.13, 1.06], 'Vernon Vacuum': [1.02, 1.15],
  'Mabel Mailbox': [0.97, 0.95], 'Otis Ottoman': [0.84, 0.86],
  'Gail Mail': [1.06, 1.17], 'Jack Track': [0.93, 1.14],
  'Brenda Loaf': [0.99, 0.93], 'Sidney Suds': [1.11, 1.14],
  'Marge Hedge': [0.88, 1.08], 'Carl Curb': [0.92, 0.88],
  'Arthur Crumb': [0.87, 0.92], 'Millicent Ledger': [0.91, 1.11],
  'Chipper Hook': [1.17, 1.13], 'Dorothy Lint': [1.05, 1.01],
  'The Payphone': [1.18, 0.97], 'Dial a Deal': [1.14, 1.18],
};

export function speechRate(speaker: string) {
  return delivery[speaker]?.[1] ?? 1;
}

type WorkerResponse =
  | { type: 'ready' }
  | { type: 'error'; error: string }
  | { type: 'audio'; id: number; wav: ArrayBuffer }
  | { type: 'audio-error'; id: number; error: string };

const FEMALE_HINT = /\b(female|woman|zira|samantha|victoria|karen|hazel|susan|aria|jenny|ava|emma)\b/i;
const MALE_HINT = /\b(male|man|david|mark|daniel|alex|george|richard|guy|andrew|ryan)\b/i;

type VoiceSlot = {
  worker: Worker | null;
  ready: boolean;
  failed: boolean;
};

// NPCs talk over each other on purpose. Only cancelSpeech (pause) silences everyone.
let requestId = 0;
let generation = 0;
const maxVoices = 4;
const playing = new Map<HTMLAudioElement, string>();
const pendingText = new Map<number, { line: string; gender: VoiceGender; speaker: string; generation: number }>();
let speechVolume = 1;
// A character who starts a new line drops their previous one.
const speakerOf = new WeakMap<HTMLAudioElement, string>();
const fallbackSpeakers = new Map<SpeechSynthesisUtterance, string>();

export function connectSpeech(slider: HTMLInputElement) {
  const apply = () => {
    speechVolume = Number(slider.value) / 100;
    for (const audio of playing.keys()) audio.volume = speechVolume;
  };
  apply();
  slider.addEventListener('input', apply);
}

function createSlot(gender: VoiceGender): VoiceSlot {
  const slot: VoiceSlot = { worker: null, ready: false, failed: false };
  try {
    const worker = new Worker(new URL('./tts.worker.ts', import.meta.url), { type: 'module' });
    worker.addEventListener('message', (event: MessageEvent<WorkerResponse>) => {
      const msg = event.data;
      if (msg.type === 'ready') {
        slot.ready = true;
        console.info(`[TTS] Piper ${gender} voice ready`);
        return;
      }
      if (msg.type === 'error') {
        slot.failed = true;
        console.warn(`[TTS] Piper ${gender} unavailable, using speechSynthesis fallback:`, msg.error);
        return;
      }
      const entry = pendingText.get(msg.id);
      pendingText.delete(msg.id);
      if (!entry || entry.generation !== generation) return;
      if (msg.type === 'audio-error') {
        console.warn(`[TTS] Piper ${gender} synthesis failed, using speechSynthesis fallback:`, msg.error);
        speakFallback(entry.line, entry.gender, entry.speaker);
        return;
      }
      playWav(msg.wav, entry.line, entry.gender, entry.speaker);
    });
    worker.addEventListener('error', (event) => {
      slot.failed = true;
      console.warn(`[TTS] Piper ${gender} worker error, using speechSynthesis fallback:`, event.message);
    });
    worker.postMessage({ type: 'init', gender });
    slot.worker = worker;
  } catch {
    slot.failed = true;
  }
  return slot;
}

const slots: Record<VoiceGender, VoiceSlot> = {
  male: createSlot('male'),
  female: createSlot('female'),
};

function stop(audio: HTMLAudioElement) {
  audio.pause();
  URL.revokeObjectURL(playing.get(audio) ?? '');
  playing.delete(audio);
}

function playWav(wav: ArrayBuffer, fallbackLine: string, gender: VoiceGender, speaker: string) {
  const [pitch, rate] = delivery[speaker] ?? [1, 1];
  // Piper emits PCM WAV. Retune its sample clock, then compensate duration independently.
  const header = new DataView(wav);
  if (wav.byteLength >= 44 && header.getUint32(0) === 0x52494646 && header.getUint16(20, true) === 1) {
    const hz = Math.round(header.getUint32(24, true) * pitch);
    header.setUint32(24, hz, true);
    header.setUint32(28, hz * header.getUint16(32, true), true);
  }
  // Cap the crowd so the oldest speaker yields once too many talk at once.
  if (playing.size >= maxVoices) stop(playing.keys().next().value!);
  const url = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
  const audio = new Audio(url);
  audio.volume = speechVolume;
  audio.preservesPitch = true;
  audio.defaultPlaybackRate = audio.playbackRate = rate / pitch;
  playing.set(audio, url);
  speakerOf.set(audio, speaker);
  const cleanup = () => stop(audio);
  audio.addEventListener('ended', cleanup, { once: true });
  audio.addEventListener('error', cleanup, { once: true });
  void audio.play().catch(() => {
    cleanup();
    speakFallback(fallbackLine, gender, speaker);
  });
}

function pickFallbackVoice(gender: VoiceGender): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (!voices.length) return null;
  const hint = gender === 'female' ? FEMALE_HINT : MALE_HINT;
  const local = voices.filter((v) => v.localService);
  return local.find((v) => hint.test(v.name)) ?? voices.find((v) => hint.test(v.name)) ?? null;
}

function speakFallback(line: string, gender: VoiceGender, speaker: string) {
  if (!('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(line);
  utterance.lang = 'en-US';
  utterance.volume = speechVolume;
  const voice = pickFallbackVoice(gender);
  if (voice) utterance.voice = voice;
  [utterance.pitch, utterance.rate] = delivery[speaker] ?? [1, 1];
  fallbackSpeakers.set(utterance, speaker);
  const forget = () => fallbackSpeakers.delete(utterance);
  utterance.addEventListener('end', forget);
  utterance.addEventListener('error', forget);
  // Browser speech cannot overlap; it queues instead of interrupting.
  synth.speak(utterance);
}

export function cancelSpeech() {
  generation++;
  pendingText.clear();
  for (const audio of [...playing.keys()]) stop(audio);
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function speak(line: string, gender: VoiceGender = 'male', speaker = '') {
  if (!line.trim() || speechVolume <= 0.005) return;
  if (speaker) {
    for (const audio of [...playing.keys()]) if (speakerOf.get(audio) === speaker) stop(audio);
    for (const [id, entry] of pendingText) if (entry.speaker === speaker) pendingText.delete(id);
    if ([...fallbackSpeakers.values()].includes(speaker) && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      fallbackSpeakers.clear();
    }
  }
  const id = ++requestId;
  const slot = slots[gender];
  if (!slot.ready || slot.failed || !slot.worker) {
    speakFallback(line, gender, speaker);
    return;
  }
  pendingText.set(id, { line, gender, speaker, generation });
  slot.worker.postMessage({
    type: 'generate',
    id,
    text: line,
  });
}
