import './cast.css';
import { shopkeepers } from './shops';
import { getSpeechVolume } from './tts';

// Menu cast page. Portraits are cropped from the same sprite sheets the game uses; a sheet is
// [file, columns, rows, cell index], a lone image is [file].
type Portrait = [file: string] | [file: string, cols: number, rows: number, index: number];
type Member = {
  name: string;
  age: string;
  // Part played in the Career story. Characters with no part default to Townsfolk.
  role?: string;
  about: string;
  likes: string;
  dislikes: string;
  portrait: Portrait;
};

export const cast: Member[] = [
  {
    name: 'Gregory Bacon',
    age: 'Older than the sign',
    role: 'Antagonist: owns the town',
    about: 'Founder and chairman of the chain, and owner of the bank, the tower, the print shop, the hospital and nearly every lease. Squeezes a resident every day to sign their inch away before the last train brings the sale. Arrives when he arrives, in a good mood or a bad one. Both are expensive.',
    likes: 'Clean floors, cash, being addressed as chairman',
    dislikes: 'Unpaid invoices, dirty tables, pigeons asking for raises',
    portrait: ['gregory-full'],
  },
  {
    name: 'You (The Manager)',
    age: 'On the clock',
    role: 'Protagonist: holds one inch and one vote',
    about: 'The silent, bald sole manager of Gregory Bacon’s Slopperia, hired because you lifted his bolted desk. Sleeps in a parking-lot sleeping bag, runs the restaurant by day and helps residents by night. Your one inch under Gravy Bank may decide the sale.',
    likes: 'Exact throws, sleeping behind the branch, complete silence',
    dislikes: 'Taxes, expired tickets, Gregory detecting naps',
    portrait: ['player'],
  },
  {
    name: 'Beverly Talon',
    age: '48',
    role: 'Bacon’s paid IRS agent',
    about: 'The IRS Agent. A bald eagle in pearls who writes your name in a very small notebook. Bacon pays her every month, and the ledger Paul prints proves it. Collects back taxes and, when late, your furniture.',
    likes: 'Filed forms, the letter M, tidy ledgers',
    dislikes: 'Excuses, unpaid taxes, being hit with objects',
    portrait: ['irs'],
  },
  {
    name: 'Sal Monella',
    age: '43',
    role: 'Shift event: health inspector',
    about: 'Municipal Health Inspector. A deeply serious Atlantic salmon in a lab coat and nitrile gloves who swam upstream through four forms to grade your kitchen.',
    likes: 'Dish soap, sponges, fifteen-dollar administrative courtesies',
    dislikes: 'Standing on tables, thrown groceries, ironical jokes about his name',
    portrait: ['inspector'],
  },
  {
    name: 'Francine Fork',
    age: '52',
    role: 'Shift event: food critic',
    about: 'Food Critic for the Municipal Gazette. An imperious white swan in a black beret who announces herself while dining incognito and expects a cooked dish with her chosen ingredient.',
    likes: 'Freshly cooked featured dishes, fountain pens, five-star drama',
    dislikes: 'Being ignored, raw projectiles, fluorescent lighting',
    portrait: ['critic'],
  },
  {
    name: 'Randall Roo',
    age: '52',
    role: 'Ally: your recruiter and station contact',
    about: 'A pigeon in a stained shirt who sent you to Bacon from the station. Briefs you on the plan, hides the ledger under printer ink and plans to stop the last train. His lunch break ended yesterday and he has not noticed.',
    likes: 'Expense reports, stale fries, long lunches',
    dislikes: 'Mondays, meetings, his own tie',
    portrait: ['pigeon'],
  },
  {
    name: 'Petrik Hop',
    age: '29',
    role: 'Ally: swallowed his lease',
    about: 'A wide-eyed rabbit in a green tracksuit who swallowed his old lease so Bacon could not collect it. The parcel number is on his X-ray, and later he surveys the land under the bank. Brings his own lawyer. Claims he used to manage this branch, as a pigeon.',
    likes: 'Candy carrots, cash, litigation',
    dislikes: 'Emails about his ears, being called Pete',
    portrait: ['petrik'],
  },
  {
    name: 'Rita Rummage',
    age: '41',
    role: 'Ally: stuck with the stair toll',
    about: 'A raccoon in a purple bathrobe who has been awake since last Thursday. Her husband is trapped upstairs by Bacon’s stair toll, she signed for the repossessed mattresses and she keeps the ballot box. Knows every bin on the street.',
    likes: 'Coupons, dumpster diving, fuzzy slippers',
    dislikes: 'Bin lids, padlocks, daylight',
    portrait: ['guests', 2, 2, 0],
  },
  {
    name: 'William Meow',
    age: '47',
    role: 'Ally: tenant facing eviction',
    about: 'A furious tabby executive in a pinstripe suit two sizes too big, whose flat on Sludge Street Bacon’s meter calls vacant. Lives in his car if he loses it, hosts the tenants’ meeting and hopes his daughter finds him at home on Sunday.',
    likes: 'Quarterly reports, red dots, sunbeams',
    dislikes: 'Bad earnings, being petted at work',
    portrait: ['guests', 2, 2, 1],
  },
  {
    name: 'Glen Ribbit',
    age: '33',
    role: 'Ally: tenants’ union chairman',
    about: 'A frog who never takes off his raincoat. Treats being a frog as a medical condition and calls the tenants to order, mostly to menus. Finds the 97.3 radio gap for the vote.',
    likes: 'Puddles, wet food, crossing his arms',
    dislikes: 'Dry toast, hand dryers, sunny days',
    portrait: ['guests', 2, 2, 2],
  },
  {
    name: 'Chad Chomp',
    age: '26',
    about: 'A very muscular capybara in a pink tank top. On a strict anything diet.',
    likes: 'Protein of any kind, gains, pink',
    dislikes: 'Salad, being called a big rat',
    portrait: ['guests', 2, 2, 3],
  },
  {
    name: 'Douglas Tusk',
    age: '58',
    role: 'Mercy General patient',
    about: 'A walrus who left his old office with one box, one dying plant and one framed photo. Spends the bed shortage under a blue blanket. Gets the tusks on weekends.',
    likes: 'Splitting a meal, his plant, weekends',
    dislikes: 'Lawyers, custody schedules, ties',
    portrait: ['regulars', 4, 3, 0],
  },
  {
    name: 'Harold Hamster',
    age: '36',
    about: 'A hamster realtor in a tweed jacket. Can get you a studio in the napkin dispenser, deposit required.',
    likes: 'Deposits, open houses, shiny keys',
    dislikes: 'Renters, cats, the word tiny',
    portrait: ['regulars', 4, 3, 1],
  },
  {
    name: 'Nancy Trash',
    age: '44',
    about: 'A raccoon nurse on a permanent night shift. Discharges every patient straight into the dumpster.',
    likes: 'Leftovers, midnight shifts, clean scrubs',
    dislikes: 'Empty plates, second opinions',
    portrait: ['regulars', 4, 3, 2],
  },
  {
    name: 'Howard Honk',
    age: '50',
    about: 'A goose accountant with a calculator and a loophole. Legally a dependent of the pond.',
    likes: 'Loopholes, calculators, business honks',
    dislikes: 'Audits, Beverly Talon, unpaid honks',
    portrait: ['regulars', 4, 3, 3],
  },
  {
    name: 'Ronald Roadcone',
    age: '39',
    about: 'A toad wearing a traffic cone as a hat. Closed three lanes to be here.',
    likes: 'Detours, lane closures, the color orange',
    dislikes: 'Open roads, speed limits, being driven over',
    portrait: ['regulars', 4, 3, 4],
  },
  {
    name: 'Sean Prawn',
    age: '27',
    about: 'A prawn who never stops lifting and has the abs to prove it. Skips leg day to save four hours.',
    likes: 'Protein shakes, mirrors, flexing',
    dislikes: 'Leg day, boiling water, cocktail sauce',
    portrait: ['regulars', 4, 3, 5],
  },
  {
    name: 'Peter Crumb',
    age: '61',
    about: 'A pigeon bishop who blesses the contents of toaster trays and permits parking-lot droppings.',
    likes: 'Crumbs, parked cars, holy fries',
    dislikes: 'Bird spikes, clean pavement, cats',
    portrait: ['regulars', 4, 3, 6],
  },
  {
    name: 'Elliott Eel',
    age: '45',
    about: 'A formal eel in a tuxedo. Always asks for a table for one, twelve feet long.',
    likes: 'Wall sockets, black tie, long tables',
    dislikes: 'Short tables, rubber gloves, being called a snake',
    portrait: ['regulars', 4, 3, 7],
  },
  {
    name: 'Paul Paperjam',
    age: '7 (140 in printer years)',
    role: 'Ally: Union Print’s printer',
    about: 'An angry office printer on legs who runs Union Print. Printed Bacon’s stair-toll notices, then the ledger of his IRS payments, and later wires the emergency transmitter. Needs cyan to print a black square.',
    likes: 'Cyan, tray two, black squares',
    dislikes: 'Toner, being turned off and on, staples',
    portrait: ['regulars', 4, 3, 8],
  },
  {
    name: 'Neil Moon',
    age: '4.5 billion',
    about: 'The Moon, furious, with boots. Apologizes for the tide in your bathroom.',
    likes: 'Full nights, wolves, tides',
    dislikes: 'Eclipses, daylight, flat earthers',
    portrait: ['regulars', 4, 3, 9],
  },
  {
    name: 'Iris Blink',
    age: '31',
    role: 'Ally: runs Mercy General',
    about: 'A giant eyeball in tube socks who runs the hospital. Hides the lease number on an X-ray, finds out where the beds went and builds a field hospital. Saw what you did to that bun and will not blink about it.',
    likes: 'Eye contact, gossip, tube socks',
    dislikes: 'Blinking, eye drops, being stared at',
    portrait: ['regulars', 4, 3, 10],
  },
  {
    name: 'Patrick Fine',
    age: '2 hours (doubles hourly)',
    role: 'Gravy Bank registrar',
    about: 'A parking ticket that learned to run and now registers residents at Gravy Bank. Explains the forms, certifies the inches and keeps the bank’s old parcel records. Has noticed your building has been stationary for over two hours.',
    likes: 'Expired meters, compounding penalties',
    dislikes: 'Being paid, windshield wipers, being read',
    portrait: ['regulars', 4, 3, 11],
  },
  {
    name: 'Betty Plank',
    age: '38',
    about: 'A beaver contractor who has a deck to finish. Saves every toothpick.',
    likes: 'Toothpicks, tape measures, a level deck',
    dislikes: 'Bent nails, termites, borrowed hammers',
    portrait: ['neighbors', 4, 2, 0],
  },
  {
    name: 'Phil Flipper',
    age: '46',
    about: 'A penguin airline captain whose copilot thinks he can fly. Travels with one small suitcase.',
    likes: 'Takeoffs, aviators, ice cold sodas',
    dislikes: 'Turbulence, warm weather, questions about his wings',
    portrait: ['neighbors', 4, 2, 1],
  },
  {
    name: 'Shirley Shears',
    age: '55',
    about: 'A sheep in curlers and bunny slippers. Woke up like this last Tuesday.',
    likes: 'Long baths, pink fluff, naps',
    dislikes: 'Shearing, mornings, Tuesdays',
    portrait: ['neighbors', 4, 2, 2],
  },
  {
    name: 'Duke Barkley',
    age: '34',
    about: 'An undefeated bulldog boxer who keeps his gloves on at all times, even for packets.',
    likes: 'Championship belts, unanimous decisions, ring walks',
    dislikes: 'Opening packets, thrown towels, tapping out',
    portrait: ['neighbors', 4, 2, 3],
  },
  {
    name: 'Terry Toast',
    age: '12',
    about: 'A rusty toaster with powerful legs. Smells burning. Probably himself.',
    likes: 'Both slots, setting seven, crunch',
    dislikes: 'Bagels, forks, being unplugged mid-thought',
    portrait: ['neighbors', 4, 2, 4],
  },
  {
    name: 'Olive Hoot',
    age: '63',
    about: 'A retired owl librarian carrying far too many books. Renewed her lunch break twice.',
    likes: 'Book clubs, quiet, due dates',
    dislikes: 'Loud eaters, spoilers, dog-eared pages',
    portrait: ['neighbors', 4, 2, 5],
  },
  {
    name: 'Al Snooze',
    age: '9',
    about: 'An alarm clock in red sneakers who is always angry and always on time. You have nine minutes.',
    likes: 'Punctuality, six o’clock, fresh batteries',
    dislikes: 'Lateness, the snooze button, being thrown',
    portrait: ['neighbors', 4, 2, 6],
  },
  {
    name: 'Lola Claw',
    age: '30',
    about: 'A lobster in a full wedding dress, holding a bouquet. Table for one. Long story.',
    likes: 'Bouquets, pearls, veils',
    dislikes: 'Boiling water, “something borrowed”, her ex',
    portrait: ['neighbors', 4, 2, 7],
  },
  {
    name: 'Gary Grease',
    age: '42',
    about: 'A smug skunk mechanic in oil-stained coveralls and a backwards cap. Claims your check-engine light is on.',
    likes: 'Chrome wrenches, high-octane slop, extra screws',
    dislikes: 'Metric sockets, safety inspections, open flames',
    portrait: ['locals', 4, 2, 0],
  },
  {
    name: 'Donna Mop',
    age: '49',
    about: 'An exhausted octopus custodian juggling a mop, a bucket and the entire town’s mess across eight arms.',
    likes: 'Freshly waxed tiles, quiet breaks, dry floors',
    dislikes: 'Footprints on booths, spilled soda, extra shifts',
    portrait: ['locals', 4, 2, 1],
  },
  {
    name: 'Burt Bulb',
    age: '60 (watts)',
    about: 'A furious glowing light bulb in cargo shorts and sandals. Every thought hurts and he shouts all of them.',
    likes: 'Maximum lumens, cargo pockets, bright ideas',
    dislikes: 'Dimmer switches, power outages, thrown props',
    portrait: ['locals', 4, 2, 2],
  },
  {
    name: 'Wanda Wick',
    age: '28 (and shrinking)',
    about: 'A serene yet passive-aggressive melting candle in a knitted shawl and ballet flats. Smells like vanilla and judgment.',
    likes: 'Aromatherapy, warm booths, slow burns',
    dislikes: 'Drafts, ceiling fans, people blowing on her head',
    portrait: ['locals', 4, 2, 3],
  },
  {
    name: 'Trevor Trolley',
    age: '54',
    about: 'A weary moose transit driver whose antlers barely clear the restaurant doorway. Demands exact fare.',
    likes: 'Schedules, ticket punches, open lanes',
    dislikes: 'Low awnings, standing past the yellow line, delays',
    portrait: ['locals', 4, 2, 4],
  },
  {
    name: 'Tanya Tuba',
    age: '32',
    about: 'A proud hippo in full marching-band regalia clutching a gleaming brass tuba. Treats lunch like halftime.',
    likes: 'Parades, low notes, 120 BPM chewing',
    dislikes: 'Squeaky clarinets, pickles in her bell, slow tempos',
    portrait: ['locals', 4, 2, 5],
  },
  {
    name: 'Milo Microwave',
    age: '31 (since 1995)',
    about: 'An angry beige countertop microwave in white crew socks and dress shoes. Cold outside, lava inside.',
    likes: 'Stopping at 0:01, popcorn mode, glowing orange',
    dislikes: 'Metal forks, slammed doors, cold centers',
    portrait: ['locals', 4, 2, 6],
  },
  {
    name: 'Cora Coral',
    age: 'Timeless (37)',
    about: 'A dramatic chameleon fortune teller whose eyes watch two timelines at once. Foresees questionable hygiene.',
    likes: 'Crystal balls, velvet headscarves, dramatic omens',
    dislikes: 'Retrograde planets, blending into ugly wallpaper, raw food',
    portrait: ['locals', 4, 2, 7],
  },
  {
    name: 'Mousebert',
    age: '64',
    about: 'A round-eared older mouse-man in wire glasses and a crumb-dusted grey sweatshirt. Runs an independent herbal supply operation whose client list is almost entirely himself, leaving him with permanent munchies.',
    likes: 'Three-ingredient meals, sturdy armchairs, pocket snacks',
    dislikes: 'Empty delivery bags, waiting while hungry, crooked glasses',
    portrait: ['crowd', 3, 2, 0],
  },
  {
    name: 'Barnaby Bucket',
    age: '46',
    about: 'A dented galvanized mop bucket in a faded trucker hat and denim shorts, sloshing with two gallons of Tuesday’s rainwater.',
    likes: 'Gentle handling, dry work boots, keeping level',
    dislikes: 'Being mistaken for kitchen equipment, splashes, rust',
    portrait: ['crowd', 3, 2, 1],
  },
  {
    name: 'Patty Puddle',
    age: '39',
    about: 'A stern catfish in a bright yellow rain slicker and tall galoshes who considers every indoor room dangerously arid.',
    likes: 'Downpours, damp meals, folded umbrellas',
    dislikes: 'Heat lamps, dry toast, sunny forecasts',
    portrait: ['crowd', 3, 2, 2],
  },
  {
    name: 'Vernon Vacuum',
    age: '52 (1974 model)',
    about: 'A grumpy vintage upright vacuum in brown corduroy trousers whose dust bag is always one stray napkin away from capacity.',
    likes: 'Bolted-down condiments, clean filters, low-suction courtesy',
    dislikes: 'Loose paper, tangled cords, being unplugged mid-sentence',
    portrait: ['crowd', 3, 2, 3],
  },
  {
    name: 'Mabel Mailbox',
    age: '67',
    about: 'A dignified royal-blue neighborhood mailbox in orthopedic shoes clutching seventeen bills and refusing unwrapped parcels.',
    likes: 'Proper postage, prompt dispatches, neat envelopes',
    dislikes: 'Junk mail, bent corners, anyone touching her red flag',
    portrait: ['crowd', 3, 2, 4],
  },
  {
    name: 'Otis Ottoman',
    age: '58',
    about: 'A tufted Chesterfield leather footstool with a handlebar moustache and polished dress shoes, furious whenever anyone considers resting an ankle on him.',
    likes: 'Genuine upholstery, chairs of appropriate height, tweed waistcoats',
    dislikes: 'Boots on his crown, stains, people standing on tables',
    portrait: ['crowd', 3, 2, 5],
  },
  {
    name: 'Gail Mail',
    age: '34',
    about: 'A pigeon who delivers the mail, mostly to herself. Watch her takeoff.',
    likes: 'Stamps, tailwinds, signing for packages',
    dislikes: 'Return to sender, rain, dogs',
    portrait: ['gail-mail'],
  },
  {
    name: 'Jack Track',
    age: '23',
    about: 'A rabbit who trains for the drive-through. Personal best: three seconds.',
    likes: 'Starting blocks, drive-through lanes, pink sneakers',
    dislikes: 'False starts, red lights, walking',
    portrait: ['jack-track'],
  },
  {
    name: 'Brenda Loaf',
    age: '51',
    about: 'A deadpan grizzly bear baker patrolling outside The Loaf with a wooden peel and a deeply judgmental sourdough.',
    likes: 'Ancient starter, crusty loaves, intimidating pigeons',
    dislikes: 'Bouncy fast-food buns, franchises, bruised crusts',
    portrait: ['brenda-loaf'],
  },
  {
    name: 'Sidney Suds',
    age: '19 (in rinse cycles)',
    about: 'A furious coin-op washing machine who walked straight out of Suds in yellow rubber boots, still clutching one stolen red sock.',
    likes: 'Quarters, heavy spin cycles, soapy foam',
    dislikes: 'Car batteries in the drum, unbalanced loads, audits',
    portrait: ['sidney-suds'],
  },
  {
    name: 'Marge Hedge',
    age: '59',
    about: 'A fierce pink flamingo in a daisy sunhat and cat-eye shades patrolling Main Street’s lawns with rusty hedge shears.',
    likes: 'Trim hedges, picket fences, dramatic porch deliveries',
    dislikes: 'Messy lawns, loose food, Gregory’s billboard',
    portrait: ['marge-hedge'],
  },
  {
    name: 'Carl Curb',
    age: '44',
    about: 'A grumpy yellow fire hydrant in a crossing-guard vest and sneakers guarding Main Street from imaginary traffic.',
    likes: 'Stop paddles, municipal code, strict parking buffers',
    dislikes: 'Jaywalkers, dogs, airborne burgers',
    portrait: ['carl-curb'],
  },
  ...shopkeepers.map((s) => ({
    name: s.name,
    age: s.age,
    role: 'Shopkeeper',
    about: s.about,
    likes: s.likes,
    dislikes: s.dislikes,
    portrait: [s.id] as Portrait,
  })),
];

