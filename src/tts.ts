export type VoiceGender = 'male' | 'female';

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
const pendingText = new Map<number, { line: string; gender: VoiceGender; generation: number }>();
let speechVolume = 1;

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
        speakFallback(entry.line, entry.gender);
        return;
      }
      playWav(msg.wav, entry.line, entry.gender);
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

function playWav(wav: ArrayBuffer, fallbackLine: string, gender: VoiceGender) {
  // Cap the crowd so the oldest speaker yields once too many talk at once.
  if (playing.size >= maxVoices) stop(playing.keys().next().value!);
  const url = URL.createObjectURL(new Blob([wav], { type: 'audio/wav' }));
  const audio = new Audio(url);
  audio.volume = speechVolume;
  playing.set(audio, url);
  const cleanup = () => stop(audio);
  audio.addEventListener('ended', cleanup, { once: true });
  audio.addEventListener('error', cleanup, { once: true });
  void audio.play().catch(() => {
    cleanup();
    speakFallback(fallbackLine, gender);
  });
}

function pickFallbackVoice(gender: VoiceGender): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (!voices.length) return null;
  const hint = gender === 'female' ? FEMALE_HINT : MALE_HINT;
  const local = voices.filter((v) => v.localService);
  return local.find((v) => hint.test(v.name)) ?? voices.find((v) => hint.test(v.name)) ?? null;
}

function speakFallback(line: string, gender: VoiceGender) {
  if (!('speechSynthesis' in window)) return;
  const synth = window.speechSynthesis;
  const utterance = new SpeechSynthesisUtterance(line);
  utterance.lang = 'en-US';
  utterance.volume = speechVolume;
  const voice = pickFallbackVoice(gender);
  if (voice) utterance.voice = voice;
  utterance.pitch = gender === 'female' ? 1.08 : 0.78;
  // Browser speech cannot overlap; it queues instead of interrupting.
  synth.speak(utterance);
}

export function cancelSpeech() {
  generation++;
  pendingText.clear();
  for (const audio of [...playing.keys()]) stop(audio);
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
}

export function speak(line: string, gender: VoiceGender = 'male') {
  if (!line.trim() || speechVolume <= 0.005) return;
  const id = ++requestId;
  const slot = slots[gender];
  if (!slot.ready || slot.failed || !slot.worker) {
    speakFallback(line, gender);
    return;
  }
  pendingText.set(id, { line, gender, generation });
  slot.worker.postMessage({
    type: 'generate',
    id,
    text: line,
  });
}
