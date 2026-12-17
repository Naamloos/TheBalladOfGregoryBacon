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
// intro plays on a chapter's first morning, daily rotates by day on later mornings, outro when completed.
type Chapter = {
  title: string;
  goals: Goal[];
  intro: Line[];
  daily: Line[][];
  outro: Line[];
  reward: number;
};

const boss = (text: string): Line => ({ who: 'Gregory Bacon', text, voice: 'male' });
const petrik = (text: string): Line => ({ who: 'Petrik Hop', text, voice: 'male' });
const phone = (text: string): Line => ({ who: 'The Payphone', text, voice: 'female' });
const irs = (text: string): Line => ({ who: 'Beverly Talon', text, voice: 'female' });
const salmon = (text: string): Line => ({ who: 'Sal Monella', text, voice: 'male' });
const critic = (text: string): Line => ({ who: 'Francine Fork', text, voice: 'female' });
const arthur = (text: string): Line => ({ who: 'Arthur Crumb', text, voice: 'male' });
const millicent = (text: string): Line => ({ who: 'Millicent Ledger', text, voice: 'female' });
const dorothy = (text: string): Line => ({ who: 'Dorothy Lint', text, voice: 'female' });

export const chapters: Chapter[] = [
  {
    title: 'Probationary Period',
    goals: [
      { text: 'Serve tickets', need: 3, on: 'served' },
      { text: 'Hold cash', need: 40, read: 'cash' },
    ],
    intro: [
      boss('Good morning. This is Gregory Bacon, founder and chairman. Yes, the man on the sign. Please do not address the sign.'),
      boss(
        'You are the new Branch Manager. Your predecessor became a pigeon. I will not elaborate, and the legal department has asked that I stop saying "became".',
      ),
      boss(
        'Your compensation package is a sleeping bag, the parking lot and a view of the moon. The moon is on loan from a relative.',
      ),
      boss(
        'Serve three tickets and hold forty dollars. Those are the terms of your probation. I trust you understand how serious this is.',
      ),
    ],
    daily: [
      [
        boss(
          'Your probation continues. You are being observed through several cameras. One of them is a raisin I have chosen to trust.',
        ),
        boss('Do the work. Do not become a pigeon. That is the whole of my feedback.'),
      ],
      [
        arthur(
          'Pardon the intrusion. Arthur Crumb, calling from The Loaf across the back road. Your buns remain alarmingly spherical.',
        ),
        boss(
          'Hang up, Arthur. Manager, ignore the baker. Serve customers, hold your cash and stop looking at the parking lot with longing.',
        ),
      ],
      [
        boss(
          'Another morning on probation. The sleeping bag appears to have improved your posture. I will be billing you for the lumbar support.',
        ),
        boss('Clear the counter, take the money and do not disappoint the raisin.'),
      ],
    ],
    outro: [
      boss(
        'Three tickets and forty dollars. I was prepared for failure, and I have never felt so unprepared for success. Here is thirty dollars. Spend it responsibly.',
      ),
    ],
    reward: 30,
  },
  {
    title: 'Regulatory Compliance',
    goals: [
      { text: 'File taxes (press M)', need: 1, on: 'taxes' },
      { text: 'Serve tickets', need: 8, on: 'served' },
    ],
    intro: [
      phone(
        'This is the payphone. I ring myself, because I have no hands. I am obliged to inform you that the Internal Revenue Service has opened a very small notebook with your name in it.',
      ),
      boss(
        'Open the shift report with M and file your taxes. The agency respects only that letter. Nobody has explained why, and I have stopped asking.',
      ),
    ],
    daily: [
      [
        boss('The IRS still has faith in you. I consider that their first mistake. Their second is the hat.'),
        boss('File the taxes and serve the public. Nobody has to be audited into a pigeon, again.'),
      ],
      [
        irs(
          'Beverly Talon on the line. My clipboard is freshly sharpened and the letter M remains available on your keyboard.',
        ),
        boss('You heard the eagle. Open the shift report, pay the government and keep my furniture inside the building.'),
      ],
      [
        millicent(
          'Millicent Ledger, Gravy Bank. Your ledger has been discussed in three separate meetings, none of them warm.',
        ),
        boss('Thank you, Millicent. Manager, file the taxes and serve eight tickets before the bank starts charging interest in soup.'),
      ],
    ],
    outro: [
      irs('Filing received. The notebook is closed, for now. I will return, in spirit and in a larger hat.'),
      boss('Here is forty dollars. Please do not tell the notebook. It reports everything to the government.'),
    ],
    reward: 40,
  },
  {
    title: 'The Noon Directive',
    goals: [
      { text: 'Serve lunch specials (12:00 to 14:00)', need: 3, on: 'lunch' },
      { text: 'Deliver night orders', need: 2, on: 'delivered' },
    ],
    intro: [
      petrik(
        'Coo. I apologise. That was an old habit. I am calling to inform you that the lunch special is of historical importance. Whoever serves it three times will be spared.',
      ),
      boss(
        'Get off my payphone, Petrik. Manager, also deliver two orders at night. The reason is in the lore. The lore is a napkin that I sneezed on.',
      ),
    ],
    daily: [
      [
        boss('Noon approaches, and it does not care how you feel about it. Please be ready.'),
        boss('Serve the special at lunch. Make deliveries after dark. A delivered bag is the only thing the town trusts.'),
      ],
      [
        critic(
          'Francine Fork, Municipal Gazette. I am watching your noon service from an undisclosed bush. Please season the featured item.',
        ),
        boss('Do not feed the bush, Manager. Focus on the lunch tickets and pack tonight’s deliveries properly.'),
      ],
      [
        petrik(
          'Petrik Hop again. My lawyer says the noon directive is legally binding in four parking stalls. Coo. Excuse me.',
        ),
        boss('Somebody cut Petrik’s line. Manager, hit the lunch rush and walk those night bags to Main Street.'),
      ],
    ],
    outro: [
      boss(
        'The directive is complete. I did not read it, as my nephew read it to me in the voice of a news anchor. Here is sixty dollars and my sincere regard.',
      ),
    ],
    reward: 60,
  },
  {
    title: 'Night Operations',
    goals: [
      { text: 'Earn the starred delivery stunt tip', need: 1, on: 'star' },
      { text: 'Reach day', need: 4, read: 'day' },
    ],
    intro: [
      phone(
        'The residents of this town open their doors only at night. One of tonight\'s orders is marked with a star. I cannot confirm that the star is a real star.',
      ),
      boss(
        'Jump or crouch beside the starred door while carrying the correct bag. I cannot explain the bag. The bag has seen things, and it has been to Delaware.',
      ),
    ],
    daily: [
      [
        boss('A starred order may appear tonight. It may be a neighbour with a doorbell and strong beliefs.'),
        boss('Jump or crouch for the tip. Do not walk up like a normal person. Normal people are not tipped.'),
      ],
      [
        dorothy(
          'Dorothy Lint calling from Suds. If you are delivering at night, please keep gravy off the pavement. My customers track it in.',
        ),
        boss('Noted, Dorothy. Manager, earn the starred stunt tip after dark and keep the branch standing until day four.'),
      ],
      [
        salmon(
          'Inspector Sal Monella. Night operations are still subject to municipal sanitation standards. Keep dish soap visible.',
        ),
        phone('The salmon has hung up. The star awaits on Main Street tonight. Please stretch before jumping.'),
      ],
    ],
    outro: [
      phone('The star is satisfied, and it wishes to thank you. It is also a pigeon. I am obliged to end the call.'),
      petrik('A fine stunt. Ten out of ten. My lawyer says seven, but he is jealous.'),
    ],
    reward: 80,
  },
  {
    title: 'The Inspection',
    goals: [
      { text: 'Survive a Gregory Bacon inspection', need: 1, on: 'john' },
      { text: 'Hold cash', need: 300, read: 'cash' },
    ],
    intro: [
      boss(
        'This is the final inspection. I arrive when I arrive, and I will be in a good mood or a bad one. Both are expensive. The good one costs more.',
      ),
      boss(
        'Hold three hundred dollars, and remain calm. Be composed and be quiet, like a ham at a funeral.',
      ),
    ],
    daily: [
      [
        boss('Inspection day is near. Please look sharp, smell acceptable and keep your money visible.'),
        boss('Do not throw buns at me. A trophy is permitted. A trophy in my likeness is expected.'),
      ],
      [
        critic(
          'Francine Fork. Rumour has it the chairman himself is inspecting soon. I hope your grill has found its dignity.',
        ),
        boss('My grill has more dignity than the Gazette, Francine. Manager, hold three hundred dollars and survive my visit.'),
      ],
      [
        irs(
          'Beverly Talon. Should you fail the chairman’s inspection, my notebook has room for a second footnote.',
        ),
        boss('Everyone off my payphone. Manager, stay calm, keep the cash up and greet me professionally when I walk in.'),
      ],
    ],
    outro: [
      boss(
        'You have passed. I will now tell you something I should have said sooner: the chain was only ever this one building. The other four hundred branches are a screensaver. It bounces, and sometimes it hits the corner. I weep.',
      ),
      petrik('I am now regional manager. My region is the left half of the parking lot. Coo. Sorry.'),
      boss(
        'You are promoted to Branch Manager of the same branch. Your raise is two hundred dollars. The title is now in a larger font.',
      ),
      phone('Career complete. Endless is now unlocked. It is the same branch, the same pigeon and no end. Congratulations, and please remain calm.'),
    ],
    reward: 200,
  },
];

