import { speakerBox } from './dialogue';
import * as THREE from 'three';
import { group, junk, mat, type Junk } from './junk';

// Goods and upgrades sold by the four back-road shopkeepers. Goods are physical props like the payphone
// junk: main.ts registers one dormant body per item and service.ts enables bought ones (saved as owned).
// Upgrades are permanent flags (saved as upgrades) read by shops.ts, grills.ts and service.ts.
type Part = [THREE.BufferGeometry, THREE.Material, number?, number?, number?];
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
const cylinder = (top: number, bottom: number, h: number) => new THREE.CylinderGeometry(top, bottom, h, 18);

function ware(
  shop: string,
  id: string,
  name: string,
  price: number,
  size: [number, number, number],
  shape: Junk['shape'],
  mass: number,
  bounce: number,
  pitch: string,
  ...parts: Part[]
): Junk {
  return { id: 'ware-' + id, name, price, size, shape, mass, bounce, pitch, shop, build: () => group(...parts) };
}

const crust = mat(0xb9803f, 0.9);
const steel = mat(0x8c9298, 0.35, 0.8);
const gold = mat(0xd9a52b, 0.25, 0.9);
const cloth = (color: number) => mat(color, 0.95);

export const wares: Junk[] = [
  // The Loaf
  ware('shopkeeper-loaf', 'masonry-loaf', 'Masonry loaf', 5, [0.5, 0.2, 0.22], 'box', 3, 0.02,
    'Legally classified as masonry. Do not toast.', [box(0.5, 0.2, 0.22), crust]),
  ware('shopkeeper-loaf', 'baguette', 'Baguette sword', 4, [0.95, 0.1, 0.1], 'box', 0.5, 0.1,
    'From 1994. Has broken one cufflink and counting.', [box(0.95, 0.1, 0.1), mat(0xd4a24f, 0.8)]),
  ware('shopkeeper-loaf', 'starter', 'Jar of Mother #4', 9, [0.22, 0.34, 0.22], 'cylinder', 1.1, 0.05,
    'A cup of the senior partner. She remembers every spoon.', [cylinder(0.11, 0.11, 0.34), mat(0xe9e0c8, 0.3)], [cylinder(0.12, 0.12, 0.05), mat(0xb33422), 0, 0.19, 0]),
  ware('shopkeeper-loaf', 'rolling-pin', 'Rolling pin', 3, [0.55, 0.1, 0.1], 'box', 0.6, 0.1,
    'Hardwood. Gently suggests a deadline.', [cylinder(0.05, 0.05, 0.4).rotateZ(Math.PI / 2), mat(0xc79a5b, 0.7)]),
  ware('shopkeeper-loaf', 'flour-sack', 'Flour-sack beanbag', 16, [0.8, 0.45, 0.6], 'box', 5, 0.08,
    'Fifty pounds of seating. Leaves a faint white outline.', [box(0.8, 0.45, 0.6), cloth(0xeee6d2)], [box(0.5, 0.1, 0.01), cloth(0xb33422), 0, 0.02, 0.31]),
  ware('shopkeeper-loaf', 'bread-stool', 'Rye-crate stool', 14, [0.5, 0.55, 0.5], 'box', 4, 0.05,
    'A reinforced bread crate. Smells like rye and quiet judgement.', [box(0.5, 0.55, 0.5), mat(0x7a5a38, 0.85)], [box(0.54, 0.06, 0.54), mat(0x9c7a4f, 0.8), 0, 0.3, 0]),

  // Gravy Bank
  ware('shopkeeper-bank', 'safe', 'Tiny safe', 35, [0.5, 0.5, 0.5], 'box', 22, 0.02,
    'Holds one gravy packet. Combination is the packet.', [box(0.5, 0.5, 0.5), mat(0x3e444b, 0.4, 0.7)], [cylinder(0.08, 0.08, 0.04).rotateX(Math.PI / 2), gold, 0, 0, 0.26]),
  ware('shopkeeper-bank', 'gravy-boat', 'Golden gravy boat', 22, [0.45, 0.2, 0.22], 'box', 1.4, 0.15,
    'Solid plate. Technically liquid asset.', [box(0.4, 0.12, 0.2), gold], [box(0.1, 0.1, 0.1), gold, 0.22, 0.06, 0]),
  ware('shopkeeper-bank', 'piggy', 'Gravy piggy bank', 7, [0.4, 0.3, 0.26], 'box', 1, 0.5,
    'Pink, round and always full of regret.', [new THREE.SphereGeometry(0.17, 16, 12).scale(1.2, 1, 0.9), mat(0xf0a3b3, 0.4)], [box(0.02, 0.06, 0.1), mat(0x222222), 0, 0.17, 0]),
  ware('shopkeeper-bank', 'pen', 'Giant chained pen', 5, [0.9, 0.1, 0.1], 'box', 0.7, 0.1,
    'Free-range. The chain is decorative and also load-bearing.', [cylinder(0.04, 0.025, 0.9).rotateZ(Math.PI / 2), mat(0x1c3f8c, 0.3)], [new THREE.TorusGeometry(0.05, 0.012, 6, 14), steel, -0.4, 0, 0]),
  ware('shopkeeper-bank', 'coin', 'Novelty giant coin', 10, [0.6, 0.6, 0.06], 'box', 2.5, 0.35,
    'Roll it down Main Street for a modest return.', [cylinder(0.3, 0.3, 0.06).rotateX(Math.PI / 2), gold]),
  ware('shopkeeper-bank', 'armchair', "Banker's armchair", 40, [0.9, 0.9, 0.85], 'box', 14, 0.02,
    'Leather, buttoned and mildly condescending.', [box(0.9, 0.45, 0.85), mat(0x6b2f22, 0.7), 0, -0.22, 0], [box(0.9, 0.5, 0.2), mat(0x6b2f22, 0.7), 0, 0.2, -0.32]),

  // Bait & Bytes
  ware('shopkeeper-bytes', 'crt', 'CRT monitor', 20, [0.5, 0.45, 0.45], 'box', 9, 0.02,
    'Fourteen inches of glowing opinion.', [box(0.5, 0.45, 0.45), mat(0xcbc4ae, 0.6)], [box(0.38, 0.3, 0.02), mat(0x1b3a2a, 0.2), 0, 0.02, 0.23]),
  ware('shopkeeper-bytes', 'worm-tin', 'Tin of nightcrawlers', 3, [0.24, 0.1, 0.24], 'cylinder', 0.3, 0.05,
    'Do not insert into Drive A. Again.', [cylinder(0.12, 0.12, 0.1), steel], [cylinder(0.13, 0.13, 0.02), mat(0xb33422), 0, 0.06, 0]),
  ware('shopkeeper-bytes', 'floppy', 'Jumbo floppy disk', 6, [0.5, 0.03, 0.5], 'box', 0.4, 0.2,
    'Holds a single, very large joke.', [box(0.5, 0.03, 0.5), mat(0x2d3a8c, 0.5)], [box(0.3, 0.032, 0.1), steel, 0, 0, -0.15]),
  ware('shopkeeper-bytes', 'bobber', 'Giant fishing bobber', 4, [0.45, 0.45, 0.45], 'ball', 0.2, 0.8,
    'Floats in water and also in conversation.', [new THREE.SphereGeometry(0.22, 18, 14), mat(0xe8412f, 0.35)], [new THREE.SphereGeometry(0.221, 18, 7, 0, 6.3, 0, 0.9), mat(0xfafafa, 0.35)]),
  ware('shopkeeper-bytes', 'desk', 'Computer desk', 45, [1.2, 0.75, 0.6], 'box', 15, 0.02,
    'Particleboard with a cable hole for the worms.', [box(1.2, 0.06, 0.6), mat(0x8a6a48, 0.7), 0, 0.345, 0], [box(0.06, 0.69, 0.55), mat(0x6e5236, 0.7), -0.55, -0.03, 0], [box(0.06, 0.69, 0.55), mat(0x6e5236, 0.7), 0.55, -0.03, 0]),
  ware('shopkeeper-bytes', 'trophy-fish', 'Trophy fish', 12, [0.7, 0.22, 0.12], 'box', 1.5, 0.1,
    'Mounted by a man who denies it was a kit.', [new THREE.SphereGeometry(0.18, 14, 10).scale(1.9, 0.9, 0.5), mat(0x5a8fa8, 0.4, 0.3)], [box(0.16, 0.2, 0.02), mat(0x4a7285, 0.4, 0.3), -0.33, 0, 0]),

  // Suds
  ware('shopkeeper-suds', 'basket', 'Laundry basket', 5, [0.5, 0.35, 0.4], 'box', 0.8, 0.1,
    'Handles on both sides. Optimism not included.', [box(0.5, 0.35, 0.4), mat(0x3ea3a0, 0.6)], [box(0.44, 0.02, 0.34), cloth(0xf2f2ee), 0, 0.17, 0]),
  ware('shopkeeper-suds', 'sock', 'Mystery sock', 1, [0.3, 0.1, 0.14], 'box', 0.1, 0.2,
    'Left foot only. Right foot on the lam.', [box(0.3, 0.1, 0.12), cloth(0xc0392b)], [box(0.1, 0.1, 0.12), cloth(0xf2f2ee), -0.1, 0, 0]),
  ware('shopkeeper-suds', 'ironing-board', 'Ironing board', 14, [1.1, 0.06, 0.35], 'box', 2.5, 0.05,
    'Folds flat, never into a plan.', [box(1.1, 0.04, 0.35), cloth(0xd8d2c0)], [box(1.0, 0.02, 0.05), steel, 0, -0.04, 0]),
  ware('shopkeeper-suds', 'dryer-ottoman', 'Tumble-dryer ottoman', 38, [0.7, 0.7, 0.7], 'box', 12, 0.02,
    'Warm to sit on. Contains one porthole and a secret.', [box(0.7, 0.7, 0.7), mat(0xeceff2, 0.35)], [cylinder(0.22, 0.22, 0.04).rotateX(Math.PI / 2), mat(0x7ab7d6, 0.1, 0.3), 0, 0.02, 0.36]),
  ware('shopkeeper-suds', 'detergent', 'Mega detergent drum', 9, [0.34, 0.5, 0.34], 'cylinder', 3, 0.05,
    'Industrial. Smells like a promise to be cleaner.', [cylinder(0.17, 0.17, 0.5), mat(0xe6742b, 0.5)], [cylinder(0.12, 0.12, 0.05), mat(0xffffff), 0, 0.27, 0]),
  ware('shopkeeper-suds', 'clothes-line', 'Rolled clothesline', 6, [0.4, 0.2, 0.4], 'cylinder', 0.4, 0.2,
    'Forty feet of line for one sock.', [new THREE.TorusGeometry(0.15, 0.06, 8, 20).rotateX(Math.PI / 2), mat(0xe0d4a6, 0.9)]),
];

