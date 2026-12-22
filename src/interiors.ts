import { Batch, rbox, std } from './props3d';
import * as THREE from 'three';
import { model, type Model } from './catalog';
import type { Box } from './district';
import { Dresser, reskin, type Art, type Goods, type Pattern } from './rooms';

export const storey = 3.5;
// Metres from the street-facing plan's back left corner. Breaks between polylines are doors.
const partitions: number[][][] = [
  // 42 Lard Lane
  [[0, 3.5, 2, 3.5], [3.3, 3.5, 3.5, 3.5, 3.5, 0], [7, 0, 7, 3, 7.4, 3], [8.6, 3, 9, 3], [5.5, 8, 5.5, 5.5]],
  // 404 Gravy Court
  [[0, 2.5, 1, 2.5], [2.5, 2.5, 2.5, 0], [5, 0, 5, 4, 5.5, 4], [7, 4, 9, 4], [0, 4, 3, 4, 3, 5], [3, 6.5, 3, 8]],
  // 7 Brine Boulevard
  [[0, 3, 3.5, 3], [5, 0, 5, 3, 5, 3.7], [6.5, 0, 6.5, 3, 7, 3], [8.4, 3, 9, 3]],
  // 9 Sludge Street
  [[0, 3, 1.5, 3], [3, 0, 3, 5, 5.6, 5, 5.6, 4.5], [5.6, 3.2, 5.6, 2.5, 3, 2.5]],
  // 1 Bacon Plaza
  [[0, 4, 3.4, 4, 3.4, 3], [3.4, 1.6, 3.4, 0], [5.6, 0, 5.6, 1.6], [5.6, 3, 5.6, 4, 9, 4], [0, 5.5, 2.5, 5.5, 2.5, 6], [2.5, 7.3, 2.5, 8]],
  // Mercy General
  [[0, 3, 2, 3], [3.5, 3, 4, 3, 4, 0], [7.5, 0, 7.5, 3], [0, 3.8, 1, 3.8], [7, 8, 7, 5.5]],
  // Union Print
  [[0, 3, 1.5, 3], [3, 3, 3, 0], [7, 8, 7, 4.5]],
  // Your flat · G
  [[0, 4, 1.5, 4], [3, 4, 3, 0], [7.8, 0, 7.8, 4]],
  // Your flat · 2
  [[0, 4, 3, 4], [4.5, 4, 4.5, 0], [7, 0, 7, 3, 6.5, 3], [5, 3, 4.5, 3], [7.8, 0, 7.8, 4]],
  // Bacon Tower · G
  [[5.5, 0, 5.5, 2]],
  // Bacon Tower · 2
  [[0, 3, 1.5, 3], [3, 3, 3, 0]],
  // Bacon Tower · 3
  [[0, 3, 2.5, 3], [4, 3, 4, 0], [7, 0, 7, 3, 6, 3]],
  // Bacon Tower · 4
  [[5.5, 0, 5.5, 4], [5.5, 5.5, 5.5, 8], [7, 8, 7, 5.55, 8, 5.55], [9.5, 5.55, 11, 5.55]],
  // Bacon Tower · 5
  [[6, 3, 7.8, 3]],
];

