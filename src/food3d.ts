import * as THREE from 'three';
import { Batch, cyl, lathe, rbox, std } from './props3d';

// Staple ingredients, modelled to fill their collider and centred on it.

function label(text: string, ink: string, paper: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = ink;
  ctx.fillRect(0, 7, 512, 8);
  ctx.fillRect(0, 113, 512, 8);
  ctx.font = "54px 'Luckiest Guy', Impact";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const x of [128, 384]) ctx.fillText(text, x, 68, 220);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, roughness: 0.5 });
}

// Deterministic lumps so every gravel pile and cheese hole stays put.
const noise = (n: number) => {
  const v = Math.sin(n * 127.1) * 43758.5453;
  return v - Math.floor(v);
};

function bun(b: Batch, w: number, h: number) {
  const r = w / 2;
  const crust = std(0xd48a36, 0.5);
  const crumb = std(0xf1c77e, 0.8);
  const dome: [number, number][] = [[0.001, 0.06], [0.99, 0.06], [1, 0.16], [0.96, 0.42], [0.84, 0.68], [0.6, 0.88], [0.3, 0.98], [0.001, 1]];
  b.add(lathe(`bun-top/${w}`, dome.map(([x, y]) => [x * r, y * h - h / 2] as [number, number]), 28), crust);
  b.add(lathe(`bun-heel/${w}`, [[0.001, -h / 2], [r * 0.82, -h / 2], [r * 0.96, -h * 0.34], [r * 0.93, -h * 0.2], [0.001, -h * 0.2]], 28), crust);
  b.add(cyl(r * 0.93, r * 0.93, h * 0.3, 28), crumb, 0, -h * 0.35 + h * 0.19, 0);
  const seed = new THREE.SphereGeometry(r * 0.055, 6, 5);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.39996;
    const k = Math.sqrt((i + 0.5) / 26) * 0.8;
    const y = (k < 0.6 ? 1 - k * k * 0.34 : 0.88 - (k - 0.6) * 1) * h - h / 2;
    b.add(seed, std(0xfff0c2, 0.45), Math.cos(a) * k * r, y, Math.sin(a) * k * r, 0, -a, k * 0.5, 1.5, 0.55, 0.85);
  }
}

// A stack of loose slices, each turned a little, with holes and a drooping corner.
function cheese(b: Batch, w: number, h: number, d: number) {
  const slice = h / 4;
  const yellow = std(0xffc52e, 0.38);
  const pale = std(0xffd75a, 0.38);
  for (let i = 0; i < 4; i++) {
    const g = new THREE.BoxGeometry(w * 0.9, slice * 0.82, d * 0.9, 6, 1, 6);
    const p = g.attributes.position;
    for (let v = 0; v < p.count; v++) {
      const u = (p.getX(v) / w + p.getZ(v) / d) / 0.9;
      p.setY(v, p.getY(v) - Math.max(0, u - 0.55) * h * 0.5 * (i / 3));
    }
    g.computeVertexNormals();
    b.add(g, i % 2 ? yellow : pale, 0, -h / 2 + slice * (i + 0.5), 0, 0, (noise(i + 3) - 0.5) * 0.36, 0);
  }
  for (let i = 0; i < 6; i++)
    b.add(cyl(w * (0.03 + noise(i) * 0.035), w * 0.03, 0.002, 14), std(0xd99a12, 0.6), (noise(i + 11) - 0.5) * w * 0.62, h / 2, (noise(i + 23) - 0.5) * d * 0.62);
}

function gravel(b: Batch, w: number, h: number, d: number) {
  const stones = [std(0x9a9288, 0.95), std(0x6f6a66, 0.95), std(0xbdb3a3, 0.95), std(0x8b6f58, 0.95)];
  const pebble = new THREE.DodecahedronGeometry(1, 0);
  const layers = [[9, 0.34, 0], [6, 0.21, 0.3], [3, 0.09, 0.58], [1, 0, 0.82]];
  let n = 0;
  for (const [count, ring, lift] of layers)
    for (let i = 0; i < count; i++, n++) {
      const a = (i / count) * Math.PI * 2 + n;
      const r = w * (0.13 + noise(n) * 0.055);
      b.add(pebble, stones[n % 4], Math.cos(a) * ring * w, -h / 2 + r * 0.7 + lift * (h - r * 1.6), Math.sin(a) * ring * d,
        noise(n + 1) * 3, noise(n + 2) * 3, noise(n + 3) * 3, r, r * 0.75, r * 0.9);
    }
}

