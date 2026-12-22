import * as THREE from 'three';
import { Batch, cyl, std } from './props3d';
import { nightGlow } from './glow';

const cube = new THREE.BoxGeometry();
const iron = std(0x263645, .42, .55);
const stone = std(0xf0dcba);
const brass = std(0xc38c40, .32, .62);
const lantern = std(0xffdfae, .5, 0, 0xffab45, 1.25);
const neon = std(0xff7060, .42, 0, 0xff3820, 1.55);

// Keep street details above the door clearance or flush against the existing shells.
export function streetFront(scene: THREE.Scene, x: number, z: number, side: number,
  width: number, height: number, style: number) {
  const b = new Batch();
  const edge = width / 2 - .23;
  const accent = std([0x864432, 0x25445d, 0x9a3c53, 0x336449, 0x62344b, 0x317569,
    0xb64238, 0x26584e, 0x222836, 0xbc3933, 0x9e602b, 0x2d6875, 0x417c7d, 0x80587a][style]);
  const beam = (u: number, y: number, v: number, w: number, h: number, d: number, m = stone) =>
    b.add(cube, m, u, y, v, 0, 0, 0, w, h, d);
  for (const sign of [-1, 1]) {
    beam(sign * edge, height / 2, .08, .31, height, .29, accent);
    beam(sign * edge, .42, .15, .45, .84, .43, iron);
    beam(sign * 1.22, 2.34, .27, .23, .6, .25, style === 9 ? neon : lantern);
    for (const y of [2, 2.68]) beam(sign * 1.22, y, .27, .32, .09, .33, iron);
  }
  if (style < 5) {
    // Craftsman porch, industrial shed, scalloped bay, garden trellis, formal portico.
    if (style === 0) {
      for (const u of [-2, 2]) {
        beam(u, 1.57, .96, .18, 3.14, .18, accent);
        b.beam([u, 2.45, .96], [u * .68, 3.05, .96], .13, stone);
      }
      beam(0, 3.02, .62, 4.65, .18, 1.62, accent);
    } else if (style === 1) {
      for (let j = 0; j < 11; j++) beam(-4 + .31 * j, 4.4, .18, .16, .6, .34, iron);
      for (const y of [3.99, 4.81]) beam(-2.45, y, .22, 3.44, .09, .35, brass);
    } else if (style === 2) {
      for (const u of [-2.7, 2.7]) for (let j = -4; j <= 4; j++)
        b.add(cyl(.17, .17, .88, 10), j % 2 ? stone : accent, u + j * .32, 3.05, .45, 1.88);
    } else if (style === 3) {
      for (const u of [-3.9, 3.9]) beam(u, 1.63, 1, .14, 3.26, .14, accent);
      beam(0, 3.1, 1, 8.3, .15, .16, accent);
      for (let j = -8; j <= 8; j++) beam(j * .5, 3.25, .6, .1, .16, 1.65, accent);
    } else {
      for (const u of [-3.9, -1.6, 1.6, 3.9]) {
        b.add(cyl(.14, .21, 3), stone, u, 1.5, .76);
        beam(u, 2.93, .76, .52, .22, .52, brass);
      }
      beam(0, 3.08, .77, 8.65, .15, .85, stone);
    }
  } else {
    for (const sign of [-1, 1]) {
      const u = sign * (width / 2 - .82);
      beam(u, height / 2, .24, .12, height, .15, style === 8 ? brass : accent);
      for (let y = 1.4; y < height; y += 3.5)
        beam(u, y, .36, .075, 1.64, .09, style === 9 || style === 6 ? neon : lantern);
    }
    beam(0, height - .24, .13, width, .2, .48, accent);
    if (style === 8 || style === 5) {
      for (let y = 3.5; y < height; y += 3.5) {
        for (const u of [-3.5, 3.5]) {
          beam(u, y, .38, 3.52, .16, .87, iron);
          for (let j = -5; j <= 5; j++) beam(u + j * .3, y + .42, .73, .045, .84, .045, iron);
          beam(u, y + .85, .73, 3.25, .07, .08, brass);
        }
      }
    }
    if (style === 9) {
      for (const y of [4.43, 4.82]) beam(0, y, .22, width, .09, .2, neon);
      for (let j = -20; j <= 20; j++) beam(j * .53, 3.77, 1.45, .14, .14, .14, lantern);
    }
    if (style === 7 || style === 10) {
      for (const u of [-3, 3])
        for (let k = 0; k < 5; k++) beam(u, height + .15 + k * .2, -.5, 2.3 - k * .26, .19, .45, accent);
    }
    if (style === 6) {
      for (const u of [-3.4, 3.4]) beam(u, 3.26, .84, 3.5, .19, 1.76, accent);
    }
  }
  const front = b.build();
  front.position.set(x, 0, z);
  front.rotation.y = side < 0 ? Math.PI : 0;
  scene.add(front);
}

