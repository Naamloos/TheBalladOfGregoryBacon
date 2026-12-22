import { names } from './chapters';
import { shopkeepers } from './shops';

// Portraits for every speaker live in public/portraits/sheet-01.webp to sheet-10.webp, six per sheet
// (3x2) in the order below; the last sheet holds four (2x2). See tools/portraits/PROMPT.md. Until a
// sheet exists, its speakers fall back to a crop of their in-world sprite.
const extras = ['The Payphone', 'Dial a Deal', 'Golden Gregory', 'Bacon Wholesale'];

const visitorArt: Record<string, string> = {
  'Gregory Bacon': 'gregory-full',
  'Beverly Talon': 'irs',
  'Sal Monella': 'inspector',
  'Francine Fork': 'critic',
  'Gail Mail': 'gail-mail',
  'Jack Track': 'jack-track',
  'Brenda Loaf': 'brenda-loaf',
  'Sidney Suds': 'sidney-suds',
  'Marge Hedge': 'marge-hedge',
  'Carl Curb': 'carl-curb',
  'Golden Gregory': 'golden-gregory',
};

// Sprite sheets in roster order, matching customers.ts: [file, columns, rows].
const crowds: [string, number, number][] = [
  ['guests', 2, 2],
  ['regulars', 4, 3],
  ['neighbors', 4, 2],
  ['locals', 4, 2],
  ['crowd', 3, 2],
];

function crop(el: HTMLElement, file: string, cols: number, rows: number, i: number) {
  el.style.backgroundImage = `url(/${file}.webp)`;
  el.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
  el.style.backgroundPosition = `${((i % cols) / (cols - 1)) * 100}% ${(Math.floor(i / cols) / (rows - 1)) * 100}%`;
}

function sprite(el: HTMLElement, file: string, size = '170% auto') {
  el.style.backgroundImage = `url(/${file}.webp)`;
  el.style.backgroundSize = size;
  el.style.backgroundPosition = '50% 0';
}

function fallback(el: HTMLElement, name: string, index: number) {
  const keeper = shopkeepers.find((s) => s.name === name);
  if (keeper) return sprite(el, keeper.id);
  if (visitorArt[name]) return sprite(el, visitorArt[name]);
  if (index === 0) return sprite(el, 'pigeon', 'cover');
  if (index === 1) return sprite(el, 'petrik', 'cover');
  let cell = index - 2;
  for (const [file, cols, rows] of crowds) {
    if (cell < cols * rows) return crop(el, file, cols, rows, cell);
    cell -= cols * rows;
  }
}

const sheets = new Map<string, { ready: boolean; loading: Promise<boolean> }>();
function load(file: string) {
  let sheet = sheets.get(file);
  if (!sheet) {
    const entry = { ready: false, loading: Promise.resolve(false) };
    entry.loading = new Promise<boolean>((done) => {
      const image = new Image();
      image.onload = () => done((entry.ready = true));
      image.onerror = () => done(false);
      image.src = '/' + file + '.webp';
    });
    sheets.set(file, (sheet = entry));
  }
  return sheet;
}

// Paints the speaker onto the element. Returns false for a heading that is not a speaker.
export function paintPortrait(el: HTMLElement, name: string) {
  const roster = [...names, ...extras];
  const index = roster.indexOf(name);
  el.dataset.speaker = name;
  el.removeAttribute('style');
  if (index < 0) return false;
  const extra = index - names.length;
  const file = 'portraits/sheet-' + String(Math.floor(index / 6) + 1).padStart(2, '0');
  const last = index >= roster.length - extras.length;
  const paint = () => crop(el, file, last ? 2 : 3, 2, last ? extra : index % 6);
  const sheet = load(file);
  if (sheet.ready) paint();
  else {
    // The payphone, the hotline and the warehouse have no sprite of their own.
    el.textContent = visitorArt[name] || extra < 0 ? '' : '☎';
    fallback(el, name, index);
    void sheet.loading.then((ok) => {
      if (!ok || el.dataset.speaker !== name) return;
      el.textContent = '';
      paint();
    });
    return true;
  }
  el.textContent = '';
  return true;
}