function can(b: Batch, w: number, h: number) {
  const r = w / 2;
  const tin = std(0xc3cad0, 0.24, 0.9);
  b.add(cyl(r * 0.94, r * 0.94, h * 0.96, 28), tin);
  for (const y of [-0.48, -0.36, 0.36, 0.48]) b.add(new THREE.TorusGeometry(r * 0.94, r * 0.055, 6, 28), tin, 0, y * h, 0, Math.PI / 2);
  b.add(new THREE.TorusGeometry(r * 0.3, r * 0.045, 6, 16), tin, r * 0.3, h * 0.49, 0, Math.PI / 2);
}

function squeeze(b: Batch, w: number, h: number, color: number) {
  const r = w / 2;
  const plastic = std(color, 0.3);
  const profile: [number, number][] = [[0.001, -0.5], [0.82, -0.5], [0.94, -0.44], [0.86, -0.12], [0.94, 0.2], [0.82, 0.3], [0.34, 0.36], [0.001, 0.36]];
  b.add(lathe(`squeeze/${w}/${h}`, profile.map(([x, y]) => [x * r, y * h] as [number, number]), 24), plastic);
  b.add(cyl(r * 0.36, r * 0.4, h * 0.07, 16), std(0xf4ecd8, 0.4), 0, h * 0.39, 0);
  b.add(cyl(r * 0.06, r * 0.2, h * 0.1, 12), plastic, 0, h * 0.47, 0);
}

function painted(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void, roughness = 0.45) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return new THREE.MeshStandardMaterial({ map, roughness });
}

// A standing tube: round at the cap, squeezed flat into a crimped seal at the top.
function toothpaste(b: Batch, narrow: number, h: number, shallow: number) {
  // Drawn a little chubbier than the collider so it reads across the kitchen.
  const w = narrow * 1.45, d = shallow * 1.4;
  const body = new THREE.CylinderGeometry(1, 1, h * 0.68, 32, 14, true);
  const p = body.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / (h * 0.68) + 0.5;
    const squeeze = t * t * (3 - 2 * t);
    p.setX(i, p.getX(i) * w * (0.4 + 0.12 * squeeze));
    p.setZ(i, p.getZ(i) * THREE.MathUtils.lerp(d * 0.46, d * 0.045, squeeze));
  }
  body.computeVertexNormals();
  // The print wraps the tube, so each brand face is half of the canvas.
  const print = painted(1024, 512, (c) => {
    c.fillStyle = '#f7f9fb';
    c.fillRect(0, 0, 1024, 512);
    for (const x of [0, 512]) {
      c.fillStyle = '#1668b8';
      c.fillRect(x, 300, 512, 212);
      c.fillStyle = '#e0352f';
      c.beginPath();
      c.moveTo(x, 270);
      c.bezierCurveTo(x + 170, 190, x + 340, 360, x + 512, 270);
      c.lineTo(x + 512, 318);
      c.bezierCurveTo(x + 340, 408, x + 170, 238, x, 318);
      c.fill();
      c.textAlign = 'center';
      c.font = "104px 'Luckiest Guy', Impact";
      c.fillStyle = '#1668b8';
      c.fillText('MINTY', x + 256, 150);
      c.font = "58px 'Luckiest Guy', Impact";
      c.fillStyle = '#e0352f';
      c.fillText('ISH', x + 256, 222);
      c.fillStyle = '#ffffff';
      c.font = 'bold 44px sans-serif';
      c.fillText('9 of 10 pigs', x + 256, 460);
    }
  }, 0.28);
  print.side = THREE.DoubleSide;
  // Centre one brand face on the front and the other on the back.
  print.map!.wrapS = THREE.RepeatWrapping;
  print.map!.offset.x = 0.25;
  b.add(body, print, 0, -h * 0.02, 0);
  const foil = std(0xdfe4ea, 0.25, 0.8);
  b.add(new THREE.BoxGeometry(w * 1.05, h * 0.07, d * 0.11), foil, 0, h * 0.355, 0);
  for (let i = -5; i <= 5; i++) b.add(new THREE.BoxGeometry(w * 0.035, h * 0.06, d * 0.15), foil, i * w * 0.09, h * 0.357, 0);
  b.add(cyl(w * 0.24, w * 0.4, h * 0.07, 24), std(0xf7f9fb, 0.3), 0, -h * 0.39, 0);
  // Fluted flip cap.
  const cap = std(0x1668b8, 0.3);
  b.add(cyl(w * 0.29, w * 0.29, h * 0.09, 20), cap, 0, -h * 0.455, 0);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    b.add(new THREE.BoxGeometry(w * 0.045, h * 0.075, w * 0.045), cap, Math.cos(a) * w * 0.29, -h * 0.455, Math.sin(a) * w * 0.29, 0, -a, 0);
  }
}

