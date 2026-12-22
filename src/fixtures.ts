import * as THREE from 'three';
import { playMechanical } from './ambience';
import type { Prop } from './main';
import type { Shift } from './shift';
import type { VoiceGender } from './tts';

// Interactive restaurant and town fixture gags: wall light switch, ringing service bell,
// caffeinated coffee urn, ice cube vending machine + cross-street luxury water buyback kiosk,
// staff restroom toilet & hand dryer, suggestion box, tip jar, dumpster, newspaper box and more.
// All inanimate fixture text stays strictly silent (say() only); only live NPC reactions speak.

export type FixtureContext = {
  shift: Shift;
  say: (line: string) => void;
  dialogue: (name: string, line: string, voice: VoiceGender) => void;
  effect: (name: 'angry' | 'wow' | 'shock' | 'boom' | 'sad' | 'fart') => void;
  setLights: (on: boolean) => void;
  spawnIceCube: () => boolean;
  hideProp: (item: Prop) => void;
  renderShift: () => void;
  notifyRoom: (reason: 'lights-off' | 'lights-on' | 'bell' | 'bell-spam') => void;
};

export const iceVendingDrop = new THREE.Vector3(-12.4, 0.88, 17.05);
export const waterKioskSpot = new THREE.Vector3(-8.0, 1.15, 42.3);

const suggestions = [
  'Suggestion #14: "Please stop serving car batteries room temperature. Lightly sear them."',
  'Suggestion #29: "Your parking lot sleeping bag is visible from Booth 2. It lowers my appetite."',
  'Suggestion #41: "Add a quiet zone. Randall Roo has been chewing the same fry since Tuesday."',
  'Suggestion #53: "Why does the ketchup bottle sound like a tuba? Please do not fix it."',
  'Suggestion #67: "Five stars for the sponge. Zero stars for the eye contact."',
  'Suggestion #78: "The drive-through window should accept loose gravel as legal tender."',
  'Suggestion #84: "Your manager jumped on my table and rated his own landing. Respectable form."',
  'Suggestion #99: "Submitted by G. Bacon: Work faster and consider needing less oxygen."',
];

const headlines = [
  'MUNICIPAL GAZETTE: Gregory Bacon acquires fifth yacht; calls it "a modest tax boat."',
  'MUNICIPAL GAZETTE: Francine Fork awards local slopperia "Three Stars and a Nervous Cough."',
  'MUNICIPAL GAZETTE: Local laundromat reports missing red sock; Sidney Suds declines comment.',
  'MUNICIPAL GAZETTE: Gravy Bank raises reserve gravy interest rate by two spoonfuls.',
  'MUNICIPAL GAZETTE: Pigeons now represent 42% of middle management on Main Street.',
  'MUNICIPAL GAZETTE: Artisanal luxury water market surges across from local fast-food branch.',
];

const plaques = [
  'Employee of the Millennium (2000–2999): Gregory Bacon. Selected unanimously by Gregory Bacon.',
  'Runner-up: The Restock Fridge, for "showing up every morning without complaining."',
  'Honourable Mention: Your Sleeping Bag, for outstanding dedication to staying on premises.',
];

const driveSpecials = [
  'Intercom crackle: "Today’s Value Combo: One Tire and Unblinking Eye Contact — $14.99."',
  'Intercom crackle: "Ask about our Loyalty Card. Every tenth meal earns a firm nod."',
  'Intercom crackle: "All pickles are inspected by hand and then lightly discouraged."',
  'Intercom crackle: "Drive-through hours: Whenever the car fits between the curbs."',
];

const caddyNotes = [
  'Ketchup bottle is 90% compressed air and 10% quiet optimism.',
  'One napkin per customer. Two if you are visibly auditing the branch.',
  'Salt shaker contains mostly salt and two suspiciously smooth pebbles.',
];

const toiletNotes = [
  'Flushed. Corporate reminds you that hydration is a personal hobby.',
  'Flushed. Plumbing pressure rated "Legally Moving Water."',
  'Flushed. A tiny plaque inside reads: "Back to the grill in 90 seconds."',
];

const dumpsterNotes = [
  'Corporate Archives Dumpster: Three expired coupons and a memo titled "Why Chairs Cost Money."',
  'Rummaged through the dumpster. Found a pristine receipt from 2017 and a deep sense of perspective.',
  'Someone discarded an entire box of "World’s Second Best Boss" mugs.',
];

