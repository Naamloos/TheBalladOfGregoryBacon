import type { VoiceGender } from './tts';

// Career mode: a short, absurd placeholder campaign. All story content lives in `chapters` so the
// developer's own outline can replace it without touching the engine below.
export type StoryEvent =
  'served' | 'delivered' | 'lunch' | 'star' | 'taxes' | 'john' | 'trophy' | 'irs';
type Goal = {
  text: string;
  need: number;
  // Counted from events, or read from the shift (cash held, day reached).
  on?: StoryEvent;
  read?: 'cash' | 'day';
};
export type Line = { who: string; text: string; voice: VoiceGender };
// intro plays on a chapter's first morning, daily on the others, outro when it is completed.
type Chapter = {
  title: string;
  goals: Goal[];
  intro: Line[];
  daily: Line[];
  outro: Line[];
  reward: number;
};

const boss = (text: string): Line => ({ who: 'Gregory Bacon', text, voice: 'male' });
const petrik = (text: string): Line => ({ who: 'Petrik Hop', text, voice: 'male' });
const phone = (text: string): Line => ({ who: 'The Payphone', text, voice: 'female' });
const irs = (text: string): Line => ({ who: 'Beverly Talon', text, voice: 'female' });

export const chapters: Chapter[] = [
  {
    title: 'Probation Arc',
    goals: [
      { text: 'Serve tickets', need: 3, on: 'served' },
      { text: 'Hold cash', need: 40, read: 'cash' },
    ],
    intro: [
      boss('Hello. It is me, Gregory Bacon. Yes, the one on the sign. No, the sign cannot hear you.'),
      boss(
        'Congratulations. You are Branch Manager now. The last manager turned into a pigeon. Do not ask which pigeon. They all look at me the same way.',
      ),
      boss(
        'Your benefits are the sleeping bag, the parking lot, and the moon. The moon is on loan from my cousin.',
      ),
      boss(
        'Serve three tickets and show me rizz. Hold forty dollars. Aura is not legal tender. I tried. The bank laughed at me in Ohio.',
      ),
    ],
    daily: [
      boss(
        'Probation continues. I am watching. Through a camera. Through several cameras. One camera is just a raisin I believe in.',
      ),
      boss('Do the work. Lock in. Prove you are not another pigeon in a trench coat.'),
    ],
    outro: [
      boss(
        'Three whole customers. Aura detected. My accountant fainted. Here is thirty dollars, paid in exposure and also cash.',
      ),
    ],
    reward: 30,
  },
  {
    title: 'The Tax Priesthood',
    goals: [
      { text: 'File taxes (press M)', need: 1, on: 'taxes' },
      { text: 'Serve tickets', need: 8, on: 'served' },
    ],
    intro: [
      phone(
        'Ring ring. I am the payphone. I have no hands, so I ring myself. The IRS is writing your name in a very small notebook. With a very small fanum tax.',
      ),
      boss(
        'Open the shift report with M and file your taxes. The IRS fears only the letter M. Nobody knows why. M stands for mewing.',
      ),
    ],
    daily: [
      boss('The IRS still believes in you. That is their first mistake. Their second mistake is the hat.'),
      boss('File the taxes, serve the people, and nobody gets audited into a pigeon. Again.'),
    ],
    outro: [
      irs('Filing detected. The notebook is crying. I will return in spirit, and in a bigger hat.'),
      boss('Forty dollars. Do not tell the notebook. The notebook is a snitch. It glazes the government.'),
    ],
    reward: 40,
  },
  {
    title: 'The Lunch Prophecy',
    goals: [
      { text: 'Serve lunch specials (12:00 to 14:00)', need: 3, on: 'lunch' },
      { text: 'Deliver night orders', need: 2, on: 'delivered' },
    ],
    intro: [
      petrik(
        'Coo. Sorry. Wrong animal. Ahem. The ancient lunch special glows at noon. Whoever serves it thrice shall be spared from the skibidi bun.',
      ),
      boss(
        'Get off my payphone, rabbit. Also deliver two things at night. Nobody knows why. It is in the lore. The lore is a napkin I sneezed on.',
      ),
    ],
    daily: [
      boss('The prophecy continues. Noon is coming. It does not care about your feelings. Noon is sigma.'),
      boss('Serve the special at lunch. After dark, bags. Everyone respects bags. Bags are the final boss of trust.'),
    ],
    outro: [
      boss(
        'Prophecy complete. I did not read it. I had my nephew read it to me in a TikTok voice. Take sixty dollars and a motivational fog.',
      ),
    ],
    reward: 60,
  },
  {
    title: 'The Star Delivery',
    goals: [
      { text: 'Earn the starred delivery stunt tip', need: 1, on: 'star' },
      { text: 'Reach day', need: 4, read: 'day' },
    ],
    intro: [
      phone(
        'The neighbors only open their doors at night. One order is starred. The star is lying about being a star. It is giving lamppost.',
      ),
      boss(
        'Jump or crouch near the star with the right bag. Do not ask. The bag knows. The bag has seen things. The bag went to Ohio once and came back different.',
      ),
    ],
    daily: [
      boss('A star walks among us tonight. Possibly. Probably a neighbor with a doorbell and delusions. Delulu is the solulu.'),
      boss('Jump for tips. Crouch for tips. Do not walk like a normal person. Normal people do not get tips. Normal people get mortgages.'),
    ],
    outro: [
      phone('The star is satisfied. The star says thank you. The star is also a pigeon. Everything is a pigeon. Hang up.'),
      petrik('Great stunt. Ten out of ten. My lawyer gives it a seven. He is jealous.'),
    ],
    reward: 80,
  },
  {
    title: 'Final Boss Energy',
    goals: [
      { text: 'Survive a Gregory Bacon inspection', need: 1, on: 'john' },
      { text: 'Hold cash', need: 300, read: 'cash' },
    ],
    intro: [
      boss(
        'Final inspection. I arrive when I arrive. I will be in a good mood or a bad mood. Both cost money. The good mood costs more.',
      ),
      boss(
        'Hold three hundred dollars. Be sigma. Be calm. Be extremely cooked, but quietly. Like a ham at a funeral.',
      ),
    ],
    daily: [
      boss('Inspection day is near. Look sharp. Smell fine. Be cash. Become the receipt.'),
      boss('Hold the numbers. Do not throw buns at me. A trophy is acceptable. A trophy shaped like me is mandatory.'),
    ],
    outro: [
      boss(
        'You did it. The chain, it turns out, was only ever this one building. The other four hundred branches are a screensaver. It bounces. Sometimes it hits the corner. I cry.',
      ),
      petrik('I am regional manager now. Of what region? The left half of the parking lot. Coo. Old habits.'),
      boss(
        'You are promoted to Branch Manager of the same branch. Raise: two hundred dollars. The title is now in a bigger font.',
      ),
      phone('Career complete. Endless unlocked. Same branch, same pigeon, infinite slop. Brain fully rotted. Congratulations.'),
    ],
    reward: 200,
  },
];

