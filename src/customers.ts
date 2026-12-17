import { plan } from './layout';
import * as THREE from 'three';
import { pantry, requests, texture, quadrants } from './menu';
import type { Prop } from './main';
import { buildCar } from './props3d';

export const people = [
  {
    name: 'Randall Roo',
    voice: 'male' as const,
    line: 'My lunch break ended yesterday.',
    thanks: 'I will expense this as printer ink.',
  },
  {
    name: 'Petrik Hop',
    voice: 'male' as const,
    sound: 'rabbit' as const,
    line: 'No carrots. I brought my own lawyer.',
    thanks: 'I paid in cash. Please stop emailing my ears.',
  },
  {
    name: 'Rita Rummage',
    voice: 'female' as const,
    line: 'I found a coupon in your bin. I also found my husband.',
    thanks: 'Five stars. Lovely dumpster.',
  },
  {
    name: 'William Meow',
    voice: 'male' as const,
    sound: 'cat' as const,
    line: 'My shareholders want me to eat the red dot.',
    thanks: 'This will look terrible on the quarterly report.',
  },
  {
    name: 'Glen Ribbit',
    voice: 'male' as const,
    line: 'Make it wet. I have a medical condition called being a frog.',
    thanks: 'Finally. A meal I can absorb through my skin.',
  },
  {
    name: 'Chad Chomp',
    voice: 'male' as const,
    line: 'I am on a strict anything diet.',
    thanks: 'That is at least two proteins.',
  },
  {
    name: 'Douglas Tusk',
    voice: 'male' as const,
    line: 'She took the kids. I got the tusks on weekends.',
    thanks: 'Finally. Something we can split.',
  },
  {
    name: 'Harold Hamster',
    voice: 'male' as const,
    line: 'I can get you a studio in this napkin dispenser.',
    thanks: 'That will be two months deposit.',
  },
  {
    name: 'Nancy Trash',
    voice: 'female' as const,
    line: 'Have you eaten anything since midnight? Can I finish it?',
    thanks: 'Discharge me straight into the dumpster.',
  },
  {
    name: 'Howard Honk',
    voice: 'male' as const,
    line: 'I found a loophole. Legally I am a dependent of the pond.',
    thanks: 'Put it under business honks.',
  },
  {
    name: 'Ronald Roadcone',
    voice: 'male' as const,
    line: 'I closed three lanes to be here.',
    thanks: 'See you in six to eight fiscal years.',
  },
  {
    name: 'Sean Prawn',
    voice: 'male' as const,
    line: 'I skipped leg day. That saves me four hours.',
    thanks: 'My veins have veins.',
  },
  {
    name: 'Peter Crumb',
    voice: 'male' as const,
    line: 'Bless me with the contents of your toaster tray.',
    thanks: 'You may now poop on any car.',
  },
  {
    name: 'Elliott Eel',
    voice: 'male' as const,
    line: 'Table for one. Make it twelve feet long.',
    thanks: 'I left a tip in the socket.',
  },
  {
    name: 'Paul Paperjam',
    voice: 'male' as const,
    line: 'I need cyan. I am printing a black square.',
    thanks: 'Paper jam in tray two. That means my ass.',
  },
  {
    name: 'Neil Moon',
    voice: 'male' as const,
    line: 'Sorry about the tide in your bathroom.',
    thanks: 'I am going full tonight.',
  },
  {
    name: 'Iris Blink',
    voice: 'female' as const,
    line: 'I saw what you did to that bun.',
    thanks: 'I will look the other way. Give me a running start.',
  },
  {
    name: 'Patrick Fine',
    voice: 'male' as const,
    line: 'Your building has been stationary for over two hours.',
    thanks: 'Your fine doubled while you were reading me.',
  },
  {
    name: 'Betty Plank',
    voice: 'female' as const,
    line: 'Save the toothpicks. I have a deck to finish.',
    thanks: 'That should hold till winter.',
  },
  {
    name: 'Phil Flipper',
    voice: 'male' as const,
    line: 'My copilot thinks I can fly.',
    thanks: 'Cleared for takeoff.',
  },
  {
    name: 'Shirley Shears',
    voice: 'female' as const,
    line: 'I woke up like this last Tuesday.',
    thanks: 'Worth getting up for.',
  },
  {
    name: 'Duke Barkley',
    voice: 'male' as const,
    line: 'Open the packet for me. Gloves.',
    thanks: 'Winner by unanimous decision.',
  },
  {
    name: 'Terry Toast',
    voice: 'male' as const,
    line: 'I smell burning. Probably me.',
    thanks: 'That hit the spot. Both slots.',
  },
  {
    name: 'Olive Hoot',
    voice: 'female' as const,
    line: 'I renewed my lunch break twice.',
    thanks: 'I will recommend this to my book club.',
  },
  {
    name: 'Al Snooze',
    voice: 'male' as const,
    line: 'You have nine minutes.',
    thanks: 'Right on the dot.',
  },
  {
    name: 'Lola Claw',
    voice: 'female' as const,
    line: 'Table for one. Long story.',
    thanks: 'I do.',
  },
  {
    name: 'Gary Grease',
    voice: 'male' as const,
    line: 'Your check-engine light is on. And so is your fryer.',
    thanks: 'Runs smooth. Mostly.',
  },
  {
    name: 'Donna Mop',
    voice: 'female' as const,
    line: 'Eight arms and somehow I still carry this whole shift.',
    thanks: 'One less spill on my conscience.',
  },
  {
    name: 'Burt Bulb',
    voice: 'male' as const,
    line: 'I just had an idea. It hurts. Feed me.',
    thanks: 'Brilliant. Literally sixty watts of lunch.',
  },
  {
    name: 'Wanda Wick',
    voice: 'female' as const,
    line: 'Quickly, please. I am literally melting over here.',
    thanks: 'Warm. Soothing. Slightly waxy.',
  },
  {
    name: 'Trevor Trolley',
    voice: 'male' as const,
    line: 'Exact fare only. Next stop, my stomach.',
    thanks: 'All aboard. Next stop, indigestion.',
  },
  {
    name: 'Tanya Tuba',
    voice: 'female' as const,
    line: 'Make it loud. I march on an empty brass section.',
    thanks: 'Fortissimo. Best lunch in the parade.',
  },
  {
    name: 'Milo Microwave',
    voice: 'male' as const,
    line: 'Cold on the outside, lava in the middle. Just like me.',
    thanks: 'Beep. Beep. Beep. Acceptable.',
  },
  {
    name: 'Cora Coral',
    voice: 'female' as const,
    line: 'I foresaw this lunch. I did not foresee the smell.',
    thanks: 'The spirits say five stars. One spirit says four.',
  },
  {
    name: 'Mousebert',
    voice: 'male' as const,
    line: 'I am my own best customer, and I have tremendous munchies.',
    thanks: 'That took the edge off. Mostly.',
  },
  {
    name: 'Barnaby Bucket',
    voice: 'male' as const,
    line: 'Do not tip me. I am holding two gallons of Tuesday.',
    thanks: 'Straight into the rim. Thank you.',
  },
  {
    name: 'Patty Puddle',
    voice: 'female' as const,
    line: 'This dining room is dangerously dry. Please hurry.',
    thanks: 'Adequate moisture. I will live.',
  },
  {
    name: 'Vernon Vacuum',
    voice: 'male' as const,
    line: 'Keep the napkins back. I am not responsible for my suction.',
    thanks: 'Cleanly consumed. My bag is at capacity.',
  },
  {
    name: 'Mabel Mailbox',
    voice: 'female' as const,
    line: 'First class service only. Raise my flag when it is ready.',
    thanks: 'Stamped and received. Good day.',
  },
  {
    name: 'Otis Ottoman',
    voice: 'male' as const,
    line: 'I am here to dine, not to support your ankles.',
    thanks: 'Dignified fare for a dignified piece of furniture.',
  },
];
export type Lane = 'counter' | 'drive';
// Each slot keeps its own actor and stable interaction ID.
export class Ticket {
  phase: 'idle' | 'arriving' | 'moving' | 'waiting' | 'leaving' = 'idle';
  elapsed = 0;
  price = 0;
  patience = 0;
  number = 0;
  personIndex = 0;
  orderIndex = 0;
  carZ = 24;
  exitZ = 0;
  constructor(
    readonly lane: Lane,
    readonly slot: number,
  ) {}
  get person() {
    return people[this.personIndex];
  }
  get label() {
    return this.lane === 'counter' ? 'Dine-in' : 'Drive-thru';
  }
  get items() {
    return requests[this.orderIndex];
  }
  get budget() {
    return this.items.length === 3 ? 150 : this.items.length === 1 ? 60 : 120;
  }
  get accepted() {
    return this.phase === 'moving' || this.phase === 'waiting';
  }
  get status() {
    return this.accepted ? 'At pickup' : 'No orders';
  }
  // The customer stands at the order station for two seconds: the order is placed halfway
  // through, then they head to pickup.
  static readonly linger = 2;
  static readonly walk = 7;
  get ordering() {
    return (
      (this.phase === 'arriving' && this.elapsed >= Ticket.walk) ||
      (this.phase === 'moving' && this.elapsed < Ticket.linger / 2)
    );
  }
  get progress() {
    // Walking pace: the front-door route is roughly 20 m each way, jogged briskly.
    const seconds = this.phase === 'arriving' ? Ticket.walk : this.phase === 'leaving' ? 6 : 3;
    const spent = this.phase === 'moving' ? this.elapsed - Ticket.linger / 2 : this.elapsed;
    return Math.max(0, Math.min(1, spent / seconds));
  }
  start(number: number, person: number, order: number) {
    this.number = number;
    this.personIndex = person;
    this.orderIndex = order;
    this.phase = 'arriving';
    this.elapsed = 0;
    this.carZ = 24;
  }
  depart() {
    this.phase = 'leaving';
    this.elapsed = 0;
    this.exitZ = this.carZ;
  }
  advance(dt: number, markup: number) {
    this.elapsed += dt;
    if (this.phase === 'arriving' && this.elapsed >= Ticket.walk + Ticket.linger / 2) {
      const base = this.items.reduce((cost, id) => cost + pantry[id][1] + 2, 4);
      this.price = Math.round(base * (1 + markup / 100));
      this.patience = this.budget;
      this.elapsed = 0;
      this.phase = 'moving';
      return 'order';
    }
    if (this.phase === 'moving' && this.progress === 1) this.phase = 'waiting';
    if (this.phase === 'leaving' && this.progress === 1) this.phase = 'idle';
    if (this.accepted && (this.patience -= dt) <= 0) {
      this.depart();
      return 'expired';
    }
  }
}

