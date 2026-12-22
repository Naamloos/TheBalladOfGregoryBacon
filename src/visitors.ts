import { upright } from './upright';
import * as THREE from 'three';
import { along, type Point } from './customers';
import { ingredients, texture } from './menu';
import type { Prop } from './main';
import type { Shift } from './shift';
import type { VoiceGender } from './tts';

// Special visitors: Gregory Bacon inspects the branch, the IRS chases unpaid tax, Sal Monella runs health
// inspections and Francine Fork reviews cooked dishes. Only one special visitor may appear at a time.
type Context = {
  shift: Shift;
  dialogue: (name: string, line: string, voice: VoiceGender) => void;
  effect: (name: 'angry' | 'wow' | 'shock' | 'boom' | 'sad') => void;
  // Takes away one bought junk item and returns its name, or '' if there was none.
  seize: () => string;
  // Reports visits to Career mode.
  story: (event: 'john' | 'trophy' | 'irs') => void;
  // Interaction helpers for the health inspector and food critic.
  mealParts: (item?: Prop) => string[] | undefined;
  consumeMeal: (item: Prop) => void;
  returnProp: (item: Prop) => void;
  pickCriticIngredient: () => string;
  boostPatience: () => void;
  hurtPatience: () => void;
  renderShift: () => void;
};
type Phase = 'away' | 'in' | 'stay' | 'out';

const outside: Point = [0, 26];
const entry: Point[] = [outside, [0, 19.1], [0, 17], [0, 14.3]];
const walkIn = 12;
const walkOut = 9;
const pick = (lines: string[]) => lines[Math.floor(Math.random() * lines.length)];