function tyre(b: Batch, w: number, h: number, d: number) {
  const r = Math.min(w, h) / 2;
  const rubber = std(0x1d1e23, 0.85);
  const profile: [number, number][] = [[0.6, -0.34], [0.72, -0.5], [0.92, -0.46], [0.98, -0.3], [0.98, 0.3], [0.92, 0.46], [0.72, 0.5], [0.6, 0.34]];
  b.add(lathe(`tyre/${r}/${d}`, profile.map(([x, y]) => [x * r, y * d] as [number, number]), 36), rubber, 0, 0, 0, Math.PI / 2);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    for (const side of [-1, 1])
      b.add(new THREE.BoxGeometry(r * 0.19, r * 0.07, d * 0.34), rubber, Math.sin(a) * r * 0.98, Math.cos(a) * r * 0.98, side * d * 0.17, 0, 0, -a + side * 0.0);
  }
  const chrome = std(0xc7cdd4, 0.18, 0.95);
  b.add(cyl(r * 0.6, r * 0.6, d * 0.5, 28), std(0x50555c, 0.4, 0.8), 0, 0, 0, Math.PI / 2);
  for (const side of [-1, 1]) {
    b.add(new THREE.TorusGeometry(r * 0.56, r * 0.06, 8, 32), chrome, 0, 0, side * d * 0.29);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      b.add(new THREE.BoxGeometry(r * 0.14, r * 0.52, d * 0.07), chrome, Math.sin(a) * r * 0.28, Math.cos(a) * r * 0.28, side * d * 0.3, 0, 0, -a);
    }
    b.add(cyl(r * 0.16, r * 0.18, d * 0.14, 18), chrome, 0, 0, side * d * 0.32, Math.PI / 2);
    b.add(new THREE.TorusGeometry(r * 0.78, r * 0.018, 6, 32), std(0xf3ead2, 0.7), 0, 0, side * d * 0.49);
  }
}

// An iron crucible of molten rock, crusted over and dripping.
function lava(b: Batch, w: number, h: number) {
  const r = w / 2;
  const iron = std(0x37323a, 0.55, 0.6);
  const hot = std(0xff6a12, 0.45, 0, 0xff4200, 1.5);
  const molten = std(0xffc22e, 0.4, 0, 0xff8a00, 1.7);
  const profile: [number, number][] = [[0.001, -0.5], [0.68, -0.5], [0.76, -0.44], [0.9, 0.14], [1, 0.2], [0.98, 0.3], [0.86, 0.3], [0.8, 0.2], [0.001, 0.2]];
  b.add(lathe(`crucible/${w}/${h}`, profile.map(([x, y]) => [x * r, y * h] as [number, number]), 20), iron);
  b.add(cyl(r * 0.84, r * 0.84, h * 0.04, 20), hot, 0, h * 0.25, 0);
  const rock = new THREE.DodecahedronGeometry(1, 0);
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4;
    const s = r * (0.16 + noise(i) * 0.14);
    b.add(rock, iron, Math.cos(a) * r * 0.48, h * 0.28, Math.sin(a) * r * 0.48, noise(i) * 3, a, 0, s, s * 0.45, s);
  }
  for (let i = 0; i < 7; i++) {
    const s = r * (0.07 + noise(i + 5) * 0.11);
    b.add(new THREE.SphereGeometry(s, 10, 8), molten, (noise(i + 9) - 0.5) * r, h * (0.28 + noise(i + 2) * 0.05), (noise(i + 17) - 0.5) * r);
  }
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7 + 0.4;
    const length = h * (0.18 + noise(i + 31) * 0.3);
    b.add(new THREE.CapsuleGeometry(r * 0.085, length, 4, 8), hot, Math.cos(a) * r * 0.95, h * 0.25 - length / 2, Math.sin(a) * r * 0.95, Math.sin(a) * 0.1, 0, -Math.cos(a) * 0.1);
  }
}

