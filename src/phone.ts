import { favors, favorStep } from './favors';
import { chapters, hosts, names, places, type Progress } from './chapters';
import { shopkeepers } from './shops';
import type { Shift } from './shift';
import { button } from './cinema';
import './phone.css';
import { paintPortrait } from './portraits';
import { mapPosition, placeCentre, townMap } from './townMap';

const goods: [string, string, number][] = [
  ['Studio deed', 'Sleep at home', 120],
  ['Persian rug', 'Heal overnight • Studio required', 25],
  ['Electric bike', 'Faster sprint', 75],
  ['Brass knuckles', 'Double damage', 60],
  ['Tailored suit', 'Half fines', 45],
  ['Bacon stock', '$8 per day', 50],
  ['Inspector retainer', 'Waive the next fine', 20],
  ['Sprung mattress', 'Flat furnishing • Studio required', 40],
  ['Espresso machine', 'Flat furnishing • Studio required', 55],
  ['Aquarium', 'Flat furnishing • Studio required', 65],
  ['Record player', 'Flat furnishing • Studio required', 35],
  ['Window with a view', 'Flat furnishing • Studio required', 30],
];

const icons = {
  Messages: 'M4 4h16v13H9l-5 4z M8 9h8 M8 13h5',
  Tasks: 'M8 5H4v16h16V5h-4 M9 3h6v4H9z M8 14l3 3 6-7',
  Maps: 'M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15 M15 6v15',
  Social: 'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 21v-2a8 5 0 0 1 16 0v2 M18 6q6 3 0 6',
  Bank: 'M2 9l10-6 10 6z M6 12v6 M12 12v6 M18 12v6 M3 21h18',
  Market: 'M4 8h16l1 13H3z M9 10V6a3 3 0 0 1 6 0v4',
};
function el(tag: string, cls: string, text = '') {
  const node = document.createElement(tag);
  node.className = cls;
  node.textContent = text;
  return node;
}
function icon(app: keyof typeof icons) {
  const tile = el('span', 'tile ' + app);
  tile.innerHTML =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    icons[app] +
    '"/></svg>';
  return tile;
}
function avatar(i: number) {
  const a = el('span', 'avatar');
  paintPortrait(a, names[i]);
  a.style.backgroundColor = 'hsl(' + ((i * 137 + 186) % 360) + ' 45% 36%)';
  return a;
}
function row(title: string, detail: string, run: () => void) {
  const b = button('', run);
  b.className = 'row';
  const label = el('span', 'row-copy', title);
  label.append(el('small', '', detail));
  b.append(label, el('span', 'arrow', '›'));
  return b;
}

