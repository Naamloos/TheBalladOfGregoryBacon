import * as THREE from 'three';
import { Batch, cyl, lathe, rbox, sideProfile, std } from './props3d';

// Parked road vehicles. Local +Z is the front, origin on the road; each fills the given collider extents.
type Kind = 'cars/taxi' | 'cars/sedan' | 'cars/hatchback-sports' | 'cars/van' | 'cars/garbage-truck';

const tire = std(0x17181c, 0.92);
const rim = std(0xd5dade, 0.22, 0.9);
const chrome = std(0xc9cdd3, 0.18, 0.95);
const dark = std(0x1b1d22, 0.55, 0.2);
const windows = std(0x6f9ab8, 0.05, 0.75, 0x0b1a24);
const head = std(0xfff3c4, 0.2, 0, 0xffe08a, 0.8);
const tail = std(0xc8161a, 0.3, 0.1, 0x7a0608, 0.9);
const amber = std(0xff9d1e, 0.3, 0, 0xc86a00, 0.9);

function wheel(b: Batch, x: number, z: number, r: number, width: number) {
  const s = Math.sign(x);
  const profile: [number, number][] = [
    [r * 0.56, -width / 2],
    [r * 0.88, -width / 2],
    [r, -width * 0.3],
    [r, width * 0.3],
    [r * 0.88, width / 2],
    [r * 0.56, width / 2],
  ];
  b.add(lathe(`wheel/${r}/${width}`, profile, 20), tire, x, r, z, 0, 0, Math.PI / 2);
  b.add(cyl(r * 0.6, r * 0.6, width * 0.82, 20), dark, x, r, z, 0, 0, Math.PI / 2);
  b.add(new THREE.TorusGeometry(r * 0.55, r * 0.07, 6, 24), rim, x + s * width * 0.45, r, z, 0, Math.PI / 2, 0);
  b.add(cyl(r * 0.16, r * 0.2, 0.05, 12), rim, x + s * width * 0.45, r, z, 0, 0, Math.PI / 2);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    b.add(rbox(0.03, r * 0.44, r * 0.13, 0.012), rim, x + s * width * 0.43, r + Math.cos(a) * r * 0.32, z + Math.sin(a) * r * 0.32, a, 0, 0);
  }
}

// Body shell drawn as a side profile with wheel arches cut into the sill.
function shell(length: number, sill: number, belt: number, nose: number, r: number, axle: number) {
  const s = new THREE.Shape();
  const end = length / 2 - 0.06;
  s.moveTo(-end, sill);
  for (const z of [-axle, axle]) {
    s.lineTo(z - r - 0.08, sill);
    s.absarc(z, sill, r + 0.08, Math.PI, 0, true);
  }
  s.lineTo(end - 0.12, sill);
  s.quadraticCurveTo(end, sill, end, sill + 0.2);
  s.lineTo(end, nose - 0.14);
  s.quadraticCurveTo(end, nose, end - 0.28, nose + 0.03);
  s.lineTo(end * 0.42, belt);
  s.lineTo(-end + 0.2, belt);
  s.quadraticCurveTo(-end, belt, -end, belt - 0.22);
  s.lineTo(-end, sill);
  return s;
}

function greenhouse(back: number, roofBack: number, roofFront: number, front: number, belt: number, roof: number) {
  const s = new THREE.Shape();
  s.moveTo(back, belt - 0.04);
  s.lineTo(roofBack - 0.06, roof - 0.14);
  s.quadraticCurveTo(roofBack, roof, roofBack + 0.18, roof);
  s.lineTo(roofFront - 0.12, roof);
  s.quadraticCurveTo(roofFront + 0.06, roof, roofFront + 0.14, roof - 0.1);
  s.lineTo(front, belt - 0.04);
  return s;
}