// A Career day has two phases that never overlap. Story time comes first: the restaurant is
// hidden and stopped, the compass points at the payphone, and answering it plays a call with Gregory
// Bacon that sets the day's goals. Service time is the normal shift, with no story until the next
// morning. Story is only ever shown in the call panel, never in the caption pop-ups.
const openers = [
  'Manager. You answered. I was about to hang up, which I have never done, because I do not have hands.',
  'Good morning. It is a Tuesday in my heart and a Friday in my accounts. Please proceed.',
  'The payphone works. I was not certain. I paid for it with exposure and one favour.',
  'Good morning. Today is a day of work. The buns will not assemble themselves, and I have asked them.',
  'It is Bacon. Gregory Bacon. Please do not say my full name aloud. It tends to summon the sign.',
  'I am calling from my yacht. The yacht is a bathtub. Please do not make a note of it.',
  'Good morning. I checked the billboard on my drive in. My monocle still gleams at forty yards.',
  'Manager. I trust the sleeping bag offered a competitive eight minutes of rest.',
  'Good morning. The back-road shops are open again. Please do not let the baker criticise our buns.',
  'It is your chairman. I am calling early so the day understands who owns it.',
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
  shift: () => {
    day: number;
    balance: number;
    taxOwed: number;
    unpaidDays: number;
    lunchName: string;
  };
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
    const info = this.hooks.shift();
    const day = info.day;
    this.heading = 'Chapter ' + (this.chapter + 1) + ' · ' + chapter.title;
    if (first) {
      lines.push(...chapter.intro);
    } else {
      const dailyLines = chapter.daily[(Math.max(1, day) - 1) % chapter.daily.length];
      lines.push(boss(openers[day % openers.length]), ...dailyLines);
      if (info.unpaidDays >= 2 && info.taxOwed >= 1) {
        lines.push(
          irs(
            'Brief interruption. You owe ' +
              Math.ceil(info.taxOwed) +
              ' dollars in overdue taxes. I am already ironing my pearls.',
          ),
        );
      } else if (info.balance < 0) {
        lines.push(
          millicent(
            'Courtesy call from Gravy Bank. Your balance is negative. Please serve a meal or collect your daily dividend.',
          ),
        );
      } else if (this.chapter >= 2 && info.lunchName) {
        lines.push(
          boss(
            'One operational note. Today’s featured lunch special from noon to fourteen hundred is ' +
              info.lunchName.toLowerCase() +
              '. Five extra dollars per order.',
          ),
        );
      }
    }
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
