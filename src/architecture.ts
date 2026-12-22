import * as THREE from 'three';
import { Batch, ball, cyl, std } from './props3d';
import { nightGlow } from './glow';

const cube = new THREE.BoxGeometry();
const ivory = std(0xffedcd), dark = std(0x263344), brass = std(0xc89142, 0.32, 0.5);
const warm = std(0xffdb94, 0.5, 0, 0xffb64a, 0.85);
const cool = std(0xc8f7ff, 0.5, 0, 0x9eeeff, 0.7);
const red = std(0xb73031), teal = std(0x167974);
const stone = std(0xcdc7b6), hedge = std(0x3f7d3c), leaf = std(0x56a04b), timber = std(0x6b4a33);
const blooms = [std(0xe8554e), std(0xf6c445), std(0xf4f0e6), std(0xd77ac0)];

const amberGlass = nightGlow(0xffc068, 0.012, 1.1), paleGlass = nightGlow(0xa6ecff, 0.03, 1);
const bronze = std(0x8a7352, 0.55, 0.15);
const plinth = std(0x5d5a56, 0.85), pipe = std(0x3c444b, 0.5, 0.3), blind = std(0xe9dfc6, 0.8);
const grille = std(0xb9bfc2, 0.4, 0.3), doorPaint = std(0x4d5f5a, 0.5, 0.2);
const ghosts: Record<number, [string, string]> = {
  6: ['MERCY GENERAL', 'WALK IN • LIMP OUT'],
  7: ['UNION PRINT', 'ALL THE NEWS HE ALLOWS'],
};

// Faded lettering painted straight onto the bricks.
function ghostSign(title: string, line: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 192;
  const c = canvas.getContext('2d')!;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#fff2d0';
  c.font = "104px 'Luckiest Guy', Impact";
  c.fillText(title, 512, 70, 980);
  c.font = "46px 'Luckiest Guy', Impact";
  c.fillText(line, 512, 156, 900);
  // Wear follows the brick courses.
  c.globalCompositeOperation = 'destination-out';
  for (let n = 0; n < 420; n++) {
    c.globalAlpha = 0.25 + ((n * 37) % 50) / 90;
    c.fillRect((n * 197) % 1024, Math.round(((n * 71) % 192) / 16) * 16, 14 + ((n * 13) % 46), n % 3 ? 3 : 9);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(7.4, 1.39),
    new THREE.MeshStandardMaterial({ map, transparent: true, opacity: 0.86, roughness: 0.95, depthWrite: false }),
  );
  sign.userData.catalog = true;
  return sign;
}

