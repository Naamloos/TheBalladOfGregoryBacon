import * as THREE from 'three';
import { upholstery, shingles } from './surfaces';
import { nightGlow } from './glow';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Procedural scenery models. Every builder returns a Group whose local origin sits on the floor (or on the
// surface the prop stands on) and whose +Z side is the front. Static detail is batched per material so a
// whole prop costs only a few draw calls.

const materials = new Map<string, THREE.MeshStandardMaterial>();
export function std(color: number, roughness = 0.6, metalness = 0, emissive = 0, intensity = 1) {
  const key = [color, roughness, metalness, emissive, intensity].join('/');
  let material = materials.get(key);
  if (!material) {
    material = new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide });
    if (emissive) {
      material.emissive.setHex(emissive);
      material.emissiveIntensity = intensity;
    }
    materials.set(key, material);
  }
  return material;
}
export const glass = new THREE.MeshStandardMaterial({
  color: 0x9fd0dc,
  roughness: 0.08,
  metalness: 0.1,
  transparent: true,
  opacity: 0.32,
  depthWrite: false,
});

const geometries = new Map<string, THREE.BufferGeometry>();
function cached<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  let geometry = geometries.get(key);
  if (!geometry) geometries.set(key, (geometry = make()));
  return geometry as T;
}

export const rbox = (w: number, h: number, d: number, r = 0.03) =>
  cached(`rbox/${w}/${h}/${d}/${r}`, () =>
    new RoundedBoxGeometry(w, h, d, 3, Math.max(0.002, Math.min(r, Math.min(w, h, d) / 2 - 0.001))),
  );
export const cyl = (rTop: number, rBottom: number, h: number, segments = 16) =>
  cached(`cyl/${rTop}/${rBottom}/${h}/${segments}`, () => new THREE.CylinderGeometry(rTop, rBottom, h, segments));
export const ball = (r: number, segments = 14) =>
  cached(`ball/${r}/${segments}`, () => new THREE.SphereGeometry(r, segments, Math.ceil(segments * 0.7)));
export const lathe = (key: string, points: [number, number][], segments = 28) =>
  cached('lathe/' + key, () => new THREE.LatheGeometry(points.map(([r, y]) => new THREE.Vector2(r, y)), segments));

// Closed rounded rectangle centred on the origin.
export function rrect(w: number, h: number, r: number) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  r = Math.max(0.005, Math.min(r, w / 2 - 0.001, h / 2 - 0.001));
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  return s;
}
// Flat slab with rounded corners and bevelled edges: x in +-w/2, z in +-d/2, y from 0 to h.
export const slab = (w: number, d: number, h: number, r: number, b = 0.012) =>
  cached(`slab/${w}/${d}/${h}/${r}/${b}`, () => {
    const g = new THREE.ExtrudeGeometry(rrect(w - 2 * b, d - 2 * b, Math.max(0.01, r - b)), {
      depth: h - 2 * b,
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 6,
    });
    g.rotateX(-Math.PI / 2);
    g.translate(0, b, 0);
    return g;
  });
// Extrude a profile drawn in the XY plane along Z, centred on z = 0, total thickness `thick`.
export function frontProfile(shape: THREE.Shape, thick: number, b = 0) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: thick - 2 * b,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 3,
    curveSegments: 12,
  });
  g.translate(0, 0, -(thick - 2 * b) / 2);
  return g;
}
// Extrude a side profile drawn as (z, y) along X, centred on x = 0.
export function sideProfile(shape: THREE.Shape, width: number, b = 0) {
  const g = frontProfile(shape, width, b);
  g.rotateY(-Math.PI / 2);
  return g;
}

const scratch = { m: new THREE.Matrix4(), q: new THREE.Quaternion(), e: new THREE.Euler(), p: new THREE.Vector3(), s: new THREE.Vector3() };

// Collects geometry per material and merges it into one mesh per material.
export class Batch {
  private parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    rx = 0,
    ry = 0,
    rz = 0,
    sx = 1,
    sy = sx,
    sz = sx,
  ) {
    const { m, q, e, p, s } = scratch;
    m.compose(p.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), s.set(sx, sy, sz));
    const g = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(m);
    const list = this.parts.get(material);
    if (list) list.push(g);
    else this.parts.set(material, [g]);
    return this;
  }
  // Beam from (x0,y0,z0) to (x1,y1,z1) with a square section.
  beam(
    a: [number, number, number],
    b: [number, number, number],
    thick: number,
    material: THREE.Material,
    round = false,
  ) {
    const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const length = v.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
    const e = new THREE.Euler().setFromQuaternion(q);
    const geometry = round ? cyl(thick / 2, thick / 2, length, 10) : rbox(thick, length, thick, thick * 0.25);
    return this.add(geometry, material, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, e.x, e.y, e.z);
  }
  build(shadow = true) {
    const group = new THREE.Group();
    for (const [material, list] of this.parts) {
      const mesh = new THREE.Mesh(list.length > 1 ? mergeGeometries(list, false) : list[0], material);
      mesh.castShadow = shadow && !material.transparent;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return group;
  }
}

const steel = () => std(0xaab3ba, 0.28, 0.75);
const cream = 0xf2e5c4;

// A counter or cabinet block with an overhanging rounded top, kick plate and fluted front.
// Local +Z is the front. Footprint w x d, height to the top surface is 1.09 for counters.
export function cabinet(w: number, d: number, bodyColor: number, topColor = cream, topY = 1.0, fluted = true) {
  const b = new Batch();
  const bodyH = topY - 0.1;
  b.add(rbox(w - 0.02, bodyH, d - 0.06, 0.04), std(bodyColor, 0.45, 0.05), 0, 0.1 + bodyH / 2, 0);
  b.add(rbox(w - 0.1, 0.14, d - 0.16, 0.03), std(0x2b2f36, 0.5, 0.3), 0, 0.07, 0);
  b.add(slab(w + 0.04, d + 0.14, 0.03, 0.11), steel(), 0, topY - 0.015, 0);
  b.add(slab(w + 0.02, d + 0.12, 0.09, 0.1), std(topColor, 0.32), 0, topY, 0);
  if (fluted) {
    const count = Math.max(1, Math.round(w / 1.45));
    const span = w / count;
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5) * span - w / 2;
      b.add(rbox(span - 0.06, 0.61, 0.06, 0.03), std(cream), x, 0.55, d / 2);
      b.add(rbox(span - 0.11, 0.56, 0.06, 0.03), std(bodyColor), x, 0.55, d / 2 + 0.01);
      for (let j = -2; j <= 2; j++)
        b.add(rbox(0.065, 0.42, 0.04, 0.018), std(cream), x + j * span * 0.14, 0.55, d / 2 + 0.04);
    }
    for (const side of [-1, 1]) {
      for (const y of [0.17, topY - 0.095])
        b.add(rbox(w - 0.02, 0.045, 0.06, 0.015), steel(), 0, y, side * d / 2);
      b.add(rbox(w - 0.03, 0.026, 0.035, 0.01), std(0xffcc75, 0.4, 0, 0xffaa44, 0.7),
        0, 0.867, side * d / 2);
    }
  }
  return b.build();
}