// model, center x/z, width, height, depth, optional quarter turns and base elevation
type Fixture = [Model, number, number, number, number, number, number?, number?];
const bath: Fixture = ['toilet', 1, 1, .7, .96, .85];
const furniture: Fixture[][] = [
  [
    ['bedDouble', 1.65, 1.5, 2.2, 1.05, 2.3], ['kitchenSink', 5.2, .8, 2.2, 1, .85],
    ['toilet', 8, .9, .7, 1, .85], ['bathroomSink', 8.3, 2.1, .65, .9, .65, -1],
    ['loungeSofa', .99, 6, 1.1, 1.2, 2.4, 1], ['desk', 7.25, 6.5, 2.5, 1, 1, 2],
    ['books', 7.8, 6.5, .55, .28, .4, 0, 1], ['tableRound', 5.3, 3.6, 1.45, .9, 1.45],
    ['lampRoundFloor', 1, 4.35, .58, 1.94, .58],
    ['tableCoffee', 2.6, 6.07, .88, .53, 1.55, 1], ['bathroomMirror', 8.62, 2.1, .08, .88, .7, -1, 1.13],
    ['mug', 5.48, 3.63, .28, .26, .27, 0, .9],
  ],
  [
    bath, ['bathroomSink', 1.9, .8, .65, .9, .7], ['bedSingle', 6.93, 1.7, 1.42, 1, 2.6],
    ['kitchenStoveElectric', 3.7, .82, 1.3, 1, .92], ['loungeDesignSofa', 7.35, 6.5, 2.55, 1.15, 1, 2],
    ['desk', 1.1, 6, 1.1, 1, 2.5, 1], ['computerScreen', 1, 6, .35, .67, .9, 1, 1],
    ['cardboardBoxClosed', 2.2, 7.1, .8, .68, .75], ['bookcaseOpen', 8.25, 2.93, .7, 2.35, 1.4, -1],
  ],
  [
    ['bedDouble', 2, 1.45, 2.5, 1.1, 2.1], ['toilet', 7.08, .9, .67, 1, .9],
    ['shower', 8.11, 1, .95, 2.2, 1], ['kitchenSink', .95, 4.8, 1, 1, 1.6, 1],
    ['kitchenCabinet', .95, 6.45, 1, 1, 1.7, 1], ['table', 3.7, 4.5, 1.4, .9, 1],
    ['frying-pan', .96, 6.64, .62, .18, .92, 0, 1],
    ['cooking-spatula', .86, 5.93, .26, .12, .48, 0, 1],
    ['loungeSofa', 7.3, 5.25, 2.3, 1.1, 1, 2], ['bench', 7.2, 7.1, 2, .55, .64],
    ['radio', 7.3, 7.1, .65, .43, .32, 2, .55],
  ],
  [
    ['bedSingle', 1.95, 1.5, 1.42, 1, 2.2], ['toilet', 3.7, 3.4, .75, .95, .9],
    ['bathroomSink', 4.4, 4.6, .8, .91, .6, 2], ['kitchenSink', 6, .75, 3.8, 1, .8],
    ['loungeSofa', 1.65, 6.6, 2.4, 1.1, 1, 2], ['desk', .87, 4.4, .85, 1, 1.78, 1],
    ...[3, 4.6, 6.35].map((z, j): Fixture => ['pottedPlant', 7.95, z, 1.1, 1.3 + j * .45, 1.1]),
  ],
  [
    ['bedDouble', 1.63, 1.9, 2.22, 1.15, 2.8], ['desk', 7.44, 1, 2.18, 1, 1],
    ['lampRoundTable', 8, 1, .5, .7, .5, 0, 1], ['bookcaseOpen', 8.25, 2.95, .7, 2.4, 1.75, -1],
    ['toilet', .96, 6.9, .9, 1, .88, 2], ['kitchenBar', 7.2, 6.6, 2.55, 1.15, .95, 2],
    ['coatRackStanding', 3.1, 6.9, .7, 2, .7],
  ],
  [
    ['bedSingle', 5.65, 1.4, 1.55, .95, 2.05], ['bedSingle', 9.2, 1.4, 1.55, .95, 2.05],
    ['table', 1.45, 1.6, 1.25, .92, 2.2], ['sideTableDrawers', 3.1, .85, 1.12, .9, .85], ['computerScreen', 3.1, .85, 1, 1.2, .4, 0, .9],
    ['desk', 2, 5.4, 3, 1.05, .96], ['benchCushion', 9, 5.22, 2.7, .9, .78],
    ['benchCushion', 9, 6.9, 2.7, .9, .78], ['pottedPlant', 6.42, 6.95, .65, 1.6, .65],
  ],
  [
    ['bookcaseClosedWide', 1.55, .8, 2.35, 2.3, .85], ['cardboardBoxClosed', .8, 2, .9, .87, .8],
    ['kitchenCabinet', 6, .83, 4, .95, 1], ['table', 1.54, 5.55, 2.2, .94, 1.2],
    ['books', 1.9, 5.55, .65, .3, .5, 0, .94], ['bookcaseOpen', 9.9, 2.56, 1, 2.4, 3, -1],
    ['desk', 9, 6.45, 2.72, 1, 1],
  ],
  [
    ['washerDryerStacked', .98, 1, 1.1, 2.25, 1.2], ['washer', 2.22, 1, 1.1, 1.13, 1.2],
    ['bookcaseOpen', 5.5, .7, 3, 1.97, .68], ['bench', 9.2, 6.42, 2.2, .63, .82],
    ['pottedPlant', 10, 7.24, .65, 1.8, .65],
  ],
  [
    ['bedDouble', 1.97, 1.84, 2.58, 1.12, 2.88], ['toilet', 5.2, 1, .7, 1, .8],
    ['shower', 6.27, 1, 1.15, 2.3, 1.22], ['kitchenSink', 1, 6, 1, 1, 2.55, 1],
    ['loungeSofaLong', 5.5, 6.4, 3, 1.1, 1, 2], ['desk', 9, 7, 2.4, 1, .92, 2],
    ['laptop', 9, 7, .76, .55, .55, 2, 1], ['lampRoundFloor', 3, 7, .65, 2, .65],
  ],
  [
    ['desk', 3, 3.5, 4, 1.08, 1], ['benchCushion', 9, 6.6, 2.4, 1, .93],
    ['pottedPlant', 1, 6.6, 1, 2, 1], ['bookcaseClosedWide', 2, .8, 3, 2, .7],
  ],
  [
    ['bookcaseOpen', 1.44, .75, 2, 2.3, .74], ['kitchenCabinet', 5.5, 2.4, 3, 1, .85],
    ['desk', 3, 4.9, 5, 1.1, .9], ['bench', 8.5, 6.45, 3, .65, .9],
  ],
  [
    ['bedDouble', 1.8, 1.43, 2.2, 1.14, 2.08], ['toilet', 4.8, 1, .8, 1, .8],
    ['shower', 6.2, 1.1, 1.2, 2.3, 1.35], ['kitchenStove', .95, 5.03, 1, 1, 1.55, 1], ['kitchenFridgeSmall', .95, 6.55, 1, 1.32, 1.24, 1],
    ['table', 5.5, 5.75, 3, .89, 1.5], ['loungeSofa', 9.67, 6.48, 1, 1.1, 2.1, -1],
  ],
  [
    ['table', 2.75, 4, 2.25, .91, 4.1, 1], ['televisionVintage', 2.75, .77, 2.6, 1.9, .84],
    ['bookcaseOpen', 9, 7, 2.8, 2.45, .8, 2],
    ...[1, 4.5].flatMap(x => [2.65, 4, 5.35].map((z): Fixture => ['chairDesk', x, z, .8, 1.23, .8, x === 1 ? 1 : -1])),
  ],
  [
    ['desk', 4, 1.4, 4, 1.03, 1.1], ['lampRoundTable', 2.6, 1.4, .52, .78, .52, 0, 1.03],
    ['loungeSofa', 1, 4.6, 1, 1.15, 3, 1], ['loungeChairRelax', 9.86, 6.48, 1.2, 1.15, 1.38, -1],
  ],
];


