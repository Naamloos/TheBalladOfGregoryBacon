import './notes.css';

export type Snapshot = {
  targetId: string;
  type: string;
  name: string;
  area: string;
  position: number[];
  hit: number[];
  player: number[];
  view: number[];
  day?: number;
  phase?: string;
  mode?: string;
};

type Note = Snapshot & { id: string; timestamp: string; text: string };
const database = 'slopperia-notes';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(database, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('notes', { keyPath: 'id' });
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function allNotes(): Promise<Note[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction('notes').objectStore('notes').getAll();
    request.onsuccess = () => {
      db.close();
      resolve(request.result);
    };
    request.onerror = () => {
      db.close();
      reject(request.error);
    };
  });
}

async function save(note: Note): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('notes', 'readwrite');
    transaction.objectStore('notes').put(note);
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function clearAll(): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('notes', 'readwrite');
    transaction.objectStore('notes').clear();
    transaction.oncomplete = () => {
      db.close();
      resolve();
    };
    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

function createId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  if (crypto.getRandomValues) crypto.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.random() * 256;
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((byte) => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function openNotes(speak: (line: string) => void, snapshot?: Snapshot): void {
  const previous = document.activeElement as HTMLElement | null;
  const dialog = document.createElement('dialog');
  dialog.className = 'slopperia-notes';
  dialog.innerHTML = `<form method="dialog" class="sn-card"><header><p class="sn-kicker">THE BALLAD OF GREGORY BACON</p><h2>${snapshot ? 'Leave a note for the kitchen' : 'Counter notes'}</h2><button class="sn-close" aria-label="Close">×</button></header><p class="sn-context"></p><label class="sn-label" for="sn-text">Your note</label><textarea id="sn-text" rows="5" maxlength="4000" placeholder="What should the developer know?"></textarea><p class="sn-status" role="status"></p><div class="sn-list"></div><footer><button type="button" class="sn-clear">Clear notes</button><button type="button" class="sn-export">Export JSON</button>${snapshot ? '<button type="button" class="sn-save">Save note</button>' : ''}</footer></form>`;
  document.body.append(dialog);

  const context = dialog.querySelector('.sn-context')!;
  const status = dialog.querySelector('.sn-status')!;
  const textarea = dialog.querySelector('textarea')!;
  if (snapshot) {
    const meta = snapshot.day ? ` · Day ${snapshot.day}${snapshot.phase ? ` (${snapshot.phase})` : ''}` : '';
    context.textContent = `${snapshot.name} · ${snapshot.area} · ${snapshot.targetId}${meta}`;
  } else {
    context.textContent =
      'Notes collect object-specific feedback for further slopping. Leave one on any object, then review and export them here as JSON.';
    dialog.querySelector('.sn-label')!.remove();
    textarea.remove();
  }
  const announce = (message: string) => {
    status.textContent = message;
    speak(message);
  };
  const refresh = async () => {
    try {
      const notes = await allNotes();
      dialog.querySelector('.sn-list')!.textContent =
        notes.map((note) => `${note.timestamp} — ${note.name}: ${note.text}`).join('\n') ||
        'No saved notes yet.';
    } catch {
      announce('Notes could not be loaded.');
    }
  };

  dialog.querySelector('.sn-save')?.addEventListener('click', async () => {
    const text = textarea.value.trim();
    if (!text) {
      announce('Write a note first.');
      return;
    }
    try {
      await save({ ...snapshot!, id: createId(), timestamp: new Date().toISOString(), text });
      textarea.value = '';
      announce('Note saved.');
      await refresh();
    } catch {
      announce('Could not save note. Browser storage may be blocked.');
    }
  });
  // Two clicks: the first arms the button so a stray tap cannot wipe every note.
  const clear = dialog.querySelector<HTMLButtonElement>('.sn-clear')!;
  clear.addEventListener('click', async () => {
    if (!clear.dataset.armed) {
      clear.dataset.armed = '1';
      clear.textContent = 'Delete all notes?';
      status.textContent = 'This permanently deletes every saved note. Export first if needed.';
      return;
    }
    delete clear.dataset.armed;
    clear.textContent = 'Clear notes';
    try {
      await clearAll();
      status.textContent = 'All notes deleted.';
      await refresh();
    } catch {
      status.textContent = 'Could not clear notes.';
    }
  });
  dialog.querySelector('.sn-export')!.addEventListener('click', async () => {
    try {
      const notes = await allNotes();
      const url = URL.createObjectURL(
        new Blob([JSON.stringify({ version: 1, notes }, null, 2)], { type: 'application/json' }),
      );
      const link = document.createElement('a');
      link.href = url;
      link.download = 'slopperia-notes.json';
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      announce('Export downloaded.');
    } catch {
      announce('Could not export notes.');
    }
  });
  dialog.addEventListener(
    'close',
    () => {
      dialog.remove();
      previous?.focus();
    },
    { once: true },
  );
  dialog.showModal();
  (snapshot ? textarea : (dialog.querySelector('.sn-export') as HTMLElement)).focus();
  speak(snapshot ? 'Note editor opened.' : 'Notes opened.');
  void refresh();
}
