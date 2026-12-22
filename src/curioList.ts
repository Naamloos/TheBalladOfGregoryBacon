import * as m from './curioModels';
import { places } from './chapters';
import type { Progress } from './chapters';

// Every interactive world object outside the restaurant's older fixtures. All text stays silent.
// IDs are annotation targets: add new ones, never rename or reuse existing ones.
export type Curio = {
  id: string;
  name: string;
  hint: string;
  at: [number, number, number];
  yaw: number;
  // Width, height and depth of the collider, measured in the model's own frame.
  size: [number, number, number];
  // Height of the collider's centre above the model origin.
  lift: number;
  build: () => m.Model;
  lines: string[];
  react?: 'shake' | 'spin' | 'turn' | 'door' | 'hop' | 'squash' | 'drop';
  sound?: 'switch' | 'clunk' | 'cash' | 'ding' | 'flush' | 'coffee' | 'dryer';
  // Money taken (positive) or found once per day (negative).
  fee?: number;
  when?: (p: Progress) => boolean;
};

type Extra = Partial<Pick<Curio, 'react' | 'sound' | 'fee' | 'when'>>;
type Spec = [id: string, name: string, hint: string, build: () => m.Model, size: [number, number, number, number?], lines: string[], extra?: Extra];

const list: Curio[] = [];
function add([id, name, hint, build, [w, h, d, lift = h / 2], lines, extra = {}]: Spec, x: number, y: number, z: number, yaw: number) {
  list.push({ id: 'curio-' + id, name, hint, build, size: [w, h, d], lift, lines, at: [x, y, z], yaw, react: 'shake', ...extra });
}

// Building-local placement. u runs across the plan and v from the back wall to the front door,
// matching interiors.ts. `turn` is quarter turns: 0 faces the door, 1 faces +u, 3 faces -u, 2 faces back.
function inside(i: number, level: number, u: number, v: number, y: number, turn: number, spec: Spec) {
  const house = i < 5;
  const s = i === 8 || i === 9 ? 1 : -1;
  const width = house ? 9 : 11;
  const cx = places[i].x;
  const cz = house ? places[i].z + 6 : i < 8 ? 1 : 13;
  add(spec, cx + s * (u - width / 2), level * 3.5 + 0.1 + y, cz + s * (v - 4),
    (s > 0 ? 0 : Math.PI) + (turn * Math.PI) / 2);
}
const out = (x: number, y: number, z: number, yaw: number, spec: Spec) => add(spec, x, y, z, yaw);

// Common collider shapes.
const wall: [number, number, number, number] = [0.6, 0.6, 0.12, 0];
const table: [number, number, number] = [0.42, 0.34, 0.42];
const paper: [number, number, number] = [0.38, 0.09, 0.48];
const tall: [number, number, number] = [0.8, 1.7, 0.56];

// --- Randall Roo, 42 Lard Lane: the pigeon who never ended lunch. ---
inside(0, 0, 7.35, 6.8, 1, 2, ['randall-expenses', 'Expense report', 'Audit the expenses',
  () => m.document('EXPENSES', 'INK: $4,000'), paper,
  ['Item 1: printer ink, $4,000. Item 2: printer, not purchased.', 'A lunch receipt dated six years ago. It is still open.'], { react: 'drop' }]);
inside(0, 0, 5.05, 3.45, 0.9, 0, ['randall-lunch', 'Lunch jar', 'Shake the lunch jar',
  () => m.jar(0xc9a24a, 'LUNCH'), table,
  ['Contains eleven fries and one very small tie.', 'Label on the bottom: PROPERTY OF GREGORY BACON. FRIES LICENSED, NOT SOLD.']]);
inside(0, 0, 0.32, 4.9, 1.65, 1, ['randall-photo', 'Staff photo', 'Study the photo',
  () => m.photo('/pigeon.webp', 'EMPLOYEE, ONCE'), wall,
  ['On the back: "Barry, first day of lunch."', 'The frame is rented. The overdue notice is tucked behind it.']]);
inside(0, 0, 2, 7.691, 1.6, 2, ['randall-clock', 'Punch clock', 'Clock out (never)',
  () => m.sign(['TIME CARD', 'LUNCH: 2,191 DAYS', 'STILL PAID? NO'], 0.6, 0.6), wall,
  ['The card jams. It has been jamming out of loyalty.', 'Overtime is calculated, then billed back.'], { sound: 'clunk' }]);