export class Orders {
  slots = Array.from({ length: 6 }, (_, i) => new Ticket(i % 2 ? 'drive' : 'counter', Math.floor(i / 2)));
  serial = 0;
  next = 0;
  persons: number[] = [];
  recipes: number[] = [];
  // People currently eating in booths; set by service so nobody appears twice.
  seated: () => number[] = () => [];
  get live() {
    return this.slots.filter((t) => t.accepted).sort((a, b) => a.number - b.number);
  }
  // Shuffle-bag draw that never returns someone (or a request) already on screen.
  private draw(pool: number[], size: number, field: 'personIndex' | 'orderIndex', featured = '', munchies = false) {
    const busy = new Set(this.slots.filter((t) => t.phase !== 'idle').map((t) => t[field]));
    if (field === 'personIndex') for (const i of this.seated()) busy.add(i);
    let choices = pool.filter((i) => !busy.has(i));
    if (!choices.length) {
      pool.length = 0;
      for (let i = 0; i < size; i++) if (!busy.has(i)) pool.push(i);
      choices = pool.slice();
    }
    if (munchies) {
      let big = choices.filter((i) => requests[i].length === 3);
      if (!big.length) {
        big = Array.from({ length: size }, (_, i) => i).filter((i) => !busy.has(i) && requests[i].length === 3);
      }
      if (big.length) choices = big;
    }
    if (featured && !this.slots.some(t => t.phase !== 'idle' && t.items.includes(featured))) {
      const specials = choices.filter(i => requests[i].includes(featured));
      if (specials.length) choices = specials;
    }
    const pick = choices[Math.floor(Math.random() * choices.length)];
    const idx = pool.indexOf(pick);
    if (idx >= 0) pool.splice(idx, 1);
    return pick;
  }
  schedule(dt: number, markup: number, rush: boolean, featured: string) {
    this.next -= dt;
    if (this.next > 0) return;
    const free = this.slots.filter((t) => t.phase === 'idle');
    const slot = free.find((t) => t.lane === (this.serial % 2 ? 'drive' : 'counter')) ?? free[0];
    if (!slot) return;
    const person = this.draw(this.persons, people.length, 'personIndex');
    slot.start(
      ++this.serial,
      person,
      this.draw(this.recipes, requests.length, 'orderIndex', featured, people[person].name === 'Mousebert'),
    );
    this.next = (rush ? 6 : 11) * Math.pow(2, markup / 50);
  }
}

