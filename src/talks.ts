import type { VoiceGender } from './tts';
import { shopkeepers } from './shops';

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
  'shopkeeper-loaf': { name: 'Arthur Crumb', voice: 'male', face: '/shopkeeper-loaf.png' },
  'shopkeeper-bank': { name: 'Millicent Ledger', voice: 'female', face: '/shopkeeper-bank.png' },
  'shopkeeper-bytes': { name: 'Chipper Hook', voice: 'male', face: '/shopkeeper-bytes.png' },
  'shopkeeper-suds': { name: 'Dorothy Lint', voice: 'female', face: '/shopkeeper-suds.png' },
};

const talk = (greeting: string, ...topics: [string, string][]): Talk => ({ greeting, topics });

const gail = [
  talk(
    'Good morning. I am Gail Mail, and I am a pigeon. Your predecessor was my cousin. He is well. He lives in the trash can now, by choice, and refers to it as a penthouse.',
    [
      'Who was the last manager?',
      'Pigeon Steve. He ran this branch for nine years on one bun and a great deal of confidence. Then he became a pigeon. It is a normal career path. People say he still stands near the fryer.',
    ],
    [
      'Any advice?',
      'Serve quickly, and treat every pickle with suspicion. A pickle holding a clipboard has an agenda, and it is never yours.',
    ],
    [
      'What is in your mail?',
      'Letters addressed to me, from me. I am doing very well, thank you for asking. One of them is a single word in cursive. I have framed it, and I will not say which word.',
    ],
  ),
  talk(
    'The IRS wears a hat and carries a grudge. The hat wears a smaller hat. It is hats all the way up, and I have stopped looking.',
    [
      'How do I beat the IRS?',
      'You do not beat the IRS. You press M and you wait. Loud weeping is taxed separately, so please weep quietly.',
    ],
    [
      'Do you pay taxes?',
      'I am a pigeon. My tax bracket is breadcrumbs. I was audited by a duck last year, and I won. I do not wish to discuss how.',
    ],
    [
      'Tell me a rumor.',
      'It is said that Gregory Bacon sleeps in a vault of unsold buns. I have looked into it. The buns sleep in a vault of Gregory Bacon. The distinction matters to them.',
    ],
  ),
  talk(
    'Noon is a serious time. Pigeons feel it in the knees. We have had knees since Tuesday, and we are still adjusting.',
    [
      'What about the lunch special?',
      'It rotates. Cheese, bun, pickles, sponge, soda, eyeball. It is a balanced diet. The eyeball is excellent, and it is also observing you.',
    ],
    [
      'And night deliveries?',
      'The neighbours open their doors only for bags. A man once knocked with a box. We do not speak of the box.',
    ],
    [
      'Any gossip?',
      'Jack Track has been running in circles for forty days. He calls it a strategy. The circle is now a trench, and I have measured it.',
    ],
  ),
  talk(
    'A starred delivery. I have seen it. It twinkles, which I find suspicious. Real stars do not twinkle in this town. They flicker.',
    [
      'Who is the star?',
      'I cannot say. I can say that it has feathers, a mortgage and nine hundred followers. Eight hundred of those are automated. One is me.',
    ],
    [
      'How do I do the stunt?',
      'Jump or crouch near the door while carrying the correct bag. The resident enjoys a performance. Do not overdo it. Too much is embarrassing for everyone.',
    ],
    [
      'Anything else?',
      'Maintain your posture. Dignity is mostly posture. I once fell off a lamppost and recovered my dignity by refusing to explain.',
    ],
  ),
  talk(
    'The boss is coming. I can feel it in my feathers, in my taxes, and in a third place that I will not describe.',
    [
      'What does Gregory want?',
      'Good order, strong numbers and nobody throwing buns at his head. He will accept two of the three. He will not accept the third.',
    ],
    [
      'Any last advice?',
      'Whatever happens, behave as though it was intentional. That is management. It is also how I fly. I have never once meant to.',
    ],
    [
      'Is Gregory really rich?',
      'He owns the sign, the building and my left wing, allegedly. I rent the wing back on weekends. Flight is a subscription now.',
    ],
  ),
  talk(
    'Branch Manager of the same branch. I am proud of you, and I am hungry. Pride does not leave crumbs.',
    [
      'What happens now?',
      'Endless service. The same branch, with new problems. It is called a career. My cousin calls it a trash can. It is the same thing with a different lid.',
    ],
    [
      'Thanks for everything.',
      'I did nothing. That is why it worked. It is my entire method.',
    ],
    [
      'Tell me a rumor.',
      'The other four hundred branches are one screensaver, in very high resolution. If it hits the corner, Gregory gets a wish. He always wishes for more corners.',
    ],
  ),
];