function alarmClock(b: Batch, w: number, h: number, d: number) {
  const r = w * 0.4;
  const red = std(0xd2352c, 0.22, 0.35);
  const chrome = std(0xd5dade, 0.15, 0.95);
  const cy = -h * 0.08;
  b.add(cyl(r, r, d * 0.72, 36), red, 0, cy, 0, Math.PI / 2);
  const dial = painted(256, 256, (c) => {
    c.fillStyle = '#fff6dc';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = c.strokeStyle = '#1f2530';
    c.font = "34px 'Luckiest Guy', Impact";
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    for (let n = 1; n <= 12; n++) {
      const a = (n * Math.PI) / 6;
      c.fillText(String(n), 128 + Math.sin(a) * 94, 130 - Math.cos(a) * 94);
    }
    c.lineCap = 'round';
    for (const [x, y, width] of [[92, 108, 12], [128, 56, 8], [176, 168, 3]]) {
      c.lineWidth = width;
      c.strokeStyle = width < 5 ? '#d2352c' : '#1f2530';
      c.beginPath();
      c.moveTo(128, 128);
      c.lineTo(x, y);
      c.stroke();
    }
    c.beginPath();
    c.arc(128, 128, 9, 0, Math.PI * 2);
    c.fill();
  }, 0.2);
  for (const side of [-1, 1]) {
    b.add(new THREE.CircleGeometry(r * 0.86, 36), dial, 0, cy, side * d * 0.365, 0, side < 0 ? Math.PI : 0, 0);
    b.add(new THREE.TorusGeometry(r * 0.9, r * 0.09, 8, 36), chrome, 0, cy, side * d * 0.36);
    // Twin bells on stalks, and splayed feet.
    b.add(new THREE.SphereGeometry(w * 0.18, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), chrome, side * w * 0.27, h * 0.29, 0, 0, 0, -side * 0.55);
    b.add(cyl(w * 0.02, w * 0.02, h * 0.16, 8), chrome, side * w * 0.21, h * 0.25, 0, 0, 0, -side * 0.55);
    b.beam([side * w * 0.2, cy - r * 0.75, 0], [side * w * 0.34, -h * 0.48, 0], w * 0.08, chrome, true);
    b.add(new THREE.SphereGeometry(w * 0.055, 10, 8), chrome, side * w * 0.34, -h * 0.47, 0);
  }
  b.add(new THREE.TorusGeometry(w * 0.2, w * 0.022, 6, 20, Math.PI), chrome, 0, h * 0.34, 0);
  b.add(new THREE.SphereGeometry(w * 0.05, 10, 8), chrome, 0, h * 0.29, 0);
}

function snail(b: Batch, w: number, h: number, d: number) {
  const skin = std(0xa9c153, 0.35);
  const dark = std(0x5d3319, 0.4);
  const floor = -h / 2;
  b.add(new THREE.CapsuleGeometry(h * 0.13, w * 0.62, 6, 14), skin, w * 0.02, floor + h * 0.13, 0, 0, 0, Math.PI / 2);
  b.add(new THREE.CapsuleGeometry(h * 0.13, h * 0.22, 6, 12), skin, w * 0.34, floor + h * 0.34, 0, 0, 0, -0.35);
  // Shell: a tapering spiral of beads on both faces over a solid drum.
  const cx = -w * 0.1, cy = floor + h * 0.55, r = h * 0.4;
  b.add(new THREE.SphereGeometry(r, 24, 18), std(0xc9772f, 0.3, 0.1), cx, cy, 0, 0, 0, 0, 1, 1, Math.min(1, d / (r * 2.2)));
  for (let i = 0; i < 64; i++) {
    const t = i / 63;
    const a = t * Math.PI * 5.2;
    const radius = r * (0.92 - t * 0.82);
    for (const side of [-1, 1])
      b.add(new THREE.SphereGeometry(r * (0.13 - t * 0.07), 8, 6), t % 0.18 < 0.09 ? dark : std(0xf0b261, 0.3), cx + Math.cos(a) * radius, cy + Math.sin(a) * radius, side * d * (0.34 + t * 0.12));
  }
  for (const side of [-1, 1]) {
    b.beam([w * 0.37, floor + h * 0.45, side * d * 0.12], [w * 0.45, floor + h * 0.82, side * d * 0.27], h * 0.055, skin, true);
    b.add(new THREE.SphereGeometry(h * 0.1, 12, 10), std(0xfff6e0, 0.2), w * 0.45, floor + h * 0.84, side * d * 0.27);
    b.add(new THREE.SphereGeometry(h * 0.047, 10, 8), std(0x14121a, 0.2), w * 0.49, floor + h * 0.85, side * d * 0.29);
  }
}

