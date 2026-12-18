import { followUps } from './favors';
import { boss, chapters, endings, type Line, type Progress } from './chapters';

// The plot in one line: Bacon owns the town except one inch per resident under Gravy Bank.
// The last train brings a sale contract that needs most of those inches, so each day he squeezes
// someone into giving theirs up. Messages are the invitation. The conversation starts on arrival.
export function briefing(p: Progress): Line[] {
  const vote = p.votes;
  const scenes: Line[][] = [
    [
      [0, 'Sit down. You got dragged into something and nobody has told you what.'],
      [0, 'Gregory Bacon owns the bank, the tower, the print shop, the hospital and nearly every lease in town.'],
      [0, 'Nearly. The old charter gave each resident one square inch of the ground under Gravy Bank. He can’t take those inches. People have to sign them away.'],
      [0, 'On day fourteen the last train brings a contract to sell the whole town to a railway company. The charter says he needs most of those inches to agree.'],
      [0, 'So all month he’ll pressure people into signing theirs over. He hired you because you’re strong. He wants you busy and in debt, not on our side.'],
      [0, 'Run his restaurant. Between shifts, help the residents. Start at Gravy Bank. Patrick will explain the forms.'],
    ],
    [
      [2, 'Thank you for coming. My husband is stuck in our top-floor flat.'],
      [2, 'Bacon’s company bought our staircase and charges a dollar a step. He can’t afford to come down.'],
      [2, 'The toll notices were printed at Union Print. A courier brings Paul the orders. Stand in the back road and wave him down. He can’t see over the parcels, so jump.'],
      [2, 'The slip will show who ordered the toll.'],
    ],
    [
      [16, 'Years ago, when Bacon’s men came to collect old leases, Petrik swallowed his. It’s still inside him.'],
      [16, 'The lease has the parcel number for his inch. Without it, the bank can say his inch never existed. I got the number on an X-ray.'],
      [16, 'The film fades if it warms up. Keep it cold. The ice machine by the restaurant will do. Then take it to Petrik.'],
      [16, 'And if anyone asks, the white bit at the bottom is a carrot.'],
    ],
    [
      [3, 'Bacon’s meter says my flat used no water for seven minutes, so he’s calling it vacant.'],
      [3, 'If a flat is vacant, the inch that goes with it returns to him. That’s my inch and my vote.'],
      [3, 'The old street registry under the hydrant shows who lives where. Check it against the meter across the road, then come to the tower and be my witness.'],
      [3, 'My daughter visits on Sundays. I’d like her to find me still here.'],
    ],
    [
      [boss, 'Your payslips show you’ve been saving. I don’t like that. Savings make people think about leaving.'],
      [boss, 'Your predecessor saved enough for a train ticket. We lost a very good man between stations.'],
      [boss, 'I am introducing a levy on the fourth meal you serve each shift. Read the new meter on Main Street, then call the bank on the payphone. Patrick will confirm the rate.'],
    ],
    [
      [
        14,
        vote[1] === 1
          ? 'Rita’s husband comes down every morning now to help me set type. The free-stairs notice worked.'
          : 'The stair toll is still running. Rita’s husband sent me an invoice for the stairs I cost him.',
      ],
      [14, 'Yesterday the tax press printed a ledger on the back of a form. It lists payments Bacon makes to the IRS agent every month. I can’t keep it here.'],
      [
        14,
        vote[1] === 1
          ? 'Randall can hide it at the station. First tap the payphone to see where Bacon’s calls go. Then get the film out of the billboard camera before they change the advert.'
          : 'Find out where Bacon’s calls go at the payphone. Then get the film out of the billboard camera before they change the advert. Randall will hold both.',
      ],
    ],
    [
      [4, 'We’re forming a tenants’ union so we can vote together when the train comes. I’ve called the meeting to order six times. People keep turning up with menus.'],
      [
        3,
        p.seen.includes('lights-paid')
          ? 'I saw your name on the street light receipt. Thank you. I left the lights on until my daughter got home.'
          : 'Bacon still bills me for the street lights. I switched them off. The council calls it a power cut.',
      ],
      [
        3,
        vote[3] === 1
          ? 'We can meet in my flat. Please put the chairs back by Sunday.'
          : 'The meeting will be in my car. The passenger window is the public gallery.',
      ],
      [4, 'We have no chair for the chairman. Lift one from the back road and carry it to William.'],
    ],
    [
      [
        boss,
        vote[6] === 1
          ? 'I have received a union application. It was written on a napkin I own.'
          : 'Congratulations on the merger. I would like the names of my newest employees.',
      ],
      [
        boss,
        vote[6] === 1
          ? 'The attendance sheet is with a courier. Fetch it. The names are in pencil.'
          : 'The employee list is with a courier. Fetch it before it is delivered anywhere else.',
      ],
      [boss, 'I can pay you more for one sheet of paper than I pay you for a week of lunches.'],
    ],
    [
      [16, 'Bacon’s company repossessed the hospital’s beds overnight. Most of the patients went with them.'],
      [
        16,
        vote[7] === 2
          ? 'The collection order lists the people you named. They took those beds first.'
          : 'They couldn’t find the organisers, so they took the whole ward as a precaution.',
      ],
      [16, 'Follow the wheel marks. Rita signed for the mattresses, so they end up near her street. If you see a blue blanket, it belongs to a man called Douglas.'],
    ],
    [
      [
        1,
        vote[2] === 1
          ? 'I kept the X-ray in a biscuit tin. I ate the biscuits as a precaution.'
          : 'Bacon kept the film. He also sent me an itemised receipt for every bone.',
      ],
      [1, 'Every resident’s inch lies under Gravy Bank. Nobody has ever measured the whole plot. I want to know exactly what we’re standing on.'],
      [1, 'Check the hydrant and the meter. Where they line up marks the boundary. Then meet me at the bank.'],
    ],
    [
      [14, 'We found a transmitter. It used to tell the drive-through to pull forward.'],
      [4, 'Our frequency is ninety-seven point three. Please write it down. I’m about to forget it.'],
      [14, 'Bacon owns every other station, so nobody can announce the vote. Hit the two relays under his billboard. The left one sticks. The right one is live. Then tune to 97.3.'],
    ],
    [
      [
        0,
        vote[5] === 1
          ? 'I filed your ledger under printer ink. So far nobody has looked.'
          : 'I bought my old records back at auction. I was the only bidder until my pension fund arrived.',
      ],
      [0, 'Remember the station job? I put you forward because I needed someone strong enough to stop the last train.'],
      [0, 'The sale prospectus arrives by train on Friday. Get the manifest from the courier and meet me at Mercy General. Don’t let Bacon find out I called.'],
    ],
    [
      [
        2,
        vote[1] === 1
          ? 'My husband came down the stairs with the first ballot. He wore both shoes.'
          : 'My husband is voting by post. He dropped it down the stairwell.',
      ],
      [
        2,
        vote[7] === 2
          ? 'Some people won’t put their names on anything after the organisers were named. They sent their keys instead.'
          : 'I’ve kept the list of names blank. It worked for you.',
      ],
      [
        2,
        vote[10] === 1
          ? 'We need an independent witness at the count. You can keep your hands in your pockets.'
          : 'They moved the box to the tower after your advert ran. Find it before they count without us.',
      ],
    ],
    [
      [boss, 'Today I close the sale. The charter needs most of the inches. I am a few short, and you have one.'],
      [boss, 'I took the early train with my father. He packed two sandwiches.'],
      [boss, 'We passed your little restaurant. He wanted to know who owned it.'],
      [boss, 'I told him. He asked me again.'],
      [boss, 'Come down to the bank. I need to be able to answer him.'],
    ],
  ];
  const lines = [...followUps(p), ...scenes[p.chapter]];
  const who = chapters[p.chapter].who;
  if (p.trust[who] < 0) lines.unshift([who, 'I asked them to send someone else. I suppose you’ll do.']);
  return lines;
}