// Plinth, cornice, pipes, windows and a service door for the three walls the street front does not cover.
// Everything projecting more than a few centimetres sits above head height.
function backOfHouse(b: Batch, i: number, height: number, trim: THREE.Material) {
  const glass = i === 6 ? paleGlass : amberGlass;
  const back = -8;
  // Rear wall helper: `out` is how far the part starts from the bricks.
  const rear = (m: THREE.Material, x: number, y: number, w: number, h: number, d: number, out = 0) =>
    b.add(cube, m, x, y, back - out - d / 2, 0, 0, 0, w, h, d);
  const window = (x: number, y: number, n: number) => {
    rear(trim, x, y, 1.86, 1.96, 0.07);
    rear(dark, x, y, 1.66, 1.76, 0.09);
    rear(glass, x, y, 1.54, 1.64, 0.11);
    if (n % 3 !== 1) rear(blind, x, y + 0.82 - (n % 4) * 0.12 - 0.16, 1.5, 0.32 + (n % 4) * 0.24, 0.12);
    rear(dark, x, y, 0.06, 1.7, 0.14);
    rear(dark, x, y + 0.1, 1.6, 0.05, 0.14);
    rear(trim, x, y - 1.03, 2.05, 0.12, 0.2);
    rear(trim, x, y + 1.06, 2.05, 0.18, 0.13);
  };
  rear(plinth, 0, 0.26, 11.1, 0.52, 0.07);
  for (const s of [-1, 1]) {
    b.add(cube, plinth, s * 5.53, 0.26, -4, 0, 0, 0, 0.07, 0.52, 8);
    // Alternating corner stones.
    for (let y = 0.72, n = 0; y < height - 0.3; y += 0.4, n++) {
      const long = n % 2 ? 0.62 : 0.38;
      rear(trim, s * (5.52 - long / 2), y, long, 0.36, 0.05);
      b.add(cube, trim, s * 5.52, y, back + (n % 2 ? 0.38 : 0.62) / 2 - 0.04, 0, 0, 0, 0.06, 0.36, n % 2 ? 0.38 : 0.62);
    }
    // Downpipe with brackets beside the corner stones.
    b.add(cyl(0.055, 0.055, height - 0.4, 10), pipe, s * 4.72, height / 2 + 0.05, back - 0.09);
    b.add(cube, pipe, s * 4.72, height - 0.32, back - 0.12, 0, 0, 0, 0.26, 0.26, 0.22);
    for (let y = 0.9; y < height - 0.6; y += 1.4) rear(pipe, s * 4.72, y, 0.2, 0.05, 0.15);
  }
  rear(trim, 0, height - 0.36, 11.2, 0.16, 0.14);
  for (let y = 3.5, level = 1; y < height - 2; y += 3.5, level++) {
    rear(trim, 0, y - 0.06, 11, 0.16, 0.08);
    for (const s of [-1, 1]) b.add(cube, trim, s * 5.53, y - 0.06, -4, 0, 0, 0, 0.08, 0.16, 8);
    for (const x of [-3.1, 0, 3.1]) window(x, y + 1.6, level * 2 + Math.round(x));
  }
  for (const s of [-1, 1]) window(s * 3.1, 1.6, 5 + s);
  // Service door, step, hood and lamp.
  rear(trim, 0, 1.18, 1.44, 2.36, 0.08);
  rear(doorPaint, 0, 1.14, 1.16, 2.2, 0.11);
  rear(grille, 0, 0.36, 0.9, 0.42, 0.125);
  rear(brass, 0.42, 1.1, 0.06, 0.24, 0.16);
  rear(ivory, 0, 1.72, 0.62, 0.22, 0.125);
  b.add(cube, pipe, 0, 2.6, back - 0.36, 0.2, 0, 0, 1.7, 0.07, 0.76);
  rear(warm, 0, 2.45, 0.34, 0.1, 0.16);
  // Meters and their conduit.
  for (const [x, y] of [[1.2, 1.35], [1.55, 1.35]]) {
    rear(grille, x, y, 0.28, 0.42, 0.13);
    b.add(cyl(0.09, 0.09, 0.05, 16), dark, x, y + 0.06, back - 0.15, Math.PI / 2);
  }
  b.add(cyl(0.025, 0.025, 1.5, 8), pipe, 1.38, 2.3, back - 0.05);
  // Air conditioners hang above head height.
  const single = height < 6;
  for (const [n, x] of [-1.35, 1.35].entries()) {
    const y = single ? 3 : 2.86;
    b.add(cube, grille, x, y, back - 0.3, 0, 0, 0, 0.92, 0.6, 0.5);
    b.add(cyl(0.23, 0.23, 0.02, 20), dark, x - 0.14, y, back - 0.56, Math.PI / 2);
    for (let k = 0; k < 3; k++) b.add(cube, grille, x - 0.14, y, back - 0.575, 0, 0, k * 1.05 + n, 0.4, 0.05, 0.015);
    for (const e of [-1, 1]) b.beam([x + e * 0.36, y - 0.32, back - 0.5], [x + e * 0.36, y - 0.62, back - 0.02], 0.045, pipe);
  }
  if (!single) {
    // Fire escape: grated landings joined by ladders, starting well above reach.
    for (let y = 3.62, n = 0; y < height - 2; y += 3.5, n++) {
      for (let k = 0; k < 6; k++) b.add(cube, pipe, 0, y, back - 0.2 - k * 0.16, 0, 0, 0, 5.2, 0.05, 0.09);
      for (const h of [0.5, 1]) b.add(cube, pipe, 0, y + h, back - 1.06, 0, 0, 0, 5.2, 0.05, 0.05);
      for (let k = 0; k <= 10; k++) b.add(cube, pipe, -2.6 + k * 0.52, y + 0.5, back - 1.06, 0, 0, 0, 0.04, 1, 0.04);
      for (const e of [-1, 1]) b.beam([e * 2.5, y - 0.03, back - 1], [e * 2.5, y - 0.9, back - 0.03], 0.07, pipe);
      if (y + 3.5 >= height - 2) continue;
      const lean = n % 2 ? -1 : 1;
      for (const z of [0.46, 0.9]) b.beam([-1.9 * lean, y, back - z], [1.1 * lean, y + 3.5, back - z], 0.06, pipe);
      for (let k = 1; k < 13; k++) b.add(cube, pipe, lean * (-1.9 + (k * 3) / 13), y + (k * 3.5) / 13, back - 0.68, 0, 0, 0, 0.16, 0.035, 0.44);
    }
  }
}

