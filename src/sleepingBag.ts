import * as THREE from 'three';
import { Batch, cyl, rbox, slab, std } from './props3d';

// The manager's sleeping bag: a quilted mummy bag on a foam mat. The head is at -Z, the foot at +Z.

// Rough enough that the scene-wide texture pass gives it a woven-looking grain.
const fabric = (color: number) => std(color, 0.82);

// Half width of the mummy outline: narrow hood, broad shoulders, tapered foot.
const outline: [number, number][] = [
  [-1.38, 0.3],
  [-1.22, 0.52],
  [-0.95, 0.62],
  [-0.55, 0.69],
  [0.1, 0.6],
  [0.8, 0.47],
  [1.22, 0.42],
  [1.38, 0.3],
];

function halfWidth(z: number) {
  const next = outline.findIndex(([end]) => end >= z);
  const i = next < 0 ? outline.length - 1 : Math.max(1, next);
  const [z0, w0] = outline[i - 1];
  const [z1, w1] = outline[i];
  return THREE.MathUtils.lerp(w0, w1, THREE.MathUtils.smoothstep(z, z0, z1));
}

// A padded shell following the outline from z0 to z1. `baffle` is the spacing of the stitched channels.
function loft(z0: number, z1: number, base: number, height: number, inset: number, baffle = 0) {
  const along = 110;
  const around = 28;
  const positions: number[] = [];
  const uvs: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= along; i++) {
    const t = i / along;
    const z = THREE.MathUtils.lerp(z0, z1, t);
    const end = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 10)), 0.5);
    const seam = baffle ? Math.pow(Math.abs(Math.sin((Math.PI * (z - z0)) / baffle)), 0.4) : 1;
    const w = (halfWidth(z) - inset) * (0.82 + 0.18 * end) * (0.955 + 0.045 * seam);
    const h = height * end * (0.72 + 0.28 * seam);
    for (let j = 0; j <= around; j++) {
      const v = (j / around) * 2 - 1;
      // Denser rows towards the sides keep the rolled edge round.
      const s = Math.sin((v * Math.PI) / 2);
      positions.push(s * w, base + h * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.6)), 0.55), z);
      uvs.push(s * w, z / 2);
      if (i < along && j < around) {
        const a = i * (around + 1) + j;
        const b = a + around + 1;
        index.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

// A soft pillow: a flattened box pinched towards its corners.
function pillow(w: number, h: number, d: number) {
  const geometry = new THREE.BoxGeometry(w, h, d, 24, 8, 16);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const z = position.getZ(i);
    const u = Math.abs((2 * x) / w);
    const v = Math.abs((2 * z) / d);
    const puff = Math.sqrt(Math.max(0, (1 - u ** 4) * (1 - v ** 4)));
    position.setXYZ(i, x * (1 - 0.09 * (1 - v ** 2)), position.getY(i) * (0.12 + 0.88 * puff), z * (1 - 0.11 * (1 - u ** 2)));
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function sleepingBag() {
  const shell = fabric(0x2c8581);
  const back = fabric(0x1d5a5c);
  const lining = fabric(0xe9a447);
  const linen = fabric(0xf2e5c4);
  const zip = std(0xe7bd64, 0.35, 0.5);
  const strap = std(0x25272d, 0.7);
  const bag = new Batch();

  // Foam mat, then the back panel and hood lying flat on it.
  bag.add(slab(1.5, 2.94, 0.05, 0.2), std(0x3b4252, 0.9), 0, 0, 0);
  bag.add(loft(-1.42, 1.41, 0.05, 0.09, -0.03), back);
  // Quilted top, open at the chest.
  bag.add(loft(-0.58, 1.38, 0.09, 0.25, 0.015, 0.28), shell);
  // Turned-down collar showing the lining.
  bag.add(loft(-0.72, -0.34, 0.2, 0.16, -0.005), lining);
  // Padded rim around the hood.
  const rim = new THREE.CatmullRomCurve3(
    [
      [-0.62, -0.58],
      [-0.6, -0.98],
      [-0.46, -1.27],
      [0, -1.39],
      [0.46, -1.27],
      [0.6, -0.98],
      [0.62, -0.58],
    ].map(([x, z]) => new THREE.Vector3(x, 0.15, z)),
  );
  bag.add(new THREE.TubeGeometry(rim, 48, 0.075, 10), shell);
  bag.add(pillow(0.9, 0.23, 0.52), linen, 0, 0.25, -0.98, 0.06, 0.05, 0);

  // Zipper down the right side, following the outline, with its pull hanging near the collar.
  const teeth = new THREE.CatmullRomCurve3(
    Array.from({ length: 16 }, (_, i) => {
      const z = -0.36 + i * 0.105;
      return new THREE.Vector3((halfWidth(z) - 0.015) * 0.86, 0.09 + 0.25 * 0.66, z);
    }),
  );
  bag.add(new THREE.TubeGeometry(teeth, 60, 0.012, 6), zip);
  bag.add(rbox(0.035, 0.018, 0.11, 0.008), zip, (halfWidth(-0.36) - 0.015) * 0.86 + 0.02, 0.27, -0.33, 0, 0.5, -0.5);

  // A spare blanket rolled up and strapped at the foot of the mat.
  bag.add(cyl(0.13, 0.13, 0.96, 24), fabric(0xb8403a), 0, 0.18, 1.6, 0, 0, Math.PI / 2);
  for (const x of [-0.27, 0.27]) bag.add(cyl(0.138, 0.138, 0.06, 24), strap, x, 0.18, 1.6, 0, 0, Math.PI / 2);
  for (const x of [-0.481, 0.481])
    for (const r of [0.04, 0.085]) bag.add(new THREE.TorusGeometry(r, 0.007, 6, 24), linen, x, 0.18, 1.6, 0, Math.PI / 2, 0);

  return bag.build();
}