export function hearing(p: Progress): Line[] {
  const v = p.votes;
  const extra: Line[][] = [
    [[0, 'The choice is permanent, so make it now. Bacon will notice either way.']],
    [[14, 'The new owner of the stairs wants a local operator. The handrail is a separate tender.']],
    [[1, 'Bacon’s bank offered to buy my inch for a hundred dollars. I don’t sell what I swallowed.']],
    [[3, 'She still sends her letters here. If this flat is declared empty, they go back unopened.']],
    [
      [
        boss,
        v[0] === 1
          ? 'You registered as a resident, so your inch is on my list. I am generous to people who sell.'
          : 'You signed as staff, so you answer to me. Remember that.',
      ],
    ],
    [[0, 'That’s my signature at the bottom. I used to count Bacon’s money. I never turned the page.']],
    [
      [
        3,
        v[3] === 1
          ? 'We found the minutes under the good chair. My daughter has drawn a station on the back.'
          : 'The minutes are still in my flat. I can see them from the car.',
      ],
    ],
    [[boss, 'A blank page tells me someone is hiding something. I do like to know who.']],
    [
      [
        2,
        v[3] === 1
          ? 'William’s daughter painted house numbers on the beds. Bacon can’t repossess an address.'
          : 'William slept through the whole thing. First night he’s been able to lie flat in a week.',
      ],
    ],
    [
      [
        17,
        v[5] === 1
          ? 'According to the ledger you saved, the people outside have paid for this building eleven times.'
          : 'Without the ledger I can only certify the inch under each of your feet.',
      ],
    ],
    [
      [
        4,
        p.seen.includes('radio-clear')
          ? 'The signal is clear. Even the hospital can hear us.'
          : 'We’re on the emergency channel. The only receivers are in taxis. Ask them to wind the windows down.',
      ],
    ],
    [
      [
        16,
        v[8] === 1
          ? 'We caught the first charge on a ventilator. A man in a coma has been buying air all night.'
          : 'The first bill went to the auction house. They charged us for the air inside the mattresses.',
      ],
    ],
    [
      [
        2,
        p.seen.includes('ballot-public')
          ? 'I counted the tenants’ keys. Everyone who lost a home still had one.'
          : 'The bank sent its own witness. He brought a stamp that says unanimous.',
      ],
    ],
    [
      [
        0,
        p.seen.includes('fare-randall')
          ? 'I found the ticket you left for me. I came back to see this through.'
          : 'You have a ticket. If you walk away now, I won’t put it down as absence.',
      ],
      [
        0,
        v[12] === 1
          ? 'I’ve counted every scrap. The ballot box belongs to the town.'
          : 'The returning officer has declined to return. He left his receipt.',
      ],
      [boss, 'You could lift this building with a thought. Why did you spend two weeks making lunch?'],
      [0, 'Because you gave him the keys to every tenant’s house.'],
      [boss, 'Yes. I’d forgotten about that.'],
    ],
  ];
  return [...chapters[p.chapter].scene, ...extra[p.chapter]];
}

