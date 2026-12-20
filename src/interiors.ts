import { Batch, std } from './props3d';
import * as THREE from 'three';
import { model, type Model } from './catalog';
import type { Box } from './district';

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
  for (let level = 0; level < levels; level++) {
    const index = first + level;
    const base = level * storey;
    const height = levels > 1 ? storey : 4.9;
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
        box(id(), 'Partition', u, base + height / 2, v, w || .14, height, depth || .14, colors[index]);
        box(id(), 'Wainscot', u, base + .57, v, w || .18, 1, depth || .18, i === 6 ? 0x468f94 : 0x695043);
      }
    }
    for (const fixture of furniture[index]) place(...fixture);
    const ceiling = height - (levels > 1 && level === levels - 1 ? .2 : .1);
    const lights = index === 4 ? [1.65, 7.35] : [width * .26, width * .74];
    for (const u of lights)
      place('lampSquareCeiling', u, index === 4 ? 4.77 : index === 12 ? 4.65 : 5.65,
        1.05, .2, 1.05, 0, ceiling - .3, false);
    place('rugRectangle', width / 2, 6.7, 1.7, .025, 1.7, 0, .01, false);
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
      box(id(), 'Rotary press', x(5), 1, z(4.2), 2, 1.9, 3, 0x224e4d);
      for (const v of [3.25, 4.16, 5.07]) {
        const roller = new THREE.Mesh(new THREE.CylinderGeometry(.42, .42, 1.85, 24),
          new THREE.MeshStandardMaterial({ color: 0xc4bab0, metalness: .48 }));
        roller.rotation.z = Math.PI / 2;
        roller.position.set(x(5), 1.96, z(v));
        scene.add(roller);
      }
    }
    if (index === 9) {
      board(x(2.1), 2.56, z(.38), 3.42)('Bacon Holdings');
      board(x(2.1), 1.52, z(1.22), 2.94)('2 Claims   3 Flats   4 Board   5 CEO');
    }
    if (index === 9) box(id(), 'Security gate', x(1.48), .65, z(5), .7, 1.3, 2, 0x394659);
    if (index === 13) {
      board(x(4), 2.46, z(.4), 4.1)('Gregory Bacon', '#543029');
      place('rugRectangle', 5.32, 4.18, 5.2, .025, 3.6, 0, .018, false);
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
}