function makeCar(scene: THREE.Object3D) {
  const { group, paint, taxi, exhaust } = buildCar();
  scene.add(group);
  return {
    group,
    style(i: number) {
      paint.color.setHex([0xee6540, 0x248686, 0xe7a622, 0x9693c5, 0x62993a, 0xe475ac][i % 6]);
      taxi.visible = i === 3;
      exhaust.visible = i === 4;
    },
  };
}
export type Point = [number, number];
// Position at fraction f of the total length of a polyline.
export function along(points: Point[], f: number): Point {
  const lengths = points.slice(1).map(([x, z], i) => Math.hypot(x - points[i][0], z - points[i][1]));
  let left = Math.min(1, Math.max(0, f)) * lengths.reduce((a, b) => a + b, 0);
  for (const [i, length] of lengths.entries()) {
    if (left <= length || i === lengths.length - 1) {
      const k = length ? Math.min(1, left / length) : 1;
      const [ax, az] = points[i];
      const [bx, bz] = points[i + 1];
      return [ax + (bx - ax) * k, az + (bz - az) * k];
    }
    left -= length;
  }
  return points[0];
}
// Everyone enters and leaves through the front door at the center of the front wall.
const doorway = {
  inside: [plan.doorX, 14.3] as Point,
  door: [plan.doorX, plan.front] as Point,
  walk: [plan.doorX, 19.1] as Point,
};
const orderPoint: Point = [plan.orderX, 10.22];
const stallPoint = (n: number): Point => {
  const stall = plan.stalls[n % plan.stalls.length];
  return [stall.x, stall.z];
};
// Stall to counter, and back again, as simple polylines through the entrance.
const inbound = (stall: Point, goal: Point): Point[] => [
  stall,
  [stall[0], 19.7],
  doorway.walk,
  doorway.door,
  doorway.inside,
  goal,
];