const early = talk(
  'Jack Track, drive-through athlete. The record is three seconds. I intend to beat it on foot. My feet are not cars. That is the difficult part.',
  [
    'Why run?',
    'Cars are slow and legs are free. Corporate told me legs are not billable. I told them it was a skill issue. They fined my left leg.',
  ],
  [
    'Any service tips?',
    'Hand the meal through the window at speed. Speed is a form of respect. Accuracy is a separate form of respect, and I have not studied it.',
  ],
  [
    'Who are you?',
    'I have two jobs. One is running. The other is being named Jack Track. The second one pays better, and I am frankly surprised by that.',
  ],
);
const middle = talk(
  'Lunch special at noon. I sprint towards it, and it goes nowhere. We are the same, the lunch and I.',
  [
    'What is the special?',
    'A rotating menu of questionable decisions. Today it may be an eyeball. I ate one at full speed once. It watched me the entire time. I respected that.',
  ],
  [
    'What about nights?',
    'At night I deliver cardio to the pavement. It is free. The pavement has never tipped.',
  ],
  [
    'Seen Gregory?',
    'Gregory Bacon walks in as though the room owes him rent. The room does owe him rent. I owe him rent. My shadow owes him rent.',
  ],
);
const late = talk(
  'I am faster than the drive-through now. I am also dizzy. I can hear colours, mostly beige.',
  [
    'Congratulations?',
    'Thank you. I timed myself with a stopwatch borrowed from fate. Fate would like it back, so I am running from fate now. It is excellent cardio.',
  ],
  [
    'What is next?',
    'More laps. There will be no end to the laps. My feet have filed for divorce, and I plan to outrun the paperwork.',
  ],
  [
    'Any warnings?',
    'Do not eat the sponge raw. I learned this mid-sprint. I am still producing bubbles, and I would like it to stop.',
  ],
);
const jack = [early, early, middle, middle, late, late];

const brendaEarly = talk(
  'You are the new manager across the alley. You smell faintly of fryer oil and optimism. Both will fade by Tuesday.',
  [
    'Why is The Loaf closed?',
    'I ate the business plan. It was written on focaccia. It was the best decision I made all quarter.',
  ],
  [
    'What is wrong with our buns?',
    'They bounce, manager. Bread should not have a vertical leap. One of your buns cleared the roof of Gravy Bank last week.',
  ],
  [
    'Got any kitchen advice?',
    'Keep both grills busy and never drop your starter. If you do not have a starter, use dish soap and hope. I have seen it work once.',
  ],
);
const brendaLate = talk(
  'You are still standing and still flipping slop. My sourdough respects you now. It bubbled twice when you walked past.',
  [
    'How is Gravy Bank next door?',
    'It is locked. The gravy is kept in a vault with three locks and a furious goose. It is sensible banking.',
  ],
  [
    'Seen Gregory Bacon around?',
    'He tried to franchise my bakery as Gregory Bacon\u2019s Carb Pit. I showed him my rolling pin. He left on his toes.',
  ],
  [
    'Will you ever reopen?',
    'Perhaps next century. For now I bake only for my own satisfaction and to intimidate passing pigeons.',
  ],
);
const brenda = [brendaEarly, brendaEarly, brendaEarly, brendaLate, brendaLate, brendaLate];

const sidneyEarly = talk(
  'Please do not touch my dial. I am off duty, I am off the hose, and I am in a mood.',
  [
    'Why are you outside Suds?',
    'Someone put a spare tyre and three jars of pickles in my drum. I walked out of the front door. That is the entire story.',
  ],
  [
    'Whose red sock is that?',
    'Mine. It was legally abandoned after one cycle. I wear it on my fist for dignity and for emphasis.',
  ],
  [
    'What about Bait & Bytes?',
    'A fine shop. I bought a worm and a USB stick there. I plugged in the worm by mistake. It now runs faster than your register.',
  ],
);
const sidneyLate = talk(
  'Look at the manager. You still smell like a fried car battery. I can wash that out for twelve quarters.',
  [
    'Can you clean my uniform?',
    'You do not have a uniform. You have a sleeping bag and a lot of confidence. Both would need industrial bleach.',
  ],
  [
    'Heard any town gossip?',
    'Beverly Talon tried to audit my coin slot. I went into spin and launched her clipboard into orbit. It has not come back.',
  ],
  [
    'Are you okay?',
    'I have never been better. I am slightly soapy and mildly unbalanced, and I am completely unbothered.',
  ],
);
const sidney = [sidneyEarly, sidneyEarly, sidneyEarly, sidneyLate, sidneyLate, sidneyLate];