// A Career day has two phases that never overlap. Story time comes first: the restaurant is
// hidden and stopped, the compass points at the payphone, and answering it plays a call with Gregory
// Bacon that sets the day's goals. Service time is the normal shift, with no story until the next
// morning. Story is only ever shown in the call panel, never in the caption pop-ups.
const openers = [
  'Manager. You picked up. I was about to hang up. I was not. I never hang up. My hands are hooves.',
  'Good morning. Or whatever this is. It is a Tuesday in my heart and a Friday in my wallet.',
  'Ah, the payphone works. I was not sure. I paid for it in exposure and one gyatt.',
  'Rise and grind. Mostly grind. The buns will not smash themselves. I asked them.',
  'It is me. Bacon. Gregory Bacon. Do not say the full name out loud, it summons the sign.',
  'I am calling from my yacht. The yacht is a bathtub. Do not perceive me.',
];

export type StoryState = {
  chapter: number;
  progress: number[];
  seen: string[];
  // False until today's payphone call has been answered.
  briefed: boolean;
};

export function validStory(value: unknown): value is StoryState {
  const s = value as StoryState | undefined;
  return (
    !!s &&
    Number.isInteger(s.chapter) &&
    s.chapter >= 0 &&
    s.chapter <= chapters.length &&
    Array.isArray(s.progress) &&
    s.progress.length === (chapters[s.chapter]?.goals.length ?? 0) &&
    s.progress.every((n) => Number.isFinite(n) && n >= 0) &&
    Array.isArray(s.seen) &&
    s.seen.length < 500 &&
    typeof s.briefed === 'boolean' &&
    s.seen.every((key) => typeof key === 'string' && key.length < 40)
  );
}

type Hooks = {
  reward: (amount: number) => void;
  // The call is over, so the shift can start.
  briefed: () => void;
  shift: () => { day: number; balance: number };
};

export class Story {
  chapter = 0;
  progress: number[] = [];
  // Optional chat topics already heard, shown ticked in the talk panel.
  seen = new Set<string>();
  active = false;
  briefed = true;
  // Today's payphone call, and the chapter heading shown above it.
  call: Line[] = [];
  heading = '';
  private panel = document.querySelector<HTMLElement>('#story')!;

  constructor(private hooks: Hooks) {}

  get finished() {
    return this.chapter >= chapters.length;
  }
  // Story time: the shift is stopped until the payphone call has been answered.
  get waiting() {
    return this.active && !this.briefed;
  }
  // Serves the chapter still needs, or null when no serve goal is active. Orders stop arriving once
  // the ones already on the floor would meet it, so the story is what moves the day on.
  get servesLeft(): number | null {
    if (!this.active || this.finished || this.waiting) return null;
    const i = chapters[this.chapter].goals.findIndex((goal) => goal.on === 'served');
    return i < 0 ? null : Math.max(0, chapters[this.chapter].goals[i].need - this.progress[i]);
  }
  // Every goal of the chapter is met; the next payphone call ends it and starts the next.
  get ready() {
    return (
      !this.finished &&
      chapters[this.chapter].goals.every((goal, i) => this.progress[i] >= goal.need)
    );
  }

