import { boss, names, voices } from './chapters';
import { addTalk, type Talk } from './talks';

const talk = (greeting: string, ...topics: [string, string][]): Talk => ({ greeting, topics });

// Residents and staff who wait inside their buildings. The ids are 'host-' plus the person index.
const rooms: [number, Talk][] = [
  [
    0,
    talk(
      'Back again? Sit down. The kettle is under the timetable somewhere.',
      [
        'What is Bacon actually doing?',
        'He owns nearly every lease in town. Each resident still owns one inch of the land under Gravy Bank. On day fourteen he needs most of those inches to sell the town, so all month he pressures people to sign theirs away.',
      ],
      [
        'Why did you recommend me?',
        'You lifted a desk that was bolted down. I wanted someone strong enough to stop a train. Bacon got to you first.',
      ],
      ['How is the station?', 'Quiet. In this town quiet is how it starts.'],
    ),
  ],
  [
    1,
    talk(
      'Mind the carpet. Everything under it is also mine, by the inch.',
      [
        'What is an inch worth?',
        'One vote on the sale of the town. Bacon will pay a hundred dollars for one. That tells you what he thinks it is worth.',
      ],
      ['Where is your lease?', 'Inside me, if Iris is right. I swallowed it. Do not tell Bacon where I keep my paperwork.'],
    ),
  ],
  [
    2,
    talk(
      'Come in, come in. Mind my husband’s shoes. He keeps leaving them where I can find them.',
      [
        'What is the stair toll?',
        'Bacon’s company charges a dollar a step. Voting is in person at the bank. If people cannot leave their flats, they cannot vote.',
      ],
      ['Can I help?', 'Take my errands seriously and keep your receipts. Receipts are how we win.'],
    ),
  ],
  [
    3,
    talk(
      'Hello. Yes, I live here. I seem to be saying that a lot lately.',
      [
        'Why does Bacon say the flat is empty?',
        'His meter says I used no water for seven minutes. After six, a flat counts as vacant. Then my inch goes back to him.',
      ],
      ['How is your daughter?', 'She visits on Sundays and sends letters in between. She still addresses them here. I would like that to stay true.'],
    ),
  ],
  [
    4,
    talk(
      'Order. Order! Oh, it is only you. Good. Quorum.',
      [
        'What is the union for?',
        'To vote as one group. A single resident is easy to pressure. Forty residents with a tin for the money are not.',
      ],
      ['Any advice?', 'Bring chairs. Nobody has ever won an election standing up.'],
    ),
  ],
  [
    14,
    talk(
      'Mind the wet ink. Everything is wet ink. That is the business model.',
      [
        'What do you print?',
        'Whatever Bacon pays for. Toll notices, levy forms, sale deeds. I print the odd correction on the side when nobody is counting.',
      ],
      ['Is the press safe?', 'The press is. The paperwork it prints is not. Keep anything you find on the back of a form.'],
    ),
  ],
  [
    16,
    talk(
      'Visiting hours are whenever you are bleeding. Do not bleed on the floor.',
      [
        'How are the patients?',
        'Alive, mostly. Bacon’s company repossesses beds faster than I can fill them. I am running out of places to put people.',
      ],
      ['What is the free clinic?', 'It is a promise. If we get the beds back, it becomes a policy.'],
    ),
  ],
  [
    17,
    talk(
      'Gravy Bank, how may I misdirect you? Forgive me. It is what the badge says.',
      [
        'What are the two forms?',
        'Resident or staff. Residents hold an inch of the land under this bank and a vote on the sale. Staff do not. Bacon wants everyone on the second form.',
      ],
      ['Whose side are you on?', 'The side with the paperwork in order. I would like that to be yours.'],
    ),
  ],
  [
    boss,
    talk(
      'You are standing on my carpet. I own the carpet. Do carry on.',
      [
        'What are you planning?',
        'A sale. On day fourteen the last train brings a contract. The charter wants most of the town’s inches. I am being patient about the rest.',
      ],
      ['Why hire me?', 'A strong man in debt is cheaper than a strong man with opinions.'],
    ),
  ],
];

for (const [i, tree] of rooms) addTalk('host-' + i, { name: names[i], voice: voices[i], face: '' }, [tree]);