const margeEarly = talk(
  'The new manager. Please keep your shoes off the lawn. I measure every blade of grass, and I do it with resentment.',
  [
    'Do you live on Main Street?',
    'I oversee Main Street. It is unofficial, and I do it in very good sunglasses. Someone has to maintain standards.',
  ],
  [
    'Any tips on the neighbors?',
    'They open their doors at night, for paper bags only. Do not bring loose food to a porch. It is uncivilised.',
  ],
  [
    'Why the giant shears?',
    'Hedges, weeds and unsolicited opinions. Mostly the opinions. They grow back very quickly in this town.',
  ],
);
const margeLate = talk(
  'You survived the dinner rushes. I am surprised. I am so surprised that I am turning pink, which is difficult, because I am already pink.',
  [
    'Which house tips best?',
    'Whichever one is marked with a star on your ticket. Jump or crouch on the porch. They appreciate a performance.',
  ],
  [
    'What do you think of Gregory\u2019s billboard?',
    'It is tasteless. It blocks the afternoon sun on my daisies. I am one bad Tuesday away from trimming the posts.',
  ],
  [
    'Who is your favorite neighbor?',
    'Carl Curb, down the pavement. He is quiet, he is yellow, and he hates jaywalkers. We share an interest in glaring at traffic.',
  ],
);
const marge = [margeEarly, margeEarly, margeEarly, margeLate, margeLate, margeLate];

const carlEarly = talk(
  'Stop. Pedestrians have the right of way, and I have the right to stand here looking stern.',
  [
    'Is there even traffic?',
    'There are drive-through drivers and a rabbit doing sprints. That is plenty of traffic for one hydrant.',
  ],
  [
    'What happens past the road signs?',
    'You trip, and you land behind the restaurant. The zoning rules out here are very strict, and I did not write them.',
  ],
  [
    'Got any safety advice?',
    'Look both ways, pay your taxes, and check the station colour before you throw a hot meal. That last one is not an official rule. It is advice.',
  ],
);
const carlLate = talk(
  'I am still on patrol. There have been no jaywalking incidents on my watch. There have been several airborne burgers, but I have no jurisdiction over the air.',
  [
    'Did you see Beverly Talon?',
    'She came down Main Street rattling her pearls. I raised the stop paddle. She gave me a deduction and kept walking.',
  ],
  [
    'Are you ever off duty?',
    'A hydrant does not clock out. I sleep standing up, with one eye on Bacon Plaza and none on illegal parking, because I see all of it.',
  ],
  [
    'Any final words of wisdom?',
    'Stay hydrated and stay grounded. If Gregory Bacon tells you the sleeping bag is a perk, ask for a pillow.',
  ],
);
const carl = [carlEarly, carlEarly, carlEarly, carlLate, carlLate, carlLate];