function portrait(source: Portrait): HTMLElement {
  const box = document.createElement('div');
  box.className = 'cast-portrait';
  const [file, cols, rows, index] = source as [string, number?, number?, number?];
  box.style.backgroundImage = `url(/${file}.webp)`;
  if (cols && rows && index !== undefined) {
    // Sheet cells are square, so percentage sizing crops exactly one cell.
    box.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
    box.style.backgroundPosition = `${((index % cols) / (cols - 1)) * 100}% ${(Math.floor(index / cols) / (rows - 1)) * 100}%`;
  }
  return box;
}

const references = import.meta.glob<string>('../tools/voices/refs/*.flac', {
  eager: true,
  query: '?url',
  import: 'default',
});

export function castList() {
  let active: { audio: HTMLAudioElement; button: HTMLButtonElement; name: string } | undefined;

  function stopPreview() {
    if (!active) return;
    active.audio.pause();
    active.button.textContent = '▶';
    active.button.setAttribute('aria-label', 'Play voice of ' + active.name);
    active = undefined;
  }

  function previewButton(name: string, url: string) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'cast-preview';
    button.textContent = '▶';
    button.setAttribute('aria-label', 'Play voice of ' + name);
    button.onclick = () => {
      const playing = active?.button === button;
      stopPreview();
      if (playing) return;
      const audio = new Audio(url);
      audio.volume = getSpeechVolume();
      active = { audio, button, name };
      button.textContent = '■';
      button.setAttribute('aria-label', 'Stop voice of ' + name);
      const finish = () => {
        if (active?.audio === audio) stopPreview();
      };
      audio.onended = finish;
      audio.onerror = finish;
      void audio.play().catch(finish);
    };
    return button;
  }

  const list = document.createElement('div');
  list.className = 'slop-cast';
  for (const member of cast) {
    const card = document.createElement('article');
    card.className = 'cast-member';
    const text = document.createElement('div');
    const heading = document.createElement('h3');
    heading.textContent = member.name;
    const slug = member.name.toLowerCase().replaceAll(' ', '-');
    const reference = references[`../tools/voices/refs/${slug}.flac`];
    if (reference) heading.append(previewButton(member.name, reference));
    const age = document.createElement('small');
    age.textContent = 'Age ' + member.age;
    const role = document.createElement('small');
    role.className = 'cast-role';
    role.textContent = member.role ?? 'Townsfolk';
    const about = document.createElement('p');
    about.textContent = member.about;
    const facts = document.createElement('dl');
    for (const [label, value] of [
      ['Likes', member.likes],
      ['Dislikes', member.dislikes],
    ]) {
      const term = document.createElement('dt');
      term.textContent = label;
      const detail = document.createElement('dd');
      detail.textContent = value;
      facts.append(term, detail);
    }
    text.append(heading, role, age, about, facts);
    card.append(portrait(member.portrait), text);
    list.append(card);
  }
  return { list, stopPreview };
}