export function pantryFittings() {
  const b = new Batch();
  const frame = std(0x153e40, 0.48);
  const enamel = std(0x368b84, 0.46);
  const liner = std(0x654128, 0.88);
  const rail = std(0xa8743a, 0.7);
  for (const side of [-1, 1]) {
    for (const x of [-0.93, 0, 0.93]) {
      b.add(rbox(0.91, 0.58, 0.035, 0.016), frame, x, 0.46, side * 0.99);
      b.add(rbox(0.86, 0.49, 0.04, 0.019), enamel, x, 0.46, side * 1.005);
      b.add(rbox(0.36, 0.07, 0.03, 0.014), frame, x, 0.37, side * 1.03);
      b.add(cyl(0.019, 0.019, 0.32, 8), steel(), x, 0.39, side * 1.055, 0, 0, Math.PI / 2);
      b.add(slab(0.88, 0.78, 0.025, 0.04, 0.005), liner, x, 0.876, side * 0.68);
      b.add(rbox(0.9, 0.09, 0.035, 0.01), rail, x, 0.94, side * 1.06);
      b.add(rbox(0.9, 0.23, 0.04, 0.01), rail, x, 1, side * 0.28);
    }
    for (const x of [-1.395, -0.465, 0.465, 1.395])
      b.add(rbox(0.035, 0.18, 0.8, 0.01), rail, x, 0.97, side * 0.68);
    for (const x of [-1.73, 1.73])
      for (let j = 0; j < 5; j++)
        b.add(rbox(0.4, 0.029, 0.04, 0.012), frame, x, 0.31 + j * 0.07, side);
    b.add(rbox(3.84, 0.04, 0.045, 0.012), steel(), 0, 1.32, side * 0.4);
  }
  for (let i = -2; i <= 2; i++)
    b.add(rbox(0.028, 0.13, 0.78, 0.01), steel(), i * 0.93, 1.38, 0);
  return b.build();
}

export function packingBench() {
  const b = new Batch();
  const red = std(0xb33129, 0.42);
  const wood = std(0xa8743a, 0.75);
  const kraft = std(0xd7ae76, 0.85);
  b.add(rbox(1.84, 0.11, 0.94, 0.045), steel(), 0, 0.865, 0);
  b.add(slab(1.8, 0.9, 0.04, 0.06), wood, 0, 0.9, 0);
  b.add(rbox(1.68, 0.09, 0.81, 0.025), red, 0, 0.19, 0);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      b.add(rbox(0.09, 0.76, 0.09, 0.02), steel(), side * 0.79, 0.45, end * 0.36);
      b.add(cyl(0.06, 0.065, 0.1, 10), std(0x212932), side * 0.79, 0.05, end * 0.36);
    }
    b.add(rbox(1.65, 0.22, 0.05, 0.02), red, 0, 0.71, side * 0.38);
    for (const x of [-0.4, 0.4])
      b.add(rbox(0.28, 0.04, 0.05, 0.018), steel(), x, 0.71, side * 0.42);
    for (let i = 0; i < (side > 0 ? 6 : 4); i++)
      b.add(rbox(0.56, 0.043, 0.61, 0.015), kraft, side * 0.39, 0.262 + i * 0.048, 0, 0, Math.sin(i) * 0.046);
    b.add(rbox(0.09, side > 0 ? 0.3 : 0.205, 0.66, 0.008), std(cream), side * 0.39, side > 0 ? 0.39 : 0.34, 0);
  }
  return b.build();
}

export function coffeeStation() {
  const b = new Batch();
  const paper = std(0xffedcd);
  const red = std(0xca3430);
  const rim = new THREE.TorusGeometry(0.087, 0.007, 6, 20);
  b.add(slab(0.87, 0.4, 0.04, 0.055), steel());
  for (let i = -1; i <= 1; i++) {
    const x = i * 0.26;
    const count = 6 - 2 * i;
    b.add(cyl(0.086, 0.064, 0.22, 20), paper, x, 0.15, 0);
    b.add(cyl(0.083, 0.074, 0.085, 20), i ? red : std(0x287a78), x, 0.16, 0);
    b.add(cyl(0.085, 0.085, count * 0.022, 20), paper, x, 0.26 + count * 0.011, 0);
    for (let j = 0; j <= count; j++) b.add(rim, paper, x, 0.26 + j * 0.022, 0, Math.PI / 2);
    b.add(cyl(0.079, 0.079, 0.004, 20), std(0x906749), x, 0.26 + count * 0.022, 0);
  }
  return b.build();
}

export function pickupBell() {
  const b = new Batch();
  b.add(cyl(0.112, 0.13, 0.045, 24), std(0x222630), 0, 0.022, 0);
  b.add(ball(0.108, 24), steel(), 0, 0.05, 0, 0, 0, 0, 1, 0.8, 1);
  b.add(cyl(0.011, 0.011, 0.05, 12), steel(), 0, 0.146, 0);
  b.add(cyl(0.035, 0.04, 0.022, 16), std(0xc93632), 0, 0.177, 0);
  return b.build();
}

// Cash register on the counter, origin on the counter top, screen facing +Z.
export function register(color: number) {
  const b = new Batch();
  const body = std(color, 0.4, 0.1);
  b.add(rbox(0.58, 0.2, 0.48, 0.05), body, 0, 0.1, 0);
  b.add(rbox(0.4, 0.025, 0.012, 0.005), std(0x14191a), 0, 0.07, 0.24);
  b.add(rbox(0.5, 0.045, 0.24, 0.02), std(0x2b3436, 0.5), 0, 0.22, 0.09, 0.35);
  const key = rbox(0.07, 0.03, 0.06, 0.012);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      b.add(key, std(j === 2 ? 0xffc230 : cream, 0.4), -0.15 + i * 0.1, 0.255 + j * 0.017, 0.14 - j * 0.058, 0.35);
  b.add(cyl(0.03, 0.04, 0.2, 10), std(0x2b3436, 0.5), 0, 0.29, -0.12);
  b.add(rbox(0.46, 0.3, 0.07, 0.035), std(0x1e2a2c, 0.45), 0, 0.5, -0.12, -0.25);
  b.add(rbox(0.4, 0.22, 0.015, 0.02), std(0x1e5a56, 0.25, 0, 0x2bd6c4, 0.7), 0, 0.5, -0.082, -0.25);
  b.add(rbox(0.38, 0.15, 0.028, 0.012), body, 0, 0.5, -0.166, -0.25);
  b.add(rbox(0.31, 0.095, 0.015, 0.006), std(0x102627), 0, 0.5, -0.187, -0.25);
  for (let i = 0; i < 6; i++)
    b.add(rbox(0.035, 0.012, 0.01, 0.004), std(0x6dffe4, 0.3, 0, 0x2bd6c4, 0.8), i * 0.046 - 0.115, 0.5, -0.201);
  return b.build();
}

// Old CRT monitor for the shift manager. Origin at its centre, screen facing +Z.
export function monitor() {
  const b = new Batch();
  const shell = std(0x263230, 0.5, 0.1);
  b.add(rbox(0.94, 0.63, 0.24, 0.07), shell, 0, 0, 0);
  b.add(rbox(0.7, 0.5, 0.24, 0.12), shell, 0, -0.02, -0.2);
  b.add(rbox(0.8, 0.5, 0.03, 0.04), std(0x0c2a22, 0.2, 0, 0x0e5a40, 0.8), 0, 0, 0.106);
  b.add(ball(0.018, 8), std(0x44ff88, 0.3, 0, 0x22cc55), 0.4, -0.285, 0.12);
  for (let i = 0; i < 5; i++) b.add(rbox(0.4, 0.012, 0.02, 0.004), std(0x151e1c), 0, 0.12 - i * 0.04, -0.33);
  return b.build();
}

