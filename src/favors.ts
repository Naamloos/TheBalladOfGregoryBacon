import { hosts, type Line, type Progress } from './chapters';

export type Favor = {
  key: string;
  title: string;
  start: number;
  from: number;
  to: number;
  object: string;
  invitation: Line[];
  dilemma: Line[];
  options: [string, string];
  replies: [Line[], Line[]];
  later: [Line, Line];
  evidence: [string, string];
  unfinished: string;
  ending: [Line, Line];
};

export const favors: Favor[] = [
  {
    evidence: ['A line of type is still warm. HOME is worn smooth from use.', 'A tray of blank slugs. In the margin someone has drawn a family of two.'],
    unfinished: 'The correction is still in your pocket.', key: 'stairs', title: 'The evening edition', start: 2, from: 2, to: 7,
    object: 'Proof press',
    invitation: [
      [2, 'I sent a photograph of my husband to the paper when he went missing.'],
      [2, 'Every morning they run it again. He sits opposite me at breakfast and circles himself in red.'],
      [2, 'Would you take this correction to Paul? I want them to print that he came home.'],
    ],
    dilemma: [
      [14, 'A correction needs a home address. That goes on the front page.'],
      [14, 'Housing buys the first six hundred copies. They count the names against the leases.'],
      [14, 'I can leave the space blank. Same size as his picture. She’ll know.'],
    ],
    options: ['Set the correction in type', 'Lift the type out of the press'],
    replies: [
      [[14, 'Hold that line still. I’ve never set a sentence in midair before.'], [2, 'Two copies, please. One for each place at the table.']],
      [[14, 'I’ll charge it as an advertisement for snow.'], [2, 'He got out his red pencil. He drew us both in.']],
    ],
    later: [
      [2, 'The housing man came to count us. We made him read the whole article aloud first.'],
      [14, 'Nine families bought blank squares today. I had to order more white ink.'],
    ],
    ending: [
      [2, 'He keeps the clipping in his wallet. When they ask for proof of residence, he unfolds it very slowly.'],
      [2, 'On Sundays we cut out the white squares and send them to people who need a morning off the record.'],
    ],
  },
  {
    evidence: ['The second hand trembles at six. Every circuit ends with a whispered goodnight.', 'A library card is tucked into the dial. Forty borrowers, one book.'],
    unfinished: 'The kettle’s ringing again.', key: 'minute', title: 'Six minutes', start: 4, from: 3, to: 6,
    object: 'Ward clock',
    invitation: [
      [3, 'My daughter used to ring every six minutes so the flat would count as occupied.'],
      [3, 'She still does it. Even on the night shift at Mercy. Listen.'],
      [3, 'There. That was the kettle. I keep answering the kettle.'],
      [3, 'Iris has the switchboard key. Could you get her taken off the rota?'],
    ],
    dilemma: [
      [16, 'There are forty names under hers. She’s keeping a whole corridor in their homes.'],
      [16, 'We could loop the last call. Or put all forty through to her father.'],
      [16, 'He said he misses talking to people. I don’t know if he meant forty.'],
    ],
    options: ['Loop the recording', 'Connect the corridor to William'],
    replies: [
      [[16, 'Keep the second hand there. Right there.'], [3, 'She says “sleep well” at the end. Could you leave that bit in?']],
      [[3, 'Good evening. Yes, I’m here.'], [3, 'No, take your time. I’ve put the kettle on.']],
    ],
    later: [
      [16, 'The ward slept through the inspection. Even the inspector. He asked for a copy for home.'],
      [3, 'We’re on chapter three. Mrs Bell does all the horses.'],
    ],
    ending: [
      [3, 'The phone rang at nine past six. Three minutes late. It was her. She had nothing in particular to say.'],
      [16, 'Forty people came to visit William. They had to take turns being his immediate family.'],
    ],
  },
  {
    evidence: ['A velvet box lies open beside the two halves of a brass die.', 'A school pass with a little bird in the corner is taped over the price list.'],
    unfinished: 'You still have her, don’t you?', key: 'fare', title: 'Exact change', start: 7, from: 0, to: 5,
    object: 'Coin sorter',
    invitation: [
      [0, 'I found a coin under the last seat. It’s got my mother on it.'],
      [0, 'Before the takeover the mint used a different passenger every year. She was 1986.'],
      [0, 'Patrick says the bank still has the die. Take the coin. Try not to spend her.'],
    ],
    dilemma: [
      [17, 'The die is in the sorter. You can feel it through the steel, can’t you?'],
      [17, 'One strike and the old brass will split. We can make him a medal.'],
      [17, 'Or we stamp the master pass. Every child who rides for free will have her face in their pocket.'],
    ],
    options: ['Strike a single medal', 'Stamp the school pass'],
    replies: [
      [[17, 'You caught both halves before they hit the floor.'], [0, 'She wore that hat to collect me every Friday. They even got the pin.']],
      [[17, 'The pass needs a signature.'], [0, 'She used to sign my slips with a little bird. Give me the pen.']],
    ],
    later: [
      [0, 'I hung her over the mirror. I’ve stopped taking the corners quite so fast.'],
      [17, 'The children drew moustaches on the passes. Randall wants one of each.'],
    ],
    ending: [
      [0, 'On Fridays I stop outside the school for a minute. It’s on the timetable now.'],
      [0, 'A boy asked me who she was. We went three stops past his house while I told him.'],
    ],
  },
];