// Each street shares two draw calls, including the night windows and roof equipment.
export function cityBlocks(scene: THREE.Scene) {
  elevatedLine(scene);
  const masonry = [0x774e48, 0x465964, 0x887460, 0x5b6566, 0x765959, 0x79614b];
  const random = THREE.MathUtils.seededRandom;
  random(3721);
  for (let side = 0; side < 4; side++) {
    const group = new THREE.Group();
    group.rotation.y = side * Math.PI / 2;
    group.position.z = 11;
    const solid: THREE.Matrix4[] = [], lit: THREE.Matrix4[] = [];
    const colors: number[] = [];
    const tints: number[] = [];
    const block = (x: number, y: number, z: number, w: number, h: number, d: number, color?: number) => {
      const matrix = new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z);
      if (color === undefined) {
        lit.push(matrix);
        tints.push([0xffd28a, 0xffb866, 0xfff0c4, 0xbfe0ff][Math.floor(random() * 4)]);
      } else { solid.push(matrix); colors.push(color); }
    };
    for (let row = 0; row < 2; row++) {
      const count = side % 2 ? 3 : 4;
      for (let j = -count; j <= count; j++) {
        const x = j * 13.8 + row * 3;
        const z = -51 - row * 17 - random() * 3;
        // Leave the full portal and its abutments clear on both road axes.
        const worldZ = 11 + (side === 1 ? -x : x);
        if (!row && side % 2 && [-18, 35].some(road => Math.abs(road - worldZ) < 14)) continue;
        const w = 10 + random() * 3;
        const levels = 3 + Math.floor(random() * 6) + row * 6;
        const h = 3 * levels + 1;
        const wall = masonry[Math.floor(random() * masonry.length)];
        const glass = row || j % 3 === 0;
        block(x, h / 2, z - 6, w, h, 12, wall);
        block(x, h, z - 6, w + .45, .53, 12.5, 0x303741);
        block(x - 1, h + 1, z - 6, w * .46, 2, 6, 0x525662);
        if (j % 2) {
          block(x - 1, h + 4.6, z - 6, .15, 6, .15, 0x393e47);
          block(x - 1, h + 7.6, z - 6, .32, .43, .32);
        } else {
          for (const dx of [-1.4, 1.4]) block(x + dx, h + 3, z - 6, .23, 2, .3, 0x333139);
          block(x, h + 5, z - 6, 3.7, 3, 3.7, 0x694e3e);
          block(x, h + 6.56, z - 6, 4, .23, 4, 0x333139);
        }
        if (!row) {
          block(x, .12, z + 1.5, w + .8, .26, 3.1, 0x918b82);
          block(x, 3.23, z + .7, w - .45, .26, 1.59, j % 2 ? 0x994333 : 0x236965);
          block(x, 1.55, z + .27, 1.89, 2.7, .33, 0x182b39);
          block(x, 2.78, z + .46, 1.8, .17, .08);
        }
        for (let k = 0; k < levels; k++) {
          const y = 2 + k * 3;
          if (!glass || k % 3 === 0) block(x, y + 1.47, z, w + .15, .22, .5, 0xaca294);
          for (let c = -2; c <= 2; c++) {
            if (!glass) {
              block(x + c * w * .19, y, z, w * .12 + .24, 1.94, .2, 0xc9bda4);
              block(x + c * w * .19, y - .99, z + .14, w * .12 + .4, .12, .3, 0xaca294);
            }
            block(x + c * w * .19, y, z + .06, w * (glass ? .18 : .12), glass ? 2.45 : 1.7,
              .21, random() < .21 ? undefined : glass ? 0x304857 : 0x29303b);
          }
          if (!row && j % 2 && k > 0) {
            const u = x + w * .24;
            block(u, y - 1, z + .61, 4, .17, 1.52, 0x202838);
            block(u, y, z + 1.29, 4, .08, .09, 0x202838);
            for (let a = -2; a <= 2; a++) block(u + a, y - .5, z + 1.29, .07, 1, .07, 0x202838);
          }
        }
      }
    }
    for (const list of [solid, lit]) {
      const mesh = new THREE.InstancedMesh(cube, list === lit ? windowGlow : facade(), list.length);
      list.forEach((matrix, i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, new THREE.Color(list === solid ? colors[i] : tints[i]));
      });
      group.add(mesh);
    }
    scene.add(group);
  }
}