// Stainless coffee urn on the counter. Origin on the counter top, spigot toward +Z.
export function urn() {
  const b = new Batch();
  const enamel = std(0x35312d, 0.35, 0.45);
  const profile: [number, number][] = [
    [0.001, 0],
    [0.19, 0],
    [0.21, 0.025],
    [0.21, 0.09],
    [0.19, 0.11],
    [0.2, 0.2],
    [0.235, 0.32],
    [0.24, 0.43],
    [0.225, 0.52],
    [0.18, 0.57],
    [0.001, 0.575],
  ];
  b.add(lathe('urn', profile, 24), enamel);
  b.add(
    lathe('urn-lid', [
      [0.17, 0.568],
      [0.185, 0.59],
      [0.13, 0.615],
      [0.05, 0.635],
      [0.001, 0.64],
    ], 20),
    steel(),
  );
  b.add(ball(0.04, 10), std(0x151515, 0.5), 0, 0.665, 0);
  for (const y of [0.13, 0.5]) b.add(new THREE.TorusGeometry(y > 0.3 ? 0.228 : 0.206, 0.012, 6, 24), steel(), 0, y, 0, Math.PI / 2);
  b.add(cyl(0.02, 0.02, 0.14, 8), steel(), 0, 0.22, 0.27, Math.PI / 2);
  b.add(rbox(0.035, 0.1, 0.02, 0.01), std(0xc93632, 0.5), 0, 0.28, 0.33);
  b.add(cyl(0.017, 0.017, 0.3, 8), std(0xc8a24a, 0.3, 0.7), 0.0, 0.34, 0.235);
  return b.build();
}

function arch(radius: number, straight: number, bottom = 0) {
  const s = new THREE.Shape();
  s.moveTo(-radius, bottom);
  s.lineTo(radius, bottom);
  s.lineTo(radius, straight);
  s.absarc(0, straight, radius, 0, Math.PI, false);
  s.lineTo(-radius, bottom);
  return s;
}
// Jukebox with an arched top and a glowing front panel. Local +Z is the front, origin on the floor.
export function jukebox(color: number) {
  const b = new Batch();
  const w = 1.28;
  const r = w / 2;
  const bevel = 0.04;
  const straight = 2.4 - r;
  b.add(frontProfile(arch(r - bevel, straight, bevel), 0.84, bevel), std(color, 0.32, 0.2));
  b.add(rbox(1.36, 0.14, 0.9, 0.04), std(0x2a1c20, 0.5), 0, 0.07, 0);
  const frame = arch(r - 0.02, straight, 0.03);
  frame.holes.push(arch(0.53, straight, 0.14));
  b.add(frontProfile(frame, 0.06, 0), std(0xffba39, 0.28, 0.65), 0, 0, 0.43);
  const neon = new THREE.MeshBasicMaterial({ color: 0x5cf4d6 });
  b.add(new THREE.TorusGeometry(0.505, 0.012, 6, 36, Math.PI), neon, 0, straight, 0.465);
  for (const side of [-1, 1]) b.add(cyl(0.012, 0.012, straight - 0.17, 6), neon, side * 0.505, 0.17 + (straight - 0.17) / 2, 0.465);
  // Speaker grille and coin slot at the base.
  b.add(rbox(0.3, 0.05, 0.02, 0.01), std(0x15151f), 0, 0.27, 0.43);
  return b.build();
}

// Booth seat and curved back. Local +Z is the front (toward the table); origin on the floor at the seat centre.
export function booth(color: number) {
  const b = new Batch();
  const vinyl = std(color, 0.34, 0.05);
  vinyl.map = upholstery;
  b.add(rbox(2.12, 0.3, 0.54, 0.05), std(0x392c32, 0.5), 0, 0.15, 0.0);
  b.add(rbox(2.2, 0.2, 0.62, 0.09), vinyl, 0, 0.42, 0);
  const back = new THREE.Shape();
  const bw = 2.2 - 0.08;
  const top = 0.92 - 0.04;
  const rr = 0.3;
  back.moveTo(-bw / 2, 0.04);
  back.lineTo(bw / 2, 0.04);
  back.lineTo(bw / 2, top - rr);
  back.absarc(bw / 2 - rr, top - rr, rr, 0, Math.PI / 2, false);
  back.lineTo(-bw / 2 + rr, top);
  back.absarc(-bw / 2 + rr, top - rr, rr, Math.PI / 2, Math.PI, false);
  back.lineTo(-bw / 2, 0.04);
  b.add(frontProfile(back, 0.16, 0.04), vinyl, 0, 0.37, -0.32);
  const piping = std(cream, 0.45);
  const pad = std(color, 0.38, 0.05);
  b.add(rbox(2.07, 0.71, 0.06, 0.03), piping, 0, 0.87, -0.22);
  for (let j = -4; j <= 4; j++) {
    const x = j * 0.222;
    b.add(rbox(0.221, 0.64, 0.12, 0.055), pad, x, 0.87, -0.175);
    b.add(cyl(0.022, 0.022, 0.012, 10), std(0x891d22), x, 0.89, -0.114, Math.PI / 2);
  }
  b.add(rbox(2.18, 0.03, 0.62, 0.014), piping, 0, 0.42, 0.006);
  b.add(rbox(2.16, 0.055, 0.56, 0.02), steel(), 0, 0.24, 0);
  for (const side of [-1, 1]) {
    b.add(rbox(0.055, 0.71, 0.17, 0.027), steel(), side * 1.08, 0.8, -0.316);
    b.add(rbox(0.055, 0.58, 0.08, 0.027), piping, side * 1.085, 0.81, -0.315);
  }
  return b.build();
}

export function tableCaddy() {
  const b = new Batch();
  const napkin = std(0xffefd0);
  const dark = std(0x222930);
  b.add(slab(0.4, 0.47, 0.038, 0.06), steel());
  b.add(rbox(0.32, 0.26, 0.19, 0.045), std(0x287a78), 0, 0.155, -0.1);
  b.add(rbox(0.27, 0.024, 0.092, 0.012), dark, 0, 0.28, -0.1);
  b.add(rbox(0.21, 0.095, 0.012, 0.005), napkin, 0, 0.322, -0.1, 0.24);
  for (const side of [-1, 1]) {
    b.add(rbox(0.26, 0.16, 0.02, 0.01), steel(), 0, 0.157, -0.1 + side * 0.094);
    b.add(rbox(0.19, 0.084, 0.018, 0.009), napkin, 0, 0.156, -0.1 + side * 0.102);
    const x = side * 0.085;
    const sauce = std(side < 0 ? 0xb72d20 : 0xe7a624);
    b.add(cyl(0.057, 0.064, 0.17, 16), sauce, x, 0.12, 0.115);
    b.add(cyl(0.03, 0.057, 0.04, 16), sauce, x, 0.225, 0.115);
    b.add(cyl(0.033, 0.033, 0.025, 12), napkin, x, 0.254, 0.115);
    b.add(cyl(0.008, 0.02, 0.052, 10), sauce, x, 0.292, 0.115);
  }
  return b.build();
}

// Pedestal table foot: flared base, slim column and top plate. Origin on the floor.
export function pedestal() {
  const b = new Batch();
  b.add(
    lathe('pedestal', [
      [0.001, 0],
      [0.38, 0],
      [0.38, 0.03],
      [0.3, 0.06],
      [0.12, 0.1],
      [0.07, 0.17],
      [0.07, 0.6],
      [0.13, 0.68],
      [0.21, 0.71],
      [0.001, 0.71],
    ]),
    std(0x454954, 0.35, 0.6),
  );
  return b.build();
}
export const stoolSeat = () =>
  lathe('stool-seat', [
    [0.001, 0.105],
    [0.2, 0.105],
    [0.235, 0.13],
    [0.245, 0.17],
    [0.24, 0.21],
    [0.215, 0.24],
    [0.15, 0.25],
    [0.001, 0.255],
  ]);
export const stoolFrame = () =>
  lathe('stool-frame', [
    [0.001, -0.25],
    [0.235, -0.25],
    [0.235, -0.225],
    [0.2, -0.205],
    [0.06, -0.185],
    [0.045, -0.1],
    [0.045, 0.06],
    [0.12, 0.1],
    [0.2, 0.105],
    [0.001, 0.105],
  ]);

