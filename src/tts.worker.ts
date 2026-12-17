import { TtsSession, type VoiceId } from '@mintplex-labs/piper-tts-web';

type Gender = 'male' | 'female';

type WorkerRequest =
  | { type: 'init'; gender: Gender }
  | { type: 'generate'; id: number; text: string };

type WorkerResponse =
  | { type: 'ready' }
  | { type: 'error'; error: string }
  | { type: 'audio'; id: number; wav: ArrayBuffer }
  | { type: 'audio-error'; id: number; error: string };

const VOICES: Record<Gender, VoiceId> = {
  female: 'en_US-amy-low',
  male: 'en_US-ryan-low',
};

let sessionPromise: Promise<TtsSession> | null = null;
let latestId = 0;
let queue: Promise<void> = Promise.resolve();

function post(message: WorkerResponse, transfer: Transferable[] = []) {
  self.postMessage(message, transfer);
}

function initSession(gender: Gender): Promise<TtsSession> {
  if (!sessionPromise) {
    sessionPromise = TtsSession.create({ voiceId: VOICES[gender] })
      .then((session) => {
        post({ type: 'ready' });
        return session;
      })
      .catch((error) => {
        post({ type: 'error', error: String(error) });
        throw error;
      });
  }
  return sessionPromise;
}

self.addEventListener('message', (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  if (msg.type === 'init') {
    void initSession(msg.gender).catch(() => {});
    return;
  }

  latestId = msg.id;
  queue = queue.then(async () => {
    if (msg.id !== latestId || !sessionPromise) return;
    try {
      const session = await sessionPromise;
      if (msg.id !== latestId) return;
      const blob = await session.predict(msg.text);
      if (msg.id !== latestId) return;
      const wav = await blob.arrayBuffer();
      if (msg.id !== latestId) return;
      post({ type: 'audio', id: msg.id, wav }, [wav]);
    } catch (error) {
      post({ type: 'audio-error', id: msg.id, error: String(error) });
    }
  });
});