const windowGlow = nightGlow(0xffffff, 0.3, 1.05);

// Courses of brick and grime toward the pavement, computed from world position so blocks need no UVs.
let brickwork: THREE.MeshStandardMaterial | undefined;
function facade() {
  if (brickwork) return brickwork;
  brickwork = new THREE.MeshStandardMaterial({ roughness: 0.72 });
  brickwork.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 spot;\nvarying float flatTop;')
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nspot = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz;\nflatTop = abs(normal.y);',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 spot;\nvarying float flatTop;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        float along = spot.x + spot.z;
        float course = spot.y * 4.;
        vec2 brick = vec2(along * 1.7 + 0.5 * mod(floor(course), 2.), course);
        // Roofs and paving are flat slabs; only upright faces are laid in brick.
        float fade = (1. - step(0.5, flatTop)) * (1. - smoothstep(0.12, 0.55, max(fwidth(brick.x), fwidth(brick.y))));
        float mortar = max(step(fract(brick.x), 0.06), step(fract(brick.y), 0.12));
        float tone = fract(sin(dot(floor(brick), vec2(12.9898, 78.233))) * 43758.5453);
        diffuseColor.rgb *= 1. + fade * ((tone - 0.5) * 0.22 + mortar * 0.28);
        diffuseColor.rgb *= mix(0.62, 1.06, smoothstep(0., 9., spot.y));`,
      );
  };
  return brickwork;
}

// The viaduct crosses both road mouths just beyond the playable curb.
function elevatedLine(scene: THREE.Scene) {
  const b = new Batch();
  const body = std(0xd8d5bd, .39, .31);
  const stripe = std(0xba4231);
  const pane = std(0x233d48);
  const steel = std(0x485857, .52, .35);
  for (const z of [-86, -72, -58, -45, -32, -24, -12, 0, 12, 24, 29, 41, 52, 66, 80, 94, 108]) {
    b.add(cube, steel, -48.6, 3.2, z, 0, 0, 0, .94, 6.4, .94);
    b.add(cube, stone, -48.6, .54, z, 0, 0, 0, 1.52, 1.08, 1.52);
    for (const sign of [-1, 1])
      b.beam([-48.6, 4.12, z], [-48.6, 6.24, z + sign * 2.45], .42, steel);
  }
  b.add(cube, iron, -48.6, 6.55, 10, 0, 0, 0, 4.6, .76, 210);
  for (const sign of [-1, 1]) {
    b.add(cube, steel, -48.6 + sign * 2.25, 6.99, 10, 0, 0, 0, .2, .61, 210);
    b.add(cube, brass, -48.6 + sign * .92, 7.04, 10, 0, 0, 0, .12, .23, 210);
  }
  // Sleepers and a signal at each end of the line.
  for (let z = -94; z < 114; z += 1.3) b.add(cube, iron, -48.6, 7, z, 0, 0, 0, 2.5, .09, .26);
  for (const z of [-20, 62]) {
    b.add(cube, steel, -46.5, 8.1, z, 0, 0, 0, .12, 2.3, .12);
    b.add(cube, iron, -46.5, 9.4, z, 0, 0, 0, .3, .62, .3);
    b.add(cube, lantern, -46.33, 9.55, z, 0, 0, 0, .05, .14, .14);
  }
  // The train is its own group so dressing.ts can run it along the line.
  const train = new Batch();
  for (const z of [-12.5, 0, 12.5]) {
    train.add(cube, body, -48.6, 8.86, z, 0, 0, 0, 3.38, 2.93, 12);
    train.add(cube, stripe, -48.6, 7.98, z, 0, 0, 0, 3.42, .32, 12.02);
    train.add(cube, iron, -48.6, 10.37, z, 0, 0, 0, 3.43, .22, 12.06);
    for (let j = -4; j <= 4; j++) {
      const door = Math.abs(j) === 3;
      if (door) train.add(cube, steel, -46.86, 8.79, z + j * 1.3, 0, 0, 0, .12, 2.7, 1.26);
      train.add(cube, j % 4 ? lantern : pane, -46.78, 9.18, z + j * 1.3, 0, 0, 0, .08, 1.1, door ? .7 : 1.09);
    }
    for (const offset of [-4, 4]) train.add(cube, iron, -48.6, 7.3, z + offset, 0, 0, 0, 2.76, .52, 2.15);
  }
  scene.add(b.build(false));
  const cars = train.build(false);
  cars.name = 'viaduct-train';
  cars.traverse((part) => (part.userData.catalog = true));
  scene.add(cars);
}