export function facade(i: number, height: number) {
  const b = new Batch();
  const trim = i === 8 ? brass : ivory;
  for (const s of [-1, 1]) {
    b.add(cube, trim, s * 5.29, height / 2, 0, 0, 0, 0, 0.4, height, 0.45);
    b.add(cube, dark, s * 1.03, 1.9, 0.13, 0, 0, 0, 0.25, 0.64, 0.25);
    b.add(cube, i === 6 ? cool : warm, s * 1.03, 1.9, 0.21, 0, 0, 0, 0.19, 0.46, 0.24);
    for (let y = 1.6; y < height; y += 3.5) {
      b.add(cube, trim, 3.4 * s, y - 0.95, 0.1, 0, 0, 0, 3, 0.14, 0.46);
      b.add(cube, dark, 3.4 * s, y, 0.12, 0, 0, 0, 0.09, 1.8, 0.12);
      b.add(cube, dark, 3.4 * s, y + 0.42, 0.12, 0, 0, 0, 2.64, 0.08, 0.12);
      for (const z of [-1.6, -4, -6.4]) {
        b.add(cube, dark, s * 5.52, y, z, 0, 0, 0, 0.1, 1.9, 1.7);
        const n = Math.round(y + Math.abs(z)) + (s > 0 ? 1 : 0);
        b.add(cube, i === 6 ? paleGlass : amberGlass, s * 5.58, y, z, 0, 0, 0, 0.05, 1.55, 1.38);
        if (n % 3) b.add(cube, blind, s * 5.6, y + 0.62 - (n % 4) * 0.1, z, 0, 0, 0, 0.03, 0.3 + (n % 4) * 0.2, 1.36);
        b.add(cube, dark, s * 5.62, y, z, 0, 0, 0, 0.05, 1.6, 0.09);
        b.add(cube, dark, s * 5.62, y + 0.1, z, 0, 0, 0, 0.05, 0.06, 1.4);
        b.add(cube, trim, s * 5.6, y - 1.02, z, 0, 0, 0, 0.22, 0.12, 1.96);
        b.add(cube, trim, s * 5.56, y + 1.06, z, 0, 0, 0, 0.14, 0.2, 1.96);
      }
    }
  }
  b.add(cube, trim, 0, height, -4, 0, 0, 0, 11.6, 0.28, 8.6);
  backOfHouse(b, i, height, i === 8 ? bronze : trim);
  if (i === 6) {
    b.add(cube, ivory, 0, height + 0.68, -1, 0, 0, 0, 4, 1.6, 2);
    for (const angle of [0, Math.PI / 2])
      b.add(cube, red, 0, height + 0.68, 0.06, 0, 0, angle, 1.3, 0.43, 0.16);
    for (const s of [-1, 1])
      b.add(cube, cool, s * 1.48, 1.6, 0.18, 0, 0, 0, 0.16, 2.4, 0.18);
  } else if (i === 7) {
    for (const x of [-3.6, 0, 3.6]) {
      b.add(cube, dark, x, height + 0.74, -4, 0, 0, 0.34, 3.85, 0.18, 8);
      b.add(cube, teal, x + 1.72, height + 0.7, -4, 0, 0, 0, 0.18, 1.3, 8);
    }
    b.add(cyl(0.52, 0.73, 4), red, -4, height + 1.8, -6);
    for (const dy of [3, 3.65]) b.add(cyl(0.62, 0.62, 0.22), ivory, -4, height + dy, -6);
  } else if (i === 8) {
    for (const s of [-1, 1]) {
      b.add(cube, brass, s * 1.64, 9.25, 0, 0, 0, 0, 0.34, 18.5, 0.6);
      b.add(cube, warm, s * 1.64, 11, 0.32, 0, 0, 0, 0.12, 14, 0.06);
    }
    for (let n = 0; n < 3; n++)
      b.add(cube, dark, 0, height + n + 0.6, -4, 0, 0, 0, 8 - n * 2, 1, 6 - n);
    b.add(cyl(0.04, 0.3, 4), brass, 0, height + 5, -4);
    b.add(ball(0.2), warm, 0, height + 7, -4);
  } else {
    for (const s of [-1, 1]) {
      b.add(cube, ivory, s * 3.4, 4.12, 0.52, 0, 0, 0, 3.4, 0.2, 1.3);
      b.add(cube, dark, s * 3.4, 5, 1.1, 0, 0, 0, 3.4, 0.12, 0.12);
      for (let j = -4; j <= 4; j++)
        b.add(cube, dark, s * 3.4 + j * 0.4, 4.55, 1.1, 0, 0, 0, 0.06, 0.9, 0.06);
    }
    b.add(cyl(1.1, 1.1, 2), teal, 2.8, height + 1.1, -3);
    b.add(cyl(0, 1.3, 0.6), dark, 2.8, height + 2.4, -3);
    // Brick chimney with a cap, and a dormer facing the street.
    b.add(cube, red, -3.4, height + 1.1, -5.2, 0, 0, 0, 1, 2.2, 1);
    b.add(cube, ivory, -3.4, height + 2.3, -5.2, 0, 0, 0, 1.3, 0.18, 1.3);
    b.add(cube, ivory, -3, height + 0.55, -0.4, 0, 0, 0, 2.2, 1.1, 1.1);
    b.add(cube, warm, -3, height + 0.55, 0.16, 0, 0, 0, 1.3, 0.6, 0.06);
    b.add(cube, dark, -3, height + 1.2, -0.4, 0, 0, 0, 2.5, 0.16, 1.3);
  }
  const front = b.build(false);
  if (ghosts[i]) {
    const sign = ghostSign(...ghosts[i]);
    sign.position.set(0, 4.02, -8.03);
    sign.rotation.y = Math.PI;
    front.add(sign);
  }
  return front;
}