function car(b: Batch, paint: THREE.Material, length: number, height: number, width: number, hatch: boolean) {
  const r = 0.37;
  const axle = length * 0.315;
  const belt = height * 0.6;
  const half = width / 2;
  const back = hatch ? -length / 2 + 0.2 : -length * 0.31;
  const roofBack = hatch ? -length * 0.33 : -length * 0.2;
  const roofFront = length * 0.08;
  const front = length * 0.23;
  b.add(sideProfile(shell(length, 0.3, belt, belt - 0.16, r, axle), width - 0.16, 0.08), paint);
  b.add(sideProfile(greenhouse(back, roofBack, roofFront, front, belt, height - 0.05), width - 0.44, 0.05), windows);
  b.add(rbox(width - 0.34, 0.09, roofFront - roofBack + 0.08, 0.04), paint, 0, height - 0.045, (roofFront + roofBack) / 2);
  for (const side of [-1, 1]) {
    const x = side * (half - 0.2);
    b.beam([x, belt, front], [x, height - 0.09, roofFront + 0.04], 0.085, paint);
    b.beam([x, belt, back], [x, height - 0.09, roofBack - 0.02], 0.12, paint);
    b.beam([x, belt, (roofFront + roofBack) / 2], [x, height - 0.08, (roofFront + roofBack) / 2], 0.075, paint);
    b.add(rbox(0.025, 0.04, length * 0.52, 0.01), chrome, side * (half - 0.005), belt - 0.04, -0.05);
    b.add(rbox(0.06, 0.12, length * 0.3, 0.02), dark, side * (half - 0.04), 0.36, 0);
    for (const z of [-0.55, 0.25]) b.add(rbox(0.04, 0.045, 0.17, 0.015), chrome, side * (half - 0.005), belt - 0.18, z);
    b.add(rbox(0.014, belt - 0.42, 0.014, 0.004), dark, side * (half - 0.002), (belt + 0.34) / 2, -0.2);
    b.add(rbox(0.16, 0.13, 0.11, 0.045), paint, side * (half - 0.02), belt + 0.09, front - 0.18);
    b.add(rbox(0.42, 0.14, 0.08, 0.035), head, side * (half - 0.4), belt - 0.27, length / 2 - 0.07);
    b.add(rbox(0.46, 0.13, 0.08, 0.035), tail, side * (half - 0.4), belt - 0.17, -length / 2 + 0.07);
    b.add(rbox(0.12, 0.07, 0.06, 0.02), amber, side * (half - 0.13), 0.52, length / 2 - 0.05);
    for (const z of [-axle, axle]) wheel(b, side * (half - 0.17), z, r, 0.27);
  }
  for (const end of [-1, 1]) {
    b.add(rbox(width - 0.12, 0.2, 0.18, 0.08), dark, 0, 0.4, end * (length / 2 - 0.09));
    b.add(rbox(0.5, 0.14, 0.02, 0.01), std(0xf4ecd2, 0.5), 0, 0.5, end * (length / 2 - 0.004));
  }
  b.add(rbox(0.78, 0.17, 0.07, 0.03), dark, 0, belt - 0.28, length / 2 - 0.07);
  for (let i = 0; i < 3; i++) b.add(rbox(0.74, 0.02, 0.03, 0.008), chrome, 0, belt - 0.33 + i * 0.05, length / 2 - 0.035);
}

function van(b: Batch, paint: THREE.Material, length: number, height: number, width: number) {
  const r = 0.4;
  const axle = length * 0.32;
  const half = width / 2;
  const s = shell(length, 0.34, 1.18, 1.0, r, axle);
  b.add(sideProfile(s, width - 0.14, 0.07), paint);
  const top = new THREE.Shape();
  top.moveTo(-length / 2 + 0.08, 1.12);
  top.lineTo(-length / 2 + 0.1, height - 0.2);
  top.quadraticCurveTo(-length / 2 + 0.1, height, -length / 2 + 0.34, height);
  top.lineTo(length * 0.16, height);
  top.quadraticCurveTo(length * 0.27, height, length * 0.31, height - 0.18);
  top.lineTo(length * 0.4, 1.12);
  b.add(sideProfile(top, width - 0.18, 0.07), paint);
  b.beam([0, 1.27, length * 0.4 - 0.035], [0, height - 0.3, length * 0.31 + 0.03], 0.02, dark);
  const screen = greenhouse(length * 0.14, length * 0.15, length * 0.27, length * 0.385, 1.24, height - 0.2);
  b.add(sideProfile(screen, width - 0.02, 0), windows);
  b.add(rbox(width - 0.42, height - 1.4, 0.03, 0.01), windows, 0, (height + 1.12) / 2, length * 0.355 + 0.03, -0.66);
  for (const side of [-1, 1]) {
    const x = side * (half - 0.03);
    b.add(rbox(0.02, 0.09, length * 0.66, 0.008), std(0xe9a825, 0.45), x, 1.02, -0.3);
    for (const z of [-1.15, 0.45]) b.add(rbox(0.02, 1.2, 0.018, 0.006), dark, x, 1.15, z);
    b.add(rbox(0.04, 0.045, 0.22, 0.015), chrome, side * (half - 0.01), 1.14, 0.22);
    b.add(rbox(0.16, 0.24, 0.1, 0.04), dark, side * (half + 0.02), 1.42, length * 0.34);
    b.add(rbox(0.4, 0.17, 0.08, 0.04), head, side * (half - 0.38), 0.82, length / 2 - 0.07);
    b.add(rbox(0.12, 0.5, 0.07, 0.03), tail, side * (half - 0.16), 1.3, -length / 2 + 0.08);
    for (const z of [-axle, axle]) wheel(b, side * (half - 0.17), z, r, 0.29);
  }
  for (const end of [-1, 1]) b.add(rbox(width - 0.08, 0.24, 0.2, 0.09), dark, 0, 0.45, end * (length / 2 - 0.1));
  b.add(rbox(0.8, 0.2, 0.07, 0.03), dark, 0, 0.82, length / 2 - 0.06);
  b.add(rbox(0.02, 1.4, 0.02, 0.006), dark, 0, 1.4, -length / 2 + 0.05);
}