export type Upgrade = { id: string; shop: string; name: string; price: number; pitch: string };

export const upgrades: Upgrade[] = [
  { id: 'up-loaf-contract', shop: 'shopkeeper-loaf', name: 'Bun disposal contract', price: 60,
    pitch: 'Arthur pays $12 a day for a restaurant bun instead of $8.' },
  { id: 'up-bank-gold', shop: 'shopkeeper-bank', name: 'Gravy Gold account', price: 80,
    pitch: 'The daily gravy dividend becomes $15.' },
  { id: 'up-bank-credit', shop: 'shopkeeper-bank', name: 'Wholesale credit line', price: 100,
    pitch: 'Bacon Wholesale deliveries cost 15% less.' },
  { id: 'up-bytes-grills', shop: 'shopkeeper-bytes', name: 'Overclocked grills', price: 120,
    pitch: 'Chipper rewires both grills to cook in one second.' },
  { id: 'up-bytes-bench', shop: 'shopkeeper-bytes', name: 'Parts bench account', price: 70,
    pitch: 'Daily battery or eyeball inspection pays $15 instead of $10.' },
  { id: 'up-suds-coins', shop: 'shopkeeper-suds', name: 'Coin-op rewiring', price: 60,
    pitch: 'Washer #3 yields $8 in daily change and the soap trade pays $12.' },
];
export const upgradeIds = new Set(upgrades.map((u) => u.id));