export const endingTitles: Record<string, string> = {
  homeless: 'No Fixed Address',
  hospital: 'Fit for Work',
  overthrow: 'The First Sunday',
  capitalist: 'Arrears',
  caretaker: 'Last One Out',
  dependent: 'A Minor Shareholder',
  ink: 'Local Forecast',
};

export function epilogue(p: Progress): Line[] {
  const lines = [...followUps(p, true), ...endings[p.ending]];
  if (p.ending === 'homeless') {
    if (p.purchases[0])
      lines.unshift([17, 'Your studio was security for the overdraft. The locks have been changed.']);
    return lines;
  }
  if (p.ending === 'hospital')
    return [
      ...lines,
      [16, 'I put your shoes under the bed. Don’t let them tell you they came with the room.'],
    ];
  const free = ['overthrow', 'dependent', 'ink'].includes(p.ending);
  lines.push([
    3,
    free
      ? 'It’s Sunday. She came in without knocking. I’d forgotten what that sounded like.'
      : p.votes[3] === 1
        ? 'We still have the flat. They’ve installed a meter on the letterbox.'
        : 'My daughter brought curtains for the car. She remembered the colour.',
  ]);
  lines.push([
    2,
    free
      ? 'We took the turnstile out together. He came down carrying two cups of tea.'
      : 'We’ve bought a second piece of string. We can have dinner together.',
  ]);
  if (p.seen.includes('fare-randall'))
    lines.push([
      0,
      free
        ? 'The train leaves in six minutes. I’ve never been on the other side of the glass.'
        : 'The ticket was valid. They sold the track while I was waiting.',
    ]);
  else
    lines.push([
      0,
      free
        ? 'The station called again. There’s a job going. I told them to ask you this time.'
        : 'I put in for a transfer to the station. Apparently the train works for you now.',
    ]);
  return lines;
}
