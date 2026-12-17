import './tutorial.css';

// What the tutorial can observe about the game each tick. Service fills this in.
export type TutorialView = {
  inside: boolean;
  ordered: boolean;
  holding: 'ingredient' | 'meal' | 'other' | '';
  grillParts: number;
  fits: boolean;
  cooking: boolean;
  served: number;
  packed: boolean;
  bag: boolean;
  delivered: boolean;
  // True once a summoned visitor has come and gone.
  johnGone: boolean;
  irsGone: boolean;
};

type Step = {
  title: string;
  desktop: string;
  touch: string;
  // Scripted order the service should start when this step begins.
  spawn?: string[];
  // Jump the clock to night with one delivery when this step begins.
  night?: boolean;
  // Bring in a special visitor when this step begins.
  visitor?: 'john-visit' | 'irs-agent';
  done: (v: TutorialView, seconds: number) => boolean;
};

const steps: Step[] = [
  {
    title: 'Clock in',
    desktop: 'Walk with WASD and look with the mouse. Head through the STAFF ENTRANCE door ahead.',
    touch: 'Drag the left side to walk and the right side to look. Head through the STAFF ENTRANCE.',
    done: (v) => v.inside,
  },
  {
    title: 'Your first customer',
    desktop: 'A customer is walking in. Orders arrive on their own and appear as cards in the top left.',
    touch: 'A customer is walking in. Orders arrive on their own and appear as cards in the top left.',
    spawn: ['bun', 'cheese'],
    done: (v) => v.ordered,
  },
  {
    title: 'Grab an ingredient',
    desktop: 'The card lists what goes in. Ingredients sit on the two pantry islands in the kitchen. Left click the Bun to grab it.',
    touch: 'The card lists what goes in. Ingredients sit on the two pantry islands in the kitchen. Tap GRAB on the Bun.',
    done: (v) => v.holding === 'ingredient',
  },
  {
    title: 'Load a grill',
    desktop: 'The grills stand against the back wall, either side of the door. Aim at one and left click to throw, or walk up and press E.',
    touch: 'The grills stand against the back wall, either side of the door. Aim at one and tap THROW, or walk up and tap USE.',
    done: (v) => v.grillParts > 0,
  },
  {
    title: 'Finish the ticket',
    desktop: 'Add the Cheese too. Crossed-out lines are already on the grill. Grab a wrong item back off it.',
    touch: 'Add the Cheese too. Crossed-out lines are already on the grill. Grab a wrong item back off it.',
    done: (v) => v.fits,
  },
  {
    title: 'Cook it',
    desktop: 'With empty hands, look at the grill and press E to cook.',
    touch: 'With empty hands, look at the grill and tap USE to cook.',
    done: (v) => v.cooking,
  },
  {
    title: 'Grab the meal',
    desktop: 'When it is ready, grab the meal. The ticket it belongs to lights up green.',
    touch: 'When it is ready, grab the meal. The ticket it belongs to lights up green.',
    done: (v) => v.holding === 'meal',
  },
  {
    title: 'Serve',
    desktop: 'Throw it at the customer, or press E at the teal pickup counter. Faster service earns tips.',
    touch: 'Throw it at the customer, or tap USE at the teal pickup counter. Faster service earns tips.',
    done: (v) => v.served >= 1,
  },
  {
    title: 'Raw orders',
    desktop: 'Single-item orders skip the grill. Grab a Soda and serve it straight to the customer.',
    touch: 'Single-item orders skip the grill. Grab a Soda and serve it straight to the customer.',
    spawn: ['soda-cup'],
    done: (v) => v.served >= 2,
  },
  {
    title: 'Running the place',
    desktop:
      'Several orders run at once. Each bar is a customer’s patience, and Q switches the selected ticket. The trash can clears a botched grill, the fridge restocks, M opens the shift report. Doors close at 20:00.',
    touch:
      'Several orders run at once. Each bar is a customer’s patience; tap any ticket card to select it. The trash can clears a botched grill, the fridge restocks, and SHIFT opens the report. Doors close at 20:00.',
    done: (_, seconds) => seconds > 16,
  },
  {
    title: 'The boss is here',
    desktop:
      'Gregory Bacon drops in to inspect. Keep serving while he watches: orders done earn a bonus, customers who leave cost you. Do not throw things at him.',
    touch:
      'Gregory Bacon drops in to inspect. Keep serving while he watches: orders done earn a bonus, customers who leave cost you. Do not throw things at him.',
    spawn: ['bun', 'cheese'],
    visitor: 'john-visit',
    done: (v, seconds) => seconds > 2 && v.johnGone,
  },
  {
    title: 'The taxman',
    desktop:
      'Ten percent of sales is owed as tax. File it in the shift report or the IRS shows up. Face the waiting agent. Press E to pay or F empty-handed for karate.',
    touch:
      'Ten percent of sales is owed as tax. File it in the shift report or the IRS shows up. Face the waiting agent. Tap USE to pay or KARATE with empty hands.',
    visitor: 'irs-agent',
    done: (v, seconds) => seconds > 2 && v.irsGone,
  },
  {
    title: 'Junk hotline',
    desktop: 'The payphone behind the restaurant sells random junk to mess around with. Purely optional.',
    touch: 'The payphone behind the restaurant sells random junk to mess around with. Purely optional.',
    done: (_, seconds) => seconds > 8,
  },
  {
    title: 'Night deliveries',
    desktop:
      'After closing, delivery orders show an address. Cook this one, then put the meal on the red packing bench between the islands.',
    touch:
      'After closing, delivery orders show an address. Cook this one, then put the meal on the red packing bench between the islands.',
    night: true,
    done: (v) => v.packed,
  },
  {
    title: 'Grab the bag',
    desktop: 'A delivery bag appears on the table. Grab it. While you carry it, the compass at the top points to its house.',
    touch: 'A delivery bag appears on the table. Grab it. While you carry it, the compass points to its house.',
    done: (v) => v.bag || v.delivered,
  },
  {
    title: 'Deliver',
    desktop: 'Follow the compass to the house, look at the front door and press E with the bag in hand.',
    touch: 'Follow the compass to the house, look at the front door and tap USE with the bag in hand.',
    done: (v) => v.delivered,
  },
];