// Everything physical that can be bought and owned, from the payphone or from a shopkeeper.
export const goods: Junk[] = [...junk, ...wares];
export const goodsById = new Map(goods.map((g) => [g.id, g]));

// Today's counter: five goods per shop, rotated by day so a reload never rerolls it.
export function stockFor(shop: string, day: number) {
  const list = wares.filter((w) => w.shop === shop);
  const start = (day * 2) % list.length;
  return Array.from({ length: 5 }, (_, i) => list[(start + i) % list.length]);
}

type Sale = {
  keeper: string;
  shop: string;
  day: number;
  balance: number;
  owned: Set<string>;
  installed: Set<string>;
  buyGood: (item: Junk) => void;
  buyUpgrade: (item: Upgrade) => void;
  greet: () => void;
  name: string;
};

// The walk-up counter panel. Shares the payphone panel's styling.
export function openWares(sale: Sale) {
  const dialog = document.createElement('dialog');
  dialog.className = 'supplier junk-shop';
  dialog.innerHTML = `<form method="dialog"><header><b>${sale.shop}</b><button aria-label="Close">×</button></header>
  <p>Today's counter · Delivered behind the restaurant · Balance $${sale.balance}</p><section></section>
  <footer><strong>Personal purchases are not tax deductible.</strong><button>Leave</button></footer></form>`;
  const list = dialog.querySelector('section')!;
  const row = (label: string, pitch: string, tag: string, action: string, run: () => void) => {
    const el = document.createElement('div');
    el.innerHTML = `<span>${label}<small> · ${pitch}</small></span><em>${tag}</em><button type="button">${action}</button>`;
    el.querySelector('button')!.onclick = () => {
      dialog.close();
      run();
    };
    list.append(el);
  };
  for (const up of upgrades.filter((u) => u.shop === sale.keeper)) {
    const have = sale.installed.has(up.id);
    if (have) row('★ ' + up.name, up.pitch, 'installed', 'Owned', () => {});
    else row('★ ' + up.name, up.pitch, '$' + up.price, 'Buy', () => sale.buyUpgrade(up));
    if (have) list.lastElementChild!.querySelector('button')!.disabled = true;
  }
  for (const item of stockFor(sale.keeper, sale.day)) {
    const have = sale.owned.has(item.id);
    row(item.name, item.pitch, have ? 'owned' : '$' + item.price, have ? 'Redeliver' : 'Buy', () => sale.buyGood(item));
  }
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  const box = speakerBox();
  box.show(sale.name, 'Take a look at the counter.');
  dialog.querySelector('header')!.after(box.root);
  sale.greet();
}