// One look per floor plan, in the same order as the partitions.
type Look = {
  wall: Pattern; color: number; ink: number; low: number;
  floor: Pattern; ground: number; groundInk: number; rug: number; curtain?: number;
  // Wall side, distance along it, subject and caption. 'left' is the u = 0 wall.
  art: ['back' | 'left' | 'right', number, Art, string][];
  shelves?: ['back' | 'left' | 'right', number, number, Goods, number][];
  rugs?: [number, number, number, number][];
  plants?: [number, number][];
};
const looks: Look[] = [
  { wall: 'stripe', color: 0xf1dfb4, ink: 0xe0c07c, low: 0x7a4a34, floor: 'planks', ground: 0xa8703f, groundInk: 0, rug: 0x8a3a3a,
    art: [['left', 6, 'hill', 'GRAMPS HILL'], ['back', 1.65, 'pig', 'LANDLORD'], ['right', 5, 'sun', 'PAID OFF?']],
    shelves: [['back', 5.2, 1.8, 'jars', 2], ['right', 6.6, 1.9, 'books', 1.6]], rugs: [[2.6, 5.9, 2.4, 2.4], [5.3, 3.6, 2.4, 2]], plants: [[.75, 7.2]] },
  { wall: 'dots', color: 0xbcd9e4, ink: 0xffffff, low: 0x3f6b86, floor: 'planks', ground: 0xc79a66, groundInk: 0, rug: 0x315b8a,
    art: [['back', 6.9, 'eye', 'SLEEP WELL'], ['left', 6, 'chart', 'RENT VS ME'], ['right', 6.5, 'sock', 'THE OTHER ONE'], ['left', 1.6, 'fish', 'ROOMMATE']],
    shelves: [['back', 3.7, 1.9, 'jars', 1.6]], rugs: [[5.6, 6, 2.4, 2]], plants: [[8.3, 7.2]] },
  { wall: 'damask', color: 0xd9a99a, ink: 0xc98a7e, low: 0x6e3b45, floor: 'planks', ground: 0x8c5a36, groundInk: 0, rug: 0x2f6b62,
    art: [['back', 2, 'fish', 'BRINE TIME'], ['right', 5.2, 'sun', 'LOW TIDE'], ['back', 4.25, 'hill', 'INLAND']],
    shelves: [['left', 5.6, 2, 'jars', 2.4]], rugs: [[5.6, 5.4, 2.6, 2.4]], plants: [[4.6, 7.2], [.8, 3.5]] },
  { wall: 'stripe', color: 0xb9cf9c, ink: 0xa3bd84, low: 0x4f6638, floor: 'planks', ground: 0x9a6a42, groundInk: 0, rug: 0x6b4a8a,
    art: [['back', 1.9, 'eye', 'IT SEES'], ['left', 6.6, 'sun', 'MOSS DAWN'], ['right', 1.6, 'loaf', 'COMPOST']],
    shelves: [['back', 6, 1.9, 'jars', 3]], rugs: [[2.2, 5.6, 2.6, 2]], plants: [[8.2, 1.7], [4.4, 7.2]] },
  { wall: 'damask', color: 0x6f2a3a, ink: 0x9a4a52, low: 0x3a2420, floor: 'checker', ground: 0xf0e6cc, groundInk: 0x2b2b33, rug: 0x6e1f2c,
    art: [['back', 1.6, 'pig', 'ME, THINNER'], ['left', 4.6, 'chart', 'MY MONEY'], ['right', 5.3, 'loaf', 'GOLD BUN']],
    rugs: [[4.6, 5.2, 3.4, 2.6]], plants: [[.8, 4.4], [8.2, 5.2]] },
  { wall: 'plaster', color: 0xd8eae4, ink: 0, low: 0x3f8a82, floor: 'checker', ground: 0xe9f0ee, groundInk: 0xb5ccc8, rug: 0x3f8a82, curtain: 0x7ab8ae,
    art: [['left', 5.4, 'eye', 'EYE CHART'], ['back', 1.5, 'chart', 'BILLING'], ['right', 6.1, 'hill', 'GET WELL-ISH']],
    shelves: [['back', 7.4, 1.9, 'jars', 1.5], ['left', 2, 2, 'bottles', 1.8]], plants: [[10.3, 3.8], [.75, 7.2]] },
  { wall: 'panel', color: 0x4f7a68, ink: 0, low: 0x2f4f45, floor: 'planks', ground: 0x6e5a48, groundInk: 0, rug: 0x8a5a2a, curtain: 0xc9a24a,
    art: [['left', 6.2, 'chart', 'CIRCULATION'], ['back', 3.7, 'pig', 'CENSORED'], ['right', 6.4, 'fish', 'PAGE SIX']],
    shelves: [['left', 3.8, 1.3, 'boxes', 2.4], ['back', 8.6, 1.8, 'books', 2]], plants: [[.75, 7.2]] },
  { wall: 'subway', color: 0xcfe6ea, ink: 0x6c98a2, low: 0x35606c, floor: 'hex', ground: 0xd8d2c4, groundInk: 0x8a8274, rug: 0x35606c, curtain: 0xf2e5c4,
    art: [['left', 4, 'sock', 'LOST: ONE'], ['right', 4, 'chart', 'LOAD SIZES']],
    shelves: [['back', 3.9, 1.6, 'towels', 2], ['back', 7.6, 1.6, 'bottles', 2.4]], rugs: [[5.5, 5.4, 3, 2]], plants: [[.8, 7.2]] },
  { wall: 'stripe', color: 0xf2d9b0, ink: 0xe8b98a, low: 0x8a4a34, floor: 'planks', ground: 0xb8813f, groundInk: 0, rug: 0x2f5f7a, curtain: 0xd9744a,
    art: [['back', 2, 'sun', 'MY FIRST SUNSET'], ['left', 3.6, 'loaf', 'DINNER'], ['right', 5.2, 'hill', 'SOMEDAY']],
    shelves: [['back', 8.4, 1.8, 'books', 2.2]], rugs: [[5.5, 4.8, 3.6, 2.4]], plants: [[10.3, 3.2], [.75, 7.3]] },
  { wall: 'panel', color: 0x3d3a52, ink: 0, low: 0x25232f, floor: 'checker', ground: 0xd9d2c2, groundInk: 0x34313f, rug: 0x5a2030, curtain: 0x8a2038,
    art: [['left', 2.2, 'chart', 'GROWTH'], ['left', 5.4, 'pig', 'OUR VALUES'], ['back', 5.3, 'pig', 'ALSO VALUES']],
    rugs: [[5.4, 5.6, 3, 3]], plants: [[10.3, 4.6], [.8, 4.4]] },
  { wall: 'plaster', color: 0xc9c4b4, ink: 0, low: 0x55606c, floor: 'carpet', ground: 0x66707c, groundInk: 0, rug: 0x49525e, curtain: 0x55606c,
    art: [['left', 3.2, 'chart', 'DENIALS'], ['right', 6.6, 'hill', 'HANG ON']],
    shelves: [['left', 5.6, 1.5, 'boxes', 2.4], ['back', 4.6, 1.9, 'boxes', 2.6]], plants: [[.8, 7.2]] },
  { wall: 'stripe', color: 0xbfd0dc, ink: 0xa8bccc, low: 0x3c5066, floor: 'planks', ground: 0x8f7a62, groundInk: 0, rug: 0x7a3a5a, curtain: 0x7a3a5a,
    art: [['back', 1.8, 'hill', 'A WINDOW'], ['right', 6.4, 'eye', 'LEASE'], ['left', 3, 'sun', 'WEEKEND']],
    shelves: [['back', 3.5, 1.9, 'jars', 1.2]], rugs: [[8.2, 6.2, 2.4, 2]], plants: [[.8, 3.6]] },
  { wall: 'panel', color: 0x7a4a2e, ink: 0, low: 0x4a2c1c, floor: 'carpet', ground: 0x5e2634, groundInk: 0, rug: 0x3c1822, curtain: 0x24384a,
    art: [['left', 2.2, 'chart', 'Q4: MORE'], ['left', 5.6, 'chart', 'Q5: MOST'], ['right', 3, 'pig', 'CHAIRMAN']],
    shelves: [['back', 6.6, 1.9, 'books', 2]], plants: [[.8, 7.2], [10.3, 3.4]] },
  { wall: 'damask', color: 0x2f3b44, ink: 0x47565f, low: 0x3c2418, floor: 'checker', ground: 0xe8ddc2, groundInk: 0x201c22, rug: 0x7a1f2c, curtain: 0xb08a2e,
    art: [['left', 2, 'pig', 'AT BIRTH'], ['left', 6.4, 'pig', 'AT LUNCH'], ['right', 6.4, 'pig', 'FOREVER']],
    shelves: [['back', 6.9, 1.6, 'books', 1.4], ['back', 1.1, 1.6, 'jars', 1.4]], plants: [[.8, 7.2], [10.3, 7.2]] },
];