export function pendantShade() {
  return lathe('shade', [
    [0.05, 0.16],
    [0.09, 0.14],
    [0.2, 0.05],
    [0.33, -0.08],
    [0.41, -0.16],
    [0.39, -0.16],
    [0.3, -0.1],
    [0.15, 0.02],
    [0.05, 0.1],
  ]);
}

// Stainless grill with glowing grates and a hood. Local +Z is the front, origin at the floor centre of the unit.
export function grillRig() {
  const b = new Batch();
  const dark = std(0x454449, 0.4, 0.5);
  const hot = std(0xff6a1f, 0.5, 0, 0xff4a0a, 1.2);
  const iron = std(0x25252a, 0.5, 0.6);
  b.add(rbox(3.1, 0.8, 2, 0.06), dark, 0, 0.5, 0);
  b.add(rbox(2.94, 0.14, 1.86, 0.04), iron, 0, 0.07, 0);
  b.add(rbox(3.12, 0.14, 1.98, 0.04), steel(), 0, 0.91, 0);
  b.add(rbox(3.06, 0.42, 0.09, 0.035), steel(), 0, 1.21, -0.94);
  b.add(rbox(2.95, 0.08, 0.13, 0.025), dark, 0, 1.42, -0.94);
  for (const side of [-1, 1]) {
    b.add(rbox(0.08, 0.18, 1.86, 0.03), steel(), side * 1.51, 1.08, 0);
    b.add(rbox(0.17, 0.06, 0.02, 0.02), hot, side * 1.28, 0.68, 1.01);
  }
  const frame = rrect(3.14, 2.0, 0.08);
  frame.holes.push(rrect(2.9, 1.8, 0.05));
  const frameGeo = new THREE.ExtrudeGeometry(frame, { depth: 0.07, bevelEnabled: false, curveSegments: 6 });
  frameGeo.rotateX(-Math.PI / 2);
  b.add(frameGeo, steel(), 0, 0.96, 0);
  b.add(rbox(2.9, 0.02, 1.8, 0.01), iron, 0, 0.99, 0);
  for (const x of [-1.05, -0.35, 0.35, 1.05]) {
    for (const radius of [0.18, 0.29])
      for (const z of [-0.44, 0.44])
        b.add(new THREE.TorusGeometry(radius, 0.027, 6, 24), hot, x, 1, z, Math.PI / 2);
  }
  for (let i = -10; i <= 10; i++)
    b.add(cyl(0.026, 0.026, 1.82, 8), dark, i * 0.14, 1.036, 0, Math.PI / 2);
  for (const z of [-0.84, 0, 0.84])
    b.add(rbox(2.9, 0.04, 0.055, 0.012), dark, 0, 1.038, z);
  b.add(rbox(2.88, 0.41, 0.03, 0.01), std(0x374150, 0.45, 0.4), 0, 0.4, 1.005);
  for (let j = 0; j < 4; j++) b.add(rbox(2.66, 0.022, 0.03, 0.008), std(0x818993, 0.3, 0.7), 0, 0.24 + j * 0.08, 1.02);
  for (const dx of [-0.95, -0.35, 0.35, 0.95]) {
    for (let i = -3; i <= 3; i++) {
      const a = i * 0.7;
      b.add(new THREE.BoxGeometry(0.009, 0.025, 0.01), std(cream, 0.5),
        dx + Math.sin(a) * 0.115, 0.68 + Math.cos(a) * 0.115, 1.011, 0, 0, -a);
    }
    b.add(cyl(0.085, 0.085, 0.02, 20), steel(), dx, 0.68, 1.02, Math.PI / 2);
    b.add(cyl(0.065, 0.07, 0.07, 16), std(0xc93632, 0.4, 0.1), dx, 0.68, 1.06, Math.PI / 2);
    b.add(rbox(0.014, 0.075, 0.02, 0.005), std(cream, 0.5), dx, 0.7, 1.105);
  }
  // Exhaust hood with a flue to the ceiling and a warm heat lamp underneath.
  const s = new THREE.Shape();
  s.moveTo(-0.98, 3.26);
  s.lineTo(0.98, 3.26);
  s.lineTo(0.98, 3.42);
  s.lineTo(0.36, 3.85);
  s.lineTo(0.3, 4.92);
  s.lineTo(-0.3, 4.92);
  s.lineTo(-0.36, 3.85);
  s.lineTo(-0.98, 3.42);
  s.lineTo(-0.98, 3.26);
  const hood = sideProfile(s, 3.1, 0.03);
  b.add(hood, std(0x868885, 0.35, 0.7), 0, 0, -0.12);
  for (const x of [-0.94, 0, 0.94]) {
    b.add(rbox(0.89, 0.045, 1.54, 0.02), iron, x, 3.24, -0.1);
    for (let j = -4; j <= 4; j++)
      b.add(new THREE.BoxGeometry(0.045, 0.04, 1.45), steel(), x + j * 0.093, 3.21, -0.1);
  }
  for (const side of [-1, 1]) b.add(cyl(0.05, 0.05, 2.3, 10), steel(), side * 1.45, 2.14, -0.96);
  b.add(cyl(0.035, 0.035, 2.6, 8), std(0xffb870, 0.4, 0, 0xff8a30, 1.4), 0, 3.2, 0.2, 0, 0, Math.PI / 2);
  return b.build();
}

// Two-door restock fridge. Local +Z is the front, origin at the floor centre.
export function fridgeRig() {
  const b = new Batch();
  const shell = std(0xafbfbb, 0.38, 0.4);
  const gasket = std(0x25363b, 0.45);
  const enamel = std(0x2d7472, 0.31, 0.2);
  b.add(rbox(2.44, 3, 2.05, 0.1), enamel, 0, 1.5, 0);
  b.add(rbox(2.39, 2.86, 0.08, 0.04), gasket, 0, 1.55, 1.01);
  for (const side of [-1, 1]) {
    b.add(rbox(1.17, 2.86, 0.06, 0.05), std(0xc2d0cc, 0.3, 0.55), side * 0.605, 1.56, 1.04);
    b.add(rbox(1.08, 2.27, 0.055, 0.025), enamel, side * 0.605, 1.67, 1.074);
    for (const y of [0.72, 2.17]) {
      b.add(rbox(0.15, 0.095, 0.075, 0.02), steel(), side * 1.125, y, 1.12);
      b.add(cyl(0.035, 0.035, 0.16, 10), gasket, side * 1.18, y, 1.14);
    }
    b.add(cyl(0.036, 0.036, 0.92, 12), steel(), side * 0.16, 1.48, 1.205);
    b.add(cyl(0.041, 0.041, 0.6, 12), gasket, side * 0.16, 1.48, 1.205);
    for (const y of [1.05, 1.91]) b.add(cyl(0.036, 0.036, 0.14, 10), steel(), side * 0.16, y, 1.15, Math.PI / 2);
    for (let i = -3; i <= 3; i++)
      b.add(rbox(0.04, 0.18, 0.018, 0.008), shell, side * 0.605 + i * 0.09, 0.79, 1.108);
  }
  for (let i = 0; i < 5; i++) b.add(rbox(1.96, 0.024, 0.02, 0.008), std(0x394857, 0.5), 0, 0.21 + i * 0.054, 1.08);
  b.add(rbox(2.2, 0.06, 0.1, 0.03), steel(), 0, 3.02, 0.98);
  for (const x of [-1.0, 1.0]) b.add(rbox(0.14, 0.1, 0.14, 0.03), std(0x20262c, 0.7), x, 0.05, 0.9);
  return b.build();
}