// --- Petrik Hop, 404 Gravy Court: swallowed the lease, kept the receipts. ---
inside(1, 0, 1.1, 6.55, 1, 1, ['petrik-xray', 'X-ray print', 'Hold the X-ray to the light',
  () => m.document('X-RAY', 'LEASE: IN RABBIT'), paper,
  ['A perfectly legible parcel number, resting against a rib.', 'Radiology invoice: viewing your own insides, $12.'], { react: 'drop' }]);
inside(1, 0, 6.8, 7.696, 1.55, 2, ['petrik-law', 'Law certificate', 'Read the certificate',
  () => m.sign(['CERTIFIED', 'BRINGS OWN LAWYER', 'Lawyer not included'], 0.7, 0.55), wall,
  ['Issued by Petrik, to Petrik, witnessed by a carrot.', 'The seal is a bottle cap.']]);
inside(1, 0, 2.2, 7.05, 0.68, 2, ['petrik-carrots', 'Candy carrot jar', 'Count the candy carrots',
  () => m.jar(0xf08a30, 'LEGAL FUND'), table,
  ['Forty-one carrots. Forty after counting.', 'A note: DO NOT EAT THE RETAINER.'], { react: 'hop' }]);
inside(1, 0, 0.309, 1.9, 1.4, 1, ['petrik-meter', 'Coin-fed light switch', 'Pay for light',
  () => m.slot(), wall,
  ['Ninety seconds of light purchased. Darkness remains complimentary.', 'Terms: Bacon Utilities owns the photons until absorbed.'],
  { fee: 1, sound: 'switch' }]);

// --- Rita Rummage, 7 Brine Boulevard: everything found, nothing returned. ---
inside(2, 0, 2.45, 5.1, 0.9, 0, ['rita-ballot', 'Ballot box', 'Peek into the ballot box',
  () => m.safe(), [0.64, 0.72, 0.56],
  ['Inside: nine votes, two coupons and a spoon.', 'The lock came from a dumpster. The key came from a different one.'], { react: 'door', sound: 'clunk' }]);
inside(2, 0, 8.691, 3.7, 1.55, 3, ['rita-repo', 'Repossession notice', 'Read the notice',
  () => m.sign(['REPOSSESSED', '2 MATTRESSES', 'SLEEP IS NOW EXTRA'], 0.7, 0.55, '#ffd0c4', '#7a1f2c'), wall,
  ['Signed by Rita, who also asked to keep the envelope.', 'Line 9: dreams produced on the mattresses transfer with them.']]);
inside(2, 0, 2.2, 7.696, 1.6, 2, ['rita-husband', 'Wedding photo', 'Look at the photo',
  () => m.photo('/guests.webp', 'BEFORE STAIR TOLL', false, 2, 2, 0), wall,
  ['Her husband is upstairs. The toll to come down is $40.', 'Tally marks on the frame count breakfasts eaten through the ceiling.']]);
inside(2, 0, 6.3, 6.6, 0, 2, ['rita-toll', 'Stair toll box', 'Inspect the toll box',
  () => m.meter('STAIR TOLL', '$40', 0x7a2436), [0.4, 1.6, 0.3],
  ['UPWARD TRAVEL: FREE. RETURN JOURNEY: $40.', 'A lawful easement. Someone checked twice and cried once.'], { fee: 1, sound: 'cash' }]);

// --- William Meow, 9 Sludge Street: a flat the meter calls vacant. ---
inside(3, 0, 0.9, 4.2, 1, 1, ['william-report', 'Quarterly report', 'Review the quarter',
  () => m.document('Q3', 'RED DOT: DOWN'), paper,
  ['Shareholders: one (1) daughter. Sentiment: waiting for Sunday.', 'Projected naps exceed analyst expectations.'], { react: 'drop' }]);
inside(3, 0, 6.8, 6.4, 0, 2, ['william-meter', 'Occupancy meter', 'Read the meter',
  () => m.meter('OCCUPIED?', 'NO', 0x4f6638), [0.4, 1.6, 0.3],
  ['The meter says vacant. William waves. The meter disagrees.', 'To prove you exist, insert one dollar.'], { fee: 1, sound: 'switch' }]);
inside(3, 0, 8.65, 5.6, 1.5, 3, ['william-drawing', 'Child’s drawing', 'Look at the drawing',
  () => m.sign(['DAD AT HOME', '(SUNDAY)', 'not in the car'], 0.55, 0.6, '#fffaea', '#315b8a'), wall,
  ['A cat, a sofa and a very large sun. The car is crossed out.', 'She drew the meter outside, frowning.']]);