function cactus(b: Batch, w: number, h: number) {
  const floor = -h / 2;
  const terracotta = std(0xc4673a, 0.8);
  b.add(cyl(w * 0.29, w * 0.21, h * 0.24, 24), terracotta, 0, floor + h * 0.12, 0);
  b.add(cyl(w * 0.33, w * 0.33, h * 0.06, 24), terracotta, 0, floor + h * 0.26, 0);
  b.add(cyl(w * 0.28, w * 0.28, h * 0.02, 24), std(0x4a3324, 0.95), 0, floor + h * 0.29, 0);
  const green = std(0x3f9b4f, 0.55);
  const spine = std(0xf6e9b8, 0.5);
  function column(x: number, y: number, radius: number, length: number) {
    const g = new THREE.CapsuleGeometry(radius, length, 8, 40);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 8) * 0.13;
      p.setXYZ(i, p.getX(i) * k, p.getY(i), p.getZ(i) * k);
    }
    g.computeVertexNormals();
    b.add(g, green, x, y, 0);
    for (let rib = 0; rib < 8; rib++)
      for (let n = 0; n < 4; n++) {
        const a = (rib / 8) * Math.PI * 2;
        b.add(new THREE.ConeGeometry(radius * 0.07, radius * 0.4, 4), spine, x + Math.cos(a) * radius * 1.17, y - length / 2 + (n / 3) * length, Math.sin(a) * radius * 1.17, Math.sin(a) * 1.57, 0, -Math.cos(a) * 1.57);
      }
  }
  column(0, floor + h * 0.56, w * 0.16, h * 0.46);
  for (const [side, y] of [[-1, 0.5], [1, 0.62]] as const) {
    b.beam([side * w * 0.1, floor + h * y, 0], [side * w * 0.32, floor + h * y, 0], w * 0.14, green, true);
    column(side * w * 0.34, floor + h * (y + 0.11), w * 0.085, h * 0.17);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    b.add(new THREE.SphereGeometry(w * 0.07, 10, 8), std(0xff5d8f, 0.4), Math.cos(a) * w * 0.08, floor + h * 0.95, Math.sin(a) * w * 0.08, 0, -a, 0.5, 1.2, 0.4, 0.7);
  }
  b.add(new THREE.SphereGeometry(w * 0.05, 10, 8), std(0xffd23d, 0.4), 0, floor + h * 0.96, 0);
}

// Dark matter: a black core inside tilted, glowing rings with shards in orbit.
function voidOrb(b: Batch, w: number) {
  const r = w / 2;
  b.add(new THREE.SphereGeometry(r * 0.56, 32, 22), std(0x07050f, 0.05, 0.9, 0x140a2e, 1));
  for (const [tilt, turn, radius, color] of [[1.25, 0.2, 0.82, 0xa35bff], [0.3, 0.9, 0.7, 0x45d9ff], [1.9, -0.6, 0.96, 0xff4fc8]] as const)
    b.add(new THREE.TorusGeometry(r * radius, r * 0.028, 6, 48), std(color, 0.3, 0, color, 1.6), 0, 0, 0, tilt, turn, 0);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    b.add(new THREE.OctahedronGeometry(r * (0.05 + noise(i) * 0.06)), std(0xc9a8ff, 0.2, 0.2, 0x7a3cff, 1), Math.cos(a) * r * 0.9, (noise(i + 4) - 0.5) * r * 1.2, Math.sin(a) * r * 0.9, a, a, 0);
  }
}