  // A new career starts at chapter one with its introduction. A restored one resumes silently.
  start(state?: StoryState) {
    this.active = true;
    if (state) {
      this.chapter = state.chapter;
      this.progress = state.progress.slice();
      this.seen = new Set(state.seen);
      this.briefed = state.briefed;
      if (!this.briefed) this.prepare(false);
    } else {
      this.chapter = 0;
      this.seen.clear();
      this.progress = chapters[0].goals.map(() => 0);
      this.briefed = false;
      this.prepare(true);
    }
    this.render();
  }
  // Called each morning, or as soon as a chapter's goals are met. A finished chapter plays its ending first, then the next one's introduction.
  dayStart() {
    if (!this.active) return;
    if (this.ready) {
      const ending = chapters[this.chapter];
      this.hooks.reward(ending.reward);
      this.chapter++;
      this.progress = this.finished ? [] : chapters[this.chapter].goals.map(() => 0);
      this.briefed = false;
      this.prepare(true, ending.outro);
    } else if (!this.finished) {
      this.briefed = false;
      this.prepare(false);
    }
    this.render();
  }
  // Builds the call: any chapter ending, then the introduction or a daily briefing, then the goals.
  private prepare(first: boolean, ending: Line[] = []) {
    const lines = [...ending];
    if (this.finished) {
      this.heading = 'Career complete';
      this.call = lines;
      return;
    }
    const chapter = chapters[this.chapter];
    const day = this.hooks.shift().day;
    this.heading = 'Chapter ' + (this.chapter + 1) + ' · ' + chapter.title;
    lines.push(
      ...(first
        ? chapter.intro
        : [
            { who: 'Gregory Bacon', text: openers[day % openers.length], voice: 'male' as const },
            ...chapter.daily,
          ]),
    );
    const todo = chapter.goals
      .filter((goal, i) => this.progress[i] < goal.need)
      .map((goal) => goal.text + ', ' + (goal.read === 'cash' ? '$' : '') + goal.need);
    lines.push({
      who: 'Gregory Bacon',
      text:
        'Today, your goals. ' +
        todo.join('. ') +
        '. Do them, then sleep in the bag. That is the job. That is also the whole lifestyle.',
      voice: 'male',
    });
    this.call = lines;
  }
  snapshot(): StoryState {
    return {
      chapter: this.chapter,
      progress: this.progress.slice(),
      seen: [...this.seen],
      briefed: this.briefed,
    };
  }

  note(event: StoryEvent, amount = 1) {
    if (!this.active || this.finished) return;
    const goals = chapters[this.chapter].goals;
    goals.forEach((goal, i) => {
      if (goal.on === event) this.progress[i] = Math.min(goal.need, this.progress[i] + amount);
    });
    this.render();
  }
  // An optional chat topic was heard.
  heard(key: string) {
    this.seen.add(key);
  }
  // The call ended: story time is over and the shift can start.
  answered() {
    if (this.briefed) return;
    this.briefed = true;
    this.call = [];
    this.render();
    this.hooks.briefed();
  }
  // Cash and day goals read the shift once a second rather than waiting for an event.
  private polled = 0;
  update(dt: number) {
    if (!this.active || this.finished) return;
    this.polled += dt;
    if (this.polled < 1) return;
    this.polled = 0;
    const now = this.hooks.shift();
    chapters[this.chapter].goals.forEach((goal, i) => {
      if (goal.read)
        this.progress[i] = Math.min(
          goal.need,
          goal.read === 'cash' ? Math.max(0, now.balance) : now.day,
        );
    });
    this.render();
  }

  render() {
    const shown = this.waiting;
    document.body.classList.toggle('story-time', shown);
    this.panel.replaceChildren();
    this.panel.hidden = !this.active;
    if (this.panel.hidden) return;
    const title = document.createElement('b');
    if (this.finished && !shown) {
      title.textContent = 'Career complete · Endless';
      this.panel.append(title);
      return;
    }
    // Story time shows a single line; the compass does the pointing.
    if (shown) {
      title.textContent = 'Answer the payphone';
      this.panel.append(title);
      return;
    }
    const chapter = chapters[this.chapter];
    title.textContent = this.chapter + 1 + '/' + chapters.length + ' · ' + chapter.title;
    const list = document.createElement('ul');
    chapter.goals.forEach((goal, i) => {
      const item = document.createElement('li');
      const done = this.progress[i] >= goal.need;
      item.className = done ? 'done' : '';
      const text = document.createElement('span');
      text.textContent = goal.text;
      const amount = document.createElement('i');
      const have = Math.floor(this.progress[i]);
      amount.textContent =
        goal.read === 'cash' ? '$' + have + ' / $' + goal.need : have + ' / ' + goal.need;
      item.append(text, amount);
      list.append(item);
    });
    this.panel.append(title, list);
  }
}