export function customers(scene: THREE.Object3D, byId: Map<string, Prop>, slots: Ticket[]) {
  const maps = [
    texture('pigeon'), texture('petrik'), ...quadrants('guests'),
    ...quadrants('regulars', 4, 3), ...quadrants('neighbors', 4, 2),
    ...quadrants('locals', 4, 2), ...quadrants('crowd', 3, 2),
  ];
  function actor(id: string) {
    const prop = byId.get(id)!;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({
        map: maps[0],
        transparent: true,
        alphaTest: 0.32,
        side: THREE.DoubleSide,
      }),
    );
    scene.add(mesh);
    return (index: number, x: number, y: number, z: number, angle: number, scale: number, tilt = 0) => {
      mesh.material.map = maps[index];
      mesh.material.alphaTest = index >= 6 ? 0.91 : 0.32;
      mesh.scale.set((index < 2 ? 0.66 : 1) * scale, scale, 1);
      mesh.position.set(x, y, z);
      mesh.rotation.set(0, angle, tilt, 'YXZ');
      prop.name = people[index].name;
      prop.mesh.position.copy(mesh.position);
      prop.collider.setTranslation(mesh.position);
    };
  }
  const actors = slots.map((t) => {
    const suffix = t.slot ? '-' + (t.slot + 1) : '';
    const drive = t.lane === 'drive';
    const id = (drive ? 'driver' : 'customer') + suffix;
    const draw = actor(id);
    const car = drive ? makeCar(scene) : undefined;
    if (car) car.group.rotation.y = Math.PI;
    return { t, draw, prop: byId.get(id)!, car, vehicle: drive ? byId.get('car' + suffix) : undefined };
  });
  const diners = plan.booths.map(({ x, z }, i) => {
    const draw = actor('diner-' + i);
    const plate = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true }));
    scene.add(plate);
    plate.visible = false;
    const prop = byId.get('diner-' + i)!;
    const hide = () => {
      draw(0, 0, -12, 0, 0, 0);
      plate.visible = false;
      prop.collider.setEnabled(false);
    };
    hide();
    return { x, z, draw, plate, prop, hide, age: -1, index: 0 };
  });
  let seat = 0;
  function dine(map: THREE.Texture, front: Ticket) {
    const diner = diners.find((d, i) => i >= seat && d.age < 0) ?? diners.find((d) => d.age < 0);
    if (!diner) return;
    seat = (diners.indexOf(diner) + 1) % diners.length;
    diner.age = 0;
    diner.index = front.personIndex;
    diner.prop.collider.setEnabled(true);
    diner.plate.material.map = map;
    diner.plate.material.needsUpdate = true;
    diner.plate.visible = true;
  }
  function tick(p: THREE.Vector3, clock: number, reaction: number, dt: number) {
    const lerp = THREE.MathUtils.lerp;
    const line = slots
      .filter((t) => t.lane === 'drive' && t.phase !== 'idle' && t.phase !== 'leaving')
      .sort((a, b) => a.number - b.number);
    for (const { t, draw, prop, car, vehicle } of actors) {
      const visible = t.phase !== 'idle';
      const exiting = t.phase === 'leaving';
      prop.collider.setEnabled(visible && !exiting);
      if (car && vehicle) {
        car.group.visible = visible;
        vehicle.collider.setEnabled(visible && !exiting);
        const queueZ = plan.pickupZ + line.indexOf(t) * 4.65;
        const goal = t.phase === 'arriving' || t.ordering ? Math.max(plan.orderZ, queueZ) : queueZ;
        if (!exiting) t.carZ = Math.max(goal, t.carZ - dt * 4);
        const fly = exiting && t.exitZ > plan.pickupZ + 1;
        const y = fly ? 35 * t.progress * t.progress : 0;
        const z = exiting && !fly ? lerp(t.exitZ, -16, t.progress) : t.carZ;
        car.group.position.set(plan.carX, y, z);
        car.style(t.personIndex);
        vehicle.mesh.position.set(plan.carX, y + 0.69, z);
        vehicle.collider.setTranslation(vehicle.mesh.position);
        draw(t.personIndex, plan.carX - 0.47, visible ? y + 1.27 : -12, z, -Math.PI / 2, 2.05);
      } else {
        const f = t.progress;
        const stall = stallPoint(t.number * 5 + t.slot);
        const dest: Point = [plan.pickupX + (t.slot - 1) * 1.32, 10.22];
        const [x, z] =
          t.phase === 'arriving'
            ? along(inbound(stall, orderPoint), f)
            : t.phase === 'moving'
              ? along([orderPoint, dest], f)
              : exiting && t.patience <= 0
                ? along([...inbound(stall, dest)].reverse(), f)
                : dest;
        const show = visible && (!exiting || t.patience <= 0);
        draw(
          t.personIndex,
          x,
          show ? 1.03 + (t.phase === 'waiting' || t.ordering ? 0 : 0.05 * Math.abs(Math.sin(clock * 9))) : -12,
          z,
          Math.atan2(p.x - x, p.z - z),
          2.04,
          reaction > 0 ? 0.16 * Math.sin(clock * 21) : 0,
        );
      }
    }
    for (const d of diners) {
      if (d.age < 0) continue;
      d.age += dt;
      const a = d.age;
      if (a >= 23) {
        d.hide();
        d.age = -1;
        continue;
      }
      const aisle = d.x > 0 ? 6 : -4.6;
      const spot: Point = [d.x, d.z];
      const entry: Point = [aisle, d.z];
      // Pickup counter, along the aisle and into the booth; later back out through the front door.
      let [x, z] = spot;
      if (a < 6) [x, z] = along([[plan.pickupX, 10.22], [aisle, 10.22], entry, spot], a / 6);
      else if (a > 16) {
        const exit = stallPoint(d.index * 3 + diners.indexOf(d));
        [x, z] = along(
          [spot, entry, doorway.inside, doorway.door, doorway.walk, [exit[0], 19.7], exit],
          (a - 16) / 7,
        );
      }
      const eating = a >= 6 && a <= 16;
      const height = eating ? 1.68 : 2.04;
      d.draw(
        d.index,
        x,
        eating ? 0.89 : 1.03 + 0.05 * Math.abs(Math.sin(clock * 9)),
        z,
        Math.atan2(p.x - x, p.z - z),
        height,
        eating ? 0.045 * Math.sin(a * 6) : 0,
      );
      d.plate.visible = a < 16;
      d.plate.position.set(x, eating ? 1.02 : 1.27, eating ? d.z + 1 : z + 0.29);
      d.plate.scale.setScalar(eating ? 0.46 - 0.03 * (a - 6) : 0.42);
    }
  }
  return {
    tick,
    dine,
    seated: () => diners.filter((d) => d.age >= 0).map((d) => d.index),
    portrait: (index: number) => maps[index],
    snapshot(maps: THREE.Texture[]) {
      return diners.map((d) => ({
        age: d.age,
        index: d.index,
        art: d.plate.material.map ? maps.indexOf(d.plate.material.map) : -1,
      }));
    },
    restore(saved: { age: number; index: number; art: number }[], maps: THREE.Texture[]) {
      diners.forEach((d, i) => {
        const state = saved[i];
        if (state.age < 0) return;
        d.age = state.age;
        d.index = state.index;
        d.plate.material.map = maps[state.art];
        d.plate.material.needsUpdate = true;
        d.prop.collider.setEnabled(true);
      });
    },
    clear() {
      for (const d of diners) {
        d.age = -1;
        d.hide();
      }
    },
  };
}