function soap(b: Batch, w: number, h: number, d: number) {
  const liquid = new THREE.MeshStandardMaterial({ color: 0x2fd0e0, roughness: 0.08, metalness: 0.15, transparent: true, opacity: 0.82 });
  const profile: [number, number][] = [[0.001, -0.5], [0.86, -0.5], [1, -0.43], [0.8, -0.12], [0.98, 0.14], [0.6, 0.27], [0.3, 0.3], [0.001, 0.3]];
  b.add(lathe(`soap/${w}/${h}`, profile.map(([x, y]) => [(x * w) / 2, y * h] as [number, number]), 28), liquid, 0, 0, 0, 0, 0, 0, 1, 1, (d / w) * 0.78);
  const white = std(0xf6f8fa, 0.35);
  const pink = std(0xff5f8a, 0.3);
  b.add(cyl(w * 0.17, w * 0.19, h * 0.08, 20), white, 0, h * 0.33, 0);
  b.add(cyl(w * 0.06, w * 0.06, h * 0.1, 12), white, 0, h * 0.41, 0);
  b.add(rbox(w * 0.32, h * 0.07, w * 0.26, 0.012), pink, 0, h * 0.465, 0);
  b.add(rbox(w * 0.36, h * 0.035, w * 0.13, 0.006), pink, w * 0.3, h * 0.47, 0);
  for (let i = 0; i < 5; i++)
    b.add(new THREE.SphereGeometry(w * (0.03 + noise(i) * 0.04), 10, 8), std(0xeaffff, 0.05, 0.3), (noise(i + 3) - 0.5) * w * 0.6, -h * 0.3 + noise(i + 8) * h * 0.4, d * 0.38);
}

function sponge(b: Batch, w: number, h: number, d: number) {
  b.add(rbox(w, h * 0.66, d, h * 0.14), std(0xffd33a, 0.92), 0, -h * 0.17, 0);
  b.add(rbox(w * 0.99, h * 0.34, d * 0.99, h * 0.11), std(0x2f8a4e, 1), 0, h * 0.33, 0);
  const pore = std(0xc58f12, 0.95);
  for (let i = 0; i < 34; i++) {
    const side = i % 2 ? 1 : -1;
    const r = h * (0.035 + noise(i) * 0.06);
    b.add(new THREE.CircleGeometry(r, 10), pore, (noise(i + 1) - 0.5) * w * 0.86, -h * 0.17 + (noise(i + 2) - 0.5) * h * 0.46, side * d * 0.501, 0, side < 0 ? Math.PI : 0, 0);
  }
  const fibre = std(0x1f6b3a, 1);
  for (let i = 0; i < 70; i++)
    b.add(new THREE.OctahedronGeometry(h * 0.045), fibre, (noise(i + 40) - 0.5) * w * 0.9, h * 0.5, (noise(i + 90) - 0.5) * d * 0.88, i, i * 2, 0);
}

