import type { VoiceGender } from './tts';

// Career conversations. Story time ends with a payphone call from Gregory Bacon (openCall), played as
// a run of messages in a panel. Gail Mail and Jack Track can also be chatted to: they greet you in
// several messages, then you pick silent topics to hear replies. Trees are indexed by chapter; the
// last entry serves a finished Career. All story text lives here and in story.ts, never in the
// caption pop-ups.
export type Message = { who: string; text: string; voice: VoiceGender };
export type Talk = { greeting: string; topics: [label: string, reply: string][] };

export const speakers: Record<string, { name: string; voice: VoiceGender; face: string }> = {
  'town-mail': { name: 'Gail Mail', voice: 'female', face: '/gail-mail.png' },
  'town-track': { name: 'Jack Track', voice: 'male', face: '/jack-track.png' },
  'town-loaf': { name: 'Brenda Loaf', voice: 'female', face: '/brenda-loaf.png' },
  'town-suds': { name: 'Sidney Suds', voice: 'male', face: '/sidney-suds.png' },
  'town-hedge': { name: 'Marge Hedge', voice: 'female', face: '/marge-hedge.png' },
  'town-curb': { name: 'Carl Curb', voice: 'male', face: '/carl-curb.png' },
};

const talk = (greeting: string, ...topics: [string, string][]): Talk => ({ greeting, topics });

const gail = [
  talk(
    'Coo. New manager. The last one was my cousin. He is fine. He lives in the trash can now, by choice. He calls it a penthouse.',
    [
      'Who was the last manager?',
      'Pigeon Steve. He ran this place for nine years on pure vibes and one bun. Then he ascended into a pigeon. Normal career path. Some say he still mews at the fryer.',
    ],
    [
      'Any advice?',
      'Serve fast, throw things, and never trust a pickle with a clipboard. The pickle is not on your side. The pickle is on the skibidi side.',
    ],
    [
      'What is in your mail?',
      'Letters to me, from me. I am doing very well, thank you for asking, myself. One letter is just the word gyatt in cursive. I framed it.',
    ],
  ),
  talk(
    'Coo. The IRS wears a hat and a vendetta. The hat has its own hat. It is hats all the way up.',
    [
      'How do I beat the IRS?',
      'You do not beat the IRS. You press M and weep quietly. Loud weeping is taxed separately.',
    ],
    [
      'Do you pay taxes?',
      'I am a pigeon. My tax bracket is breadcrumbs. Last year I got audited by a duck. I won. I bit him.',
    ],
    [
      'Tell me a rumor.',
      'Rumor says Gregory Bacon sleeps in a vault of unsold buns. Rumor is mostly right. The buns sleep in a vault of Gregory Bacon. Think about it.',
    ],
  ),
  talk(
    'Coo. Noon is a sacred time. Nobody knows why. Pigeons just feel it. In the knees. Pigeons have knees now. Since Tuesday.',
    [
      'What about the lunch special?',
      'It rotates. Cheese, bun, pickles, sponge, soda, eyeball. A balanced diet. The eyeball is bussin. The eyeball is also watching.',
    ],
    [
      'And night deliveries?',
      'The neighbors only open the door for bags. Bags are respected here. A man knocked with a box once. We do not speak of the box.',
    ],
    [
      'Any gossip?',
      'Jack Track has been running in circles for forty days. He calls it a strategy. The circle is now a trench. He is mogging the ground.',
    ],
  ),
  talk(
    'Coo. A starred delivery. I have seen it. It twinkles. Suspicious. Stars do not twinkle in Ohio. They glitch.',
    [
      'Who is the star?',
      'I will not say. I will only say it has feathers, a mortgage, and nine hundred followers. Eight hundred are bots. One is me.',
    ],
    [
      'How do I do the stunt?',
      'Jump or crouch near the door with the right bag. The neighbor loves a performance. Do a little mew. Not too much. Too much is cringe.',
    ],
    [
      'Anything else?',
      'Keep your aura up. Aura is just posture with a podcast. I lost two thousand aura falling off a lamppost. I got it back by refusing to explain.',
    ],
  ),
  talk(
    'Coo. The boss is coming. I can feel it in my feathers. And in my taxes. And in a third place I cannot describe.',
    [
      'What does Gregory want?',
      'Good vibes, strong numbers and nobody throwing buns at his head. Two out of three. He accepts two out of three. He does not accept the third.',
    ],
    [
      'Any last advice?',
      'Whatever happens, act like it was on purpose. That is management. That is also how I fly. I have never meant to fly once.',
    ],
    [
      'Is Gregory really rich?',
      'He owns the sign, the building and my left wing. Allegedly. I rent the wing back on weekends. Flying is a subscription now.',
    ],
  ),
  talk(
    'Coo. Branch Manager of the same branch. I am proud. And hungry. Mostly hungry. Pride does not have crumbs.',
    [
      'What happens now?',
      'Endless slop. Same branch, new problems. It is called a career. My cousin calls it a trash can. Same thing, different lid.',
    ],
    [
      'Thanks for everything.',
      'Coo. I did nothing. That is why it worked. Doing nothing is my sigma grindset.',
    ],
    [
      'Tell me a rumor.',
      'The other four hundred branches? One screensaver. Very high resolution. If it hits the corner, Gregory gets a wish. He always wishes for more corners.',
    ],
  ),
];