// Landscaping in the facade's frame: the front wall is z = 0 and the street is +z.
export function grounds(i: number) {
  const b = new Batch();
  const rear = i === 8 || i === 9;
  const length = rear ? 11.5 : 8;
  b.add(cube, stone, 0, 0.04, length / 2, 0, 0, 0, 2.4, 0.08, length);
  b.add(cube, stone, 0, 0.1, 0.95, 0, 0, 0, 2.8, 0.2, 1.1);
  b.add(cube, stone, 0, 0.05, 1.7, 0, 0, 0, 3.2, 0.1, 0.8);
  if (!rear || i === 8) b.add(cube, stone, 0, 0.03, 1.4, 0, 0, 0, 11.8, 0.06, 2.8);
  for (const s of [-1, 1]) {
    // Low hedge under the windows with flowers on top.
    b.add(cube, hedge, s * 3.9, 0.32, 1.1, 0, 0, 0, 3.4, 0.64, 0.9);
    for (let j = 0; j < 4; j++) {
      b.add(ball(0.34), leaf, s * (2.6 + j * 0.85), 0.66, 1.1);
      b.add(ball(0.11), blooms[(j + (s > 0 ? 2 : 0) + i) % 4], s * (2.6 + j * 0.85), 0.96, 1.4);
    }
    // Lamp post lining the path.
    b.add(cyl(0.12, 0.16, 0.3), dark, s * 2, 0.15, 5);
    b.add(cyl(0.04, 0.06, 3.2), dark, s * 2, 1.6, 5);
    b.add(ball(0.2), warm, s * 2, 3.3, 5);
    // Picket fence along the lawn, open for the path.
    for (let x = 3.2; x < 6; x += 0.3) {
      b.add(cube, ivory, s * x, 0.4, length - 0.2, 0, 0, 0, 0.12, 0.8, 0.06);
    }
    b.add(cube, ivory, s * 4.6, 0.62, length - 0.2, 0, 0, 0, 2.9, 0.08, 0.05);
    b.add(cube, ivory, s * 4.6, 0.26, length - 0.2, 0, 0, 0, 2.9, 0.08, 0.05);
  }
  if (i === 6) {
    for (const s of [-1, 1]) {
      b.add(cube, timber, s * 4.4, 0.42, 3.4, 0, 0, 0, 1.8, 0.1, 0.55);
      b.add(cube, timber, s * 4.4, 0.78, 3.62, 0, 0, 0, 1.8, 0.5, 0.08);
      b.add(cube, dark, s * 3.7, 0.2, 3.4, 0, 0, 0, 0.08, 0.4, 0.5);
      b.add(cube, dark, s * 5.1, 0.2, 3.4, 0, 0, 0, 0.08, 0.4, 0.5);
    }
  } else if (i === 7) {
    for (const [x, z, n] of [[-4.4, 3, 3], [-3.1, 3.8, 2]])
      for (let k = 0; k < n; k++) {
        b.add(cube, ivory, x, 0.26 + k * 0.5, z, 0, 0.08 * k, 0, 1.2, 0.46, 0.9);
        b.add(cube, teal, x, 0.26 + k * 0.5, z, 0, 0.08 * k, 0, 1.24, 0.08, 0.94);
      }
    b.add(cube, red, 4.2, 0.62, 2.6, 0, 0, 0, 0.7, 1.1, 0.55);
    b.add(cube, cool, 4.2, 0.88, 2.89, 0, 0, 0, 0.5, 0.5, 0.04);
    b.add(cube, dark, 4.2, 0.12, 2.6, 0, 0, 0, 0.6, 0.24, 0.45);
  } else if (i === 8) {
    for (const s of [-1, 1]) {
      b.add(cyl(0.5, 0.56, 1), brass, s * 2.3, 0.5, 2.6);
      b.add(ball(0.52), leaf, s * 2.3, 1.25, 2.6);
    }
    b.add(cyl(0.05, 0.07, 7.5), brass, 6, 3.75, 3.5);
    b.add(ball(0.12), warm, 6, 7.55, 3.5);
    b.add(cube, red, 6.7, 6.9, 3.5, 0, 0, 0, 1.3, 0.8, 0.04);
  } else if (i === 9) {
    for (const s of [-1, 1]) {
      b.add(cube, timber, s * 3.4, 0.8, 0.42, 0, 0, 0, 2.7, 0.3, 0.4);
      for (let j = 0; j < 5; j++)
        b.add(ball(0.13), blooms[(j + (s > 0 ? 1 : 0)) % 4], s * 3.4 + (j - 2) * 0.5, 1.02, 0.45);
    }
    b.add(cube, dark, 3, 0.65, 1.6, 0, 0, 0, 0.06, 1.3, 0.06);
    b.add(cube, brass, 3, 1.4, 1.6, 0, 0, 0, 0.8, 0.4, 0.3);
    for (let j = -1; j <= 1; j++) b.add(cube, dark, 3 + j * 0.24, 1.4, 1.76, 0, 0, 0, 0.18, 0.12, 0.02);
  }
  return b.build(false);
}