function carBattery(b: Batch, w: number, h: number, d: number) {
  const shell = std(0x1c2227, 0.42, 0.1);
  b.add(rbox(w * 0.96, h * 0.72, d * 0.92, 0.022), shell, 0, -h * 0.13, 0);
  b.add(rbox(w, h * 0.1, d * 0.98, 0.012), std(0x2d353c, 0.4), 0, h * 0.27, 0);
  for (let i = -5; i <= 5; i++)
    for (const side of [-1, 1]) b.add(rbox(w * 0.025, h * 0.62, d * 0.03, 0.004), shell, i * w * 0.085, -h * 0.16, side * d * 0.47);
  for (let i = -3; i <= 3; i++) b.add(cyl(w * 0.04, w * 0.04, h * 0.05, 12), std(0xf1c532, 0.35), i * w * 0.095, h * 0.34, -d * 0.18);
  for (const side of [-1, 1]) {
    const x = side * w * 0.33;
    const color = std(side < 0 ? 0xd23a30 : 0x2f3338, 0.35);
    b.add(cyl(w * 0.075, w * 0.085, h * 0.07, 16), color, x, h * 0.35, d * 0.12);
    b.add(cyl(w * 0.042, w * 0.05, h * 0.12, 14), std(0xb9bec4, 0.3, 0.9), x, h * 0.43, d * 0.12);
    b.add(new THREE.TorusGeometry(w * 0.055, w * 0.016, 6, 16), std(0xb9bec4, 0.3, 0.9), x, h * 0.4, d * 0.12, Math.PI / 2);
  }
  b.beam([-w * 0.3, h * 0.33, -d * 0.36], [w * 0.3, h * 0.33, -d * 0.36], h * 0.055, shell);
  const sticker = painted(512, 224, (c) => {
    c.fillStyle = '#ffc62e';
    c.fillRect(0, 0, 512, 224);
    c.fillStyle = '#1c2227';
    c.fillRect(0, 150, 512, 74);
    c.textAlign = 'center';
    c.font = "88px 'Luckiest Guy', Impact";
    c.fillText('VOLTZ', 256, 112);
    c.fillStyle = '#ffc62e';
    c.font = 'bold 40px sans-serif';
    c.fillText('12V · DO NOT EAT', 256, 202);
  });
  for (const side of [-1, 1])
    b.add(new THREE.PlaneGeometry(w * 0.66, h * 0.42), sticker, 0, -h * 0.13, side * d * 0.487, 0, side < 0 ? Math.PI : 0, 0);
}

function eyeball(b: Batch, w: number) {
  const r = w / 2;
  const white = painted(512, 256, (c) => {
    c.fillStyle = '#fbf1e6';
    c.fillRect(0, 0, 512, 256);
    c.strokeStyle = 'rgba(188,40,40,0.6)';
    for (let i = 0; i < 46; i++) {
      let x = noise(i) * 512, y = noise(i + 60) * 256;
      c.lineWidth = 0.8 + noise(i + 7) * 1.8;
      c.beginPath();
      c.moveTo(x, y);
      for (let k = 0; k < 5; k++) c.lineTo((x += (noise(i * 9 + k) - 0.5) * 34), (y += (noise(i * 13 + k) - 0.5) * 26));
      c.stroke();
    }
  }, 0.12);
  b.add(new THREE.SphereGeometry(r, 36, 26), white);
  const iris = painted(256, 256, (c) => {
    const fill = c.createRadialGradient(128, 128, 20, 128, 128, 128);
    fill.addColorStop(0, '#d9a53a');
    fill.addColorStop(0.45, '#2fae9e');
    fill.addColorStop(1, '#0d3f4a');
    c.fillStyle = fill;
    c.fillRect(0, 0, 256, 256);
    c.strokeStyle = 'rgba(8,40,46,0.55)';
    c.lineWidth = 3;
    for (let i = 0; i < 70; i++) {
      const a = noise(i) * Math.PI * 2;
      c.beginPath();
      c.moveTo(128 + Math.cos(a) * 44, 128 + Math.sin(a) * 44);
      c.lineTo(128 + Math.cos(a) * 122, 128 + Math.sin(a) * 122);
      c.stroke();
    }
    c.fillStyle = '#05070a';
    c.beginPath();
    c.arc(128, 128, 48, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff';
    c.beginPath();
    c.arc(100, 96, 16, 0, Math.PI * 2);
    c.fill();
  }, 0.08);
  // A shallow dome carries the iris so it sits proud of the white on both sides.
  for (const side of [-1, 1]) {
    const dome = new THREE.SphereGeometry(r * 1.02, 32, 10, 0, Math.PI * 2, 0, 0.6);
    const p = dome.attributes.position, uv = dome.attributes.uv;
    const span = r * 1.02 * Math.sin(0.6);
    for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 + p.getX(i) / span / 2, 0.5 - p.getZ(i) / span / 2);
    b.add(dome, iris, 0, 0, 0, side * (Math.PI / 2 - 0.5));
  }
}