const arthurTalk = talk(
  'Good morning. Arthur Crumb, The Loaf. Yes, Brenda walked out with the sourdough. No, I will not be closing. Mother Number Four and I have a lease.',
  [
    'How is business?',
    'Dense. Yesterday a customer dropped a rye loaf and fractured the pavement. I considered it a five-star review.',
  ],
  [
    'What do you think of our buns?',
    'Suspiciously round and emotionally hollow. Bring me one during service and I will pay eight dollars just to remove it from the neighbourhood.',
  ],
  [
    'What is Mother Number Four?',
    'A sourdough starter from 1987. It has voting rights in this building and objects strongly to Gregory Bacon.',
  ],
);
const millicentTalk = talk(
  'Gravy Bank. Millicent Ledger speaking. Please keep your hands off the vault wheel and your pen attached to its chain.',
  [
    'Why is there gravy in the vault?',
    'Municipal policy since 1974. Cash fluctuates, Manager. A properly thickened brown gravy holds its value through any recession.',
  ],
  [
    'Can I get a loan?',
    'Use the ATM on the east wall during service for your ten-dollar daily municipal gravy dividend. That is the extent of our generosity.',
  ],
  [
    'Does Gregory Bacon bank here?',
    'He has four accounts, one yacht ledger and an unpaid invoice for a golden stapler. We are very polite to him.',
  ],
);
const chipperTalk = talk(
  'Bait and Bytes. Chipper Hook. Whether it is trout or a frozen motherboard, the answer is usually fresh bait and a reboot.',
  [
    'Why sell bait and computers together?',
    'Both require patience, cold storage and explaining to customers that water damage is not covered under warranty.',
  ],
  [
    'What is that arcade machine?',
    'Slop-Man. One dollar a play. Beat the high score during service and it dispenses five dollars in warm quarters.',
  ],
  [
    'Do you need anything from the restaurant?',
    'Bring me a car battery or an eyeball during service. Ten dollars for the consultation. Please do not ask which shelf it goes on.',
  ],
);
const dorothyTalk = talk(
  'Suds Laundromat. Dorothy Lint. We are open twenty-four hours, despite Sidney Suds walking off the job on his own legs.',
  [
    'What happened with Sidney?',
    'He developed opinions in 2019, swallowed a red sock and marched onto the pavement. Machine Three still shakes in solidarity.',
  ],
  [
    'Any tips for the laundromat?',
    'Nudge Machine Three during service if you need pocket change. And if you bring dish soap or a sponge, I will pay eight dollars to copy the label.',
  ],
  [
    'Whose socks are on the board?',
    'Half the town’s. Gregory Bacon lost a monogrammed cashmere sock and offered two dollars. I framed the letter.',
  ],
);
const arthur = [arthurTalk];
const millicent = [millicentTalk];
const chipper = [chipperTalk];
const dorothy = [dorothyTalk];

// One more optional topic per conversation, appended after the main ones so saved keys stay valid.
// Each list is indexed like its tree: by chapter, clamped to the last entry.
const extras: Record<string, [label: string, reply: string][]> = {
  'town-mail': [
    ['What do you do all day?', 'I fly, I deliver and I sit on the wire. It is the same as being a manager, with better views.'],
    ['Do you like the restaurant?', 'I like the smell. I like the parking lot more. A parking lot is a pigeon\u2019s idea of a garden.'],
    ['Do you ever sleep?', 'I sleep standing up on one leg. It is considered rude in some cultures, and I have not met them.'],
    ['What is your biggest fear?', 'Rain on a delivery day. A wet letter is a letter that has lost its dignity.'],
    ['Why do you work?', 'Someone must deliver the mail. I have decided that it is me, and I did it without being asked.'],
    ['Any last thoughts?', 'Be kind to the pigeons. Eventually, you will become one. It is only a matter of time and paperwork.'],
  ],
  'town-track': [
    ['How fast are you?', 'Faster than I was, slower than I will be. I have been told that is not a number.'],
    ['Do you ever rest?', 'I stand still for three seconds every Sunday. It is very emotional.'],
    ['Why pink sneakers?', 'They were on sale. They have also made me ten percent faster, which I attribute to confidence.'],
  ],
  'town-loaf': [
    ['What is your signature loaf?', 'It is a dark, dense loaf, aged for three days. It is called The Verdict.'],
    ['Do you miss the shop?', 'I miss the smell. I miss the customers less. They did not understand the crust.'],
    ['Any baking secrets?', 'Patience, salt and quiet resentment. The resentment is optional, but it improves the rise.'],
  ],
  'town-suds': [
    ['What was in your drum?', 'A tyre, three jars of pickles and a note. I have not read the note. It was damp.'],
    ['Do you like being a person?', 'I like the boots. I like the walking. I am less sure about the people.'],
    ['Do you have any hobbies?', 'I spin. It is a hobby and a profession. It is also a coping mechanism.'],
  ],
  'town-hedge': [
    ['Do you garden?', 'I do not garden. I enforce the garden. There is a difference, and the plants know it.'],
    ['Why one leg?', 'It is a matter of balance and judgement. The other leg is on standby.'],
    ['What is your favourite flower?', 'The daisy. It is honest, it is white and it does not argue with me.'],
  ],
  'town-curb': [
    ['What are you guarding?', 'The street. It does not need guarding, but it is not my place to tell it that.'],
    ['Do dogs bother you?', 'They have a view on hydrants. I have a view on dogs. Neither of us will discuss it.'],
    ['What is your biggest dream?', 'A fully compliant pavement. It is a small dream, and it is mine.'],
  ],
  'shopkeeper-loaf': [
    ['Do you miss Brenda?', 'I miss her proofing basket. She took the good one.'],
  ],
  'shopkeeper-bank': [
    ['Is my money safe?', 'Your cash is safe. Your gravy is safer.'],
  ],
  'shopkeeper-bytes': [
    ['Is the worm cooler loud?', 'It runs at four degrees and eighty decibels. The worms prefer bass.'],
  ],
  'shopkeeper-suds': [
    ['Why no car batteries?', 'They dent the drums and void the spin warranty.'],
  ],
};