const john = {
  arrive: [
    'This is a surprise inspection. I own this building, the air inside it and, as of today, your weekend.',
    'Please do not stop working on my account. Actually, please never stop working. I consider it a courtesy.',
    'I am here to observe, and to evaluate. Mostly the second one.',
    'Good afternoon. I will not be sitting. A chairman who sits has already lost.',
    'I am visiting to confirm that the building is still here. It is. I am relieved, and I would like that kept confidential.',
    'Please continue. I am not here. I am a rumour that you can see.',
  ],
  idle: [
    'Is that grill operating at full profit? It appears to be operating at a modest loss.',
    'In my day we cooked with one ingredient. It was hope, and we ran out quickly.',
    'I see an employee. I do not see an employee who has understood the stakes.',
    'Please smile more. Smiles are free. I tried to charge for them, and legal advised against it.',
    'This branch smells like money. Old money, and damp. Please do something about it.',
    'I am told the morale here is excellent. I would like to see it, and I would like it in writing.',
    'Every meal you serve is a small ambassador for my name. Please choose your ambassadors carefully.',
    'I have inspected four hundred branches. I will not say which of them exist.',
    'That pickle is crooked. I do not say that lightly. I say it every day.',
  ],
  talk: [
    'You may speak, briefly. You are silent. I respect that, and I am also fining it.',
    'My door is always open. My wallet is in witness protection.',
    'Ask me about stock options. The stock is soup, and there are no options.',
    'I am a very busy man. I have had a very busy life. Thank you for noticing.',
    'My wealth is not what you think it is. It is more, and it is also much worse.',
    'Do you know why I wear this? Neither do I. It was a gift from a bank.',
  ],
  hit: [
    'You have thrown an object at your employer. I am recording it as a career decision.',
    'That will be deducted from your paycheck, retroactively, and from your future grandchildren.',
    'I have a lawyer for this. I have a lawyer for everything. He is a rabbit, and a larger one than Petrik\u2019s.',
    'That was a mistake, and I would like you to hold on to it, because I will be.',
    'I am calm. I am extremely calm. Please look at how calm I am.',
    'You are aware that I can hear you throw things. I can also see you doing it.',
  ],
  trophy: 'World\u2019s best boss. At last, someone with taste. I am moved. Take a bonus before I come to my senses.',
  good: 'Acceptable. Better than acceptable. Here is a bonus. Please do not get used to it. I will not.',
  bad: 'I have received better service from a vending machine. That is a fine, and the fine is disappointing too.',
};
const irs = {
  arrive: (due: number) =>
    'Internal Revenue Service. You owe ' + due + ' dollars in back taxes. Please pay me now, in person, with eye contact.',
  idle: [
    'I can wait. I am paid to wait, by you, technically. Thank you for my salary.',
    'Every second you delay, my clipboard gets heavier. I want you to know it is affecting my posture.',
    'This is a lovely restaurant. It would be a shame if it were audited into a pigeon.',
    'I am not angry. I am a line item. A bald eagle line item, in pearls.',
    'I would like to remind you that every receipt is a promise. Several of yours are lies.',
    'I have a very small notebook, and your name takes up most of it.',
    'The pearls are not a fashion choice. They are a deterrent.',
  ],
  paid: 'Payment received. It was a pleasure. I will see you next fiscal year, in a larger hat.',
  seized: (what: string) =>
    'Time is up. Penalty applied' + (what ? ' and your ' + what.toLowerCase() + ' is now federal property.' : '.'),
  hit: [
    'You have struck a federal agent. That is a separate form, and it is a long one.',
    'I will file that as an additional penalty, in triplicate, with stickers.',
    'Throwing objects at the IRS is a recognised offence. The fine is twenty-five dollars, and the stickers are extra.',
    'You have struck an officer of the revenue. I will be mentioning it in a long and boring letter.',
    'That was a bold choice. It has been noted, in the very small notebook.',
  ],
};
const health = {
  arrive: [
    'Department of Municipal Sanitation. I am Sal Monella. Yes, I am a salmon. No, I will not laugh about it. Show me dish soap or a sponge, or pay the inspection fee.',
    'Surprise health inspection. Inspector Sal Monella. I swam upstream through four forms to be here. Bring me soap or a sponge to pass immediately.',
  ],
  idle: [
    'I am checking the grout with my magnifying glass. The grout is looking back.',
    'My scales are sensing a violation in the general vicinity of the fryer.',
    'A clean kitchen requires dish soap, a sponge, or a fifteen dollar administrative courtesy.',
    'Please do not stand on any food-contact surfaces while I am holding this clipboard.',
    'I have failed restaurants for less than that smell. I am still deciding what the smell is.',
  ],
  table: [
    'You are standing on a dining table during an active health inspection. That is a written violation.',
    'Footwear on a booth surface. I am circling it twice in red ink.',
  ],
  hit: [
    'You have thrown an unsanitary object at a municipal salmon. That is a major citation.',
    'My lab coat is now contaminated. I am adding three boxes to this form.',
    'That was not dish soap and it was not a sponge. It was a mistake.',
  ],
  clean: 'Spotless sanitation supplies. I am deeply moved, and my gills are relaxed. Municipal cleanliness grant approved.',
  bribe: 'Fifteen dollars received for expedited paperwork. Your kitchen is legally immaculate. Good afternoon.',
  pass: 'Inspection concluded with zero incidents. Here is a twenty dollar compliance stipend. Keep the tiles dry.',
  fail: 'Unsatisfactory inspection. Thirty dollar sanitation fine assessed. Do not let me swim back here next week.',
};
const criticLines = {
  arrive: (item: string) =>
    'I am Francine Fork of the Municipal Gazette. I am dining incognito, which is why I am announcing myself. Bring me a cooked dish containing ' +
    item.toLowerCase() +
    '.',
  idle: (item: string) => [
    'My fountain pen is uncapped, and I am still waiting for something cooked with ' + item.toLowerCase() + '.',
    'The ambience is aggressively fluorescent. The dish containing ' + item.toLowerCase() + ' had better compensate.',
    'A swan does not wait gracefully for long. Bring a cooked meal with ' + item.toLowerCase() + '.',
    'I have reviewed bistros in three boroughs. None of them smelled quite like this grill.',
  ],
  remind: (item: string) =>
    'I require a freshly cooked meal containing ' + item.toLowerCase() + '. Hand it to me or toss it neatly across the counter.',
  hit: [
    'You have thrown an unprepared object at a food critic. My beret is crooked, and my headline is written.',
    'That is neither cooked nor plated. I am deducting two stars from memory.',
    'Unacceptable. A swan remembers every thrown item in print.',
  ],
  rave: (item: string) =>
    'Transcendent use of ' + item.toLowerCase() + '. Five stars. Take forty-five dollars for the feature, and expect a very patient dining room.',
  mild: (item: string) =>
    'Acceptable technique, though I specifically requested ' + item.toLowerCase() + '. Three stars and fifteen dollars.',
  pan: 'I was never served. Tomorrow\u2019s column will be titled A Quiet Tragedy in Grease. Twenty dollars in reputational damage.',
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
      'I deliver the mail, mostly to myself. Please watch my takeoff. Please do not watch my landing.',
      'Certified pigeon post. Three bills, two coupons and one letter containing a single word I will not repeat.',
      'The tailwinds are excellent today. My knees predicted rain, and then they predicted fries.',
    'Please sign here. Then here. Then, again, for no reason I am permitted to share.',
    'I once delivered a letter to the wrong pigeon. We are married now, and the letter is still undelivered.',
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
      'I train for the drive-through. My personal best is three seconds. The car was parked, and I stand by the result.',
      'Legs are free and cars are expensive. My stopwatch is distressed, and so are my calves.',
      'I am outrunning my responsibilities. My split time is excellent. They are still gaining on me.',
    'Please do not stand in the lane. I am about to break a record, and it is probably my own.',
    'A good start is half the race. The other half is the rest of it.',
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
      'The Loaf is closed for lunch, permanently. I walk around holding this sourdough because it is the only thing that listens.',
      'Do not ask what is in the starter. It is older than Gregory Bacon, and it holds grudges more effectively.',
      'Your buns look suspiciously round. Real bread has a history, and a crust that reflects it.',
    'I have been asked to franchise. I have been asked to stop. I am doing neither.',
    'A good loaf takes three days. A bad loaf takes about the same, and then it takes the blame.',
    ],
    hit: 'Please be careful. You have bruised my sourdough.',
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
      'Two quarters for the rinse and four for respect. Someone left a car battery in my delicate cycle.',
      'I consumed a red sock in 2019, and I will not be returning it. I consider the matter closed.',
      'Suds is closed because I walked out, literally. My drain hose could not hold me.',
    'I am not broken. I am between cycles, and I am considering my options.',
    'If you find a missing sock, please do not tell me. I have had enough.',
    ],
    hit: 'Unbalanced load. Unbalanced load.',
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
      'I patrol these picket fences on one leg and a great deal of judgment. Number nine Sludge Street is below standard.',
      'These shears are for hedges, rumours and anyone who walks past without greeting me.',
      'Do you deliver at night? Good. Please stay off the grass, or I will trim you to regulation height.',
    'I know every house on this street, and what is wrong with each of them. Please ask.',
    'A flamingo stands on one leg to conserve energy. I do it to intimidate.',
    ],
    hit: 'Mind the sunhat. That is a neighbourhood violation.',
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
      'Halt. I am on crossing guard duty. Nobody is crossing, which means my record is unbroken.',
      'Do not park within fifteen feet of me. I am legally a hydrant and emotionally a brick wall.',
      'I once watched Gregory Bacon jaywalk. I blew my whistle so hard that the streetlights filed a complaint.',
    'A hydrant is a public servant. I would like to be treated as one.',
    'I have never moved from this spot. I would not know where to go, and I would not tell you.',
    ],
    hit: 'You have struck municipal plumbing. That is a citation.',
  },
];

