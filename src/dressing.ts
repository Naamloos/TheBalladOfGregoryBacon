import * as THREE from 'three';
import { Batch, ball, cyl, rbox, std } from './props3d';
import { label } from './curioModels';
import { places } from './chapters';
import { upright } from './upright';
import { texture } from './menu';

// Scenery without interactions: homes, tower floors, streets and the small things that move.
// Each location is one batched group so it can be culled by distance.
export function createDressing(scene: THREE.Scene) {
  const zones: { group: THREE.Group; x: number; z: number; y: number }[] = [];
  const gold = std(0xd4a62a, 0.28, 0.8), dark = std(0x222a31, 0.5, 0.2), steel = std(0xaab3ba, 0.3, 0.75);
  const red = std(0x9a253c, 0.8), paper = std(0xf4efe0, 0.85);
  const glow = std(0xfff0c0, 0.4, 0, 0xffd27a, 1.4);
  const colors = [0xc93632, 0x287a78, 0xe0a52c, 0x4a5a8a, 0x8a4a68].map((c) => std(c, 0.7));

  function zone(x: number, z: number, build: (b: Batch, group: THREE.Group) => void, y = 0) {
    const batch = new Batch();
    const group = new THREE.Group();
    build(batch, group);
    group.add(batch.build(false));
    group.traverse((part) => (part.userData.catalog = true));
    scene.add(group);
    zones.push({ group, x, z, y });
  }
  function notice(group: THREE.Group, lines: string[], x: number, y: number, z: number, yaw: number, w: number, h: number,
    bg = '#f4efe0', ink = '#2b2230') {
    const sheet = label(lines, w, h, bg, ink);
    sheet.position.set(x, y, z);
    sheet.rotation.y = yaw;
    group.add(sheet);
  }

  // --- Homes: unpaid post and shoes by the door. ---
  for (let i = 0; i < 5; i++) {
    const cx = places[i].x, cz = places[i].z + 6;
    const at = (u: number, v: number): [number, number] => [cx - (u - 4.5), cz - (v - 4)];
    zone(cx, cz, (b) => {
      for (let k = 0; k < 11; k++) {
        const [x, z] = at(3.35 + Math.sin(k * 2.7) * 0.28, 7.35 + Math.cos(k * 4.1) * 0.22);
        b.add(rbox(0.22, 0.006, 0.14, 0.002), k % 4 === 0 ? colors[0] : paper, x, 0.115 + k * 0.004, z, 0, k * 1.3);
      }
      for (let k = 0; k < 3; k++)
        for (const side of [-1, 1]) {
          const [x, z] = at(5.5 + k * 0.34 + side * 0.07, 7.45);
          b.add(rbox(0.11, 0.09, 0.27, 0.045), colors[(i + k) % 5], x, 0.155, z, 0, 0.1 * k);
          b.add(rbox(0.12, 0.025, 0.29, 0.01), dark, x, 0.115, z, 0, 0.1 * k);
        }
    });
  }

  // --- Bacon Tower: more gold, more rope and bigger chandeliers with each floor. ---
  const tower = places[8].x, towerZ = 13;
  const at = (u: number, v: number): [number, number] => [tower + u - 5.5, towerZ + v - 4];
  for (let level = 0; level < 5; level++) {
    const base = level * 3.5 + 0.1;
    zone(tower, towerZ, (b) => {
      // Cornices: one gold line per rank.
      for (let k = 0; k <= level; k++) {
        const y = base + 3.05 - k * 0.07;
        const [x, z] = at(3.3, 0.36);
        b.add(rbox(5.9, 0.028, 0.02, 0.006), gold, x, y, z);
        const [wx, wz] = at(0.36, 4);
        b.add(rbox(0.02, 0.028, 7.2, 0.006), gold, wx, y, wz);
      }
      // Chandelier rings grow with altitude.
      const [x, z] = at(4, level === 3 ? 4 : 5.3);
      const rings = 1 + Math.floor(level / 2);
      b.add(cyl(0.015, 0.015, 0.42, 8), gold, x, base + 2.98, z);
      for (let r = 0; r < rings; r++) {
        const radius = 0.24 + level * 0.06 + r * 0.18, y = base + 2.74 - r * 0.07 + rings * 0.05;
        b.add(new THREE.TorusGeometry(radius, 0.018, 8, 40), gold, x, y, z, Math.PI / 2);
        for (let k = 0; k < 8 + level * 2; k++) {
          const a = (k / (8 + level * 2)) * Math.PI * 2;
          b.add(ball(0.028, 8), glow, x + Math.cos(a) * radius, y + 0.04, z + Math.sin(a) * radius);
          if (level > 1) b.add(new THREE.OctahedronGeometry(0.035), std(0xdff6ff, 0.05, 0.4), x + Math.cos(a) * radius, y - 0.08, z + Math.sin(a) * radius, 0, a, 0, 1, 1.8, 1);
        }
      }
      if (level === 0 || level === 1) {
        // Queue ropes.
        const posts = level ? [[2, 6.9], [3.2, 6.9], [4.4, 6.9]] : [[1.4, 5.1], [2.6, 5.1], [3.8, 5.1]];
        for (const [j, [u, v]] of posts.entries()) {
          const [px, pz] = at(u, v);
          b.add(cyl(0.13, 0.15, 0.045), gold, px, base + 0.02, pz);
          b.add(cyl(0.025, 0.025, 0.95), gold, px, base + 0.5, pz);
          b.add(ball(0.05), gold, px, base + 1, pz);
          if (j < 2) b.beam([px, base + 0.92, pz], [px + 1.2, base + 0.92, pz], 0.045, red, true);
        }
      }
      if (level >= 3) {
        const [rx, rz] = at(4, 4.4);
        b.add(rbox(6, 0.012, 0.9, 0.004), red, rx, base + 0.006, rz + 1.9);
        for (const s of [-1, 1]) b.add(rbox(6, 0.014, 0.05, 0.002), gold, rx, base + 0.007, rz + 1.9 + s * 0.4);
      }
      if (level === 4) {
        // Bullion beside the desk.
        const [sx, sz] = at(1.1, 1.3);
        for (let k = 0; k < 10; k++)
          b.add(rbox(0.32, 0.09, 0.14, 0.015), gold, sx + (k % 4) * 0.18 - 0.1, base + 0.05 + Math.floor(k / 4) * 0.095, sz + Math.floor(k / 4) * 0.03);
      }
    }, base);
  }

  // --- Streets: utility boxes, hydrant meters, manholes, posters and tunnel hardware. ---
  zone(0, 10, (b, group) => {
    for (const x of [-22, -6, 10, 26]) {
      // Licensed manholes in the roads.
      for (const z of [-18, 35]) {
        b.add(cyl(0.48, 0.48, 0.012, 28), std(0x454a50, 0.6, 0.6), x, 0.058, z + 1.6);
        b.add(new THREE.TorusGeometry(0.38, 0.018, 6, 28), std(0x6a7078, 0.5, 0.7), x, 0.066, z + 1.6, Math.PI / 2);
        for (let k = -3; k <= 3; k++) b.add(rbox(0.035, 0.012, 0.56 - Math.abs(k) * 0.06, 0.004), dark, x + k * 0.09, 0.066, z + 1.6);
      }
    }
    // Meter and lock on the municipal hydrant.
    b.add(rbox(0.2, 0.24, 0.12, 0.03), steel, -12.6, 0.7, 29.4);
    b.add(rbox(0.56, 0.035, 0.035, 0.01), gold, -12.6, 0.62, 29.33);
    b.add(rbox(0.09, 0.11, 0.05, 0.015), gold, -12.33, 0.56, 29.33);
    notice(group, ['WATER', '$12/GLUG'], -12.6, 0.72, 29.462, 0, 0.18, 0.2);
    // Utility cabinets behind the branch.
    for (const [x, h] of [[-10.2, 1.1], [-5.5, 0.8], [4.6, 0.95]]) {
      b.add(rbox(0.72, h, 0.22, 0.025), std(0x7a858c, 0.5, 0.4), x, h / 2 + 0.2, -1.3);
      for (let k = 0; k < 5; k++) b.add(rbox(0.5, 0.018, 0.012, 0.004), dark, x, 0.38 + k * 0.055, -1.418);
      b.add(cyl(0.028, 0.028, 2.6 - h, 8), steel, x + 0.24, h + 0.2 + (2.6 - h) / 2, -1.24);
      b.add(ball(0.022, 8), std(0x8bea63, 0.4, 0, 0x50d030, 1.5), x - 0.24, h + 0.08, -1.42);
    }
  });
  const adverts: [string[], string, string][] = [
    [['BACON WATER', 'NOW 4% WETTER', 'SUBSCRIBE'], '#1f4a5a', '#c8f7ff'],
    [['SLEEP LOANS', 'DREAM NOW', 'PAY FOREVER'], '#3a1f52', '#ffe2ff'],
    [['ADOPT A DEBT', 'HE IS LONELY', 'AND COMPOUNDING'], '#7a1f2c', '#ffeda9'],
    [['BACON LEGAL', 'SUING YOU?', 'WE OWN THEM TOO'], '#f4efe0', '#2b2230'],
  ];
  for (const [i, [lines, bg, ink]] of adverts.entries()) {
    const x = [-24, 24, -20, 22][i], z = [29.2, 29.2, -11.8, -11.8][i];
    zone(x, z, (b, group) => {
      b.add(rbox(0.9, 1.25, 0.06, 0.015), dark, x, 2.55, z);
      for (const [dz, yaw] of [[0.036, 0], [-0.036, Math.PI]]) notice(group, lines, x, 2.55, z + dz, yaw, 0.82, 1.16, bg, ink);
    });
  }
  for (const side of [-1, 1])
    for (const road of [-18, 35]) {
      const x = side * 49;
      zone(x, road, (b, group) => {
        // Toll gantry, cameras and lane lights across each tunnel mouth.
        for (const dz of [-4.4, 4.4]) b.add(cyl(0.11, 0.14, 5.5, 12), steel, x, 2.75, road + dz);
        for (const y of [4.95, 5.4]) b.add(rbox(0.12, 0.12, 8.8, 0.03), steel, x, y, road);
        for (let k = -8; k < 8; k++) b.beam([x, 4.95, road + k * 0.55], [x, 5.4, road + (k + 1) * 0.55], 0.05, steel);
        for (const dz of [-2.2, 2.2]) {
          b.add(rbox(0.34, 0.24, 0.5, 0.06), dark, x - side * 0.2, 4.72, road + dz);
          b.add(cyl(0.07, 0.07, 0.06), std(0x1a2a34, 0.05, 0.5), x - side * 0.4, 4.72, road + dz, 0, 0, Math.PI / 2);
          b.add(ball(0.09), std(0xff4a3d, 0.4, 0, 0xff2010, 1.4), x - side * 0.1, 5.62, road + dz);
        }
        notice(group, ['BACON ROADS', 'SMILE: $3 PHOTO FEE'], x - side * 0.09, 5.18, road, -side * Math.PI / 2, 3.2, 0.62, '#14352f', '#ffeda9');
      });
    }

  // --- Things that move. ---
  const drone = new THREE.Group();
  const rotors: THREE.Object3D[] = [];
  {
    const b = new Batch();
    b.add(rbox(0.66, 0.22, 0.44, 0.1), std(0x9a253c, 0.35, 0.3));
    b.add(cyl(0.09, 0.09, 0.09, 16), dark, 0.2, -0.15, 0);
    b.add(ball(0.045, 8), std(0xff4a3d, 0.4, 0, 0xff2010, 2), 0.36, 0, 0);
    for (const x of [-0.42, 0.42])
      for (const z of [-0.34, 0.34]) {
        b.beam([x * 0.5, 0.03, z * 0.4], [x, 0.12, z], 0.05, dark, true);
        const rotor = new THREE.Mesh(rbox(0.46, 0.01, 0.045, 0.004), steel);
        rotor.position.set(x, 0.16, z);
        drone.add(rotor);
        rotors.push(rotor);
      }
    // A trailing invoice.
    b.add(cyl(0.004, 0.004, 0.5, 5), dark, 0, -0.36, 0);
    drone.add(b.build(false));
    const bill = label(['YOU HAVE', 'BEEN SEEN', '$0.40'], 0.46, 0.6, '#fffaea', '#7a1f2c');
    bill.position.y = -0.9;
    bill.material.side = THREE.DoubleSide;
    drone.add(bill);
    scene.add(drone);
  }
  const birdMap = texture('pigeon');
  const birds = [[-7, 24.5], [-5.8, 25.6], [15.5, 29.6], [-21, -12.6], [6, 40.4]].map(([x, z], i) => {
    const bird = new THREE.Sprite(upright(new THREE.SpriteMaterial({ map: birdMap, alphaTest: 0.3 })));
    bird.scale.set(0.34, 0.42, 1);
    bird.position.set(x, 0.3, z);
    scene.add(bird);
    return { bird, x, z, phase: i * 1.7 };
  });

  let time = 0;
  function tick(dt: number, viewer: THREE.Vector3) {
    time += dt;
    for (const { group, x, z, y } of zones)
      group.visible = Math.hypot(x - viewer.x, z - viewer.z) < 48 && (!y || Math.abs(y - viewer.y) < 9);
    drone.position.set(Math.cos(time * 0.09) * 27, 6.4 + Math.sin(time * 1.3) * 0.18, 12 + Math.sin(time * 0.09) * 20);
    drone.rotation.y = -time * 0.09 - Math.PI / 2;
    for (const rotor of rotors) rotor.rotation.y = time * 38;
    for (const { bird, x, z, phase } of birds) {
      // Pigeons strut about and hop out of the way of anyone close.
      // Judged from the bird's usual spot, so it does not flit back the moment it has fled.
      const startled = Math.hypot(viewer.x - x, viewer.z - z) < 2.6;
      bird.position.x += (x + Math.sin(time * 0.4 + phase) * 0.7 + (startled ? (x - viewer.x) * 1.4 : 0) - bird.position.x) * Math.min(1, dt * 3);
      bird.position.z += (z + (startled ? (z - viewer.z) * 1.4 : 0) - bird.position.z) * Math.min(1, dt * 3);
      bird.position.y = 0.3 + (startled ? Math.abs(Math.sin(time * 11 + phase)) * 0.45 : Math.max(0, Math.sin(time * 5 + phase)) * 0.035);
    }
    const train = scene.getObjectByName('viaduct-train');
    // Slide along the viaduct and wrap round out of sight.
    if (train) train.position.z = ((time * 7 + 100) % 230) - 120;
  }
  return { tick };
}
