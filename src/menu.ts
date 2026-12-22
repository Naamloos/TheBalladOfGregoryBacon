import * as THREE from 'three';

const additions: Record<string, [string, number]> = {
  tire: ['Spare tire', 3],
  paste: ['Toothpaste', 1],
  rock: ['Driveway gravel', 1],
  lava: ['Lava', 3],
  clock: ['Alarm clock', 2],
  snail: ['Turbo snail', 2],
  cactus: ['Cactus', 2],
  void: ['Dark matter', 4],
};
export const pantry: Record<string, [string, number]> = {
  ...additions,
  bun: ['Bun', 1],
  'pickle-jar': ['Pickles', 2],
  cheese: ['Cheese', 1],
  mustard: ['Mustard', 1],
  ketchup: ['Ketchup', 1],
  'salt-shaker': ['Salt', 1],
  'soda-cup': ['Soda', 2],
  battery: ['Car battery', 4],
  soap: ['Dish soap', 2],
  beans: ['Baked beans', 2],
  sponge: ['Sponge', 1],
  eyeball: ['Eyeball', 3],
};
export const ingredients: Record<string, string> = Object.fromEntries(
  Object.entries(pantry).map(([id, [label]]) => [id, label]),
);
const specials = [
  ['tire', 'bun'],
  ['paste', 'soap'],
  ['cactus', 'pickle-jar'],
  ['rock', 'cheese'],
  ['lava', 'soda-cup'],
  ['clock', 'battery'],
  ['snail', 'bun'],
  ['cactus', 'beans'],
  ['paste', 'eyeball'],
  ['lava', 'cheese', 'bun'],
  ['snail', 'soap', 'sponge'],
  ['void', 'ketchup'],
  ['clock', 'tire', 'mustard'],
  ['paste', 'paste', 'beans'],
  ['cactus', 'cactus', 'salt-shaker'],
  ['rock', 'rock', 'bun'],
  ['lava', 'eyeball', 'beans'],
  ['clock', 'clock', 'ketchup'],
  ['snail', 'battery', 'mustard'],
  ['tire', 'cactus', 'soap'],
  ['rock', 'paste', 'soda-cup'],
  ['void', 'lava', 'pickle-jar'],
  ['void', 'snail', 'sponge'],
  ['void', 'void', 'clock'],
];
const classic = [
  ['bun', 'cheese'],
  ['beans', 'soda-cup'],
  ['pickle-jar', 'battery'],
  ['soap', 'sponge'],
  ['soda-cup', 'mustard'],
  ['eyeball', 'ketchup'],
  ['cheese', 'ketchup', 'salt-shaker'],
  ['sponge', 'bun', 'mustard'],
  ['bun', 'battery', 'soda-cup'],
  ['beans', 'beans', 'cheese'],
  ['soap', 'pickle-jar', 'soda-cup'],
  ['eyeball', 'eyeball', 'salt-shaker'],
  ['sponge', 'beans', 'battery'],
  ['bun', 'soap', 'eyeball'],
  ['mustard', 'cheese', 'beans'],
  ['ketchup', 'sponge', 'pickle-jar'],
];
// Single-ingredient orders are served raw. Appended so saved request indices stay valid.
const singles = [['soda-cup'], ['pickle-jar'], ['cheese'], ['eyeball'], ['bun'], ['sponge']];
export const requests = [...classic, ...specials, ...singles];
// Append to preserve saved recipe indices.
const oddities = [
  { title: 'Breakfast at 3 AM', items: ['clock', 'beans', 'soda-cup'] },
  { title: 'Boneless Car', items: ['tire', 'battery'] },
  { title: 'Witness Protection', items: ['eyeball', 'void'] },
  { title: 'Deep Clean Deluxe', items: ['soap', 'sponge', 'paste'] },
];
const firstOddity = requests.length;
requests.push(...oddities.map((dish) => dish.items));
export const oddityName = (index: number) => oddities[index - firstOddity]?.title;
export const oddityBonus = 8;
const exotic = new Set(Object.keys(additions));
export const dishes = [
  'Traffic Jam',
  'Hot Cod',
  'Quack Stack',
  'Sole Food',
  'Optical Pasta',
  'Ham Francisco',
  'Bean Freeze',
  'Michelin Star Waffle',
  'Colgate Carbonara',
  'His Royal Brineness',
  'Pothole Glazer',
  'Oops! All Magma',
  'Snooze Benedict',
  'Escargot Faster',
  'Prickly Wrap',
  'Gelatin Housing Crisis',
  'Reactor Deluxe',
  'Porcelain Soft Serve',
  'Event Horizon Pizza',
  'Brakefast Special',
  'Nine Out of Ten Dentists Resigned',
  'Thornhub Premium',
  'The County Paid $4 Million for This',
  'Pompeii Crunch',
  'Daylight Savings Victim',
  'Formula Slime',
  'Arizona Speed Bump',
  'Load Bearing Dessert',
  'Chernoburger',
  'Septic Tank à la Mode',
  'The Last Supper Ever',
];
export function recipe(parts: string[]) {
  let hash = 2166136261;
  for (const char of JSON.stringify([...parts].sort())) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  if (parts.some((id) => exotic.has(id))) {
    const exact = specials.findIndex(
      (order) => order.length === parts.length && !missingParts(order, parts).length,
    );
    return 7 + (exact < 0 ? (hash >>> 0) % specials.length : exact);
  }
  // V1 meals keep their original result. New ingredients unlock the second pool.
  return parts.some((id) => ['soap', 'beans', 'sponge', 'eyeball'].includes(id))
    ? 3 + ((hash >>> 8) % 4)
    : (hash >>> 0) % 3;
}
export function missingParts(request: string[], parts: string[]) {
  const left = parts.slice();
  return request.filter((id) => {
    const i = left.indexOf(id);
    if (i === -1) return true;
    left.splice(i, 1);
    return false;
  });
}
export function texture(file: string) {
  const map = new THREE.TextureLoader().load('/' + file + '.webp');
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
export function quadrants(file: string, cols = 2, rows = 2) {
  const source = new THREE.TextureLoader().load('/' + file + '.webp', () => {
    for (const tile of tiles) tile.needsUpdate = true;
  });
  source.colorSpace = THREE.SRGBColorSpace;
  const tiles = Array.from({ length: cols * rows }, (_, i) => {
    const map = source.clone();
    map.repeat.set(1 / cols - 0.004, 1 / rows - 0.004);
    map.offset.set((i % cols) / cols + 0.002, 1 - (Math.floor(i / cols) + 1) / rows + 0.002);
    return map;
  });
  return tiles;
}