function truck(b: Batch, paint: THREE.Material, length: number, height: number, width: number) {
  const half = width / 2;
  const hopper = std(0x4b6b4f, 0.6, 0.3);
  b.add(rbox(width - 0.5, 0.26, length - 0.3, 0.06), dark, 0, 0.62, 0);
  // Cab at the front.
  const cab = new THREE.Shape();
  const nose = length / 2 - 0.08;
  cab.moveTo(nose - 1.9, 0.7);
  cab.lineTo(nose, 0.7);
  cab.lineTo(nose, 1.6);
  cab.lineTo(nose - 0.22, 2.42);
  cab.quadraticCurveTo(nose - 0.3, 2.58, nose - 0.55, 2.58);
  cab.lineTo(nose - 1.9, 2.58);
  b.add(sideProfile(cab, width - 0.14, 0.08), std(0xe6e2d2, 0.4, 0.2));
  b.add(rbox(width - 0.3, 0.8, 0.05, 0.02), windows, 0, 2.0, nose - 0.09, -0.26);
  for (const side of [-1, 1]) {
    b.add(rbox(0.03, 0.66, 0.9, 0.02), windows, side * (half - 0.03), 2.0, nose - 0.95);
    b.add(rbox(0.34, 0.2, 0.08, 0.04), head, side * (half - 0.34), 0.98, nose + 0.08);
    b.add(rbox(0.1, 0.42, 0.12, 0.03), dark, side * (half + 0.03), 1.95, nose - 0.16);
    b.add(rbox(0.16, 0.1, 0.16, 0.04), amber, side * (half - 0.45), 2.68, nose - 0.9);
    for (const z of [nose - 0.85, -length * 0.18, -length * 0.36]) wheel(b, side * (half - 0.2), z, 0.5, 0.36);
    // Ribbed compactor body.
    for (let z = -length / 2 + 0.55; z < nose - 2.3; z += 0.62)
      b.add(rbox(0.08, 1.75, 0.14, 0.035), hopper, side * (half - 0.02), 1.85, z);
    b.add(rbox(0.14, 0.14, length - 2.5, 0.05), paint, side * (half - 0.08), height - 0.14, -0.98);
  }
  b.add(rbox(width - 0.1, height - 0.95, length - 2.55, 0.16), paint, 0, (height + 0.75) / 2, -0.96);
  b.add(rbox(width - 0.3, 1.2, 0.5, 0.12), hopper, 0, 1.35, -length / 2 + 0.2, 0.25);
  b.add(rbox(width - 0.1, 0.24, 0.22, 0.08), dark, 0, 0.72, nose + 0.01);
  for (const side of [-1, 1]) b.add(rbox(0.18, 0.3, 0.06, 0.02), tail, side * (half - 0.3), 1.0, -length / 2 + 0.02);
}

export function vehicle(kind: Kind, length: number, height: number, width: number) {
  const b = new Batch();
  const color = {
    'cars/taxi': 0xf4b41a,
    'cars/sedan': 0x2f6f9f,
    'cars/hatchback-sports': 0xc02f35,
    'cars/van': 0xe9e4d6,
    'cars/garbage-truck': 0x3d7a48,
  }[kind];
  const paint = std(color, 0.24, 0.42);
  if (kind === 'cars/van') van(b, paint, length, height, width);
  else if (kind === 'cars/garbage-truck') truck(b, paint, length, height, width);
  else {
    car(b, paint, length, height, width, kind === 'cars/hatchback-sports');
    if (kind === 'cars/taxi') {
      b.add(rbox(0.72, 0.2, 0.3, 0.07), std(0xffd33d, 0.4, 0, 0xc99000, 0.9), 0, height + 0.08, -0.3);
      for (let i = -5; i <= 5; i++)
        for (const side of [-1, 1])
          b.add(rbox(0.02, 0.09, 0.14, 0.005), i % 2 ? dark : std(0xf4ecd2, 0.5), side * (width / 2 - 0.002), 0.62, i * 0.145);
    }
  }
  const group = b.build();
  // Bodywork stays glossy; the scene pass would give it brushed metal.
  group.traverse((part) => (part.userData.catalog = true));
  return group;
}
