import { people } from './customers';
import { plan } from './layout';

import { residents } from './visitors';
import { shopkeepers } from './shops';

export const specialIds = [
  'john-visit',
  'irs-agent',
  'health-inspector',
  'food-critic',
  ...residents.map((r) => r.id),
  ...shopkeepers.map((s) => s.id),
];
export const boss = people.length;
export const names = [
  ...people.map((p) => p.name),
  'Gregory Bacon',
  'Beverly Talon',
  'Sal Monella',
  'Francine Fork',
  ...residents.map((r) => r.name),
  ...shopkeepers.map((s) => s.name),
];
export const voices = [
  ...people.map((p) => p.voice),
  'male', 'female', 'male', 'female',
  ...residents.map((r) => r.voice),
  ...shopkeepers.map((s) => s.voice),
] as const;
export const places = [
  ...plan.houses.map((h) => ({ name: h.name, x: h.x, z: h.z - 6, color: h.color })),
  { name: 'Gravy Bank', x: -23, z: -24, color: 0x375979 },
  // z is where visitors stand at the door, 2 units in front of the wall. Mercy and Union Print
  // face the back road (-z). The rear pair is offset so no door faces a blank wall.
  { name: 'Mercy General', x: 27, z: -5, color: 0xa33337 },
  { name: 'Union Print', x: -27, z: -5, color: 0x1f7964 },
  { name: 'Bacon Tower', x: 40, z: 19, color: 0x393245 },
  { name: 'Your flat', x: -40, z: 19, color: 0xd98842 },
];
// Houses and the two back-road buildings have their doors toward -z, so visitors stand at lower z.
export const facesBack = (d: { x: number; z: number }) => d.z > 40 || d === places[6] || d === places[7];
export const hosts = [0, 1, 2, 3, 4, 17, 16, 14, boss, 5];
export type FilmProp = 'contract' | 'photo' | 'film' | 'key' | 'receipt' | 'chair' | 'radio' | 'ballot' | 'coin' | 'ticket';
export type Cue = 'arrive' | 'leave' | 'advance' | 'recoil' | 'pass' | 'inspect' | 'lift' | 'pause' | 'reveal';
export type Line = [number, string, Cue?, FilmProp?];
export const opening: Line[] = [
  [boss, 'Sit down. You’re the applicant Randall Roo sent from the station. I own the station, so I read your file.', 'pause'],
  [0, 'Mr Bacon, he is the strongest applicant we have ever had. The crane job starts Monday.', 'arrive', 'contract'],
  [boss, 'Lift my desk. Stay where you are.', 'lift'],
  [0, 'That desk is bolted to the floor.', 'recoil'],
  [boss, 'It was. Nobody in this town is that strong, and I like strong people where I can watch them.', 'advance'],
  [boss, 'The crane job is cancelled. I own the bank, the tower, the print shop, the hospital and most of the town. You will run my restaurant, the Slopperia.', 'pause'],
  [0, 'And the room that came with the station job?'],
  [boss, 'There is a sleeping bag behind the restaurant. It will be deducted from your wages.', 'leave'],
];
type Chapter = {
  title: string;
  who: number;
  from: number;
  to: number;
  task: string;
  call: string;
  scene: Line[];
  options: [string, string];
  replies: [string, string];
};
function chapter(
  title: string,
  who: number,
  from: number,
  to: number,
  task: string,
  call: string,
  scene: Line[],
  options: [string, string],
  replies: [string, string],
): Chapter {
  return { title, who, from, to, task, call, scene, options, replies };
}
// The plot in one line: Bacon owns the town except one inch per resident under Gravy Bank.
// On day 14 the last train brings a sale contract that needs most of those inches, so
// every day he squeezes someone into signing theirs away and the player helps or hurts them.
export const chapters = [
  chapter(
    'Probation',
    0,
    0,
    5,
    'Register at Gravy Bank',
    'Randall. Come to my house before your shift. You should know what Bacon is really doing.',
    [
      [0, 'Patrick, this is the new Slopperia manager. I’m vouching for him.', 'pass', 'contract'],
      [17, 'Then there are two forms. Resident or staff. Bacon’s contract says you can’t be both.', 'inspect'],
      [17, 'Residents get one inch of the land under this bank and one vote on any sale of the town. Staff get a quiet life.'],
    ],
    ['Register as a resident (one inch, one vote)', 'Sign as Bacon staff (no vote)'],
    [
      'Done. You own one inch under this bank and a vote on the sale. Bacon will not like it.',
      'Done. Nobody will bother you, but you have no say when the town is sold.',
    ],
  ),
  chapter(
    'A forwarding address',
    2,
    2,
    7,
    'Find who ordered the stair toll',
    'Rita. Bacon’s company put a toll on our staircase and my husband can’t afford to come down. Please find out who ordered it.',
    [
      [14, 'That order slip came from Bacon’s office. They ordered the toll notices from us. Rita, your husband is upstairs.', 'inspect', 'receipt'],
      [2, 'I can hear him through the ceiling. He’s been stuck up there since the toll started.', 'advance'],
      [14, 'Voting is in person at the bank. If people can’t afford to leave their flats, they can’t vote. That’s the point of the toll.'],
    ],
    ['Print a notice making the stairs free', 'Take Bacon’s money to print his toll notices'],
    [
      'He can come home for tea. I will tell him to use both feet.',
      'I will start sending his dinner up on a string.',
    ],
  ),
  chapter(
    'The patient',
    16,
    6,
    1,
    'Deliver the X-ray to Petrik',
    'Iris at Mercy General. Petrik’s X-ray shows something Bacon would pay a lot for. Bring it to him cold.',
    [
      [1, 'When Bacon’s men came for the old leases, I swallowed mine. Iris says it’s still in there.', 'recoil'],
      [16, 'The X-ray shows the parcel number on the lease, right under the last rib.', 'inspect', 'film'],
      [1, 'That number proves I own my inch. Without it, Bacon can say I own nothing.', 'advance'],
    ],
    ['Give Petrik the negative', 'Sell the negative to Bacon'],
    [
      'Thank you. I will hide it somewhere safe. Please turn around.',
      'He paid you for the film and sent me the bill for the envelope.',
    ],
  ),
  chapter(
    'Vacant possession',
    3,
    3,
    8,
    'Prove William still lives at 9 Sludge Street',
    'William. Bacon’s office says my flat is empty. I live here. Please come to the tower and be my witness.',
    [
      [boss, 'The meter showed no water use for seven minutes. After six, a flat is vacant. Those are my rules.', 'reveal', 'receipt'],
      [3, 'I was fixing the tap. You sent me a warning about the drip.', 'advance'],
      [boss, 'And you fixed it, which stopped the water. The rules don’t care why.', 'pause'],
    ],
    ['Certify William still lives here', 'Declare the block vacant'],
    [
      'I’ll put your name on the spare key. Come round if the bag gets damp.',
      'I will be in the car park. Please knock on the windscreen.',
    ],
  ),
  chapter(
    'Efficiency dividend',
    boss,
    8,
    5,
    'Check the new meal levy at the bank',
    'Gregory Bacon. Your finances are under review. Come to my office.',
    [
      [boss, 'Payroll says you’ve saved enough to quit. I would rather you stay.', 'advance'],
      [17, 'A levy starts on the fourth meal you serve each shift. By law I have to name who receives it.', 'pass', 'contract'],
      [boss, 'Name me. You may bargain. I enjoy bargaining. I always win.', 'inspect'],
    ],
    ['Negotiate a $1 levy', 'Accept $12 and a $3 levy'],
    ['Very well. We will take one dollar per meal.', 'Three dollars per meal. I admire your initiative.'],
  ),
  chapter(
    'Carbon copies',
    14,
    7,
    0,
    'Take the printed ledger to Randall',
    'Paul at Union Print. The tax press printed something on the back of a form. I can’t keep it here.',
    [
      [0, 'Hold the pages up to the light. The ledger on the back lists every payment Bacon has made to the IRS agent.', 'reveal', 'contract'],
      [14, 'I reported it to the police. The phone behind you rang. It was Bacon’s office, calling back.', 'pause'],
    ],
    ['Hide the ledger with Randall', 'Send it to the police'],
    [
      'I will file it under printer ink. Nobody checks there.',
      'The police belong to Bacon. Everyone who touched that ledger is now a former employee.',
    ],
  ),
  chapter(
    'Annual meeting',
    4,
    4,
    3,
    'Bring a chair to the tenants’ meeting',
    'Glen Ribbit. The tenants are meeting at William’s. Please bring a chair.',
    [
      [4, 'Before we can face the bank, the tenants have to vote as one group.', 'arrive', 'chair'],
      [3, 'We agreed on a union last night. It costs five dollars to register.', 'advance'],
      [4, 'Bacon offered to pay the fee if we register as his subsidiary. Then he would chair every meeting and count every vote.', 'pause'],
    ],
    ['Fund a tenants’ union • $5', 'Register them as a subsidiary'],
    [
      'Motion carried. We now have a tin for the money.',
      'Motion carried. We now have a manager for the tin.',
    ],
  ),
  chapter(
    'A private audience',
    boss,
    5,
    8,
    'Bring the union register to Bacon',
    'Gregory Bacon. A union has applied at the bank. Bring me the attendance sheet.',
    [
      [boss, 'Leave the register on the desk. I need to know who turned up.', 'advance', 'contract'],
      [boss, 'Name the organisers and I will promote you. Refuse, and I will find them anyway.', 'pause'],
    ],
    ['Submit a blank sheet', 'Name the organisers'],
    [
      'You have left me no choice but to question the chairs.',
      'Thank you. The organisers will hear from my lawyers. Enjoy your bonus.',
    ],
  ),
  chapter(
    'Visiting hours',
    16,
    6,
    2,
    'Find where the hospital beds went',
    'Iris at Mercy General. Bacon’s company repossessed our beds overnight. Rita signed for them.',
    [
      [2, 'Bacon’s men delivered one hundred and twelve mattresses to my door and made me sign. I laid them across the road. The eviction van is stuck at number four.', 'arrive', 'receipt'],
      [16, 'The patients need beds tonight. We can set up a field hospital here, or I can sell the mattresses to the auctioneer.', 'advance'],
    ],
    ['Build a field hospital', 'Auction the mattresses'],
    ['Bring your own pillow. We will treat you free.', 'The coat hook will have to do another shift.'],
  ),
  chapter(
    'The smallest estate',
    1,
    1,
    5,
    'Survey the land under the bank',
    'Petrik. I have surveyors and a very short ruler. The land under the bank needs measuring before the vote.',
    [
      [17, 'The boundary closes under the vault. Each square inch carries one vote on a sale.', 'inspect', 'contract'],
      [1, 'We can register the land as common title for every resident. Or put all of it in one name. Yours.', 'pass', 'key'],
      [17, 'Either way, Bacon can’t sell the town without a majority of the inches.'],
    ],
    ['Record a common title', 'Consolidate the parcels in your name'],
    ['Everyone gets a key. We will need a bigger ring.', 'Your name takes up most of the garden.'],
  ),
  chapter(
    'Dead air',
    14,
    7,
    4,
    'Connect the emergency transmitter',
    'Paul. Bacon bought every local radio station. Glen found a gap on 97.3. We need you to connect it.',
    [
      [4, 'Nine seconds until the next advert. I can read out the land charter in eight.', 'inspect', 'radio'],
      [14, 'Or we use the gap to put you forward as chairman of the tenants. The microphone is live when that lamp turns red.', 'pause'],
    ],
    ['Broadcast the land charter', 'Run a campaign advert'],
    [
      'People are arriving with their parcel numbers. Some have brought doors.',
      'Your approval rating has overtaken the weather.',
    ],
  ),
  chapter(
    'Notice of sale',
    0,
    0,
    6,
    'Intercept the sale prospectus',
    'Randall. The sale prospectus is coming by train. Meet me at Mercy General.',
    [
      [16, 'The last train carries a deed for the air above every plot. Even the one under the bank.', 'reveal', 'contract'],
      [0, 'The tenants can still block the sale. They have until the train pulls in to vote.', 'advance'],
    ],
    ['Leak the prospectus', 'Buy the first shares'],
    ['I will take a copy to every waiting room.', 'The first dividend is due on your next exhale.'],
  ),
  chapter(
    'A show of hands',
    2,
    2,
    7,
    'Seal the ballot box',
    'Rita. We have a quorum, but several voters are in the wrong building. I’m collecting them.',
    [
      [2, 'One vote per tenant key, plus the postal ballots. That’s what went in the box.', 'reveal', 'ballot'],
      [4, 'We borrowed the box from payroll. It shreds everything at five.', 'recoil'],
      [2, 'The returning officer offered to certify a result for a fee. Or we spend tonight matching the torn edges.'],
    ],
    ['Count the scraps by hand', 'Buy the returning officer'],
    ['We will be here when you come back.', 'We will be here when the payment clears.'],
  ),
  chapter(
    'Freehold',
    boss,
    8,
    5,
    'Attend the closing at Gravy Bank',
    'Gregory Bacon. The sale closes today. Come to the bank. I need your signature on the last page.',
    [
      [boss, 'My father is waiting on the platform. I promised he could keep his eyes open on the way home.', 'arrive'],
      [boss, 'Sign the transfer and the town is sold, and you take my chair. Refuse, and we settle it under the original charter.', 'reveal', 'contract'],
    ],
    ['Challenge the title', 'Claim the chair'],
    ['Then we settle this under the original charter.', 'Welcome to the chair. You also sign for the debts.'],
  ),
];
export const endings: Record<string, Line[]> = {
  homeless: [
    [17, 'Three statements in the red. We have withdrawn your courtesy accommodation.'],
    [boss, 'The sale closed at noon. The train left on time.'],
    [2, 'I made room under the awning. Leave your shoes on. They charge for storage.'],
  ],
  hospital: [
    [16, 'You lost the fight with Bacon by technical knockout.'],
    [boss, 'The sale went ahead while you were out. I bought the hospital. Welcome back to work.'],
  ],
  overthrow: [
    [0, 'The tenants voted. The sale failed, and the land is divided equally among the residents.'],
    [4, 'Our first act as a free people is to adjourn until somebody finds the kettle.'],
    [boss, 'One application for a sleeping bag, please.'],
  ],
  capitalist: [
    [boss, 'You own the town now. That includes my debts. Congratulations.'],
    [0, 'The railway company has sent an invoice for the whole sale. It is addressed to you.'],
    [boss, 'I have had worse invoices. Start with the restaurant.'],
  ],
  caretaker: [
    [17, 'Neither side has a majority. Under the charter the property passes to whoever is on duty.'],
    [0, 'You have inherited a town and a closing shift.'],
  ],
  dependent: [
    [17, 'The vote is tied by one inch. Yours, registered on your first day.'],
    [0, 'You used it to break up Bacon’s company and share the town.'],
    [boss, 'I would like to shake the hand that lifted my desk.'],
  ],
  ink: [
    [14, 'Every sale deed in the county was printed at Union Print. I swapped Bacon’s ink for ink that dissolves in water.'],
    [0, 'It is water soluble.'],
    [2, 'It has started to rain.'],
  ],
};
// Fieldwork happens between the briefing and the hearing. The order doubles as the saved cursor.
export type Stop = {
  name: string;
  x: number;
  z: number;
  action: 'use' | 'jump' | 'crouch' | 'left' | 'right';
  clue: string;
};
const meter: Stop = {
  name: 'Read the water meter',
  x: -8,
  z: 41,
  action: 'use',
  clue: 'The meter logs every tap. Seven quiet minutes is all Bacon needs to call a flat empty.',
};
const relay: Stop = {
  name: 'Billboard relay',
  x: -27.5,
  z: 23.4,
  action: 'left',
  clue: 'The housing swings open. A camera is aimed at the bank door, with a tape inside.',
};
const phone: Stop = {
  name: 'Tap the payphone',
  x: -10.5,
  z: -3.3,
  action: 'use',
  clue: 'The line connects straight to Bacon’s office. Whatever the bank hears, he hears.',
};
const sluice: Stop = {
  name: 'Inspect the hydrant',
  x: -12.6,
  z: 28,
  action: 'crouch',
  clue: 'The town seal is stamped over a much older parcel number.',
};
const courier: Stop = {
  name: 'Flag down the courier',
  x: 10,
  z: -19,
  action: 'jump',
  clue: 'An order slip drifts out of the mail van. It reads: BACON LTD, 400 STAIR TOLL NOTICES.',
};
export const routes: Stop[][] = [
  [],
  [courier],
  [
    {
      name: 'Chill the film at the ice machine',
      x: -13.6,
      z: 16.2,
      action: 'use',
      clue: 'As the film cools, a parcel number appears under the rib cage.',
    },
  ],
  [
    {
      ...sluice,
      name: 'Check the street registry',
      clue: 'Four occupied addresses are labelled open pasture.',
    },
    meter,
  ],
  [meter, phone],
  [phone, { ...relay, name: 'Open the camera housing' }],
  [
    {
      name: 'Lift the meeting chair',
      x: -20,
      z: 27,
      action: 'use',
      clue: 'Keep it steady. Carry the chair to William’s flat for the meeting.',
    },
  ],
  [{ ...courier, name: 'Retrieve the seating plan' }],
  [
    {
      ...sluice,
      name: 'Follow the wheel tracks',
      clue: 'The tracks cross the hydrant and lead toward Rita’s street. One wheel is shedding feathers.',
    },
  ],
  [sluice, { ...meter, name: 'Verify the parcel boundary' }],
  [
    relay,
    {
      ...relay,
      x: -34.5,
      action: 'right',
      name: 'Bridge the second terminal',
      clue: 'Static, then a weather report. The emergency transmitter is connected.',
    },
  ],
  [phone, courier],
  [{ name: 'Witness the count', x: 0, z: 38, action: 'use', clue: 'The ballot box has been sealed.' }],
  [
    {
      name: 'Read the station ledger',
      x: 38,
      z: -18,
      action: 'use',
      clue: 'There is one outstanding fare. The passenger is listed as staff.',
    },
  ],
];
export function newProgress() {
  return {
    chapter: 0,
    stop: 0,
    foeX: 0,
    foeZ: -2,
    seen: [] as string[],
    intro: true,
    stage: 0,
    votes: chapters.map(() => 0),
    trust: names.map(() => 0),
    visited: names.map(() => 0),
    stolen: places.map(() => false),
    purchases: Array<boolean>(12).fill(false),
    debt: 0,
    room: -1,
    hp: 100,
    ending: '',
    fines: 0,
    crimes: 0,
    lastHand: 0,
    fight: false,
    enemy: 18,
    timer: 3,
    guard: 0,
    injuries: 0,
  };
}
export type Progress = ReturnType<typeof newProgress>;
export function validProgress(value: unknown): value is Progress {
  if (!value || typeof value !== 'object') return false;
  const p = value as Progress;
  // Saves from before the flat upgrades have a shorter list. The new items start unowned.
  if (Array.isArray(p.purchases) && p.purchases.length === 7) p.purchases.push(false, false, false, false, false);
  for (const [key, sample] of Object.entries(newProgress())) {
    const field = p[key as keyof Progress];
    if (Array.isArray(sample)) {
      if (!Array.isArray(field)) return false;
      if (key === 'seen') {
        if (field.length > 500 || !field.every((v) => typeof v === 'string' && v.length < 60)) return false;
      } else if (
        field.length !== sample.length ||
        !field.every((v) => typeof v === typeof sample[0] && (typeof v !== 'number' || Number.isFinite(v)))
      )
        return false;
    } else if (typeof field !== typeof sample || (typeof field === 'number' && !Number.isFinite(field)))
      return false;
  }
  const day = p.chapter + 1;
  return (
    Number.isInteger(day) &&
    day >= 1 &&
    Number.isInteger(p.stop) &&
    p.stop >= 0 &&
    p.stop <= (routes[p.chapter]?.length ?? 0) &&
    [-1, ...places.keys()].includes(p.room) &&
    [0, 1, 2].includes(p.stage) &&
    p.votes.every((v) => [0, 1, 2].includes(v)) &&
    (!p.ending || Object.hasOwn(endings, p.ending)) &&
    p.hp > 0 &&
    p.hp <= 100 &&
    (p.ending ? day === chapters.length + 1 : day <= chapters.length) &&
    (!p.fight || (day === chapters.length && p.room === 5 && p.enemy > 0 && p.enemy <= 18))
  );
}
