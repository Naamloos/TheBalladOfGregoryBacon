// Viewed from the staff door, +Z is forward and +X is on the left.
export const plan = {
  wall: 11,
  front: 17,
  rear: -1,
  counterZ: 8.95,
  orderX: 4.85,
  pickupX: -0.65,
  orderZ: 6.1,
  pickupZ: 2.25,
  carX: 12.65,

  grills: [
    { id: 'grill', meal: 'meal', x: 5, z: 0.24 },
    { id: 'grill-2', meal: 'meal-2', x: -5, z: 0.24 },
  ],
  booths: [
    { x: 8.5, z: 13.9 },
    { x: -7.35, z: 11.05 },
    { x: -7.35, z: 14.42 },
  ],
  // Parking stalls face the front walk. Guests walk from a stall to the front door at x=0.
  stalls: [-7.5, -4.5, -1.5, 1.5, 4.5, 7.5].map((x) => ({ x, z: 21.9 })),
  doorX: 0,
  // Saved house indices stay in their original order. Doors face Main Street toward -Z.
  town: { back: -34, front: 57, end: 44 },
  houses: [
    { name: '42 Lard Lane', x: -32, z: 49, side: 1, color: 0xc8a96b },
    { name: '404 Gravy Court', x: 0, z: 48, side: 1, color: 0x7aa0b8 },
    { name: '7 Brine Boulevard', x: 32, z: 49, side: 1, color: 0xb87a8c },
    { name: '9 Sludge Street', x: -16, z: 50, side: 1, color: 0x8fb87a },
    { name: '1 Bacon Plaza', x: 16, z: 50, side: 1, color: 0xe0c060 },
  ],
  // Free-standing table between the pantry islands where finished deliveries are bagged.
  bagging: { x: 0, z: 6.4 },
};
// Two free-standing pantry islands, one per side of the kitchen. Each holds half of the ingredients:
// four special bins on a top shelf (upper) and six staples on the island top in two rows.
const islands = { right: { x: 4.5, z: 4.5 }, left: { x: -4.5, z: 4.5 } };
const upperRow = (ids: string[], c: { x: number; z: number }) =>
  ids.map((id, i) => ({ id, x: c.x + (i - 1.5) * 0.93, z: c.z, upper: true }));
const lowerRows = (ids: string[], c: { x: number; z: number }) =>
  ids.map((id, i) => ({ id, x: c.x + ((i % 3) - 1) * 0.93, z: c.z + (i < 3 ? 0.68 : -0.68) }));
export const pantryIslands = islands;
export const bins = [
  ...upperRow(['tire', 'paste', 'rock', 'lava'], islands.right),
  ...upperRow(['clock', 'snail', 'cactus', 'void'], islands.left),
  ...lowerRows(['bun', 'cheese', 'pickle-jar', 'battery', 'soda-cup', 'salt-shaker'], islands.right),
  ...lowerRows(['ketchup', 'mustard', 'beans', 'soap', 'eyeball', 'sponge'], islands.left),
];