inside(3, 0, 0.8, 4.75, 1.005, 1, ['william-toy', 'Stress mouse', 'Squeeze the executive mouse',
  () => m.plush(0x8a8a92), [0.34, 0.46, 0.3],
  ['Squeak. That was billable.', 'Stitched tag: COMPANY PROPERTY. RETURN UPON TERMINATION OR NAPTIME.'], { react: 'squash' }]);

// --- Glen Ribbit, 1 Bacon Plaza: damp, on air. ---
inside(4, 0, 7.45, 0.9, 1.002, 0, ['glen-radio', 'Pirate radio', 'Tune 97.3',
  () => m.radio(0x2f6b62), [0.56, 0.4, 0.26],
  ['...kssht... the menu tonight is rain... kssht...', 'A jingle: "Bacon Air. Breathe now, itemised later."', 'Dead air, professionally sponsored.'], { sound: 'switch' }]);
inside(4, 0, 7, 1.3, 1.011, 0, ['glen-tank', 'Spare bathtub fish', 'Tap the glass',
  () => m.tank(), [0.84, 0.48, 0.4],
  ['The fish is listed on the lease as a roommate.', 'He pays rent in bubbles. They are not accepted.'], { react: 'turn' }]);
inside(4, 0, 0.32, 6.6, 1.5, 1, ['glen-humidity', 'Humidity invoice', 'Read the damp bill',
  () => m.sign(['BACON AIR CO.', 'MOISTURE: $88', 'FROG SURCHARGE: $8'], 0.65, 0.55), wall,
  ['Damp is a premium feature.', 'Paid in full, then found to be soggy and therefore void.']]);
inside(4, 0, 6.6, 6.6, 1.16, 2, ['glen-duck', 'Emergency duck', 'Squeeze the duck',
  () => m.plush(0xf1c92f), [0.34, 0.46, 0.3],
  ['For emergencies only. This was not one.', 'The duck has seen the deed. The duck says nothing.'], { react: 'squash', sound: 'ding' }]);

// --- Mercy General: care, sold separately. ---
inside(6, 0, 0.34, 1.5, 1.35, 1, ['mercy-gown', 'Gown dispenser', 'Rent the back of a gown',
  () => m.dispenser('GOWN BACKS', 0x3f8a82), [0.34, 0.44, 0.2, 0],
  ['Front included. Back sold separately.', 'Ties are a subscription.'], { fee: 2, sound: 'clunk' }]);
inside(6, 0, 1.45, 1.4, 0.92, 0, ['mercy-bill', 'Itemised bill', 'Unfold the bill',
  () => m.document('YOUR BILL', 'PAGE 1 OF 44'), paper,
  ['Line 12: sympathetic nod, $30. Line 13: retraction of nod, $12.', 'Pillow access, per cheek.'], { react: 'drop' }]);
inside(6, 0, 0.9, 6.3, 0, 1, ['mercy-pulse', 'Pulse kiosk', 'Check your pulse',
  () => m.kiosk('PULSE', '$3 PER BEAT', 0x3f8a82), tall,
  ['Result: present. Confirmation of result costs extra.', 'One heartbeat measured. The rest are on you.'], { fee: 3, sound: 'ding' }]);
inside(6, 0, 10.65, 4.6, 1.6, 3, ['mercy-poster', 'Care tier poster', 'Compare care tiers',
  () => m.sign(['CARE TIERS', 'GOLD: A DOCTOR', 'SILVER: A PHOTO', 'BRONZE: GOOD LUCK'], 0.85, 0.8), [0.9, 0.85, 0.12, 0],
  ['Most residents are on Bronze with advertisements.', 'Fine print: a licensed private facility. Complaints go to its owner.']]);

// --- Union Print: all the news he allows. ---
inside(7, 0, 1.35, 5.55, 0.94, 0, ['print-proof', 'Front page proof', 'Read the proof',
  () => m.document('GAZETTE', 'BACON BUYS NOON', true), paper,
  ['"Residents welcome to use old time free until Friday."', 'A correction: the hospital is not for sale. It has been sold.'], { react: 'drop' }]);
inside(7, 0, 9, 6.4, 1, 2, ['print-price', 'Rate card', 'Read the rate card',
  () => m.document('RATES', 'VOWELS: $2'), paper,
  ['Truthful adjectives carry a weekend premium.', 'A blank square costs the same as a full one.']]);
