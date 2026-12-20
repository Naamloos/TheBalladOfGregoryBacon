import type { Ticket } from './customers';
import { ingredients, oddityName, oddityBonus } from './menu';
import { lunchBonus } from './shift';

// Short, readable names for the compact cards. Full names stay in the aria-label.
const short: Record<string, string> = {
  tire: 'Tire',
  paste: 'Paste',
  rock: 'Gravel',
  lava: 'Lava',
  clock: 'Clock',
  snail: 'Snail',
  cactus: 'Cactus',
  void: 'Void',
  bun: 'Bun',
  'pickle-jar': 'Pickles',
  cheese: 'Cheese',
  mustard: 'Mustard',
  ketchup: 'Ketchup',
  'salt-shaker': 'Salt',
  'soda-cup': 'Soda',
  battery: 'Battery',
  soap: 'Soap',
  beans: 'Beans',
  sponge: 'Sponge',
  eyeball: 'Eyeball',
};

// One line per ingredient, counted, ticked when the focused grill already holds it.
function lines(items: string[], parts: string[]) {
  const left = parts.slice();
  const counts = new Map<string, { n: number; have: number }>();
  for (const id of items) {
    const entry = counts.get(id) ?? { n: 0, have: 0 };
    entry.n++;
    const i = left.indexOf(id);
    if (i >= 0) {
      left.splice(i, 1);
      entry.have++;
    }
    counts.set(id, entry);
  }
  return [...counts]
    .map(
      ([id, { n, have }]) =>
        '<li' +
        (have === n ? ' class="have"' : '') +
        '><span>' +
        (short[id] ?? ingredients[id]) +
        '</span><b>' +
        (n > 1 ? have + '/' + n : have === n ? '✓' : '') +
        '</b></li>',
    )
    .join('');
}

// Portrait crop for a person, matching the sprite sheets in customers.ts:
// pigeon, petrik, guests, regulars, neighbors, locals and crowd in roster order.
function face(person: number) {
  if (person < 2) return 'background-image:url(/' + ['pigeon', 'petrik'][person] + '.png)';
  const sheet: [string, number, number, number] =
    person < 6 ? ['guests', 2, 2, person - 2]
    : person < 18 ? ['regulars', 4, 3, person - 6]
    : person < 26 ? ['neighbors', 4, 2, person - 18]
    : person < 34 ? ['locals', 4, 2, person - 26]
    : ['crowd', 3, 2, person - 34];
  const [file, cols, rows, i] = sheet;
  const x = ((i % cols) / (cols - 1)) * 100;
  const y = (Math.floor(i / cols) / (rows - 1)) * 100;
  return `background-image:url(/${file}.png);background-size:${cols * 100}% ${rows * 100}%;background-position:${x}% ${y}%`;
}

export class TicketStrip {
  private root = document.querySelector<HTMLElement>('#receipt')!;
  private cards = new Map<Ticket, HTMLButtonElement>();
  constructor(select: (ticket: Ticket) => void) {
    this.root.onclick = (e) => {
      const button = (e.target as Element).closest('button');
      for (const [t, node] of this.cards) if (node === button) select(t);
    };
  }
  // Keep cards that are still live so they do not replay their entrance; fade out the rest.
  private retire(keep: Set<unknown>, known: Iterable<[unknown, HTMLButtonElement]>) {
    for (const [key, node] of known) {
      if (keep.has(key)) continue;
      node.classList.add('leave');
      node.disabled = true;
      node.addEventListener('animationend', () => node.remove(), {
        once: true,
      });
      setTimeout(() => node.remove(), 600);
    }
  }
  private place(node: HTMLButtonElement, index: number) {
    const slot = this.root.children[index];
    if (slot !== node) this.root.insertBefore(node, slot ?? null);
  }
  render(live: Ticket[], active: Ticket, parts: string[], featured: string, prep: string) {
    const old = new Map(this.cards);
    this.cards.clear();
    // Night deliveries and day tickets never share a strip.
    for (const node of this.root.querySelectorAll<HTMLElement>('.delivery')) node.remove();
    live.forEach((t, index) => {
      const selected = t === active;
      let card = old.get(t);
      const entering = !card || card.classList.contains('enter');
      card ??= document.createElement('button');
      card.className = 'receipt' + (selected ? ' selected' : '') + (entering ? ' enter' : '');
      card.innerHTML =
        '<header><i class="face" style="' +
        face(t.personIndex) +
        '"></i><span>' +
        (t.lane === 'drive' ? 'DRIVE' : 'DINE') +
        '<b> #' +
        t.number +
        '</b></span><time></time></header><ul>' +
        lines(t.items, selected ? parts : []) +
        '</ul>' +
        (oddityName(t.orderIndex) ? '<p class="special">' + oddityName(t.orderIndex) + ' +$' + oddityBonus + '</p>' : '') +
        (t.items.includes(featured) ? '<p class="special">★ +$' + lunchBonus + ' lunch</p>' : '') +
        (t.items.length === 1 ? '<p class="raw">serve raw</p>' : selected && prep ? '<p>' + prep + '</p>' : '');
      card.setAttribute(
        'aria-label',
        t.label + ' ' + t.person.name + ' ' + t.items.map((id) => ingredients[id]).join(', '),
      );
      this.cards.set(t, card);
      this.place(card, index);
    });
    this.retire(new Set(live), old);
    this.update();
  }
  // Night view: one receipt per address, no timers.
  deliveries(rows: { title: string; items: string[]; state: number }[]) {
    const old = new Map<unknown, HTMLButtonElement>(this.cards);
    this.cards.clear();
    const had = this.root.querySelector('.delivery') !== null;
    for (const node of this.root.querySelectorAll<HTMLElement>('.delivery')) node.remove();
    this.retire(new Set(), old);
    for (const row of rows) {
      const card = document.createElement('button');
      card.className =
        'receipt delivery' + (had ? '' : ' enter') + (row.state === 2 ? ' done' : '');
      card.innerHTML =
        '<header><span>' +
        row.title +
        '</span><time>' +
        ['COOK', 'PACKED', 'DONE'][row.state] +
        '</time></header><ul>' +
        lines(row.items, []) +
        '</ul>';
      card.setAttribute(
        'aria-label',
        row.title + ' ' + row.items.map((id) => ingredients[id]).join(', '),
      );
      this.root.append(card);
    }
  }
  // Outline the tickets the held meal or raw item would satisfy.
  highlight(matches: Ticket[]) {
    for (const [t, card] of this.cards) card.classList.toggle('match', matches.includes(t));
  }
  update() {
    for (const [t, card] of this.cards) {
      const fraction = Math.max(0, t.patience / t.budget);
      card.style.setProperty('--remaining', fraction * 100 + '%');
      card.style.setProperty(
        '--timer',
        fraction < 0.2 ? '#e04334' : fraction < 0.45 ? '#ffac29' : '#35be93',
      );
      card.classList.toggle('urgent', fraction < 0.2);
      card.querySelector('time')!.textContent = Math.ceil(t.patience) + 's';
    }
  }
}