// Pedal bin with swing flap, ribs and a domed lid. Origin on the floor, pedal toward +Z.
export function trashCan() {
  const b = new Batch();
  const body = std(0x4a5a6a, 0.38, 0.55);
  const dark = std(0x2b3640, 0.45, 0.4);
  b.add(
    lathe('bin', [
      [0.001, 0.02],
      [0.28, 0.02],
      [0.31, 0.05],
      [0.335, 0.12],
      [0.355, 0.4],
      [0.37, 0.95],
      [0.001, 0.95],
    ], 32),
    body,
  );
  b.add(new THREE.TorusGeometry(0.346, 0.014, 6, 32), steel(), 0, 0.36, 0, Math.PI / 2);
  b.add(new THREE.TorusGeometry(0.364, 0.014, 6, 32), steel(), 0, 0.72, 0, Math.PI / 2);
  b.add(new THREE.TorusGeometry(0.373, 0.02, 6, 32), steel(), 0, 0.95, 0, Math.PI / 2);
  // Lid ring with a round opening, a dark interior and a tilted swing flap.
  b.add(
    lathe('bin-lid', [
      [0.18, 1.03],
      [0.2, 1.07],
      [0.3, 1.05],
      [0.37, 1.0],
      [0.385, 0.95],
      [0.355, 0.95],
      [0.3, 0.99],
      [0.18, 1.0],
    ], 32),
    dark,
  );
  b.add(cyl(0.18, 0.18, 0.012, 20), std(0x08090b, 0.9), 0, 1.0, 0);
  b.add(cyl(0.15, 0.15, 0.018, 20), steel(), 0, 1.045, -0.02, 0.38);
  b.add(rbox(0.1, 0.03, 0.03, 0.01), steel(), 0, 1.08, 0.13);
  b.add(cyl(0.012, 0.012, 0.3, 8), steel(), 0, 1.04, -0.14, 0, 0, Math.PI / 2);
  // Foot pedal with a hinge arm up the front.
  b.add(rbox(0.22, 0.035, 0.16, 0.015), dark, 0, 0.04, 0.46, 0.12);
  b.add(rbox(0.04, 0.035, 0.12, 0.012), steel(), -0.07, 0.07, 0.36);
  b.add(rbox(0.04, 0.035, 0.12, 0.012), steel(), 0.07, 0.07, 0.36);
  b.add(rbox(0.12, 0.05, 0.03, 0.012), steel(), 0, 0.06, 0.4);
  return b.build();
}

// Streetlamp: stepped iron base, fluted column and two scrolled arms carrying six-sided lanterns.
export const lampHeight = 4.75;
export function streetLamp() {
  const b = new Batch();
  const iron = std(0x243038, 0.42, 0.65);
  const gilt = std(0xc9a24a, 0.3, 0.8);
  const light = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
  b.add(
    lathe('lamp-base', [
      [0.001, 0], [0.3, 0], [0.3, 0.1], [0.23, 0.14], [0.23, 0.22], [0.17, 0.3],
      [0.14, 0.82], [0.18, 0.86], [0.18, 0.92], [0.09, 1.02], [0.001, 1.02],
    ], 8),
    iron,
  );
  b.add(cyl(0.055, 0.085, 3.9, 10), iron, 0, 2.97, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    b.add(cyl(0.012, 0.016, 2.3, 5), iron, Math.cos(a) * 0.08, 2.15, Math.sin(a) * 0.08);
  }
  for (const y of [1.06, 3.3, 4.86]) b.add(new THREE.TorusGeometry(0.09, 0.028, 6, 16), gilt, 0, y, 0, Math.PI / 2);
  b.add(ball(0.085, 10), gilt, 0, 4.98, 0);
  b.add(cyl(0.001, 0.035, 0.28, 8), gilt, 0, 5.18, 0);
  for (const side of [-1, 1]) {
    const arm = new THREE.CatmullRomCurve3(
      [[0, 4.6], [0.2, 4.98], [0.46, 5.12], [0.66, 5.02], [0.66, 4.86]].map(([x, y]) => new THREE.Vector3(side * x, y, 0)),
    );
    b.add(new THREE.TubeGeometry(arm, 24, 0.032, 6), iron);
    b.add(new THREE.TorusGeometry(0.11, 0.018, 6, 16, Math.PI * 1.6), iron, side * 0.2, 4.72, 0);
    const x = side * 0.66;
    b.add(cyl(0.03, 0.24, 0.17, 6), iron, x, 4.82, 0);
    b.add(ball(0.035, 8), gilt, x, 4.92, 0);
    b.add(cyl(0.19, 0.12, 0.38, 6), light, x, lampHeight - 0.21, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6;
      const dx = Math.sin(a), dz = Math.cos(a);
      b.beam([x + dx * 0.125, 4.35, dz * 0.125], [x + dx * 0.198, 4.74, dz * 0.198], 0.022, iron);
    }
    b.add(cyl(0.135, 0.07, 0.07, 6), iron, x, 4.32, 0);
    b.add(ball(0.035, 8), gilt, x, 4.26, 0);
  }
  return b.build(false);
}

// Window with frame, sill, glowing pane, muntins and shutters. Origin on the wall plane, centred, facing +Z.
const houseGlass = nightGlow(0xffb95c, 0.03, 1);
// `face` is +1 for a window on the front wall and -1 for one on the back.
function addWindow(b: Batch, x: number, y: number, z: number, w: number, h: number, shutter: number, face = 1) {
  const trim = std(0xf3ead5, 0.6), curtain = std(0xfff3dc, 0.9);
  b.add(rbox(w + 0.1, h + 0.1, 0.1, 0.03), trim, x, y, z + face * 0.04);
  b.add(rbox(w, h, 0.05, 0.015), houseGlass, x, y, z + face * 0.1);
  // Net curtains drawn back to either side of the glass.
  b.add(rbox(w - 0.06, 0.16, 0.02, 0.004), curtain, x, y + h / 2 - 0.09, z + face * 0.123);
  for (const side of [-1, 1])
    for (const [out, long] of [[0.06, 0.92], [0.15, 0.7], [0.23, 0.42]])
      b.add(rbox(0.08, h * long, 0.02, 0.004), curtain, x + side * (w / 2 - out), y + (h * (1 - long)) / 2 - 0.02, z + face * 0.122);
  b.add(rbox(0.05, h, 0.04, 0.01), trim, x, y, z + face * 0.14);
  b.add(rbox(w, 0.05, 0.04, 0.01), trim, x, y, z + face * 0.14);
  b.add(rbox(w + 0.34, 0.08, 0.24, 0.03), trim, x, y - h / 2 - 0.07, z + face * 0.1);
  for (const side of [-1, 1]) {
    const px = x + side * (w / 2 + 0.3);
    b.add(rbox(0.36, h + 0.1, 0.06, 0.02), std(shutter, 0.7), px, y, z + face * 0.04);
    for (let k = -5; k <= 5; k++) b.add(new THREE.BoxGeometry(0.27, 0.03, 0.02), std(shutter, 0.55), px, y + (k * (h - 0.06)) / 11, z + face * 0.075, 0.5 * face);
  }
}