const early = talk(
  'Yo. Fresh manager. Drive-through record is three seconds. I will beat it with my feet. My feet are not cars. That is the twist.',
  [
    'Why run?',
    'Cars are slow. Legs are free. Corporate says legs are not billable. I said skill issue. They fined my left leg.',
  ],
  [
    'Any service tips?',
    'Throw the meal at the window. Speed is a love language. Accuracy is a different language. I do not speak it.',
  ],
  [
    'Who are you?',
    'Jack Track. Two jobs: running, and being named Jack Track. The second one pays better. It pays in aura.',
  ],
);
const middle = talk(
  'Lunch special at noon. I sprint toward it. It sprints toward nothing. We are the same, me and the nothing.',
  [
    'What is the special?',
    'A rotating menu of bad ideas. Today the idea might be an eyeball. I ate one at full speed. It looked back the whole time. Respect.',
  ],
  [
    'What about nights?',
    'At night I deliver cardio to the sidewalk. For free. For the lore. The sidewalk has never tipped. The sidewalk is a hater.',
  ],
  [
    'Seen Gregory?',
    'Gregory Bacon walks in like the room owes him rent. The room does owe him rent. I owe him rent. My shadow owes him rent. We are all cooked.',
  ],
);
const late = talk(
  'Final form. I am faster than the drive-through now. I am also dizzy. I can hear colors. Mostly beige.',
  [
    'Congratulations?',
    'Thanks. I measured myself with a stopwatch borrowed from fate. Fate wants it back. I am running from fate now. Literally. Cardio.',
  ],
  [
    'What is next?',
    'More laps. Infinite laps. Endless mode, but for the feet. My feet have filed for a divorce. I will outrun the paperwork.',
  ],
  [
    'Any warnings?',
    'Do not eat the sponge raw. Learned that mid sprint. I am still blowing bubbles. Rizz bubbles, but still.',
  ],
);
const jack = [early, early, middle, middle, late, late];

const brendaEarly = talk(
  'New manager across the alley. Look at you, smelling faintly of fryer oil and hope. Both fade by Tuesday.',
  [
    'Why is The Loaf closed?',
    'Because I ate the business plan. It was written on focaccia. Honestly, best decision I made all quarter.',
  ],
  [
    'What is wrong with our buns?',
    'They bounce, manager. Bread should not have vertical leap. One of your buns jumped over Gravy Bank last week.',
  ],
  [
    'Got any kitchen advice?',
    'Keep both grills moving and never drop your starter. If you do not have starter, just use dish soap and pray.',
  ],
);
const brendaLate = talk(
  'Still standing, still flipping slop. My sourdough respects you now. It bubbled twice when you walked past.',
  [
    'How is Gravy Bank next door?',
    'Locked tight. They keep the gravy in a vault with three locks and a furious goose. Smart banking.',
  ],
  [
    'Seen Gregory Bacon around?',
    'He tried to franchise my bakery into Gregory Bacon’s Carb Pit. I showed him my rolling pin. He left on tiptoes.',
  ],
  [
    'Will you ever reopen?',
    'Maybe next fiscal century. Right now I am baking exclusively for vibes and intimidating passing pigeons.',
  ],
);
const brenda = [brendaEarly, brendaEarly, brendaEarly, brendaLate, brendaLate, brendaLate];