inside(7, 0, 0.309, 5.1, 2.7, 1, ['print-banned', 'Word board', 'Read the trademarked words',
  () => m.sign(['TRADEMARKED', '"FREE"', '"HOME"', '"TUESDAY"'], 0.8, 0.8), [0.85, 0.85, 0.12, 0],
  ['Use of TUESDAY without licence is a contract matter, not a crime.', 'Someone wrote HOME very small underneath.']]);
inside(7, 0, 8.6, 1.3, 0, 0, ['print-ink', 'Ink meter', 'Check the ink meter',
  () => m.pump('INK', '$9 / DROP'), [0.56, 1.5, 0.4],
  ['The black ink is leased. The white ink is mostly snow.'], { sound: 'clunk' }]);

// --- Bacon Tower: richer and more corporate with every floor. ---
inside(8, 0, 4.9, 6.7, 0, 0, ['tower-visit', 'Visitor fee kiosk', 'Register your visit',
  () => m.kiosk('WELCOME', 'ENTRY: FREE*'), tall,
  ['*Exit sold separately. Present this receipt to be allowed to leave politely.', 'Your visit has been noted, weighed and resold.'], { fee: 2, sound: 'ding' }]);
inside(8, 0, 2.2, 3.5, 1.08, 0, ['tower-tos', 'Lobby terms', 'Skim the terms',
  () => m.document('TERMS', 'BY BREATHING...'), paper,
  ['By standing here you agree to have stood here.', 'Gregory Bacon is a private citizen. So are his 4,000 lawyers.'], { react: 'drop' }]);
inside(8, 0, 0.309, 3.3, 1.8, 1, ['tower-founder', 'Founder’s portrait', 'Admire the founder',
  () => m.photo('/gregory.webp', 'MERELY A BUSINESSMAN'), wall,
  ['The eyes follow you. Following is billed quarterly.']]);
inside(8, 1, 6, 6.8, 0, 2, ['tower-ticket', 'Claim ticket machine', 'Take a ticket',
  () => m.kiosk('CLAIMS', 'NOW SERVING: 3', 0x5a6470), tall,
  ['Your number is 4,000,012.', 'The ticket is printed on the back of someone else’s rejected claim.'], { sound: 'clunk' }]);
inside(8, 1, 1.5, 4.9, 1.1, 0, ['tower-denial', 'Denial stamp pile', 'Flip through denials',
  () => m.document('DENIED', 'REASON: YES'), paper,
  ['Denied. Denied. Denied. One approval, for denying.', 'Appeal fee exceeds the claim by design and by contract.'], { react: 'drop' }]);
inside(8, 1, 10.691, 5.8, 1.5, 3, ['tower-hold', 'Complaint telephone', 'Hold for a representative',
  () => m.dispenser('COMPLAINTS'), [0.34, 0.44, 0.2, 0],
  ['Your call is important and therefore metered.', 'Hold music sponsored by the company you are complaining about.'], { fee: 1, sound: 'switch' }]);
inside(8, 2, 4.074, 2.2, 1.3, 1, ['tower-flush', 'Flush subscription', 'Read the flush plan',
  () => m.sign(['FLUSH PLAN', 'BASIC: 1 / DAY', 'PREMIUM: TWO'], 0.6, 0.5), wall,
  ['Unused flushes do not roll over.'], { sound: 'flush' }]);
inside(8, 2, 5.3, 5.5, 0.89, 0, ['tower-lease', 'Tenancy agreement', 'Read the tenancy',
  () => m.document('LEASE', '612 PAGES'), paper,
  ['Clause 88: windows display a view at the landlord’s discretion.', 'Clause 89: see clause 88, for a fee.'], { react: 'drop' }]);
inside(8, 2, 7.2, 7.691, 1.5, 2, ['tower-airmeter', 'Apartment air meter', 'Top up the air',
  () => m.slot(), wall,
  ['A gentle hiss. You have bought about a sigh.'], { fee: 2, sound: 'dryer' }]);
inside(8, 3, 2.75, 3.3, 0.91, 0, ['tower-agenda', 'Board agenda', 'Read the agenda',
  () => m.document('AGENDA', '1. BUY SKY'), paper,
  ['Item 2: rename rain. Item 3: invoice the renamed rain.', 'Minutes record unanimous applause, pre-recorded.'], { react: 'drop' }]);
inside(8, 3, 2.75, 5.3, 0.91, 0, ['tower-buzzer', 'Approval buzzer', 'Vote yes',
  () => m.trophy('AYE'), [0.34, 0.46, 0.22],
  ['Motion carried. It was carried before you touched it.', 'There is no other button.'], { sound: 'ding', react: 'hop' }]);
