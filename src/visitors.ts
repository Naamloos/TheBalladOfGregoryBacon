import * as THREE from 'three';
import { along, type Point } from './customers';
import { texture } from './menu';
import type { Prop } from './main';
import type { Shift } from './shift';
import type { VoiceGender } from './tts';

// Special visitors: Gregory Bacon inspects the branch, the IRS chases unpaid tax. Both walk in through the
// front door, stand in the dining room, and leave. Neither is saved; a reload reschedules the day.
type Context = {
  shift: Shift;
  dialogue: (name: string, line: string, voice: VoiceGender) => void;
  effect: (name: 'angry' | 'wow' | 'shock' | 'boom' | 'sad') => void;
  // Takes away one bought junk item and returns its name, or '' if there was none.
  seize: () => string;
  // Reports visits to Career mode.
  story: (event: 'john' | 'trophy' | 'irs') => void;
};
type Phase = 'away' | 'in' | 'stay' | 'out';

const outside: Point = [0, 26];
const entry: Point[] = [outside, [0, 19.1], [0, 17], [0, 14.3]];
const walkIn = 12;
const walkOut = 9;
const pick = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];

const john = {
  arrive: [
    'Surprise inspection. I own this building, the air in it, and your weekend. The weekend is mid.',
    'Do not stop working on my account. Actually, do not stop working. Ever. Mew while you work.',
    'I am just here to watch. And to judge. Mostly to judge. Skibidi judge.',
  ],
  idle: [
    'Is that grill running at full profit? It looks like it is running at full Ohio.',
    'In my day we cooked with one ingredient. Hope. And a little gyatt.',
    'I see an employee. I do not see an employee locking in.',
    'Smile more. Smiles are free. I checked. I tried to charge for them. Legal said no.',
    'This branch smells like money. Old money. Wet money. Do something about it.',
  ],
  talk: [
    'You may speak. Briefly. You are silent? Sigma. I respect it. I also fine it.',
    'My door is always open. My wallet is in witness protection.',
    'Ask me about stock options. The stock is soup. The options are none.',
  ],
  hit: [
    'You threw that at your boss. Bold career move. Minus ten thousand aura.',
    'That will come out of your paycheck. Retroactively. And from your future grandchildren.',
    'I have a lawyer for this. I have a lawyer for everything. He is a rabbit. Bigger rabbit.',
  ],
  trophy: 'World’s best boss. Finally, someone with taste. I am crying in sigma. Take a bonus before I come to my senses.',
  good: 'Acceptable. Bussin, even. Here is a bonus. Do not get used to it. I will not.',
  bad: 'I have seen better service from a vending machine in Ohio. That is a fine. The fine is also mid.',
};
const irs = {
  arrive: (due: number) =>
    'Internal Revenue Service. You owe ' + due + ' dollars in back taxes. That is a fanum tax with paperwork. Pay up at me, right now.',
  idle: [
    'I can wait. I am paid to wait. By you, technically. Thank you for my salary.',
    'Every second you stall, my clipboard gets heavier. It is mogging me.',
    'Nice restaurant. Shame if it were audited. Into a pigeon.',
    'I am not angry. I am a line item. A bald eagle line item in pearls.',
  ],
  paid: 'Pleasure doing business. See you next fiscal year. I will be in a bigger hat.',
  seized: (what: string) =>
    'Time is up. Penalty applied' + (what ? ' and your ' + what.toLowerCase() + ' is now federal property.' : '.'),
  hit: [
    'Assaulting a federal agent. That is a separate form. Form skibidi.',
    'I will be filing that as an additional penalty. In triplicate. With stickers.',
    'Throwing things at the IRS. Classic. Twenty five dollar fine. Plus aura tax.',
  ],
};