const sidneyEarly = talk(
  'Do not touch my dial. I am off duty, off the hose, and strictly on heavy-duty attitude.',
  [
    'Why are you outside Suds?',
    'Somebody shoved a spare tire and three jars of pickles into my drum. I walked straight out the front door.',
  ],
  [
    'Whose red sock is that?',
    'Mine now. Legally abandoned after one spin cycle. I wear it on my fist for intimidation and aura.',
  ],
  [
    'What about Bait & Bytes?',
    'Great shop. Bought a worm and a USB stick there. Plugged the worm in by mistake. Runs faster than your register.',
  ],
);
const sidneyLate = talk(
  'Look at the big shot manager. Still smelling like fried car battery. I can wash that out for twelve quarters.',
  [
    'Can you clean my uniform?',
    'You do not have a uniform, you have a sleeping bag and audacity. Both require industrial bleach.',
  ],
  [
    'Heard any town gossip?',
    'Beverly Talon tried to audit my coin slot. I went into spin cycle and launched her clipboard into orbit.',
  ],
  [
    'Are you okay?',
    'Never better. Slightly soapy, mildly unbalanced, completely unbothered. Peak appliance grindset.',
  ],
);
const sidney = [sidneyEarly, sidneyEarly, sidneyEarly, sidneyLate, sidneyLate, sidneyLate];

const margeEarly = talk(
  'Oh, fabulous, the new slop manager. Keep your shoes off the lawn. I measure every blade of grass with spite.',
  [
    'Do you live on Main Street?',
    'I oversee Main Street. Unofficially, aggressively, and in fabulous sunglasses. Somebody has to maintain standards.',
  ],
  [
    'Any tips on the neighbors?',
    'They only open the door at night for paper bags. Do not bring loose food. Loose food is deeply uncivilized.',
  ],
  [
    'Why the giant shears?',
    'Hedges, weeds, and unsolicited opinions. Mostly unsolicited opinions. They grow back so fast in Ohio.',
  ],
);
const margeLate = talk(
  'You actually survived the dinner rushes. Color me pink. Even pinker than usual, which is saying something.',
  [
    'Which house tips best?',
    'Whichever one gets the little star on your ticket. Give them a hop or a crouch at the porch. They eat up drama.',
  ],
  [
    'What do you think of Gregory’s billboard?',
    'Tacky. Gaudy. Blocks the afternoon sun on my daisies. I am one bad Tuesday away from trimming the posts.',
  ],
  [
    'Who is your favorite neighbor?',
    'Carl Curb down the sidewalk. Quiet, yellow, hates jaywalkers. We share a passion for glaring at traffic.',
  ],
);
const marge = [margeEarly, margeEarly, margeEarly, margeLate, margeLate, margeLate];

const carlEarly = talk(
  'Freeze. Pedestrians have the right of way, and I have the right to stand here looking stern.',
  [
    'Is there even traffic?',
    'Just the drive-through lunatics and a rabbit doing sprints. That is plenty of chaos for one hydrant.',
  ],
  [
    'What happens past the road signs?',
    'Trip hazard. You faceplant straight back behind the restaurant. Municipal zoning is very aggressive out here.',
  ],
  [
    'Got any safety advice?',
    'Look both ways, pay your taxes, and never throw a hot grill meal without checking the station color first.',
  ],
);
const carlLate = talk(
  'Still on patrol, manager. Zero jaywalking incidents on my watch. Several airborne burgers, but I lack airspace jurisdiction.',
  [
    'Did you see Beverly Talon?',
    'Came right down Main Street rattling her pearls. I held up the stop paddle. She gave me a tax deduction and kept marching.',
  ],
  [
    'Are you ever off duty?',
    'A hydrant never clocks out. I sleep standing up with one eye on Bacon Plaza and zero respect for illegal parking.',
  ],
  [
    'Any final words of wisdom?',
    'Stay hydrated, stay grounded, and if Gregory Bacon tells you the sleeping bag is a perk, demand a pillow upgrade.',
  ],
);
const carl = [carlEarly, carlEarly, carlEarly, carlLate, carlLate, carlLate];

const trees: Record<string, Talk[]> = {
  'town-mail': gail,
  'town-track': jack,
  'town-loaf': brenda,
  'town-suds': sidney,
  'town-hedge': marge,
  'town-curb': carl,
};

// The tree for this character at this chapter (past the last chapter, the finished set).
export function talkFor(id: string, chapter: number) {
  const set = trees[id];
  return set ? set[Math.min(chapter, set.length - 1)] : undefined;
}

// Who is shown beside each line. The payphone has no picture, so it shows a handset.
const faces: Record<string, string> = {
  'Gregory Bacon': '/gregory-full.png',
  'Petrik Hop': '/petrik.png',
  'Beverly Talon': '/irs.png',
  'Gail Mail': '/gail-mail.png',
  'Jack Track': '/jack-track.png',
  'Brenda Loaf': '/brenda-loaf.png',
  'Sidney Suds': '/sidney-suds.png',
  'Marge Hedge': '/marge-hedge.png',
  'Carl Curb': '/carl-curb.png',
};