inside(8, 3, 4.6, 7.3, 0, 2, ['tower-model', 'Town ownership model', 'Count what he owns',
  () => m.kiosk('PORTFOLIO', 'OWNED: 97%', 0x543029), tall,
  ['Remaining 3%: one parking lot sleeping bag and the ground under it. Pending.', 'He owns it all by deed, lien, licence or very patient paperwork.']]);
inside(8, 4, 2.6, 6.4, 0, 0, ['tower-fountain', 'Cash fountain', 'Wade a finger in',
  () => m.fountain(), [1.3, 1, 1.3],
  ['The notes are real. The water rights were more expensive.', 'A sign: DO NOT TOUCH THE LIQUIDITY.'], { react: 'spin', sound: 'cash' }]);
inside(8, 4, 7.4, 1.2, 0, 0, ['tower-safe', 'Executive safe', 'Try the safe',
  () => m.safe(), [0.64, 0.72, 0.56],
  ['Empty except for a smaller, locked safe and its invoice.', 'The combination is your account number.'], { react: 'door', sound: 'clunk' }]);
inside(8, 4, 5.2, 1.4, 1.03, 0, ['tower-bust', 'Solid gold bust', 'Polish the bust',
  () => m.bust(), [0.44, 0.72, 0.36],
  ['The plaque reads: PURCHASED, NOT ELECTED.', 'Your fingerprint has been logged as damage.'], { react: 'turn' }]);
inside(8, 4, 10.691, 4.1, 1.6, 3, ['tower-deeds', 'Deed archive', 'Browse the deeds',
  () => m.sign(['DEED ARCHIVE', 'THE MOON (PART)', 'YOUR STREET', 'THE WORD "SOUP"'], 0.9, 0.75), [0.95, 0.8, 0.12, 0],
  ['Every one signed, witnessed and perfectly enforceable.', 'One drawer is labelled THINGS PEOPLE THOUGHT WERE FREE.']]);

// --- Back-road shops. ---
out(-7.1 - 14, 0.07, -26.1, Math.PI, ['bank-scale', 'Coin weighing fee', 'Weigh your savings',
  () => m.kiosk('COIN SCALE', '$1 PER COIN', 0x375979), tall,
  ['Your coin weighs one coin. That will be one coin.'], { fee: 1, sound: 'cash' }]);
out(-5.5, 0.07, -26.2, Math.PI, ['loaf-smell', 'Aroma meter', 'Sniff (metered)',
  () => m.meter('AROMA', '$1', 0x8f3a2a), [0.4, 1.6, 0.3],
  ['Warm bread. Half a nostril is included.', 'Unpaid smelling is logged by the oven.'], { fee: 1, sound: 'dryer' }]);
out(10.3, 0.07, -26.05, Math.PI, ['bytes-password', 'Password rental', 'Rent a password',
  () => m.kiosk('PASSWORDS', 'FROM $4/DAY', 0x2b2152), tall,
  ['Today’s rental: "bacon1". Do not share it with more than everyone.'], { sound: 'switch' }]);
out(27.2, 0.07, -26, Math.PI, ['suds-lint', 'Lint ownership notice', 'Claim your lint',
  () => m.post(['LINT', 'PROPERTY OF', 'THE MACHINE']), [0.9, 1.5, 0.2],
  ['Lint may be repurchased at market rate.']]);

// --- The restaurant. ---
out(10.856, 1.7, 10.4, -Math.PI / 2, ['thermostat', 'Locked thermostat', 'Adjust the heat',
  () => m.dispenser('THERMOSTAT', 0x55606c), [0.34, 0.44, 0.2, 0],
  ['The dial is painted on.', 'Each degree is leased from Bacon Climate.'], { sound: 'switch' }]);
out(-10.852, 1.9, 1.95, Math.PI / 2, ['time-clock', 'Your time clock', 'Punch in again',
  () => m.sign(['CLOCK IN', 'CLOCK USE: DOCKED'], 0.55, 0.45), wall,
  ['CHUNK. You owe eleven seconds.', 'CHUNK. Now clocked in twice. Paid once, at most.'], { sound: 'clunk' }]);