// House dressing: gable, pitched roof, chimney, door, windows and porch. Origin at the centre of the house on
// the floor; local +Z is the front, wall plane at z = 4.
export function houseDressing(wallColor: number, shutter: number, style: number) {
  const b = new Batch();
  const roof = std([0x354256, 0x803e32, 0x483751, 0x364945, 0x524849][style], 0.85);
  roof.map = shingles;
  const trim = std(0xfff0d2);
  const cube = new THREE.BoxGeometry();
  // Siding lines and trim run around the walls only, so the house is a hollow shell inside.
  const ring = (material: THREE.Material, y: number, width: number, height: number, depth: number) => {
    for (const side of [-1, 1]) {
      const zEdge = side * (depth / 2 - 0.04);
      // The front run is split around the 1.8 m doorway so no board crosses the opening.
      if (side === 1 && y - height / 2 < 2.85) {
        const run = width / 2 - 0.9;
        for (const end of [-1, 1])
          b.add(cube, material, end * (0.9 + run / 2), y, zEdge, 0, 0, 0, run, height, 0.08);
      } else b.add(cube, material, 0, y, zEdge, 0, 0, 0, width, height, 0.08);
      b.add(cube, material, side * (width / 2 - 0.04), y, 0, 0, 0, 0, 0.08, height, depth);
    }
  };
  const siding = std(wallColor);
  for (let row = 1; row < 20; row++) ring(siding, row * 0.26, 9.02, 0.032, 8.04);
  ring(trim, 0.16, 9.15, 0.32, 8.15);
  b.add(cube, trim, 0, 5.08, 0, 0, 0, 0, 9.65, 0.23, 8.6);
  for (const side of [-1, 1]) {
    for (const end of [-1, 1])
      b.add(cube, trim, side * 4.44, 2.6, end * 3.95, 0, 0, 0, 0.2, 5.2, 0.22);
    for (const y of [1.65, 3.83]) {
      addWindow(b, side * 2.94, y, 4, 1.56, 1.36, shutter);
      b.add(cube, trim, side * 4.52, y, 0, 0, 0, 0, 0.1, 1.55, 1.85);
      b.add(cube, houseGlass, side * 4.59, y, 0, 0, 0, 0, 0.05, 1.36, 1.65);
      b.add(cube, trim, side * 4.63, y, 0, 0, 0, 0, 0.06, 1.4, 0.08);
      addWindow(b, side * 2.94, y, -4, 1.3, 1.3, shutter, -1);
    }
    b.add(cube, std(shutter), side * 2.94, 0.8, 4.24, 0, 0, 0, 1.9, 0.25, 0.44);
    for (let j = -3; j <= 3; j++) {
      const x = side * 2.94 + j * 0.25;
      b.add(ball(0.18, 6), std(0x477634), x, 0.98, 4.22);
      b.add(ball(0.095, 6), std(j % 2 ? 0xff745c : 0xffcf56), x, 1.09, 4.35);
    }
  }
  // Back door with a glazed top, step and lamp, and a window over it.
  addWindow(b, 0, 3.83, -4, 1.1, 1.2, shutter, -1);
  b.add(rbox(1.24, 2.3, 0.1, 0.02), trim, 0, 1.15, -4.03);
  b.add(rbox(1, 2.14, 0.08, 0.02), std(shutter, 0.6), 0, 1.09, -4.08);
  b.add(rbox(0.66, 0.7, 0.03, 0.01), houseGlass, 0, 1.6, -4.125);
  b.add(rbox(0.66, 0.62, 0.03, 0.01), std(shutter, 0.5), 0, 0.62, -4.125);
  b.add(ball(0.045, 10), std(0xd6a736, 0.25, 0.6), 0.4, 1.12, -4.15);
  b.add(cyl(0.05, 0.12, 0.2), std(0xffd697, 0.2, 0, 0xc98a2e, 0.8), 0.92, 2.1, -4.14);
  const peaks = style % 2 ? [-2.65, 2.65] : [0];
  for (const x of peaks) {
    const face = new THREE.Shape();
    face.moveTo(-1.6, 5);
    face.lineTo(1.6, 5);
    face.lineTo(0, 6.85);
    face.closePath();
    b.add(frontProfile(face, 2.9), std(wallColor), x, 0, 2.9);
    for (const side of [-1, 1]) {
      b.add(cube, roof, x + side * 0.87, 5.94, 3, 0, 0, -side * 0.84, 2.7, 0.16, 3.3);
      b.add(cube, trim, x + side * 0.87, 5.88, 4.67, 0, 0, -side * 0.84, 2.7, 0.15, 0.1);
    }
    b.add(cyl(0.43, 0.43, 0.1, 20), trim, x, 5.72, 4.38, Math.PI / 2);
    b.add(cyl(0.33, 0.33, 0.1, 20), std(shutter), x, 5.72, 4.44, Math.PI / 2);
  }
  const g = new THREE.Shape();
  g.moveTo(-4, 5.2);
  g.lineTo(4, 5.2);
  g.lineTo(0, 7.4);
  g.lineTo(-4, 5.2);
  b.add(sideProfile(g, 8.9), std(wallColor, 0.8));
  const angle = Math.atan2(2.2, 4);
  for (const side of [-1, 1]) {
    b.add(rbox(10, 0.22, 5.0, 0.05), roof, 0, 6.26, side * 2.31, side * angle);
  }
  b.add(cyl(0.15, 0.15, 10.1, 10), roof, 0, 7.5, 0, 0, 0, Math.PI / 2);
  b.add(rbox(0.9, 2.2, 0.9, 0.04), std(0xa5553d, 0.9), 2.8, 6.6, -1.4);
  b.add(rbox(1.1, 0.14, 1.1, 0.04), std(0x6c6a66, 0.8), 2.8, 7.75, -1.4);
  // The doorway is a frame. The door leaf is a separate group so Campaign can open it.
  const z = 4;
  const frame = std(0xf3ead5, 0.6);
  for (const side of [-1, 1]) b.add(rbox(0.14, 2.8, 0.14, 0.03), frame, side * 0.9, 1.4, z + 0.05);
  b.add(rbox(1.94, 0.14, 0.14, 0.03), frame, 0, 2.8, z + 0.05);
  const leaf = new Batch();
  // A closed leaf fills the whole 1.8 x 2.8 m doorway so no gap shows around it.
  leaf.add(rbox(1.86, 2.84, 0.12, 0.03), std(0x5b3424, 0.7), 0, 1.4, z + 0.09);
  for (const [y, h, lit] of [[1.95, 0.8, true], [0.85, 0.95, false]] as const)
    for (const side of [-1, 1])
      leaf.add(
        rbox(0.68, h, 0.04, 0.02),
        lit ? std(0xffd697, 0.2, 0, 0xc98a2e, 0.8) : std(0x472617, 0.75),
        side * 0.41,
        y,
        z + 0.17,
      );
  leaf.add(ball(0.06, 10), std(0xd6a736, 0.25, 0.8), 0.72, 1.2, z + 0.21);
  leaf.add(rbox(0.3, 0.04, 0.03, 0.01), std(0xd6a736, 0.25, 0.8), 0, 1.5, z + 0.17);
  leaf.add(rbox(1.7, 0.18, 0.03, 0.01), std(0xd6a736, 0.25, 0.8), 0, 0.12, z + 0.17);
  const leafGroup = leaf.build();
  leafGroup.userData.houseDoor = style;
  // Numbered mail slots and lit porch lanterns.
  b.add(cube, std(shutter), -1.67, 1.24, 4.18, 0, 0, 0, 0.57, 0.65, 0.31);
  b.add(cube, trim, -1.67, 1.42, 4.35, 0, 0, 0, 0.48, 0.065, 0.05);
  for (let n = 0; n <= style; n++)
    b.add(cube, trim, -1.83 + n * 0.08, 1.15, 4.35, 0, 0, 0, 0.04, 0.13, 0.04);
  b.add(cyl(0.16, 0.15, 0.39), std(0xffd697, 0.2, 0, 0xc98a2e, 0.8), 1.63, 2.1, 4.2);
  b.add(cyl(0.05, 0.23, 0.2), std(shutter), 1.63, 2.39, 4.2);
  // Porch roof with two posts.
  b.add(rbox(2.7, 0.14, 1.7, 0.04), roof, 0, 2.88, z + 0.8, 0.1);
  for (const side of [-1, 1]) b.add(cyl(0.065, 0.075, 2.8, 10), std(0xf3ead5, 0.6), side * 1.2, 1.4, z + 1.55);
  const group = b.build();
  group.add(leafGroup);
  return group;
}