// Splits a speech into short messages of a sentence or two, always at least two when it can.
export function chunks(text: string) {
  const sentences = text.match(/[^.!?]+[.!?]+/g) ?? [text];
  const out: string[] = [];
  let line = '';
  for (const sentence of sentences) {
    line = (line + ' ' + sentence.trim()).trim();
    if (line.length >= 45) {
      out.push(line);
      line = '';
    }
  }
  if (line) out.push(line);
  if (out.length === 1 && sentences.length > 1) {
    const half = Math.ceil(sentences.length / 2);
    return [sentences.slice(0, half).join('').trim(), sentences.slice(half).join('').trim()];
  }
  return out;
}

function panel(heading: string) {
  const dialog = document.createElement('dialog');
  dialog.className = 'talk';
  dialog.innerHTML =
    '<form method="dialog"><header><img alt="" hidden /><span class="phone" aria-hidden="true" hidden>☎</span>' +
    '<b></b><button aria-label="Close">×</button></header><small></small><p class="bubble"></p><nav></nav></form>';
  dialog.querySelector('small')!.textContent = heading;
  dialog.querySelector('small')!.hidden = !heading;
  const img = dialog.querySelector('img')!;
  const handset = dialog.querySelector<HTMLElement>('.phone')!;
  const bubble = dialog.querySelector<HTMLElement>('.bubble')!;
  const api = {
    dialog,
    nav: dialog.querySelector('nav')!,
    // Number-key handler for whatever the panel is showing now.
    keys: (_e: KeyboardEvent) => {},
    // Shows one message: the speaker's face and name, and the line itself.
    show(m: Message) {
      const face = faces[m.who];
      img.hidden = !face;
      if (face) img.src = face;
      handset.hidden = !!face;
      dialog.querySelector('b')!.textContent = m.who;
      bubble.textContent = m.text;
      bubble.classList.remove('pop');
      void bubble.offsetWidth;
      bubble.classList.add('pop');
    },
    open(closed: () => void) {
      dialog.addEventListener(
        'close',
        () => {
          dialog.remove();
          closed();
        },
        { once: true },
      );
      document.body.append(dialog);
      dialog.showModal();
    },
  };
  dialog.addEventListener('keydown', (e) => api.keys(e));
  return api;
}

// Plays messages one at a time: each is spoken, and Next (click, tap, Enter or 1) moves on.
function sequence(
  p: ReturnType<typeof panel>,
  messages: Message[],
  speak: (line: string, voice: VoiceGender) => void,
  finish: () => void,
) {
  const next = document.createElement('button');
  next.type = 'button';
  next.className = 'next';
  let i = 0;
  const step = () => {
    if (i === messages.length) return finish();
    const m = messages[i++];
    p.show(m);
    speak(m.text, m.voice);
    next.textContent = i === messages.length ? 'OK' : 'Next ▸';
  };
  next.onclick = step;
  p.nav.replaceChildren(next);
  p.keys = (e) => {
    if (e.key === '1') next.click();
  };
  step();
  next.focus();
}

type Options = {
  id: string;
  chapter: number;
  seen: ReadonlySet<string>;
  speak: (line: string, voice: VoiceGender) => void;
  // A topic was heard; the key identifies it for the save.
  heard: (key: string) => void;
  closed: () => void;
};

// An optional chat with a townsperson.
export function openTalk(tree: Talk, o: Options) {
  const who = speakers[o.id];
  const p = panel('');
  const say = (text: string) =>
    chunks(text).map((line): Message => ({ who: who.name, text: line, voice: who.voice }));
  const keyOf = (i: number) => o.id + '#' + o.chapter + '#' + i;
  const menu = () => {
    const topics = tree.topics.map(([label, reply], i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.classList.toggle('seen', o.seen.has(keyOf(i)));
      button.textContent = i + 1 + '. ' + label;
      button.onclick = () => {
        o.heard(keyOf(i));
        sequence(p, say(reply), o.speak, menu);
      };
      return button;
    });
    const bye = document.createElement('button');
    bye.textContent = 'Goodbye';
    bye.className = 'bye';
    p.nav.replaceChildren(...topics, bye);
    // Keys 1 to 9 pick a topic on desktop; Escape closes through the dialog itself.
    p.keys = (e) => topics[Number(e.key) - 1]?.click();
  };
  p.open(o.closed);
  sequence(p, say(tree.greeting), o.speak, menu);
}

// The daily payphone call: every message, then the shift can start.
export function openCall(
  messages: Message[],
  heading: string,
  speak: (line: string, voice: VoiceGender) => void,
  closed: () => void,
) {
  const p = panel(heading);
  p.open(closed);
  sequence(p, messages, speak, () => p.dialog.close());
}