out(-10.83, 1.65, 3.25, Math.PI / 2, ['first-aid', 'First aid cabinet', 'Open first aid',
  () => m.sign(['+ FIRST AID +', 'SECOND AID EXTRA'], 0.6, 0.45, '#f4f0e6', '#a33337'), wall,
  ['One plaster, pre-used by the landlord.', 'Bandage available on a 36-month plan.'], { sound: 'clunk' }]);
out(-10.83, 1.05, 11.9, Math.PI / 2, ['seat-fee', 'Booth seat meter', 'Feed the seat meter',
  () => m.slot(), wall,
  ['Sitting extended. Leaning is not covered.'], { fee: 1, sound: 'cash' }]);
out(-10.83, 0.22, 14.9, Math.PI / 2, ['mouse-home', 'Very small front door', 'Knock quietly',
  () => m.sign(['FLAT 0A', 'RENT DUE'], 0.3, 0.34, '#3b2a22', '#ffeda9'), [0.34, 0.4, 0.12, 0],
  ['A tiny voice has nothing to say without a lawyer.', 'Under the door: an eviction notice the size of a stamp.', 'A crumb is pushed out as a deposit.'], { sound: 'clunk' }]);
out(10.82, 1.85, 11.4, -Math.PI / 2, ['first-dollar', 'First dollar, framed', 'Inspect the first dollar',
  () => m.sign(['FIRST DOLLAR', 'ON LOAN TO YOU', 'INTEREST: DAILY'], 0.6, 0.45, '#cfe6c4', '#1f4a30'), wall,
  ['It is a photocopy. The original earns interest elsewhere.']]);
out(10.852, 1.75, 16.1, -Math.PI / 2, ['sanitiser', 'Sanitiser dispenser', 'Buy one pump',
  () => m.dispenser('CLEAN HANDS', 0x287a78), [0.34, 0.44, 0.2, 0],
  ['One pump, shared fairly between two hands by clause 4.'], { fee: 1, sound: 'dryer' }]);
out(-7.7, 1.09, 9, Math.PI, ['kitchen-radio', 'Kitchen radio', 'Change the station',
  () => m.radio(), [0.56, 0.4, 0.26],
  ['"This silence is brought to you by Bacon Audio."', '"Traffic: it is all toll road now."', '"Weather: cloudy, patent pending."'], { sound: 'switch' }]);

// --- Streets and lot. ---
for (const [i, x] of [-6, 6].entries())
  out(x, 0.14, 18.95, Math.PI, ['parking-meter-' + i, 'Customer parking meter', 'Check the meter',
    () => m.meter('PARKING', '$8 / MIN'), [0.4, 1.6, 0.3],
    ['Time remaining: negative.', 'Walking past counts as parking briefly.'], { fee: 1, sound: 'cash' }]);
out(-10.1, 0.05, 21.4, Math.PI / 2, ['air-pump', 'Privatised air', 'Buy a breath',
  () => m.pump('AIR', '$2'), [0.56, 1.5, 0.4],
  ['Premium air. Notes of exhaust and opportunity.', 'Exhaling into the nozzle is a donation.'], { fee: 2, sound: 'dryer' }]);
out(-9.2, 0.14, 18.2, 0, ['lot-bench', 'Pay-per-sit bench', 'Unlock the bench',
  () => m.bench(), [1.9, 0.95, 0.6],
  ['Spikes retracted for your purchased interval.', 'The receipt says STANDING IS STILL FREE (TRIAL).'], { fee: 1, react: 'drop', sound: 'clunk' }]);
out(20, 0.14, 29.4, 0, ['street-bench', 'Sponsored bench', 'Unlock the bench',
  () => m.bench(), [1.9, 0.95, 0.6],
  ['A plaque: IN LOVING MEMORY OF FREE SEATING.'], { fee: 1, react: 'drop', sound: 'clunk' }]);
out(-3.6, 0.05, 30.2, Math.PI, ['crossing-button', 'Crossing fee button', 'Pay to cross',
  () => m.meter('WALK', '$1', 0xe0a52c), [0.4, 1.6, 0.3],
  ['The light stays red. Your payment is very much appreciated.', 'PRIORITY CROSSING: cars still have it.'], { fee: 1, sound: 'ding' }]);
out(-16, 0.14, 29.9, 0, ['post-box', 'Bacon Post box', 'Check the post',
  () => m.mailbox('BACON POST'), [0.42, 1.3, 0.5],
  ['A postcard: "Wish you were here. Wishing fee enclosed."', 'Stamps are rented. Return them after reading.'], { sound: 'clunk' }]);