export const exhibits = [
  ['Ticket punch', 'Every tenth hole is a tiny bird. The conductor filed the die himself.'],
  ['Height chart', 'Petrik, age seven. Petrik, age eight. A dotted line marked “with ears” runs along the ceiling.'],
  ['Breakfast table', 'Two rings of tea on yesterday’s paper. Someone has drawn a window around the photograph.'],
  ['Telephone', 'The number beside the receiver is written in six different hands. All six say HOME.'],
  ['Minute book', 'Motion to adjourn carried unanimously. Meeting continued because nobody had a key.'],
  ['Coin sorter', 'A brass plate reads ALL CHANGE BELONGS TO THE BANK. A tiny bird is scratched into the slot.'],
  ['Ward clock', 'A pencilled instruction under the dial reads “If it stops, let them sleep.”'],
  ['Proof press', 'Every letter in the tray is backwards. The word EVICT is a single piece of metal.'],
  ['Deed cabinet', 'A child’s drawing of a train. The fields outside its windows have been numbered in blue ink.'],
  ['Fuse box', 'One switch for the light. One for the meter. Both have been wired to the meter.'],
];

export function invitation(p: Progress, f: Favor): Line[] {
  const lines = f.invitation.slice();
  if (f.key === 'stairs' && p.votes[1] === 2) {
    lines[1] = [2, 'He saved up enough to come down once. We had breakfast together. Then he had to go back to work.'];
    lines[2] = [2, 'Take this to Paul. Print that he still lives here before Housing takes his name off the lease.'];
  }
  if (f.key === 'minute' && p.votes[3] === 2)
    lines.unshift([3, 'I ran an extension lead out to the car. It’s long enough if I park diagonally.']);
  if (f.key === 'fare' && p.seen.includes('fare-randall'))
    lines.unshift([0, 'I kept that ticket you gave me. I thought I’d show you something of mine.']);
  return lines;
}

export function exhibitText(p: Progress) {
  const f = favors.find(f => f.to === p.room);
  const choice = f && outcome(p, f);
  return f && choice ? f.evidence[choice - 1] : exhibits[p.room][1];
}

export function favorStep(p: Progress, f: Favor) {
  if (p.chapter < f.start) return;
  if (!p.seen.includes(f.key)) return { room: f.from, label: f.from === 2 ? 'Visit the breakfast table' : 'Visit the desk', offer: true };
  if (!outcome(p, f)) return { room: f.to, label: f.object + ' • on the entry wall', offer: false };
}

function outcome(p: Progress, f: Favor) {
  return p.seen.includes(f.key + '-a') ? 1 : p.seen.includes(f.key + '-b') ? 2 : 0;
}

export function followUps(p: Progress, ending = false) {
  const lines: Line[] = [];
  for (const f of favors) {
    const choice = outcome(p, f);
    if (choice && (ending || p.seen.includes(f.key + '-day-' + (p.chapter - 1))))
      lines.push((ending ? f.ending : f.later)[choice - 1]);
    else if (ending && !choice && p.seen.includes(f.key))
      lines.push([hosts[f.from], f.unfinished]);
  }
  return lines;
}