export function visitors(scene: THREE.Object3D, byId: Map<string, Prop>, ctx: Context) {
  const walkers = residents.map(r => {
    const model = new THREE.Sprite(upright(new THREE.SpriteMaterial({ map: texture(r.image), alphaTest: 0.3 })));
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
  const salmon = cutout('inspector', 2.05);
  const swan = cutout('critic', 2.05);
  let combo = -1;
  let nextAllowed = 0;
  scene.add(portrait, agent, salmon, swan);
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
    {
      id: 'health-inspector',
      name: 'Sal Monella',
      voice: 'male' as VoiceGender,
      model: salmon as THREE.Object3D,
      stand: [-2.2, 12.1] as Point,
      stay: 55,
      y: 1.03,
    },
    {
      id: 'food-critic',
      name: 'Francine Fork',
      voice: 'female' as VoiceGender,
      model: swan as THREE.Object3D,
      stand: [2.2, 12.1] as Point,
      stay: 65,
      y: 1.03,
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
    violations: 0,
    warned: 0,
    want: 'cheese',
    trophy: false,
    paid: false,
    due: 0,
  }));
  const [boss, taxman, inspector, critic] = cast;
  let launched = false;

  // Pick today's arrival minutes. Mutual exclusion in tick() guarantees special visitors never overlap.
  function plan() {
    combo = -1;
    launched = false;
    nextAllowed = 0;
    agent.rotation.z = 0;
    for (const v of cast) {
      v.phase = 'away';
      v.t = 0;
      hide(v);
    }
    boss.at = Math.random() < 0.6 ? 560 + Math.random() * 440 : -1;
    taxman.at = ctx.shift.unpaidDays >= 2 ? 520 + Math.random() * 440 : -1;
    inspector.at = Math.random() < 0.55 ? 540 + Math.random() * 480 : -1;
    critic.at = Math.random() < 0.55 ? 580 + Math.random() * 460 : -1;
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
    v.t = v.chatter = v.hits = v.violations = v.warned = 0;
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
    } else if (v === critic) {
      v.want = ctx.pickCriticIngredient();
    }
    v.model.visible = true;
    v.prop.collider.setEnabled(true);
  }
  function leave(v: (typeof cast)[number]) {
    v.phase = 'out';
    v.t = 0;
  }
  function finishVisit(v: (typeof cast)[number]) {
    v.phase = 'away';
    hide(v);
    nextAllowed = ctx.shift.minutes + 25;
  }
  function passInspection(item: Prop) {
    ctx.returnProp(item);
    ctx.shift.boss += 35;
    ctx.renderShift();
    ctx.effect('wow');
    say(inspector, health.clean + ' Plus thirty-five dollars.');
    leave(inspector);
  }
  function serveCritic(item: Prop) {
    const parts = ctx.mealParts(item);
    if (!parts) return false;
    ctx.consumeMeal(item);
    const label = ingredients[critic.want] ?? critic.want;
    if (parts.includes(critic.want)) {
      ctx.shift.boss += 45;
      ctx.renderShift();
      ctx.boostPatience();
      ctx.effect('wow');
      say(critic, criticLines.rave(label));
    } else {
      ctx.shift.boss += 15;
      ctx.renderShift();
      ctx.effect('wow');
      say(critic, criticLines.mild(label));
    }
    leave(critic);
    return true;
  }
  function verdict() {
    ctx.story('john');
    if (boss.trophy) {
      ctx.story('trophy');
      ctx.shift.boss += 50;
      ctx.renderShift();
      ctx.effect('wow');
      return say(boss, john.trophy + ' Plus fifty dollars.');
    }
    const served = ctx.shift.served - boss.served;
    const expired = ctx.shift.expired - boss.expired;
    const amount = 6 * served - 10 * expired - 15 * boss.hits;
    ctx.shift.boss += amount;
    ctx.renderShift();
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
    tick(dt: number, player: THREE.Vector3, open: boolean, onTable = false) {
      if (combo >= 0) {
        combo += dt;
        if (!launched && combo >= 0.48) {
          launched = true;
          leave(taxman);
          ctx.effect('boom');
          say(taxman, 'Appeal accepted. Your balance is zero. I am also unsure of mine. Coo.');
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
      // Special visitors never overlap: only one may leave 'away' at a time.
      let activeVisitor = cast.some((c) => c.phase !== 'away');
      for (const v of cast) {
        if (v.phase === 'away') {
          if (!activeVisitor && open && ctx.shift.minutes >= nextAllowed && v.at >= 0 && ctx.shift.minutes >= v.at) {
            v.at = -1;
            arrive(v);
            if (v.phase !== 'away') activeVisitor = true;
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
            ctx.effect(v === boss || v === critic ? 'boom' : 'shock');
            if (v === boss) say(v, pick(john.arrive));
            else if (v === taxman) say(v, irs.arrive(v.due));
            else if (v === inspector) say(v, pick(health.arrive));
            else say(v, criticLines.arrive(ingredients[v.want] ?? v.want));
          }
        } else if (v.phase === 'stay') {
          place(v, v.stand, player);
          if (v === inspector) {
            v.warned = Math.max(0, v.warned - dt);
            if (onTable && v.warned <= 0) {
              v.violations++;
              v.warned = 6;
              ctx.effect('shock');
              say(v, pick(health.table));
            }
          }
          v.chatter += dt;
          if (v.chatter > 13) {
            v.chatter = 0;
            if (v === boss) say(v, pick(john.idle));
            else if (v === taxman) say(v, pick(irs.idle));
            else if (v === inspector) say(v, pick(health.idle));
            else say(v, pick(criticLines.idle(ingredients[v.want] ?? v.want)));
          }
          if (v.t >= v.stay && (v !== taxman || combo < 0)) {
            if (v === boss) verdict();
            else if (v === taxman) {
              ctx.shift.fileTaxes(2.5);
              ctx.renderShift();
              ctx.effect('angry');
              say(v, irs.seized(ctx.seize()));
            } else if (v === inspector) {
              const expired = ctx.shift.expired - v.expired;
              if (v.hits === 0 && v.violations === 0 && expired === 0) {
                ctx.shift.boss += 20;
                ctx.renderShift();
                ctx.effect('wow');
                say(v, health.pass);
              } else {
                ctx.shift.taxes += 30;
                ctx.renderShift();
                ctx.effect('sad');
                say(v, health.fail);
              }
            } else {
              ctx.shift.taxes += 20;
              ctx.renderShift();
              ctx.hurtPatience();
              ctx.effect('sad');
              say(v, criticLines.pan);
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
            finishVisit(v);
          }
        } else {
          place(v, along([...route].reverse(), v.t / walkOut), player);
          if (v.t >= walkOut) finishVisit(v);
        }
      }
    },
    // Bring a visitor in right now (the tutorial uses this). Clears any other active visitor first.
    summon(id: string) {
      const v = cast.find((c) => c.id === id)!;
      if (v.phase !== 'away') return;
      for (const other of cast) {
        if (other !== v && other.phase !== 'away') {
          other.phase = 'away';
          hide(other);
        }
      }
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
    accepts(id: string, item: Prop) {
      if (id === inspector.id && inspector.phase === 'stay') return item.id === 'soap' || item.id === 'sponge';
      if (id === critic.id && critic.phase === 'stay') return !!ctx.mealParts(item);
      return false;
    },
    // E on a visitor. Returns true only when the held prop was taken/consumed.
    use(id: string, held?: Prop) {
      if (id === taxman.id && (launched || combo >= 0)) return false;
      const walker = walkers.find(r => r.id === id);
      if (walker) {
        startle(walker, false);
        return false;
      }
      const v = cast.find((c) => c.id === id);
      if (!v || v.phase === 'away') return false;
      if (v === taxman && v.phase === 'stay') {
        const paid = ctx.shift.fileTaxes(1.5);
        ctx.renderShift();
        ctx.effect('wow');
        say(v, irs.paid + ' ' + paid + ' dollars received.');
        leave(v);
        return false;
      }
      if (v === inspector && v.phase === 'stay') {
        if (held && (held.id === 'soap' || held.id === 'sponge')) {
          passInspection(held);
          return true;
        }
        ctx.shift.taxes += 15;
        ctx.renderShift();
        ctx.effect('wow');
        say(v, health.bribe);
        leave(v);
        return false;
      }
      if (v === critic && v.phase === 'stay') {
        if (held && serveCritic(held)) return true;
        say(v, criticLines.remind(ingredients[v.want] ?? v.want));
        return false;
      }
      say(v, v === boss ? pick(john.talk) : v === inspector ? pick(health.idle) : v === critic ? criticLines.remind(ingredients[v.want] ?? v.want) : pick(irs.idle));
      return false;
    },
    hint(id: string, held?: Prop) {
      if (id === taxman.id && (launched || combo >= 0)) return '';
      const walker = walkers.find(r => r.id === id);
      if (walker) return 'Talk to ' + walker.name;
      const v = cast.find((c) => c.id === id);
      if (!v) return '';
      if (v === taxman && v.phase === 'stay') return 'Pay $' + v.due + ' in back taxes';
      if (v === inspector && v.phase === 'stay') {
        return held && (held.id === 'soap' || held.id === 'sponge')
          ? 'Show ' + held.name + ' to pass (+$35)'
          : 'Pay $15 inspection fee (or bring soap/sponge)';
      }
      if (v === critic && v.phase === 'stay') {
        return held && ctx.mealParts(held)
          ? 'Serve ' + held.name + ' to Francine Fork'
          : 'Critic wants cooked ' + (ingredients[v.want] ?? v.want);
      }
      return 'Talk to ' + v.name;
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
      } else if (v === inspector) {
        if (v.phase === 'stay' && (item.id === 'soap' || item.id === 'sponge')) {
          passInspection(item);
        } else {
          v.hits++;
          ctx.effect('angry');
          say(v, pick(health.hit));
        }
      } else if (v === critic) {
        if (v.phase === 'stay' && serveCritic(item)) return;
        v.hits++;
        ctx.effect('angry');
        say(v, pick(criticLines.hit));
      } else {
        ctx.shift.taxes += 25;
        ctx.renderShift();
        ctx.effect('angry');
        say(v, pick(irs.hit));
      }
    },
    ids: [...cast, ...walkers].map((v) => v.id),
  };
}