out(18.5, 0.14, 29.5, 0, ['oxygen-vend', 'Weather vending machine', 'Buy some weather',
  () => m.kiosk('SUNSHINE', '$6 PER BEAM', 0xc4673a), tall,
  ['Out of stock. It is currently being used outdoors without permission.'], { sound: 'clunk' }]);
out(-13.3, 0, 21.4, 0, ['shade-plaque', 'Sponsored shade', 'Read the shade sponsor',
  () => m.post(['THIS SHADE', 'SPONSORED BY', 'BACON ASSURANCE']), [0.9, 1.5, 0.15],
  ['Please do not stand in unsponsored shade. There is none.']]);
out(-20.3, 0, 1.8, Math.PI / 2, ['wishing-rights', 'Wishing rights office', 'Make a wish',
  () => m.kiosk('WISHES', '$5 EACH', 0x315b8a), tall,
  ['Wish recorded. All granted wishes are property of the operator.', 'No refunds on wishes that came true for someone else.'], { fee: 5, sound: 'cash' }]);
out(12, 0.14, 40.4, Math.PI, ['notice-board', 'Community notices', 'Read the notices',
  () => m.post(['COMMUNITY', 'LOST: PUBLIC PARK', 'REWARD: NONE'], 1.2, 0.8), [1.3, 1.65, 0.15],
  ['"Babysitter wanted. Baby is under contract."', '"Missing: Tuesday. Answers to TuesdayTM."', '"Free to good home: nothing, legally."']]);
for (const [i, x] of [-43, 43].entries())
  out(x, 0.14, 29.8, x < 0 ? Math.PI / 2 : -Math.PI / 2, ['tunnel-toll-' + i, 'Tunnel toll post', 'Read the toll',
    () => m.post(['TUNNEL TOLL', 'IN: $9  OUT: $19', 'BACON ROADS LTD'], 1.1, 0.75), [1.2, 1.6, 0.15],
    ['A private road, lawfully purchased from itself.', 'Pedestrians are classed as very slow lorries.']]);
out(-9, 1.75, -1.154, Math.PI, ['utility-meter', 'Branch utility meter', 'Read the meter',
  () => m.sign(['BACON POWER', 'BACON WATER', 'BACON GRAVITY'], 0.65, 0.55, '#c9c4b4', '#20262c'), wall,
  ['Gravity usage is high. Consider jumping more.', 'The dials spin whether or not anything is on.'], { sound: 'switch' }]);
out(0.6, 0, -26.8, 0, ['tree-licence', 'Tree licence', 'Inspect the licence',
  () => m.post(['LICENSED TREE', 'NO CLIMBING', 'NO OXYGEN THEFT'], 0.7, 0.5), [0.8, 1.45, 0.12],
  ['Licensed to grow nothing. Fruit is reserved.']]);

// --- Signs of the campaign. They appear as Gregory's paperwork advances. ---
out(-4.6, 0.14, 18.3, 0, ['change-terms', 'New terms notice', 'Read the new terms',
  () => m.post(['NEW TERMS', 'QUEUES NOW $1', 'THANK YOU'], 0.9, 0.65), [1, 1.55, 0.15],
  ['Effective immediately, retroactively and in perpetuity.'], { when: (p) => p.chapter >= 3 }]);
out(5, 0.14, 40.4, Math.PI, ['change-sale', 'Sale notice', 'Read the sale notice',
  () => m.post(['ACQUIRED', 'THIS PAVEMENT', 'G. BACON, ESQ.'], 0.9, 0.65), [1, 1.55, 0.15],
  ['The sale was legal. So was the other sale, of the sky above it.'], { when: (p) => p.chapter >= 6 }]);
out(14.9, 0, 27, -Math.PI / 2, ['change-statue', 'New private statue', 'View the statue (free trial)',
  () => m.bust(), [0.44, 0.72, 0.36],
  ['Erected on private land, which now includes your view.'], { when: (p) => p.chapter >= 9, react: 'turn' }]);
out(-4.6, 0.14, 40.3, Math.PI, ['change-deed', 'Public copy of the deed', 'Read the deed',
  () => m.post(['READ THE DEED', 'PAGE 1: HE', 'ONLY RENTS IT'], 1.1, 0.75), [1.2, 1.6, 0.15],
  ['Someone underlined the good part in ketchup.'], { when: (p) => p.votes[10] === 1 }]);