// room: a real walk-in building. Skips the long side rails and the lamp that would sit past the front wall.
// X is the centre of each side exhibit; the design is 4 m off-centre, so narrower rooms pull both halves inward.
export function furnishings(i: number, room = false, X = 4) {
  const real = new Batch();
  const dx = 4 - X;
  const b = {
    add(g: THREE.BufferGeometry, m: THREE.Material, x = 0, ...rest: number[]) {
      const mapped = x < -1 ? x + dx : x > 1 ? x - dx : x;
      (real.add as (...a: unknown[]) => Batch).call(real, g, m, mapped, ...rest);
    },
  };
  const institutional = i >= 5 && i !== 9;
  const trim = i === 8 ? brass : institutional ? teal : ivory;
  const light = i === 6 || i === 7 ? cool : warm;
  for (const s of [-1, 1]) {
    if (!room) b.add(cube, trim, s * 6.83, 1.32, 0, 0, 0, 0, 0.16, 0.14, 13.8);
    b.add(cube, dark, s * 4, 2.4, -6.75, 0, 0, 0, 3.1, 2.7, 0.12);
    b.add(cube, ivory, s * 4, 2.4, -6.66, 0, 0, 0, 2.85, 2.45, 0.08);
    for (const z of room ? [-3] : [-3, 3]) {
      b.add(cyl(0.04, 0.04, 0.54), dark, s * 3.7, 4.68, z);
      b.add(cyl(0.26, 0.55, 0.33), trim, s * 3.7, 4.28, z);
      b.add(cyl(0.48, 0.48, 0.06), light, s * 3.7, 4.1, z);
    }
  }
  // Opposite the exhibit, each tenant keeps a shelf of work or personal effects.
  for (let row = 0; row < 3; row++) {
    const y = 1.3 + row * 0.74;
    b.add(cube, dark, 4, y, -6.45, 0, 0, 0, 2.86, 0.09, 0.45);
    for (let j = 0; j < 8; j++) {
      const x = 2.85 + j * 0.32;
      const color = [red, teal, dark, brass][(i + j + row) % 4];
      if (i === 6) {
        b.add(cyl(0.11, 0.11, 0.32), color, x, y + 0.21, -6.42);
        b.add(cyl(0.09, 0.09, 0.09), ivory, x, y + 0.41, -6.42);
      } else {
        const h = institutional ? 0.56 : 0.32 + ((j * 3 + i + row) % 5) * 0.07;
        b.add(cube, color, x, y + h / 2 + 0.04, -6.43, 0, 0, 0, 0.29, h, 0.33);
        b.add(cube, ivory, x, y + 0.2, -6.25, 0, 0, 0, 0.18, 0.07, 0.04);
      }
    }
  }
  if (i === 6) {
    b.add(cyl(0.92, 0.92, 0.15, 32), teal, -4, 2.25, -6.53, Math.PI / 2);
    for (let n = 0; n < 12; n++) {
      const a = n * Math.PI / 6;
      b.add(cube, ivory, -4 + Math.sin(a) * 0.77, 2.25 + Math.cos(a) * 0.77, -6.44, 0, 0, -a, 0.05, 0.15, 0.04);
    }
    b.add(cube, ivory, -4, 2.55, -6.38, 0, 0, 0, 0.06, 0.66, 0.05);
    b.add(cube, red, -3.8, 2.25, -6.36, 0, 0, 0, 0.46, 0.08, 0.06);
  } else if (i === 7 || i === 5 || i === 0) {
    b.add(cube, dark, -4, 2.22, -6.51, 0, 0, 0, 2, 1.62, 0.22);
    for (let j = -1; j <= 1; j++) {
      if (i === 7) b.add(cyl(0.2, 0.2, 1.72), j ? teal : ivory, -4, 2.23 + j * 0.46, -6.27, 0, 0, Math.PI / 2);
      else b.add(cyl(0.24, 0.24, 0.16), brass, -4 + j * 0.58, 2.48, -6.34, Math.PI / 2);
    }
    if (i !== 7) b.add(cube, light, -4, 1.86, -6.38, 0, 0, 0, 1.42, 0.15, 0.09);
  } else if (i === 3) {
    b.add(cube, red, -4, 2.2, -6.47, 0, 0, 0, 1, 1.26, 0.28);
    b.add(cyl(0.33, 0.33, 0.15), ivory, -4, 2.12, -6.3, Math.PI / 2);
    b.add(cube, dark, -4, 2.75, -6.21, 0, 0, 0, 1.35, 0.21, 0.22);
  } else if (i === 2) {
    b.add(cube, dark, -4, 1.61, -6.31, 0, 0, 0, 2.65, 0.12, 0.75);
    for (const x of [-4.7, -3.3]) {
      b.add(cyl(0.2, 0.16, 0.32), teal, x, 1.83, -6.22);
      b.add(cyl(0.16, 0.16, 0.02), dark, x, 1.99, -6.22);
    }
    b.add(cube, ivory, -4, 1.69, -6.22, 0, 0.22, 0, 0.8, 0.04, 0.5);
  } else if (i === 4) {
    b.add(cube, dark, -4, 2.25, -6.54, 0, 0, 0, 2.48, 1.64, 0.12);
    for (const side of [-1, 1]) {
      b.add(cube, ivory, -4 + side * 0.56, 2.25, -6.4, 0, 0, 0, 1.08, 1.46, 0.16);
      for (let line = 0; line < 6; line++)
        b.add(cube, line ? dark : red, -4 + side * 0.56, 2.78 - line * 0.2, -6.3, 0, 0, 0, line === 5 ? 0.4 : 0.8, 0.04, 0.03);
    }
  } else {
    for (let n = 0; n < 6; n++) {
      const y = 1.46 + n * 0.28;
      b.add(cube, i === 1 ? teal : dark, -4, y, -6.55, 0, 0, 0, 2.4, 0.23, 0.17);
      b.add(cube, i === 1 ? red : brass, i === 1 ? -5 + n * 0.31 : -4, y, -6.41, 0, 0, 0, 0.34, 0.11, 0.15);
    }
  }
  return real.build(false);
}