export function ingredientModel(id: string, w: number, h: number, d: number) {
  const b = new Batch();
  let wrap: [string, string, string, number, number, number] | undefined;
  if (id === 'bun') bun(b, w, h);
  else if (id === 'paste') toothpaste(b, w, h, d);
  else if (id === 'tire') tyre(b, w, h, d);
  else if (id === 'lava') lava(b, w, h);
  else if (id === 'clock') alarmClock(b, w, h, d);
  else if (id === 'snail') snail(b, w, h, d);
  else if (id === 'cactus') cactus(b, w, h);
  else if (id === 'void') voidOrb(b, w);
  else if (id === 'soap') soap(b, w, h, d);
  else if (id === 'sponge') sponge(b, w, h, d);
  else if (id === 'battery') carBattery(b, w, h, d);
  else if (id === 'eyeball') eyeball(b, w);
  else if (id === 'cheese') cheese(b, w, h, d);
  else if (id === 'rock') gravel(b, w, h, d);
  else if (id === 'beans') {
    can(b, w, h);
    wrap = ['BEANS', '#8f2a1f', '#f6dfb0', w * 0.49, h * 0.62, 0];
  } else if (id === 'ketchup' || id === 'mustard') {
    squeeze(b, w, h, id === 'ketchup' ? 0xc8221c : 0xf0b913);
    wrap = [id.toUpperCase(), '#7e2018', '#fff0cc', w * 0.465, h * 0.3, -h * 0.1];
  } else if (id === 'soda-cup') {
    const r = w / 2;
    b.add(cyl(r * 0.94, r * 0.7, h * 0.74, 28), std(0xf6efe0, 0.55), 0, -h * 0.13, 0);
    b.add(cyl(r, r, h * 0.035, 28), std(0xd8362c, 0.35), 0, h * 0.255, 0);
    b.add(cyl(r * 0.62, r * 0.92, h * 0.06, 28), std(0xe9f4f6, 0.15, 0.2), 0, h * 0.3, 0);
    b.beam([0, h * 0.28, 0], [r * 0.34, h * 0.5, 0], r * 0.14, std(0xd8362c, 0.35), true);
    wrap = ['FIZZ', '#f6efe0', '#1f7c86', r * 0.87, h * 0.3, -h * 0.12];
  } else if (id === 'pickle-jar') {
    const r = w / 2;
    const jar = new THREE.MeshStandardMaterial({ color: 0xbfe6c4, roughness: 0.06, metalness: 0.2, transparent: true, opacity: 0.3, depthWrite: false });
    b.add(cyl(r * 0.96, r * 0.96, h * 0.82, 24), jar, 0, -h * 0.07, 0);
    b.add(cyl(r * 0.92, r * 0.92, h * 0.05, 24), std(0x4a7a32, 0.4), 0, -h * 0.46, 0);
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9;
      b.add(new THREE.CapsuleGeometry(r * 0.2, h * 0.34, 4, 10), std(i % 2 ? 0x5f8f2c : 0x7aa838, 0.35),
        Math.cos(a) * r * 0.55, -h * 0.17 + noise(i) * h * 0.14, Math.sin(a) * r * 0.55, Math.sin(a) * 0.2, 0, Math.cos(a) * 0.2);
    }
    b.add(cyl(r * 0.84, r * 0.84, h * 0.12, 24), std(0xc8323a, 0.3, 0.5), 0, h * 0.42, 0);
    wrap = ['DILL', '#2f5c25', '#fff0cc', r * 0.99, h * 0.24, -h * 0.08];
  } else if (id === 'salt-shaker') {
    const r = w / 2;
    b.add(cyl(r * 0.8, r * 0.96, h * 0.78, 10), std(0xe8f2f2, 0.08, 0.25), 0, -h * 0.11, 0);
    b.add(lathe(`salt-cap/${w}`, [[r * 0.84, h * 0.27], [r * 0.84, h * 0.4], [r * 0.6, h * 0.49], [0.001, h * 0.5]], 20), std(0xc7ced4, 0.2, 0.95));
    wrap = ['SALT', '#273a57', '#f4f1e8', r * 0.93, h * 0.26, -h * 0.1];
  }
  const group = b.build();
  if (wrap) {
    const [text, ink, paper, radius, height, y] = wrap;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 32, 1, true), label(text, ink, paper));
    band.position.y = y;
    band.rotation.y = Math.PI / 2;
    band.castShadow = true;
    group.add(band);
  }
  // Painted here already; textureScene leaves these alone.
  group.traverse((part) => (part.userData.catalog = true));
  return group;
}