out(-4.6, 0.14, 40.3, Math.PI, ['change-chairman', 'Chairman poster', 'Read the poster',
  () => m.post(['YOUR NEXT', 'CHAIRMAN', '(AGAIN)'], 1.1, 0.75), [1.2, 1.6, 0.15],
  ['A moustache has been added. It is an improvement.'], { when: (p) => p.votes[10] === 2 }]);

// --- Your flat: what you own shows up. Indices match the market in phone.ts. ---
const owned = (i: number) => (p: Progress) => !!p.purchases[i];
inside(9, 1, 5.5, 4.8, 0.04, 0, ['flat-rug', 'Persian-ish rug', 'Smooth the rug',
  () => m.rug(0x7a1f2c, 0xd8aa30, 1.2, 0.8), [1.2, 0.05, 0.8],
  ['Soft. Legally distinct from any Persian.'], { when: owned(1), react: 'squash' }]);
inside(9, 0, 2.2, 5.6, 0, 0, ['flat-bike', 'Your electric bike', 'Ring the bike',
  () => m.bicycle(), [1.8, 1.05, 0.45],
  ['Fully charged, on someone else’s electricity.'], { when: owned(2), sound: 'ding' }]);
inside(9, 1, 6.9, 7.691, 1.55, 2, ['flat-knuckles', 'Knuckle display', 'Admire the knuckles',
  () => m.sign(['BRASS KNUCKLES', 'DISPLAY ONLY', '(NOT REALLY)'], 0.6, 0.45, '#d4a62a', '#2b2230'), wall,
  ['Polished. Ready for diplomacy.'], { when: owned(3), sound: 'clunk' }]);
inside(9, 1, 10.2, 5.5, 0, 3, ['flat-suit', 'Tailored suit', 'Brush the suit',
  () => m.rack(), [0.9, 1.65, 0.4],
  ['Halves fines and doubles your chance of being asked about synergy.'], { when: owned(4) }]);
inside(9, 1, 4.1, 7.691, 1.7, 2, ['flat-stock', 'Bacon stock certificate', 'Read your share',
  () => m.sign(['1 SHARE', 'BACON HOLDINGS', 'NO VOTING. NO LOOKING.'], 0.7, 0.45, '#f4efe0', '#1f4a30'), wall,
  ['You own one part in four billion of your own landlord.'], { when: owned(5) }]);
inside(9, 1, 8.1, 6.9, 1, 2, ['flat-retainer', 'Inspector’s thank-you card', 'Read the card',
  () => m.document('THANKS', 'FOR THE $20'), paper,
  ['"I saw nothing. — S. Monella." A fin print.'], { when: owned(6), react: 'drop' }]);
inside(9, 1, 1.95, 1.9, 1.02, 0, ['flat-mattress', 'Sprung mattress', 'Bounce the mattress',
  () => m.mattress(), [0.9, 0.34, 0.9],
  ['A spring you own outright. Possibly the only one in town.'], { when: owned(7), react: 'squash' }]);
inside(9, 1, 1.05, 5.4, 1.1, 1, ['flat-espresso', 'Espresso machine', 'Pull a shot',
  () => m.espresso(), [0.48, 0.5, 0.36],
  ['Coffee brewed this very day. Unfamiliar.', 'Two tiny cups. You only know one of you.'], { when: owned(8), sound: 'coffee' }]);
inside(9, 1, 3.3, 4.45, 0.71, 0, ['flat-aquarium', 'Your aquarium', 'Say nothing to the fish',
  () => m.tank(), [0.84, 0.48, 0.4],
  ['The fish respects your silence.', 'It does a lap. Unmetered.'], { when: owned(9), react: 'turn' }]);
inside(9, 1, 6.7, 6.65, 1.102, 2, ['flat-records', 'Record player', 'Spin a record',
  () => m.records(), [0.52, 0.2, 0.4],
  ['Side B: forty minutes of nobody asking for a burger.'], { when: owned(10), react: 'spin', sound: 'switch' }]);
inside(9, 1, 3.7, 0.33, 1.75, 0, ['flat-window', 'Window with a view', 'Enjoy the view',
  () => m.windowView(), [1.3, 1, 0.14, 0],
  ['The sample view renews annually.', 'No toll booth in sight. That is how you know it is painted.'], { when: owned(11) }]);
// The aquarium needs a stand, shown with it.
inside(9, 1, 3.3, 4.45, 0, 0, ['flat-stand', 'Aquarium stand', 'Open the stand',
  () => m.safe(), [0.64, 0.62, 0.5],
  ['Fish food, and one coupon for fish food.'], { when: owned(9), react: 'door' }]);

export const curios = list;