export const residents = [
  {
    id: 'town-mail',
    name: 'Gail Mail',
    voice: 'female' as VoiceGender,
    x: 0,
    minX: -18,
    maxX: 9,
    z: -12.7,
    image: 'gail-mail',
    quirk: 'fly' as const,
    talk: [
      'I deliver the mail. Mostly to myself. Watch my takeoff. Do not watch my landing.',
      'Certified pigeon post. Three bills, two coupons, and one letter that just says gyatt.',
      'Tailwinds are bussin today. My knees predicted rain, then they predicted fries.',
    ],
    hit: 'Return to sender!',
  },
  {
    id: 'town-track',
    name: 'Jack Track',
    voice: 'male' as VoiceGender,
    x: 0,
    minX: -18,
    maxX: 9,
    z: 29.7,
    image: 'jack-track',
    quirk: 'sprint' as const,
    talk: [
      'I train for the drive-through. Personal best, three seconds. The car was parked.',
      'Legs are free, cars are mid. My stopwatch is screaming and so are my calves.',
      'Outrunning my responsibilities. Split time is crazy. Zero aura lost.',
    ],
    hit: 'False start! Run it back!',
  },
  {
    id: 'town-loaf',
    name: 'Brenda Loaf',
    voice: 'female' as VoiceGender,
    x: -16,
    minX: -28,
    maxX: -5,
    z: -23.3,
    image: 'brenda-loaf',
    quirk: 'hop' as const,
    talk: [
      'The Loaf is closed for lunch. Forever. I just walk around holding this sourdough for aura.',
      'Do not ask what is in the starter. The starter is older than Gregory Bacon and twice as petty.',
      'Your buns look suspiciously round. Real bread has trauma and a crust like Ohio concrete.',
    ],
    hit: 'Hey! You just bruised my sourdough!',
  },
  {
    id: 'town-suds',
    name: 'Sidney Suds',
    voice: 'male' as VoiceGender,
    x: 16,
    minX: 5,
    maxX: 28,
    z: -23.3,
    image: 'sidney-suds',
    quirk: 'spin' as const,
    talk: [
      'Two quarters for rinse, four quarters for respect. Somebody left a car battery in my delicate cycle.',
      'I ate a red sock in 2019 and I am not giving it back. Finders keepers, sigma spin.',
      'Suds is closed because I walked out. Literally. My drain hose could not hold me.',
    ],
    hit: 'Unbalanced load! Unbalanced load!',
  },
  {
    id: 'town-hedge',
    name: 'Marge Hedge',
    voice: 'female' as VoiceGender,
    x: -18,
    minX: -32,
    maxX: -5,
    z: 40.2,
    image: 'marge-hedge',
    quirk: 'hop' as const,
    talk: [
      'I patrol these picket fences on one leg and pure judgment. Number nine Sludge Street is looking mid.',
      'These shears are for hedges, rumors, and anyone walking past without rizz.',
      'Do you deliver at night? Good. Stay off the grass or I will trim your aura to regulation height.',
    ],
    hit: 'Mind the sunhat! That is a neighborhood violation!',
  },
  {
    id: 'town-curb',
    name: 'Carl Curb',
    voice: 'male' as VoiceGender,
    x: 18,
    minX: 5,
    maxX: 32,
    z: 40.2,
    image: 'carl-curb',
    quirk: 'hop' as const,
    talk: [
      'Halt. Crossing guard duty. Nobody is crossing, which means I am undefeated.',
      'Do not park within fifteen feet of me. I am legally a hydrant and emotionally a brick wall.',
      'I watched Gregory Bacon jaywalk once. I blew my whistle so hard the streetlights filed a complaint.',
    ],
    hit: 'Assaulting municipal plumbing! That is a citation!',
  },
];