export type Landing = { x: number; y: number; z: number };
type Sign = (x: number, y: number, z: number, width: number, reverse?: boolean) =>
  (caption: string, color?: string) => void;

export function furnish(scene: THREE.Group, box: Box, board: Sign, routes: Map<string, Landing>,
  i: number, cx: number, cz: number, s: number, width: number, levels: number) {
  const x = (n: number) => cx + s * (n - width / 2);
  const z = (n: number) => cz + s * (n - 4);
  const first = i < 5 ? i : i === 9 ? 7 : i === 8 ? 9 : i - 1;
  const colors = [0xeed9b2, 0xb7d2dc, 0xe9c1ae, 0xc3d7ac, 0xf1dfb8, 0xcbeced, 0xddd4bb,
    0xd4c0ac, 0xf3dbbe, 0xb1bdcb, 0xc9d2c8, 0xdabfac, 0xbdb9b2, 0xe0c896];
  const room = new Dresser();
  const inner = width / 2 - .3;
  const facing = s > 0 ? 0 : Math.PI;
  const east = s * Math.PI / 2;
  // Flatbed press: iron side frames, inked rollers with drive gears, a paper web and a fresh stack.
  function press(px: number, pz: number) {
    const iron = std(0x1f4a48, .4, .55), dark = std(0x14191c, .5, .4), steel = std(0xc9ced4, .2, .9);
    const paper = std(0xf4efe0, .85), brass = std(0xd4a62a, .3, .85);
    const roll = (radius: number, length: number) => new THREE.CylinderGeometry(radius, radius, length, 28);
    room.block(px, .3, pz, 1.9, .4, 2.9, 0x173634, 0, .06, .4, .5);
    for (const side of [-1, 1]) {
      room.add(rbox(.14, 1.25, 2.8, .06), iron, px + side * .93, 1.1, pz);
      for (const dz of [-.91, 0, .91]) {
        room.add(roll(.3, .1), brass, px + side * 1.03, 1.62, pz + dz, 0, 0, Math.PI / 2);
        room.add(roll(.09, .14), dark, px + side * 1.04, 1.62, pz + dz, 0, 0, Math.PI / 2);
        for (let k = 0; k < 14; k++) {
          const a = k * Math.PI / 7;
          room.add(rbox(.08, .09, .07, .01), brass, px + side * 1.03, 1.62 + Math.cos(a) * .32, pz + dz + Math.sin(a) * .32, a);
        }
      }
    }
    for (const [n, dz] of [-.91, 0, .91].entries()) {
      room.add(roll(.36, 1.72), n === 1 ? paper : steel, px, 1.62, pz + dz, 0, 0, Math.PI / 2);
      room.add(roll(.2, 1.72), dark, px, 1.0, pz + dz, 0, 0, Math.PI / 2);
      room.add(roll(.06, 2.06), steel, px, 1.62, pz + dz, 0, 0, Math.PI / 2);
    }
    room.add(rbox(1.3, .015, 1.9, .004), paper, px, 1.99, pz);
    for (let k = 0; k < 9; k++) room.add(rbox(1.04 - (k % 3) * .12, .004, .06, .001), dark, px, 2.002, pz - .7 + k * .17);
    for (let k = 0; k < 14; k++)
      room.add(rbox(.9, .028, .62, .004), paper, px, .52 + k * .03, pz + 1.78, 0, Math.sin(k * 7) * .09);
  }
  // Finishes, curtains, pictures and soft furnishings for one floor.
  function decorate(look: Look, level: number, base: number) {
    const top = base + (levels === 1 ? 4.8 : level === levels - 1 ? 3.29 : 3.39);
    const panel = (x0: number, z0: number, yaw: number, w: number, y0: number, y1: number) => {
      const split = base + 1.15;
      room.wall('panel', look.low, undefined, x0, z0, yaw, w, y0, Math.min(y1, split));
      room.wall(look.wall, look.color, look.ink, x0, z0, yaw, w, Math.max(y0, split), y1);
      if (y0 < split && y1 > split) room.rail(x0, split, z0, yaw, w, 0xf4e8cc, .08, .03);
      if (y0 - base < .2) room.rail(x0, base + .17, z0, yaw, w, 0x3b2a22, .14, .025);
      if (y1 === top) room.rail(x0, top - .07, z0, yaw, w, 0xf4e8cc, .12, .04);
    };
    panel(cx, z(.305), facing, inner * 2, base, top);
    for (const side of [-1, 1])
      panel(cx + side * (inner - .005), cz, -side * Math.PI / 2, 7.4, base, top);
    // The front wall is built around the doorway and, outside the houses, around two windows.
    const front = z(7.695), back = facing + Math.PI;
    for (const side of [-1, 1]) {
      if (i < 5) {
        panel(cx + side * (.9 + (inner - .9) / 2), front, back, inner - .9, base, top);
        continue;
      }
      panel(cx + side * 1.5, front, back, 1.2, base, top);
      panel(cx + side * (4.7 + (inner - 4.7) / 2), front, back, inner - 4.7, base, top);
      const window = base + 1.6, wx = cx + side * 3.4;
      panel(wx, front, back, 2.6, base, window - .9);
      panel(wx, front, back, 2.6, window + .9, top);
      room.curtains(wx, front, back, 2.6, window - .98, window + .98, look.curtain!);
    }
    panel(cx, front, back, 1.8, base + (level ? 0 : 2.8), top);

    // Floors and ceilings follow the slab split around the stair shaft.
    const shaft = levels > 1;
    const slabs = (y: number, above: boolean, open: boolean, pattern: Pattern, color: number, ink: number) => {
      const spans = open ? [[.3, 7.8, .3, 7.7], [7.8, width - .3, 4, 7.7]] : [[.3, width - .3, .3, 7.7]];
      for (const [u0, u1, v0, v1] of spans)
        room.floor(pattern, color, ink || undefined, x(u0), x(u1), z(v0), z(v1), y, above);
    };
    slabs(base + .103, false, shaft && level > 0, look.floor, look.ground, look.groundInk);
    slabs(top - .002, true, shaft && level < levels - 1, 'ceiling', 0xf3ecdc, 0);

    const spot = (wall: 'back' | 'left' | 'right', along: number) =>
      wall === 'back' ? [x(along), z(.31), facing] as const
        : wall === 'left' ? [x(.31), z(along), east] as const : [x(width - .31), z(along), -east] as const;
    for (const [wall, along, kind, caption] of look.art) {
      const [px, pz, yaw] = spot(wall, along);
      room.frame(kind, caption, px, base + 2.35, pz, yaw, .9, 1);
    }
    for (const [wall, along, y, goods, w] of look.shelves ?? []) {
      const [px, pz, yaw] = spot(wall, along);
      room.shelf(goods, px, pz, yaw, w, goods === 'boxes' ? [base + y, base + y + .65] : [base + y, base + y + .52]);
    }
    for (const [u, v, w, d] of look.rugs ?? []) room.rug(x(u), z(v), base + .1, w, d, look.rug, 0xe8cf9c);
    for (const [u, v] of look.plants ?? []) {
      room.plant(x(u), z(v), base + .1, 1.15);
      box('district-' + i + '-' + level + '-plant-' + u + '-' + v, 'Potted plant', x(u), base + .5, z(v), .5, .8, .5, 0x3f8a48).visible = false;
    }
  }
  for (let level = 0; level < levels; level++) {
    const index = first + level;
    const base = level * storey;
    const height = levels > 1 ? storey : 4.9;
    const look = looks[index];
    let serial = 0;
    const id = () => 'district-' + i + '-' + level + '-fit-' + serial++;
    function place(name: Model, u: number, v: number, w: number, h: number, d: number,
      turns = 0, bottom = 0, solid = true) {
      const obj = model(name, w, h, d, turns + (s < 0 ? 2 : 0));
      obj.position.set(x(u), base + .1 + bottom + h / 2, z(v));
      scene.add(obj);
      if (solid) {
        const desk = index === 8 ? name === 'bedDouble' :
          index !== 7 && level === 0 && (name === 'desk' || (i === 2 && name === 'table'));
        box(desk ? 'suite-desk' : id(), name === 'bedDouble' ? 'Bed' : 'Furniture',
          obj.position.x, obj.position.y, obj.position.z, w, h, d, colors[index]).visible = false;
      }
    }
    if (!level) {
      box('district-' + i + '-floor-0', 'Ground floor', cx, 0, cz, width - .6, .2, 7.4, colors[index]).visible = false;
    }
    if (level) {
      // Split the slab around the 2.9 m wide stair shaft.
      const color = index === 13 ? 0x674245 : index === 8 ? 0xb78759 : 0x697984;
      const floor = 'district-' + i + '-floor-' + level;
      box(floor, 'Floor ' + (level + 1), x(4.05), base, cz, 7.5, .2, 7.4, color);
      box(floor + '-landing', 'Landing', x(9.25), base, z(5.85), 2.9, .2, 3.7, color);
    }
    for (const line of partitions[index]) {
      for (let j = 2; j < line.length; j += 2) {
        const [a, b, c, d] = line.slice(j - 2, j + 2);
        const w = Math.abs(c - a), depth = Math.abs(d - b);
        const u = x((a + c) / 2), v = z((b + d) / 2);
        reskin(box(id(), 'Partition', u, base + height / 2, v, w || .14, height, depth || .14, colors[index]),
          look.wall, look.color, look.ink);
        reskin(box(id(), 'Wainscot', u, base + .57, v, w || .18, 1, depth || .18, look.low), 'panel', look.low);
      }
    }
    decorate(look, level, base);
    for (const fixture of furniture[index]) place(...fixture);
    const ceiling = height - (levels > 1 && level === levels - 1 ? .2 : .1);
    const lights = index === 4 ? [1.65, 7.35] : [width * .26, width * .74];
    for (const u of lights)
      place('lampSquareCeiling', u, index === 4 ? 4.77 : index === 12 ? 4.65 : 5.65,
        1.05, .2, 1.05, 0, ceiling - .3, false);
    room.rug(x(width / 2), z(6.9), base + .1, 1.7, 1.2, look.rug, 0xe8cf9c);
    if (index < 5) {
      place('ceilingFan', index === 0 ? 5.2 : width / 2, index === 0 ? 3.8 : index === 3 ? 6.24 : 5.5, 2.05, .6, 2.05, 0, ceiling - .7, false);
      for (const direction of [-1, 1])
        place('lampWall', width / 2 + direction * (index === 1 ? 2 : 1.47), 7.56, .38, .56, .28, 2, 2.6, false);
    }
    if (index === 5) {
      // Ceiling tracks, curtains and wall lights distinguish the two treatment bays.
      for (const u of [5.7, 9.18]) {
        box(id(), 'Curtain track', x(u), 3.06, z(3), 3.28, .09, .12, 0x456479);
        for (let j = 0; j < 5; j++)
          box(id(), 'Curtain', x(u - 1.46 + j * .18), 1.69, z(3 + j % 2 * .09),
            .19, 2.7, .12, j % 2 ? 0x80b9ae : 0x9bcfc3);
        board(x(u), 2.44, z(.34), 1.85)(u < 6 ? 'Bay 01' : 'Bay 02');
      }
    }
    if (index === 7) {
      // Bicycle storage along the lobby wall.
      for (const u of [1.32, 3.04]) {
        const wheel = new THREE.Mesh(new THREE.TorusGeometry(.45, .065, 8, 24),
          new THREE.MeshStandardMaterial({ color: 0x282f34 }));
        wheel.position.set(x(u), .63, z(6.6));
        scene.add(wheel);
      }
      const frame = new THREE.MeshStandardMaterial({ color: 0xc04934, metalness: .48 });
      for (const [a, b, c, d] of [[1.32, .63, 1.85, 1.36], [1.32, .63, 2.1, .63],
        [2.1, .63, 1.78, 1.55], [1.85, 1.36, 2.78, 1.36], [2.1, .63, 2.78, 1.36],
        [3.04, .63, 2.68, 1.69], [1.6, 1.58, 1.97, 1.58], [2.68, 1.69, 3, 1.69]]) {
        const tube = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(c - a, d - b), .085, .08), frame);
        tube.position.set(x((a + c) / 2), (b + d) / 2, z(6.6));
        tube.rotation.z = Math.atan2(d - b, c - a);
        scene.add(tube);
      }
      box(id(), 'Bicycle', x(2.2), .91, z(6.6), 2.7, 1.65, .42, colors[index]).visible = false;
    }
    if (index === 6) {
      box(id(), 'Rotary press', x(5), 1, z(4.2), 2, 1.9, 3, 0x224e4d).visible = false;
      press(x(5), z(4.2));
    }
    if (index === 5) {
      // Drip stands and a waiting bench give the ward something to do besides beds.
      for (const u of [4.55, 10.25]) {
        room.add(new THREE.CylinderGeometry(.025, .025, 1.9, 8), std(0xc9ced4, .2, .9), x(u), 1.05, z(1.1));
        room.add(new THREE.CylinderGeometry(.22, .24, .05, 14), std(0x4a5258, .4, .7), x(u), .13, z(1.1));
        room.block(x(u), 1.78, z(1.1), .22, .3, .08, 0xbfe6f2, 0, .04, .15);
      }
    }
    if (index === 9) {
      board(x(2.1), 2.56, z(.38), 3.42)('Bacon Holdings');
      board(x(2.1), 1.52, z(1.22), 2.94)('2 Claims   3 Flats   4 Board   5 CEO');
    }
    if (index === 9) box(id(), 'Security gate', x(1.48), .65, z(5), .7, 1.3, 2, 0x394659);
    if (index === 13) {
      board(x(4), base + 2.46, z(.4), 4.1)('Gregory Bacon', '#543029');
      room.rug(x(5.32), z(4.18), base + .1, 5.2, 3.6, look.rug, 0xd4a62a);
    }
    if (index === 10) for (const u of [4.5, 5.5, 6.5]) place('computerScreen', u, 2.4, .82, .76, .36, 0, 1);
    if (levels === 1) continue;

    const tower = i === 8;
    if (tower) {
      box(id(), 'Stair wall', x(7.8), base + 1.75, z(2.15), .12, storey, 3.7, colors[index]);
      const key = 'travel-lift-' + level;
      const dest = level ? 0 : levels - 1;
      const label = level ? 'Lift to lobby' : 'Lift to L5';
      box(key, label, x(7.13), base + 1.42, z(3.88), 1.2, 2.58, .26, 0x405063);
      board(x(7.13), base + 2.2, z(4.03), 1.16)(label);
      routes.set(key, { x: x(6.1), y: dest * storey, z: z(4.25) });
    }
    board(x(9.25), base + 2.59, z(.34), 2.58)(
      (level ? 'L' + (level + 1) : 'G') + '  /  ' +
      (tower ? ['Reception', 'Claims', 'Apartments', 'Boardroom', 'Executive'][level] : level ? 'Home' : 'Laundry'),
    );
    // The central spine prevents cutting across between flights at different heights.
    box(id(), 'Stair spine', x(9.25), base + 1.75, z(2.79), .12, storey, 2.42, 0x405063);
    if (!level || level === levels - 1) {
      box(id(), 'Guard rail', x(level ? 8.53 : 9.97), base + .64, z(4), 1.42, 1.1, .1, 0x405063);
    }
    if (level === levels - 1) continue;
    const rise = storey / 2, run = 2.48;
    box(id(), 'Half landing', x(9.25), base + rise, z(.91), 2.9, .2, 1.22, 0x916547);
    const stairs = new Batch();
    const tread = new THREE.BoxGeometry();
    const wood = std(0xad7650), brass = std(0xffcc79, .38, .42);
    for (const side of [-1, 1]) {
      const u = side < 0 ? 8.53 : 9.97;
      const foot = base + .1 + (side < 0 ? 0 : rise);
      const start = side < 0 ? 4 : 1.52;
      // A sloped collision surface avoids camera jolts at each tread.
      const angle = -side * Math.atan2(rise, run);
      const ramp = box(id(), 'Stairs', x(u), foot + rise / 2 - .06 / Math.cos(angle),
        z(2.76), 1.42, .12, Math.hypot(run, rise) + .1, 0x865636);
      ramp.rotation.x = angle;
      ramp.visible = false;
      const count = 10;
      for (let j = 0; j < count; j++) {
        const v = start + side * run * (j + .5) / count;
        const y = foot + rise * (j + 1) / count;
        stairs.add(tread, wood, x(u), y - .12, z(v), 0, 0, 0, 1.42, .24, run / count);
        stairs.add(tread, brass, x(u), y + .003, z(v - side * .095), 0, 0, 0, 1.42, .012, .04);
      }
      const railX = x(9.25 + side * .13);
      stairs.beam([railX, foot + .96, z(start)], [railX, foot + .96 + rise, z(start + side * run)], .075, brass, true);
    }
    scene.add(stairs.build());
  }
  scene.add(room.build());
}