// Tree parts: tapered, root-flared trunk and jittered low-poly foliage.
export const treeTrunk = (height: number) =>
  lathe('trunk' + height, [
    [0.001, 0],
    [0.46, 0],
    [0.34, 0.2],
    [0.24, 0.5],
    [0.2, height * 0.6],
    [0.15, height],
    [0.001, height],
  ], 10);
export const leafClump = () =>
  cached('clump', () => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = 1 + 0.16 * Math.sin(p.getX(i) * 9.1 + p.getY(i) * 5.3 + p.getZ(i) * 7.7);
      p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.9, p.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g;
  });
export const pineTier = () =>
  lathe(
    'pine-tier',
    [
      [0.001, 0.5],
      [0.2, 0.28],
      [0.14, 0.22],
      [0.5, -0.1],
      [0.36, -0.12],
      [0.85, -0.5],
      [0.001, -0.5],
    ],
    9,
  );

function printed(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void, glow = false) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return glow ? new THREE.MeshBasicMaterial({ map }) : new THREE.MeshStandardMaterial({ map, roughness: 0.5 });
}

// Kerbside pay phone: hooded booth on a post, chrome coin box, lettered keypad and a handset on a
// coiled cord. Local +Z is the front, origin on the floor.
export function payphone() {
  const b = new Batch();
  const red = std(0xc02f2b, 0.34, 0.25);
  const deep = std(0x6e1c1d, 0.45, 0.2);
  const chrome = std(0xc9ced4, 0.18, 0.92);
  const black = std(0x17181d, 0.35, 0.15);
  // Plinth and post.
  b.add(slab(0.62, 0.46, 0.08, 0.08), std(0x6b6e72, 0.85), 0, 0, 0);
  b.add(rbox(0.16, 0.9, 0.12, 0.04), deep, 0, 0.5, -0.1);
  // Booth: back panel, angled wings and a rounded hood.
  b.add(rbox(0.86, 1.5, 0.08, 0.035), red, 0, 1.62, -0.2);
  for (const side of [-1, 1]) {
    b.add(rbox(0.07, 1.32, 0.42, 0.03), red, side * 0.44, 1.68, 0, 0, side * 0.12, 0);
    b.add(rbox(0.025, 0.8, 0.2, 0.01), glass, side * 0.462, 1.82, 0.05, 0, side * 0.12, 0);
    b.add(rbox(0.035, 1.36, 0.035, 0.012), chrome, side * 0.475, 1.68, 0.21);
  }
  b.add(rbox(1.04, 0.16, 0.6, 0.07), red, 0, 2.43, 0);
  b.add(rbox(0.9, 0.26, 0.48, 0.1), deep, 0, 2.6, -0.02);
  b.add(rbox(1.0, 0.035, 0.05, 0.015), chrome, 0, 2.35, 0.29);
  b.add(rbox(0.6, 0.03, 0.2, 0.012), new THREE.MeshBasicMaterial({ color: 0xfff0c4 }), 0, 2.34, 0.1);
  // Coin box.
  b.add(rbox(0.54, 0.86, 0.17, 0.05), chrome, -0.05, 1.45, -0.09);
  b.add(rbox(0.48, 0.2, 0.02, 0.008), black, -0.05, 1.77, 0.0);
  b.add(rbox(0.11, 0.09, 0.035, 0.012), black, 0.13, 1.63, 0.005);
  b.add(rbox(0.012, 0.055, 0.015, 0.004), chrome, 0.13, 1.63, 0.028);
  b.add(rbox(0.3, 0.33, 0.02, 0.01), black, -0.1, 1.39, 0.0);
  b.add(rbox(0.13, 0.1, 0.05, 0.02), black, 0.11, 1.12, 0.0);
  b.add(rbox(0.09, 0.02, 0.055, 0.008), chrome, 0.11, 1.09, 0.012);
  b.add(cyl(0.028, 0.028, 0.04, 14), chrome, -0.21, 1.13, 0.005, Math.PI / 2);
  // Shelf and a well-thumbed directory.
  b.add(rbox(0.72, 0.045, 0.27, 0.018), chrome, 0, 0.93, -0.04);
  b.add(rbox(0.28, 0.07, 0.2, 0.01), std(0xf4c542, 0.7), -0.16, 0.99, -0.03, 0, 0.12, 0);
  b.add(rbox(0.29, 0.012, 0.21, 0.005), std(0x2b2b2b, 0.6), -0.16, 1.03, -0.03, 0, 0.12, 0);
  // Handset hanging on its hook at the right.
  const hx = 0.285;
  b.add(rbox(0.07, 0.04, 0.12, 0.015), chrome, hx - 0.03, 1.71, -0.02);
  b.add(rbox(0.075, 0.42, 0.07, 0.032), black, hx + 0.01, 1.55, 0.06);
  for (const end of [-1, 1]) {
    b.add(cyl(0.072, 0.066, 0.085, 16), black, hx + 0.01, 1.55 + end * 0.2, 0.078, Math.PI / 2);
    b.add(cyl(0.045, 0.045, 0.01, 16), std(0x33353d, 0.7), hx + 0.01, 1.55 + end * 0.2, 0.126, Math.PI / 2);
  }
  const cord: THREE.Vector3[] = [];
  const from = new THREE.Vector3(hx + 0.01, 1.3, 0.07), to = new THREE.Vector3(-0.05, 1.04, 0.01);
  for (let i = 0; i <= 160; i++) {
    const t = i / 160, a = t * Math.PI * 30;
    cord.push(
      new THREE.Vector3().lerpVectors(from, to, t)
        .add(new THREE.Vector3(Math.cos(a) * 0.022, -Math.sin(t * Math.PI) * 0.26, Math.sin(a) * 0.022)),
    );
  }
  b.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cord), 320, 0.008, 5), black);
  const group = b.build();
  const face = (material: THREE.Material, w: number, h: number, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
    mesh.position.set(x, y, z);
    mesh.userData.catalog = true;
    group.add(mesh);
  };
  face(
    printed(512, 112, (c) => {
      c.fillStyle = '#fff1cd';
      c.fillRect(0, 0, 512, 112);
      c.fillStyle = '#8f2220';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = "78px 'Luckiest Guy', Impact";
      c.fillText('PHONE', 256, 62);
    }, true),
    0.72, 0.16, 0, 2.6, 0.224,
  );
  face(
    printed(384, 160, (c) => {
      c.fillStyle = '#10231f';
      c.fillRect(0, 0, 384, 160);
      c.fillStyle = '#7dffd0';
      c.textAlign = 'center';
      c.font = "bold 40px monospace";
      c.fillText('INSERT 25¢', 192, 66);
      c.fillText('OR AN APOLOGY', 192, 118);
    }, true),
    0.44, 0.17, -0.05, 1.77, 0.012,
  );
  face(
    printed(256, 288, (c) => {
      c.fillStyle = '#1d1f26';
      c.fillRect(0, 0, 256, 288);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      [...'123456789*0#'].forEach((key, i) => {
        const x = 45 + (i % 3) * 83, y = 38 + Math.floor(i / 3) * 71;
        c.fillStyle = '#d9dde2';
        c.beginPath();
        c.roundRect(x - 32, y - 28, 64, 56, 12);
        c.fill();
        c.fillStyle = '#17181d';
        c.font = 'bold 38px sans-serif';
        c.fillText(key, x, y + 2);
      });
    }),
    0.28, 0.31, -0.1, 1.39, 0.012,
  );
  face(
    printed(512, 200, (c) => {
      c.fillStyle = '#fbf6e6';
      c.fillRect(0, 0, 512, 200);
      c.fillStyle = '#23303c';
      c.textAlign = 'center';
      c.font = "44px 'Luckiest Guy', Impact";
      c.fillText('LOCAL CALLS 25¢', 256, 62);
      c.font = 'bold 30px sans-serif';
      c.fillText('Gregory records for quality', 256, 118);
      c.fillText('and blackmail purposes.', 256, 160);
    }),
    0.6, 0.23, 0, 2.17, -0.155,
  );
  return group;
}