const trees: Record<string, Talk[]> = {
  'town-mail': gail,
  'town-track': jack,
  'town-loaf': brenda,
  'town-suds': sidney,
  'town-hedge': marge,
  'town-curb': carl,
  'shopkeeper-loaf': arthur,
  'shopkeeper-bank': millicent,
  'shopkeeper-bytes': chipper,
  'shopkeeper-suds': dorothy,
};

// A required choice in the same panel as the town conversations. Picking one closes it and runs it.
export function openChoice(heading: string, text: string, options: [label: string, run: () => void][]) {
  const p = panel('');
  p.dialog.oncancel = (e) => e.preventDefault();
  p.dialog.querySelector<HTMLElement>('header button')!.hidden = true;
  p.show({ who: heading, text, voice: 'male' });
  p.dialog.querySelector<HTMLElement>('.phone')!.hidden = true;
  const buttons = options.map(([label, run], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = i + 1 + '. ' + label;
    button.onclick = () => {
      p.dialog.close();
      run();
    };
    return button;
  });
  p.nav.replaceChildren(...buttons);
  p.keys = (e) => buttons[Number(e.key) - 1]?.click();
  p.open(() => {});
  buttons[0]?.focus();
}

// Registers a character whose conversations live outside this file.
export function addTalk(id: string, speaker: (typeof speakers)[string], set: Talk[]) {
  speakers[id] = speaker;
  trees[id] = set;
}

// The tree for this character at this chapter (past the last chapter, the finished set).
export function talkFor(id: string, chapter: number) {
  const set = trees[id];
  if (!set) return undefined;
  const index = Math.min(chapter, set.length - 1);
  const more = extras[id]?.[Math.min(index, extras[id].length - 1)];
  const tree = set[index];
  return more ? { greeting: tree.greeting, topics: [...tree.topics, more] } : tree;
}

// Who is shown beside each line. The payphone has no picture, so it shows a handset.
const faces: Record<string, string> = {
  'Gregory Bacon': '/gregory-full.png',
  'Petrik Hop': '/petrik.png',
  'Beverly Talon': '/irs.png',
  'Sal Monella': '/inspector.png',
  'Francine Fork': '/critic.png',
  'Gail Mail': '/gail-mail.png',
  'Jack Track': '/jack-track.png',
  'Brenda Loaf': '/brenda-loaf.png',
  'Sidney Suds': '/sidney-suds.png',
  'Marge Hedge': '/marge-hedge.png',
  'Carl Curb': '/carl-curb.png',
};

function faceFor(who: string) {
  if (faces[who]) return faces[who];
  const keeper = shopkeepers.find((s) => s.name === who);
  return keeper ? `/${keeper.id}.png` : '';
}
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
      const face = faceFor(m.who);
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
  speak: (line: string, voice: VoiceGender, speaker: string) => void,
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
    speak(m.text, m.voice, m.who);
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
  speak: (line: string, voice: VoiceGender, speaker: string) => void;
  // A topic was heard; the key identifies it for the save.
  heard: (key: string) => void;
  closed: () => void;
  // An optional last topic that closes the panel and then runs, such as a shopkeeper's wares.
  extra?: [label: string, run: () => void];
};

// An optional chat with a townsperson.
export function openTalk(tree: Talk, o: Options) {
  const who = speakers[o.id];
  const p = panel('');
  // The Goodbye topic closes the conversation; Escape still works on desktop.
  p.dialog.querySelector<HTMLElement>('header button')!.hidden = true;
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
    if (o.extra) {
      const [label, run] = o.extra;
      const shop = document.createElement('button');
      shop.type = 'button';
      shop.textContent = topics.length + 1 + '. ' + label;
      shop.onclick = () => {
        // Run in the same task as the close: a frame between the two would hand the mouse back to look control.
        p.dialog.close();
        run();
      };
      topics.push(shop);
    }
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
  speak: (line: string, voice: VoiceGender, speaker: string) => void,
  closed: () => void,
) {
  const p = panel(heading);
  p.open(closed);
  sequence(p, messages, speak, () => p.dialog.close());
}