export const tutorialSteps = steps.length;

export class Tutorial {
  private index = 0;
  private seconds = 0;
  private panel = document.createElement('aside');
  private touch = matchMedia('(pointer:coarse)').matches;
  // Set when a step wants a scripted order; the service consumes it.
  pendingOrder: string[] | undefined;
  pendingNight = false;
  pendingVisitor: Step['visitor'];

  // index restores a saved lesson at that step.
  constructor(index = 0) {
    this.index = index;
    this.panel.className = 'tutorial';
    document.querySelector('#hud')!.append(this.panel);
    this.begin();
  }
  get finished() {
    return this.index >= steps.length;
  }
  private begin() {
    this.seconds = 0;
    this.pendingOrder = steps[this.index]?.spawn;
    this.pendingNight = !!steps[this.index]?.night;
    this.pendingVisitor = steps[this.index]?.visitor;
    this.render();
  }
  private render() {
    const step = steps[this.index];
    this.panel.innerHTML = step
      ? '<small>TUTORIAL · ' +
        (this.index + 1) +
        ' / ' +
        steps.length +
        '</small><b>' +
        step.title +
        '</b><p>' +
        (this.touch ? step.touch : step.desktop) +
        '</p>'
      : '<small>TUTORIAL COMPLETE</small><b>You are ready.</b><p>Explore as long as you like. Sleep in your sleeping bag behind the restaurant to start the real game.</p>';
  }
  get step() {
    return this.index;
  }
  // Called when the player sleeps before the lesson is over.
  notYet() {
    this.panel.querySelector('p')!.textContent = 'Finish the lesson first, then sleep to start the real game.';
  }
  dispose() {
    this.panel.remove();
  }
  update(view: TutorialView, dt: number) {
    const step = steps[this.index];
    if (!step) return;
    this.seconds += dt;
    if (!step.done(view, this.seconds)) return;
    this.index++;
    this.begin();
  }
}