type PhoneData = {
  state: Progress;
  shift: Shift;
  objective: string;
  target?: { name: string; x: number; z: number };
  position: { x: number; z: number };
  save: () => void;
  gift: (person: number) => void;
  address: (i: number) => void;
};
export function openPhone(panel: HTMLDialogElement, data: PhoneData) {
  const { state: p, shift, objective, target } = data;
  const day = p.chapter,
    chapter = chapters[day];
  const status = el('header', 'signal');
  status.append(el('span', '', shift.time), el('i', 'island'), el('span', '', '▂▄▆   ' + p.hp + ' HP'));
  const screen = el('section', 'screen');
  const nav = el('nav', 'phone-nav');
  const top = el('div', 'app-title');
  panel.className = 'mobile-os';
  panel.setAttribute('aria-label', 'Phone');
  panel.oncancel = null;
  panel.replaceChildren(status, top, screen, nav);
  const close = () => panel.close();
  nav.append(button('Home', home), button('Put away', close));
  function page(title: string, back: () => void = home) {
    panel.classList.toggle('launcher', !title);
    top.hidden = !title;
    const prev = button('‹', back);
    prev.setAttribute('aria-label', 'Back');
    top.replaceChildren(prev, el('strong', '', title));
    screen.replaceChildren();
    screen.scrollTop = 0;
  }
  function home() {
    page('');
    const clock = el('div', 'phone-clock', shift.time);
    clock.append(
      el(
        'small',
        '',
        'DAY ' + shift.day + '   /   ' + (p.stage !== 2 ? 'STORY' : shift.night ? 'NIGHT' : 'ON SHIFT'),
      ),
    );
    const read = p.seen.includes('sms-' + day);
    const unread = chapters.slice(0, day + 1).filter((_, i) => !p.seen.includes('sms-' + i)).length;
    const notice = row(
      read ? 'Tasks' : names[chapter.who],
      read ? objective : chapter.call,
      read ? tasks : () => thread(chapter.who),
    );
    notice.prepend(icon(read ? 'Tasks' : 'Messages'));
    notice.classList.add('notification');
    const apps = el('div', 'apps');
    const launch = {
      Messages: messages,
      Tasks: tasks,
      Maps: () => maps(),
      Social: social,
      Bank: bank,
      Market: market,
    };
    for (const app of Object.keys(icons) as (keyof typeof icons)[]) {
      const b = button(app, launch[app]);
      const tile = icon(app);
      if (app === 'Messages' && unread) tile.append(el('b', 'unread', String(unread)));
      if (app === 'Tasks') {
        const available = favors.filter(f => favorStep(p, f)).length;
        if (available) tile.append(el('b', 'unread', String(available)));
      }
      b.prepend(tile);
      apps.append(b);
    }
    screen.append(clock, notice, apps);
  }
  function messages() {
    page('Messages');
    const senders = new Set<number>();
    for (let i = day; i >= 0; i--) {
      const c = chapters[i];
      if (senders.has(c.who)) continue;
      senders.add(c.who);
      const b = row(names[c.who], c.call, () => thread(c.who));
      b.prepend(avatar(c.who));
      if (!p.seen.includes('sms-' + i)) b.classList.add('new-mail');
      screen.append(b);
    }
  }
  function thread(i: number) {
    page(names[i], messages);
    let changed = false;
    for (const [n, c] of chapters.slice(0, day + 1).entries()) {
      if (c.who !== i) continue;
      const key = 'sms-' + n;
      if (!p.seen.includes(key)) {
        p.seen.push(key);
        changed = true;
      }
      screen.append(el('small', 'stamp', 'Day ' + (n + 1)), el('p', 'bubble', c.call));
      const choice = p.votes[n] - 1;
      if (choice >= 0) {
        screen.append(el('p', 'bubble sent', c.options[choice]));
        if (n === 4)
          screen.append(
            el(
              'p',
              'bubble',
              'Payroll • ' + (choice === 0 ? '$1' : '$3') + ' withheld on every meal after the third.',
            ),
          );
        if (n === 8)
          screen.append(
            el(
              'p',
              'bubble',
              choice === 0
                ? 'Your name is on the free care register.'
                : 'Mercy General has reinstated the $35 admission charge.',
            ),
          );
      } else {
        if (p.stage === 1) screen.append(el('p', 'bubble', objective));
        screen.append(button('View assignment', tasks));
      }
    }
    if (changed) data.save();
    screen.scrollTop = screen.scrollHeight;
  }
  function tasks() {
    page('Assignments');
    screen.append(
      el('small', 'eyebrow', 'DAY ' + shift.day + ' OF ' + chapters.length),
      el('h2', '', chapter.title),
      el('p', 'task-now', objective),
      el('p', '', chapter.call),
    );
    if (target) screen.append(button('Show on map', () => maps()));
    screen.append(
      el(
        'p',
        'tip',
        p.stage === 2
          ? 'Service is live. Each missed ticket costs $2 and trust.'
          : 'Service is paused. Face your contact empty-handed and press E or USE.',
      ),
    );
    for (const f of favors) {
      const step = favorStep(p, f);
      if (!step) continue;
      const host = hosts[step.room];
      screen.append(row('Optional • ' + f.title,
        step.label + ' • ' + places[step.room].name + ' • ' + names[host],
        () => maps(step.room)));
    }
    for (let i = day - 1; i >= 0; i--)
      screen.append(row('✓ ' + chapters[i].title, 'Day ' + (i + 1), () => thread(chapters[i].who)));
  }
  function social() {
    page('Neighbours');
    const input = document.createElement('input');
    input.type = 'search';
    input.placeholder = 'Search contacts';
    input.setAttribute('aria-label', input.placeholder);
    const list = el('div', 'people');
    const filter = () => {
      list.replaceChildren();
      names.forEach((name, i) => {
        if (!name.toLowerCase().includes(input.value.toLowerCase())) return;
        const b = row(name, 'Trust ' + p.trust[i], () => profile(i));
        b.prepend(avatar(i));
        list.append(b);
      });
      if (!list.childElementCount) list.textContent = 'No matches';
    };
    input.oninput = filter;
    filter();
    screen.append(input, list);
  }
  function profile(i: number) {
    page('Profile', social);
    const address = places[hosts.indexOf(i)]?.name ?? shopkeepers.find((s) => s.name === names[i])?.shop;
    const card = el('div', 'profile');
    card.append(avatar(i), el('h2', '', names[i]), el('p', '', 'Trust ' + p.trust[i] + ' / 10'));
    screen.append(card);
    if (address)
      screen.append(el('p', '', address + ' • Open to visitors'));
    if (p.visited[i] !== shift.day)
      screen.append(
        button('Send lunch  ·  $5', () => {
          data.gift(i);
          profile(i);
        }),
      );
    else screen.append(el('p', 'task-now', 'Lunch delivered today'));
    if (chapters.slice(0, day + 1).some((c) => c.who === i))
      screen.append(button('Read messages', () => thread(i)));
  }
  function bank() {
    page('Gravy Bank');
    const balance = el('div', 'bank-card', 'AVAILABLE BALANCE');
    balance.append(el('strong', '', '$' + shift.balance), el('span', '', 'BACON FINANCIAL   •   PERSONAL'));
    screen.append(balance);
    for (const [title, amount] of [
      ['Today’s net', '$' + shift.net],
      ['Unpaid tax', '$' + Math.ceil(shift.taxOwed)],
      ['Total fines', '$' + p.fines],
      ['Negative closes', p.debt + ' / 3'],
    ]) {
      const line = el('p', 'statement', title);
      line.append(el('b', '', String(amount)));
      screen.append(line);
    }
    screen.append(
      el('p', 'tip', 'Three consecutive negative closes cost you your accommodation.'),
      button('Open market', market),
    );
  }
  function market() {
    page('Market');
    screen.append(el('p', 'eyebrow', '$' + shift.balance + ' AVAILABLE'));
    goods.forEach(([name, detail, price], i) => {
      const b = row(name, detail, () => {
        page('Review order', market);
        screen.append(
          el('h2', '', name),
          el('p', '', detail),
          el('p', 'task-now', '$' + price + '  •  Balance $' + shift.balance),
        );
        if ((i === 1 || i >= 7) && !p.purchases[0]) screen.append(el('p', '', 'Buy a studio first.'));
        else if (shift.balance < price) screen.append(el('p', '', 'Insufficient funds.'));
        else
          screen.append(
            button('Buy for $' + price, () => {
              p.purchases[i] = true;
              shift.personal += price;
              data.save();
              market();
            }),
          );
      });
      b.disabled = p.purchases[i];
      b.lastElementChild!.textContent = b.disabled ? 'Owned' : '$' + price;
      screen.append(b);
    });
  }
  function maps(focus?: number) {
    page('Town map');
    const map = townMap();
    const info = el('section', 'map-info');
    function pin(node: HTMLElement, x: number, z: number) {
      Object.assign(node.style, mapPosition(x, z));
      map.append(node);
    }
    function select(i: number) {
      const d = places[i];
      info.replaceChildren(
        row(d.name, i === 9 ? 'View deed' : names[hosts[i]] + ' • Open to visitors', () => data.address(i)),
      );
    }
    places.forEach((d, i) => {
      const mark = button(String(i + 1), () => select(i));
      mark.setAttribute('aria-label', d.name);
      mark.classList.toggle('destination', focus !== undefined ? i === focus : d === target);
      const centre = placeCentre(i);
      pin(mark, centre.x, centre.z);
    });
    if (focus !== undefined) select(focus);
    if (focus === undefined && target && !places.some((d) => d === target)) {
      const mark = button('!', tasks);
      mark.className = 'destination';
      pin(mark, target.x, target.z);
    }
    const here = p.room >= 0 && p.room < places.length ? placeCentre(p.room) : data.position;
    pin(el('i', 'here'), here.x, here.z);
    if (focus === undefined) info.append(el('p', 'task-now', objective));
    screen.append(map, info, el('small', 'tip', 'North ↑    •    Blue is you    •    Gold is your task'));
    places.forEach((d, i) =>
      screen.append(
        row(i + 1 + '   ' + d.name, i === 9 ? 'Residence' : names[hosts[i]], () => data.address(i)),
      ),
    );
    for (const shop of shopkeepers) {
      const i = names.indexOf(shop.name);
      screen.append(row(shop.shop, shop.name + ' • Trust ' + p.trust[i] + '/2', () => profile(i)));
    }
  }
  home();
  if (!panel.open) panel.showModal();
  panel.onkeydown = (e) => {
    if (e.code === 'Tab') e.preventDefault();
    if (!e.repeat && (e.code === 'KeyP' || e.code === 'Tab') && !(e.target instanceof HTMLInputElement)) close();
  };
  panel.onclose = () => {
    panel.onkeydown = null;
  };
}