const cupNotes = [
  'Paper cups: Small, Smaller, and Corporate Small.',
  'Each cup is printed with "THANK YOU FOR NOT ASKING WHAT IS IN THIS."',
  'Stack height verified. Do not make eye contact with the lids.',
];

export function fixtureController(ctx: FixtureContext) {
  let lightsOn = true;
  let caffeine = 0;
  let bellCount = 0;
  let bellWindow = 0;
  let suggestionIdx = 0;
  let headlineIdx = 0;
  let plaqueIdx = 0;
  let driveIdx = 0;
  let caddyIdx = 0;
  let toiletIdx = 0;
  let dumpsterIdx = 0;
  let cupIdx = 0;
  let tipClaimed = false;
  let dumpsterClaimed = false;
  let waterSoldToday = 0;

  const ids = [
    'light-switch',
    'pickup-bell',
    'coffee-urn',
    'coffee-cups',
    'caddy-0',
    'caddy-1',
    'caddy-2',
    'employee-plaque',
    'tip-jar',
    'fire-extinguisher',
    'suggestion-box',
    'drive-menu',
    'staff-toilet',
    'hand-dryer',
    'back-dumpster',
    'news-box',
    'fire-hydrant',
    'ice-vending',
    'water-kiosk',
  ];

  const isIceCube = (item?: Prop) => !!item && item.id.startsWith('ice-cube-');

  function resetDay() {
    tipClaimed = false;
    dumpsterClaimed = false;
    waterSoldToday = 0;
  }

  function tick(dt: number) {
    if (caffeine > 0) caffeine = Math.max(0, caffeine - dt);
    if (bellWindow > 0) {
      bellWindow = Math.max(0, bellWindow - dt);
      if (bellWindow === 0) bellCount = 0;
    }
  }

  function buybackIce(item: Prop): boolean {
    if (!isIceCube(item)) return false;
    ctx.hideProp(item);
    waterSoldToday++;
    const payout = waterSoldToday <= 6 ? 7 : 4;
    ctx.shift.boss += payout;
    ctx.renderShift();
    playMechanical('cash');
    ctx.say(
      `Luxury Water Kiosk: Appraised melted ice cube as Single-Origin Artisanal H₂O. Paid $${payout}.`,
    );
    return true;
  }

  function use(id: string, held?: Prop): boolean {
    if (id === 'light-switch') {
      lightsOn = !lightsOn;
      ctx.setLights(lightsOn);
      playMechanical('switch');
      ctx.say(lightsOn ? 'Overhead lights restored. Productivity is once again visible.' : 'Overhead lights switched off. Mood lighting engaged.');
      ctx.notifyRoom(lightsOn ? 'lights-on' : 'lights-off');
      return false;
    }
    if (id === 'pickup-bell') {
      playMechanical('ding');
      bellCount++;
      bellWindow = 5;
      if (bellCount >= 3) {
        ctx.say('Ding! Ding! Ding! You are aggressively summoning yourself.');
        ctx.notifyRoom('bell-spam');
      } else {
        ctx.say('Ding! You are the employee you just called.');
        ctx.notifyRoom('bell');
      }
      return false;
    }
    if (id === 'coffee-urn') {
      playMechanical('coffee');
      caffeine = 12;
      ctx.say('Poured Tuesday’s coffee. Movement speed boosted for 12 seconds. Heartbeat audible.');
      return false;
    }
    if (id === 'coffee-cups') {
      ctx.say(cupNotes[cupIdx++ % cupNotes.length]);
      return false;
    }
    if (id.startsWith('caddy-')) {
      playMechanical('clunk');
      ctx.say(caddyNotes[caddyIdx++ % caddyNotes.length]);
      return false;
    }
    if (id === 'employee-plaque') {
      ctx.say(plaques[plaqueIdx++ % plaques.length]);
      return false;
    }
    if (id === 'tip-jar') {
      if (!tipClaimed) {
        tipClaimed = true;
        ctx.shift.boss += 1;
        ctx.renderShift();
        playMechanical('cash');
        ctx.say('Tip jar: Found one real dollar, two buttons and an IOU signed "G.B."');
      } else {
        playMechanical('clunk');
        ctx.say('Tip jar: Only two buttons and Gregory’s IOU remain.');
      }
      return false;
    }
    if (id === 'fire-extinguisher') {
      playMechanical('clunk');
      ctx.say('Fire extinguisher tag: Last inspected 1998. Inspected by: A pigeon with a clipboard.');
      return false;
    }
    if (id === 'suggestion-box') {
      playMechanical('switch');
      ctx.say(suggestions[suggestionIdx++ % suggestions.length]);
      return false;
    }
    if (id === 'drive-menu') {
      playMechanical('switch');
      ctx.say(driveSpecials[driveIdx++ % driveSpecials.length]);
      return false;
    }
    if (id === 'staff-toilet') {
      playMechanical('flush');
      if (toiletIdx % 3 === 2) ctx.effect('fart');
      ctx.say(toiletNotes[toiletIdx++ % toiletNotes.length]);
      return false;
    }
    if (id === 'hand-dryer') {
      playMechanical('dryer');
      ctx.say('Hand dryer: Warm air at two miles per hour. Gregory calls it a wellness perk.');
      return false;
    }
    if (id === 'back-dumpster') {
      playMechanical('clunk');
      if (!dumpsterClaimed) {
        dumpsterClaimed = true;
        ctx.shift.boss += 3;
        ctx.renderShift();
        playMechanical('cash');
        ctx.say('Corporate Archives Dumpster: Recovered $3 stuck behind an old grease ledger.');
      } else {
        ctx.say(dumpsterNotes[dumpsterIdx++ % dumpsterNotes.length]);
      }
      return false;
    }
    if (id === 'news-box') {
      playMechanical('switch');
      ctx.say(headlines[headlineIdx++ % headlines.length]);
      return false;
    }
    if (id === 'fire-hydrant') {
      playMechanical('clunk');
      ctx.say('Municipal fire hydrant. Carl Curb would like you to maintain two metres of respect.');
      return false;
    }
    if (id === 'ice-vending') {
      if (ctx.spawnIceCube()) {
        ctx.shift.personal += 2;
        ctx.renderShift();
        playMechanical('clunk');
        ctx.say('Ice Vending Machine: Dispensed 1 single ice cube ($2 on credit). Take it across Main Street.');
      } else {
        playMechanical('switch');
        ctx.say('Ice Vending Machine: Three cubes are already loose in town. Sell or collect one first.');
      }
      return false;
    }
    if (id === 'water-kiosk') {
      if (held && isIceCube(held)) return buybackIce(held);
      ctx.say(
        held
          ? 'Luxury Water Kiosk only buys genuine single ice cubes (from the vending machine across the street).'
          : 'Luxury Water Buyback Kiosk: Bring a single ice cube from across the street for $7.',
      );
      return false;
    }
    return false;
  }

  function hint(id: string, held?: Prop) {
    if (id === 'light-switch') return lightsOn ? 'Turn branch lights off' : 'Turn branch lights on';
    if (id === 'pickup-bell') return 'Ring service bell';
    if (id === 'coffee-urn') return 'Drink Tuesday’s coffee (speed boost)';
    if (id === 'coffee-cups') return 'Inspect paper cups';
    if (id.startsWith('caddy-')) return 'Squeeze condiments';
    if (id === 'employee-plaque') return 'Read Employee of the Millennium';
    if (id === 'tip-jar') return 'Check tip jar';
    if (id === 'fire-extinguisher') return 'Inspect extinguisher tag';
    if (id === 'suggestion-box') return 'Read customer suggestion';
    if (id === 'drive-menu') return 'Test drive-thru intercom';
    if (id === 'staff-toilet') return 'Flush executive toilet';
    if (id === 'hand-dryer') return 'Blast hand dryer';
    if (id === 'back-dumpster') return 'Rummage corporate dumpster';
    if (id === 'news-box') return 'Read Municipal Gazette';
    if (id === 'fire-hydrant') return 'Inspect fire hydrant';
    if (id === 'ice-vending') return 'Buy single ice cube ($2 credit)';
    if (id === 'water-kiosk')
      return isIceCube(held) ? 'Sell ice cube as Luxury Water (+$7)' : 'Luxury Water Buyback ($7 / cube)';
    return '';
  }

  function accepts(id: string, item: Prop) {
    return id === 'water-kiosk' && isIceCube(item);
  }

  return {
    ids,
    get lightsOn() {
      return lightsOn;
    },
    get speedMultiplier() {
      return caffeine > 0 ? 1.2 : 1;
    },
    isIceCube,
    buybackIce,
    tick,
    use,
    hint,
    accepts,
    resetDay,
  };
}