// Drive-through car. Paint is a private material so style() can retint it. Local +Z is the front.
export function buildCar() {
  const paint = new THREE.MeshStandardMaterial({ color: 0xe05030, metalness: 0.27, roughness: 0.36 });
  const chrome = std(0xcacbd0, 0.2, 0.9);
  const dark = std(0x24202a, 0.5);
  const tire = std(0x1c1d22, 0.9);
  const rim = std(0xc7ced2, 0.25, 0.85);
  const b = new Batch();

  // Lower body: extruded side profile with wheel arches.
  const arc = Math.asin(0.06 / 0.52);
  const lower = new THREE.Shape();
  lower.moveTo(-1.93, 0.34);
  for (const zc of [-1.3, 1.3]) {
    lower.lineTo(zc - 0.5165, 0.34);
    lower.absarc(zc, 0.4, 0.52, Math.PI + arc, -arc, true);
  }
  lower.lineTo(1.93, 0.34);
  lower.lineTo(1.93, 0.72);
  lower.quadraticCurveTo(1.93, 0.95, 1.7, 0.98);
  lower.lineTo(0.85, 1.04);
  lower.lineTo(-1.25, 1.04);
  lower.quadraticCurveTo(-1.93, 1.04, -1.93, 0.8);
  lower.lineTo(-1.93, 0.34);
  b.add(sideProfile(lower, 1.86, 0.08), paint);
  b.add(rbox(1.7, 0.1, 3.6, 0.04), dark, 0, 0.3, 0);

  // Cabin in glass, with painted roof and pillars.
  const cabin = new THREE.Shape();
  cabin.moveTo(-1.2, 1.0);
  cabin.lineTo(-1.08, 2.05);
  cabin.quadraticCurveTo(-1.04, 2.22, -0.85, 2.22);
  cabin.lineTo(0.15, 2.22);
  cabin.quadraticCurveTo(0.4, 2.22, 0.5, 2.05);
  cabin.lineTo(0.9, 1.0);
  cabin.lineTo(-1.2, 1.0);
  b.add(sideProfile(cabin, 1.64, 0.04), glass);
  b.add(rbox(1.78, 0.1, 1.7, 0.05), paint, 0, 2.27, -0.38);
  for (const side of [-1, 1]) {
    const x = side * 0.85;
    b.beam([x, 1.0, 0.9], [x, 2.15, 0.5], 0.1, paint);
    b.beam([x, 1.0, -1.2], [x, 2.15, -1.08], 0.12, paint);
    b.beam([x, 1.0, -0.15], [x, 2.2, -0.15], 0.07, paint);
  }
  // Interior.
  const seat = std(0x453531, 0.8);
  for (const side of [-1, 1]) {
    b.add(rbox(0.62, 0.85, 0.2, 0.08), seat, side * 0.4, 1.5, -0.88);
    b.add(rbox(0.62, 0.18, 0.55, 0.06), seat, side * 0.4, 1.18, -0.6);
  }
  b.add(rbox(1.5, 0.26, 0.4, 0.08), std(0x2c2530, 0.6), 0, 1.15, 0.62);

  // Bumpers, grille, lights and plates.
  for (const end of [-1, 1]) b.add(rbox(1.9, 0.16, 0.14, 0.06), chrome, 0, 0.5, end * 2.03);
  b.add(rbox(0.8, 0.26, 0.05, 0.03), chrome, 0, 0.8, 2.03);
  b.add(rbox(0.72, 0.2, 0.06, 0.03), dark, 0, 0.8, 2.035);
  for (let i = -2; i <= 2; i++) b.add(rbox(0.03, 0.18, 0.07, 0.01), chrome, 0.14 * i, 0.8, 2.04);
  const head = std(0xfff1b0, 0.2, 0, 0xffd75e, 0.9);
  const tail = std(0xcd191b, 0.35, 0, 0x8a0b0d, 0.9);
  for (const side of [-1, 1]) {
    b.add(ball(0.13, 12), head, side * 0.65, 0.86, 1.98, 0, 0, 0, 1.4, 1, 0.55);
    b.add(rbox(0.4, 0.14, 0.06, 0.04), tail, side * 0.62, 0.86, -2.0);
    b.add(rbox(0.014, 0.6, 0.02, 0.005), dark, side * 0.935, 0.7, -0.15);
    b.add(rbox(0.03, 0.04, 0.2, 0.012), chrome, side * 0.945, 0.92, 0.35);
    b.add(rbox(0.03, 0.04, 0.2, 0.012), chrome, side * 0.945, 0.92, -0.45);
    b.add(rbox(0.1, 0.04, 0.04, 0.015), chrome, side * 0.97, 1.25, 0.72);
    b.add(rbox(0.1, 0.14, 0.2, 0.04), paint, side * 1.03, 1.28, 0.74);
    b.add(rbox(0.014, 0.1, 0.04, 0.005), chrome, side * 0.935, 0.83, 1.0);
  }
  for (const end of [-1, 1]) b.add(rbox(0.48, 0.16, 0.03, 0.02), std(0xffdb79, 0.5), 0, 0.6, end * 2.06);

  // Wheels with sidewalls, rims and lug nuts.
  const tireGeo = lathe(
    'car-tire',
    [[0.2, -0.13], [0.34, -0.13], [0.385, -0.09], [0.39, 0], [0.385, 0.09], [0.34, 0.13], [0.2, 0.13]],
    20,
  );
  for (const side of [-1, 1])
    for (const z of [-1.3, 1.3]) {
      b.add(tireGeo, tire, side * 0.84, 0.4, z, 0, 0, Math.PI / 2);
      b.add(cyl(0.24, 0.24, 0.27, 16), rim, side * 0.84, 0.4, z, 0, 0, Math.PI / 2);
      b.add(cyl(0.09, 0.09, 0.3, 12), std(0x8a9399, 0.3, 0.8), side * 0.84, 0.4, z, 0, 0, Math.PI / 2);
      for (let k = 0; k < 5; k++) {
        const a = (k * Math.PI * 2) / 5;
        b.add(ball(0.02, 6), std(0x4b5258, 0.3, 0.8), side * 0.99, 0.4 + Math.sin(a) * 0.15, z + Math.cos(a) * 0.15);
      }
    }

  const group = b.build();
  const taxi = new THREE.Mesh(rbox(0.84, 0.25, 0.3, 0.06), new THREE.MeshStandardMaterial({ color: 0xffc81c, emissive: 0xaa7a00, roughness: 0.4 }));
  taxi.position.set(0, 2.45, -0.38);
  taxi.castShadow = true;
  group.add(taxi);
  const exhaust = new THREE.Mesh(cyl(0.065, 0.065, 0.35, 10), std(0x454553, 0.45, 0.7));
  exhaust.rotation.x = Math.PI / 2;
  exhaust.position.set(0.5, 0.3, -2.0);
  group.add(exhaust);
  return { group, paint, taxi, exhaust };
}