export function visitors(scene: THREE.Scene, byId: Map<string, Prop>, ctx: Context) {
  const walkers = residents.map(r => {
    const model = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture(r.image), alphaTest: 0.3 }));
    model.scale.set(1.45, 1.85, 1);
    model.position.set(r.x, 1, r.z);
    scene.add(model);
    return { ...r, model, prop: byId.get(r.id)!, direction: 1, burst: 0, lineIndex: 0 };
  });

  function startle(r: (typeof walkers)[number], hit: boolean) {
    if (r.burst > 0) return;
    r.burst = 2;
    if (hit) r.direction *= -1;
    ctx.effect(hit ? 'shock' : 'wow');
    const line = hit ? r.hit : r.talk[r.lineIndex++ % r.talk.length];
    ctx.dialogue(r.name, line, r.voice);
  }
  const cutout = (file: string, height: number, ratio = 2 / 3) => new THREE.Mesh(
    new THREE.PlaneGeometry(height * ratio, height),
    new THREE.MeshBasicMaterial({ map: texture(file), transparent: true, alphaTest: 0.6, side: THREE.DoubleSide }),
  );
  const portrait = cutout('gregory-full', 2.3, 0.8);
  const agent = cutout('irs', 2);
  let combo = -1;
  scene.add(portrait, agent);
  const base = [
    {
      id: 'john-visit',
      name: 'Gregory Bacon',
      voice: 'male' as VoiceGender,
      model: portrait as THREE.Object3D,
      stand: [-3, 11.4] as Point,
      stay: 50,
      y: 1.15,
    },
    {
      id: 'irs-agent',
      name: 'Beverly Talon',
      voice: 'female' as VoiceGender,
      model: agent as THREE.Object3D,
      stand: [3, 11.4] as Point,
      stay: 60,
      y: 1,
    },
  ];
  const cast = base.map((v) => ({
    ...v,
    prop: byId.get(v.id)!,
    phase: 'away' as Phase,
    t: 0,
    at: -1,
    chatter: 0,
    served: 0,
    expired: 0,
    hits: 0,
    trophy: false,
    paid: false,
    due: 0,
  }));
  const [boss, taxman] = cast;
  let launched = false;

  // Pick today's arrival minutes. Gregory drops by most days; the IRS only after two unpaid days.
  function plan() {
    combo = -1;
    launched = false;
    agent.rotation.z = 0;
    for (const v of cast) {
      v.phase = 'away';
      v.t = 0;
      hide(v);
    }
    boss.at = Math.random() < 0.7 ? 660 + Math.random() * 360 : -1;
    taxman.at = ctx.shift.unpaidDays >= 2 ? 540 + Math.random() * 480 : -1;
  }
  function hide(v: (typeof cast)[number]) {
    v.model.visible = false;
    v.prop.collider.setEnabled(false);
  }
  function say(v: (typeof cast)[number], line: string) {
    ctx.dialogue(v.name, line, v.voice);
  }
  function arrive(v: (typeof cast)[number]) {
    v.phase = 'in';
    v.t = v.chatter = v.hits = 0;
    v.trophy = v.paid = false;
    v.served = ctx.shift.served;
    v.expired = ctx.shift.expired;
    if (v === taxman) {
      v.due = Math.ceil(ctx.shift.taxOwed * 1.5);
      if (v.due < 1) {
        v.phase = 'away';
        return;
      }
      ctx.story('irs');
    }
    v.model.visible = true;
    v.prop.collider.setEnabled(true);
  }
  function leave(v: (typeof cast)[number]) {
    v.phase = 'out';
    v.t = 0;
  }
  function verdict() {
    ctx.story('john');
    if (boss.trophy) {
      ctx.story('trophy');
      ctx.shift.boss += 50;
      ctx.effect('wow');
      return say(boss, john.trophy + ' Plus fifty dollars.');
    }
    const served = ctx.shift.served - boss.served;
    const expired = ctx.shift.expired - boss.expired;
    const amount = 6 * served - 10 * expired - 15 * boss.hits;
    ctx.shift.boss += amount;
    ctx.effect(amount >= 0 ? 'wow' : 'sad');
    say(boss, (amount >= 0 ? john.good + ' Plus ' : john.bad + ' Minus ') + Math.abs(amount) + ' dollars.');
  }
  function place(v: (typeof cast)[number], [x, z]: Point, look: THREE.Vector3) {
    v.model.position.set(x, v.y, z);
    v.model.rotation.y = Math.atan2(look.x - x, look.z - z);
    v.prop.mesh.position.set(x, 1, z);
    v.prop.collider.setTranslation({ x, y: 1, z });
  }

  plan();
  return {
    plan,
    tick(dt: number, player: THREE.Vector3, open: boolean) {
      if (combo >= 0) {
        combo += dt;
        if (!launched && combo >= 0.48) {
          launched = true;
          leave(taxman);
          ctx.effect('boom');
          say(taxman, 'Appeal accepted! Your balance is zero. So is mine. So is my aura. Coo.');
        }
        if (combo >= 0.92) combo = -1;
      }
      for (const r of walkers) {
        r.burst = Math.max(0, r.burst - dt);
        const flying = r.burst > 0 && r.quirk === 'fly';
        const hopping = r.burst > 0 && r.quirk === 'hop';
        const speed = r.burst ? (r.quirk === 'sprint' || r.quirk === 'fly' ? 7 : 3.2) : Math.hypot(player.x - r.x, player.z - r.z) < 2.4 ? 0 : 1.15;
        r.x += r.direction * speed * dt;
        if (r.x >= r.maxX || r.x <= r.minX) {
          r.x = THREE.MathUtils.clamp(r.x, r.minX, r.maxX);
          r.direction *= -1;
        }
        const y = 1 + (flying ? 3 * Math.sin(Math.PI * r.burst / 2) : hopping ? 0.55 * Math.abs(Math.sin(Math.PI * r.burst * 2)) : 0);
        r.model.material.rotation = r.burst > 0 && r.quirk === 'spin' ? 0.25 * Math.sin(r.burst * 26) : 0;
        r.model.position.set(r.x, y, r.z);
        r.prop.mesh.position.copy(r.model.position);
        r.prop.collider.setTranslation(r.model.position);
      }
      for (const v of cast) {
        if (v.phase === 'away') {
          if (open && v.at >= 0 && ctx.shift.minutes >= v.at) {
            v.at = -1;
            arrive(v);
          }
          continue;
        }
        v.t += dt;
        const route = [...entry, v.stand];
        if (v.phase === 'in') {
          place(v, along(route, v.t / walkIn), player);
          if (v.t >= walkIn) {
            v.phase = 'stay';
            v.t = 0;
            ctx.effect(v === boss ? 'boom' : 'shock');
            say(v, v === boss ? pick(john.arrive) : irs.arrive(v.due));
          }
        } else if (v.phase === 'stay') {
          place(v, v.stand, player);
          v.chatter += dt;
          if (v.chatter > 13) {
            v.chatter = 0;
            say(v, pick(v === boss ? john.idle : irs.idle));
          }
          if (v.t >= v.stay && (v !== taxman || combo < 0)) {
            if (v === boss) verdict();
            else {
              ctx.shift.fileTaxes(2.5);
              ctx.effect('angry');
              say(v, irs.seized(ctx.seize()));
            }
            leave(v);
          }
        } else if (v === taxman && launched && v.t < 1.4) {
          const t = v.t / 1.4;
          place(v, along([v.stand, entry[entry.length - 1]], t), player);
          agent.rotation.z = t * Math.PI * 2;
          agent.position.y += 8 * t * (1 - t);
          v.prop.mesh.position.copy(agent.position);
          v.prop.collider.setTranslation(agent.position);
        } else if (v === taxman && launched) {
          agent.rotation.z = 0;
          place(v, along([...entry].reverse(), Math.min(1, (v.t - 1.4) / 4)), player);
          if (v.t >= 5.4) {
            launched = false;
            v.phase = 'away';
            hide(v);
          }
        } else {
          place(v, along([...route].reverse(), v.t / walkOut), player);
          if (v.t >= walkOut) {
            v.phase = 'away';
            hide(v);
          }
        }
      }
    },
    // Bring a visitor in right now (the tutorial uses this).
    summon(id: string) {
      const v = cast.find((c) => c.id === id)!;
      if (v.phase !== 'away') return;
      v.at = -1;
      arrive(v);
    },
    away: (id: string) => cast.find((c) => c.id === id)!.phase === 'away',
    get punchTime() { return combo; },
    canPunch: () => combo < 0 && taxman.phase === 'stay' && ctx.shift.taxOwed > 0,
    punch() {
      ctx.shift.fileTaxes(0);
      combo = 0;
      ctx.effect('shock');
    },
    // E on a visitor. Paying the IRS agent settles the bill with a 50% penalty.
    use(id: string) {
      if (id === taxman.id && (launched || combo >= 0)) return true;
      const walker = walkers.find(r => r.id === id);
      if (walker) {
        startle(walker, false);
        return true;
      }
      const v = cast.find((c) => c.id === id);
      if (!v || v.phase === 'away') return false;
      if (v === taxman && v.phase === 'stay') {
        const paid = ctx.shift.fileTaxes(1.5);
        ctx.effect('wow');
        say(v, irs.paid + ' ' + paid + ' dollars received.');
        leave(v);
      } else say(v, v === boss ? pick(john.talk) : pick(irs.idle));
      return true;
    },
    hint(id: string) {
      if (id === taxman.id && (launched || combo >= 0)) return '';
      const walker = walkers.find(r => r.id === id);
      if (walker) return 'Talk to ' + walker.name;
      const v = cast.find((c) => c.id === id);
      if (!v) return '';
      return v === taxman && v.phase === 'stay' ? 'Pay $' + v.due + ' in back taxes' : 'Talk to ' + v.name;
    },
    // A thrown prop hit a visitor.
    hit(id: string, item: Prop) {
      if (id === taxman.id && (launched || combo >= 0)) return;
      const walker = walkers.find(r => r.id === id);
      if (walker) return startle(walker, true);
      const v = cast.find((c) => c.id === id);
      if (!v || v.phase === 'away') return;
      if (v === boss) {
        if (item.id === 'junk-trophy') boss.trophy = true;
        else {
          boss.hits++;
          ctx.effect('angry');
          say(v, pick(john.hit));
        }
      } else {
        ctx.shift.taxes += 25;
        ctx.effect('angry');
        say(v, pick(irs.hit));
      }
    },
    ids: [...cast, ...walkers].map((v) => v.id),
  };
}
