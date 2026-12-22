import * as THREE from 'three';
import { Batch, ball, cyl, lathe, rbox, std } from './props3d';
import { Dresser } from './rooms';

type Box = (
  id: string,
  name: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  dynamic?: boolean,
  line?: string,
) => THREE.Mesh;

function painted(width: number, height: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d')!);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function menuBoard(title: string, rows: [string, string][]) {
  return painted(512, 232, (ctx) => {
    const fill = ctx.createLinearGradient(0, 0, 0, 232);
    fill.addColorStop(0, '#21424c');
    fill.addColorStop(1, '#132631');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 512, 232);
    ctx.fillStyle = '#b92f2a';
    ctx.fillRect(0, 0, 512, 62);
    ctx.fillStyle = '#fff1cd';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    ctx.font = "44px 'Luckiest Guy', Impact";
    ctx.fillText(title, 256, 35, 480);
    ctx.font = "31px 'Luckiest Guy', Impact";
    rows.forEach(([name, price], i) => {
      const y = 98 + i * 48;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#fff1cd';
      ctx.fillText(name, 26, y, 370);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffc93c';
      ctx.fillText(price, 488, y);
    });
  });
}

// Tube lettering: a wide soft stroke, then a hot core.
function neon(text: string, color: string) {
  return painted(1024, 256, (ctx) => {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = "150px 'Luckiest Guy', Impact";
    ctx.lineJoin = 'round';
    ctx.shadowColor = color;
    ctx.strokeStyle = color;
    ctx.shadowBlur = 38;
    ctx.lineWidth = 15;
    for (let i = 0; i < 2; i++) ctx.strokeText(text, 512, 136, 920);
    ctx.shadowBlur = 8;
    ctx.strokeStyle = '#fffaf0';
    ctx.lineWidth = 5;
    ctx.strokeText(text, 512, 136, 920);
  });
}

const lit = (map: THREE.Texture, width: number, height: number, strength: number) => {
  const material = new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  material.color.setScalar(strength);
  return new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
};

// Menu boards, neon, the kitchen clock and ceiling trim inside the branch.
export function dressBranch(scene: THREE.Scene, box: Box) {
  const frames = new Batch();
  const trim = std(0x8e9498, 0.3, 0.7);
  const dark = std(0x1c252b, 0.5, 0.2);

  const menus: [number, string, [string, string][], string][] = [
    [-4.4, 'SLOP CLASSICS', [['BUN, ALLEGEDLY', '$4'], ['CHEESE MOMENT', '$5'], ['THE FULL TIRE', '$9']], 'Prices subject to the mood of Gregory.'],
    [-0.65, 'PICK UP HERE', [['SODA-ISH', '$2'], ['PICKLE INCIDENT', '$3'], ['HOT ROCK', '$8']], 'The photographs were removed by court order.'],
    [4.85, 'ORDER HERE', [['DARK MATTER MEAL', '$12'], ['SNAIL, SLOW FOOD', '$7'], ['NAPKIN', '$2']], 'Every combo comes with consequences.'],
  ];
  for (const [i, [x, title, rows, line]] of menus.entries()) {
    const z = 8.95;
    (box('menu-board-' + i, 'Menu board', x, 3.82, z, 2.72, 1.26, 0.14, 0x1c252b, false, line).material as THREE.Material).visible = false;
    frames.add(rbox(2.72, 1.26, 0.12, 0.05), dark, x, 3.82, z);
    for (const side of [-1, 1]) frames.add(cyl(0.022, 0.022, 0.42, 8), trim, x + side * 1.05, 4.64, z);
    const face = lit(menuBoard(title, rows), 2.6, 1.18, 1.02);
    face.position.set(x, 3.82, z + 0.065);
    scene.add(face);
    const back = lit(menuBoard('STAFF ONLY', [['SMILE', 'FREE'], ['BREAKS', 'NO'], ['TIPS', 'HIS']]), 2.6, 1.18, 0.85);
    back.position.set(x, 3.82, z - 0.065);
    back.rotation.y = Math.PI;
    scene.add(back);
  }

  for (const [id, text, color, x, z, yaw, line] of [
    ['neon-slop', 'EAT THE SLOP', '#ff3d6e', -10.8, 13.6, Math.PI / 2, 'It hums in B flat. Gregory bills you for the note.'],
    ['neon-open', 'OPEN-ISH', '#2ff0d0', 10.8, 14.9, -Math.PI / 2, 'The other letters are on a payment plan.'],
  ] as const) {
    (box(id, 'Neon sign', x, 3.85, z, 0.08, 0.75, 3, 0x000000, false, line).material as THREE.Material).visible = false;
    const sign = lit(neon(text, color), 3.6, 0.9, 1.9);
    sign.position.set(x + Math.sin(yaw) * 0.06, 3.85, z);
    sign.rotation.y = yaw;
    scene.add(sign);
  }

  const clock = painted(256, 256, (ctx) => {
    ctx.fillStyle = '#fff4d8';
    ctx.beginPath();
    ctx.arc(128, 128, 126, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ctx.strokeStyle = '#242a30';
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      ctx.beginPath();
      ctx.arc(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104, i % 3 ? 5 : 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.lineCap = 'round';
    for (const [x, y, w] of [[180, 98, 13], [128, 40, 8]]) {
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    ctx.font = "26px 'Luckiest Guy', Impact";
    ctx.textAlign = 'center';
    ctx.fillText('NOT YET', 128, 188);
  });
  (box('wall-clock', 'Kitchen clock', 0, 4.25, -0.78, 0.9, 0.9, 0.12, 0xc93632, false, 'It has been five minutes to closing since March.').material as THREE.Material).visible = false;
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.4, 36), new THREE.MeshStandardMaterial({ map: clock, roughness: 0.3 }));
  face.position.set(0, 4.25, -0.74);
  face.userData.catalog = true;
  scene.add(face);
  frames.add(new THREE.TorusGeometry(0.42, 0.055, 10, 40), std(0xc93632, 0.3, 0.3), 0, 4.25, -0.75);

  // Metal surrounds for the ceiling light panels.
  for (const x of [-9, -4.5, 0, 4.5, 9])
    for (const z of [1, 5, 9, 13, 16]) {
      for (const side of [-1, 1]) {
        frames.add(rbox(1.96, 0.07, 0.07, 0.02), trim, x, 4.79, z + side * 0.23);
        frames.add(rbox(0.07, 0.07, 0.4, 0.02), trim, x + side * 0.945, 4.79, z);
      }
    }
  scene.add(frames.build(false));
  furnishBranch(scene, box);
  dressExterior(scene);
}

// Floor zones, wall finishes and the fittings that give the kitchen and dining room their layout.
function furnishBranch(scene: THREE.Scene, box: Box) {
  const room = new Dresser();
  const top = 4.84, east = Math.PI / 2, west = -Math.PI / 2;
  const solid = (id: string, name: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    ((box(id, name, x, y, z, w, h, d, 0x287a78).material as THREE.Material).visible = false);

  // Kitchen: terracotta tile underfoot, white tiled walls. Dining: panelling below striped paper.
  room.floor('hex', 0xb4654a, 0x6e3527, -10.86, 10.86, -0.86, 8.3, 0.016);
  room.block(0, 0.02, 8.34, 21.7, 0.02, 0.12, 0xc9ced4, 0, 0.004, 0.3, 0.8);
  const kitchen = (x: number, z: number, yaw: number, width: number, from = 0, to = top) => {
    room.wall('subway', 0xeef1e8, 0x7fa39c, x, z, yaw, width, from, Math.min(to, 1.6));
    room.wall('plaster', 0xf0dfb8, undefined, x, z, yaw, width, Math.max(from, 1.6), to);
    if (from < 1.6 && to > 1.6) room.rail(x, 1.6, z, yaw, width, 0x287a78, 0.07, 0.03);
  };
  const dining = (x: number, z: number, yaw: number, width: number) => {
    room.wall('panel', 0x9c3530, undefined, x, z, yaw, width, 0, 1.12);
    room.wall('stripe', 0xf3e4bf, 0xe6c995, x, z, yaw, width, 1.12, top);
    room.rail(x, 1.12, z, yaw, width, 0xf7ead0, 0.08, 0.035);
    room.rail(x, 0.07, z, yaw, width, 0x3b2420, 0.14, 0.03);
  };
  for (const side of [-1, 1]) kitchen(side * 6.25, -0.842, 0, 9.3);
  kitchen(0, -0.842, 0, 3.2, 3.5);
  kitchen(-10.856, 3.75, east, 9.2);
  for (const [z, width] of [[0, 1.74], [4.175, 1.33], [7.9, 0.86]]) kitchen(10.856, z, west, width);
  for (const z of [2.25, 6.1]) {
    kitchen(10.856, z, west, 2.55, 2.66);
  }
  dining(-10.856, 12.6, east, 8.5);
  dining(10.856, 9.2, west, 1.7);
  dining(10.856, 15.05, west, 3.9);
  dining(8.5, 13.084, 0, 5);
  // Door frame into the washroom.
  for (const z of [11.2, 12.94]) room.block(6, 1.3, z, 0.2, 2.6, 0.1, 0x6b4128);
  room.block(6, 2.66, 12.07, 0.2, 0.14, 1.86, 0x6b4128);

  // Prep run with sink, boards and pans along the west wall.
  solid('prep-run', 'Prep counter', -10.45, 0.5, 4.7, 0.78, 1.0, 6.4);
  room.block(-10.47, 0.96, 4.7, 0.78, 0.08, 6.4, 0xc9ced4, 0, 0.02, 0.28, 0.85);
  room.block(-10.47, 0.3, 4.7, 0.7, 0.04, 6.3, 0x8e9498, 0, 0.01, 0.3, 0.8);
  for (let z = 1.55; z < 8; z += 1.57)
    for (const x of [-10.78, -10.14]) room.block(x, 0.46, z, 0.06, 0.92, 0.06, 0x8e9498, 0, 0.01, 0.3, 0.8);
  room.block(-10.47, 1.004, 5.6, 0.5, 0.012, 0.9, 0x4a5258, 0, 0.004, 0.2, 0.9);
  room.add(new THREE.TorusGeometry(0.17, 0.024, 8, 20, Math.PI), std(0xd5dade, 0.15, 0.95), -10.66, 1.2, 5.6);
  room.add(cyl(0.024, 0.024, 0.2, 8), std(0xd5dade, 0.15, 0.95), -10.83, 1.1, 5.6);
  for (const [z, color] of [[2.2, 0x3f8a48], [3.1, 0xc93632]] as const) {
    room.block(-10.45, 1.03, z, 0.5, 0.05, 0.66, color, 0.08);
    room.block(-10.42, 1.065, z + 0.06, 0.05, 0.02, 0.34, 0xd5dade, 0.5, 0.004, 0.2, 0.9);
  }
  for (const [x, z, r] of [[-10.45, 7.2, 0.24], [-10.45, 6.65, 0.17], [-10.45, 1.75, 0.19]]) {
    room.add(cyl(r, r * 0.92, r * 1.1, 20), std(0xaab3ba, 0.22, 0.9), x, 1.0 + r * 0.55, z);
    room.add(new THREE.TorusGeometry(r, 0.018, 6, 24), std(0xd5dade, 0.2, 0.9), x, 1.0 + r * 1.1, z, Math.PI / 2);
    room.add(cyl(r * 0.6, r * 0.9, 0.07, 20), std(0xc0c7cd, 0.22, 0.9), x, 1.02 + r * 1.1, z);
  }
  for (let i = 0; i < 7; i++)
    room.add(cyl(0.2 - (i % 3) * 0.02, 0.17, 0.2, 16), std(i % 2 ? 0x8e9498 : 0xc93632, 0.35, 0.6), -10.45, 0.43, 1.9 + i * 0.9);

  // Dry goods rack between the second grill and the fridge, and a hand sink by the staff door.
  solid('dry-rack', 'Dry goods rack', -7.45, 1.1, -0.66, 1.5, 2.2, 0.36);
  room.shelf('jars', -7.45, -0.84, 0, 1.5, [0.55, 1.25]);
  room.shelf('boxes', -7.45, -0.84, 0, 1.5, [1.9]);
  for (const [x, color] of [[-7.8, 0xd9b77e], [-7.15, 0xc9a266]] as const) {
    room.add(ball(0.3, 14), std(color, 0.95), x, 0.22, -0.56, 0, 0, 0, 1, 0.72, 0.8);
    room.add(cyl(0.07, 0.16, 0.14, 10), std(color, 0.95), x, 0.47, -0.56);
  }
  solid('hand-sink', 'Hand sink', -2.5, 0.6, -0.66, 0.8, 1.2, 0.4);
  room.block(-2.5, 0.92, -0.64, 0.74, 0.16, 0.4, 0xd5dade, 0, 0.06, 0.2, 0.85);
  room.block(-2.5, 1.006, -0.63, 0.56, 0.012, 0.26, 0x4a5258, 0, 0.004, 0.2, 0.9);
  room.block(-2.5, 0.45, -0.72, 0.16, 0.9, 0.16, 0x8e9498, 0, 0.05, 0.3, 0.8);
  room.add(cyl(0.02, 0.02, 0.18, 8), std(0xd5dade, 0.15, 0.95), -2.5, 1.14, -0.76);
  room.block(-2.5, 1.22, -0.7, 0.04, 0.04, 0.16, 0xd5dade, 0, 0.012, 0.15, 0.95);
  room.block(-2.02, 1.3, -0.78, 0.18, 0.28, 0.1, 0xf4f0e6);

  // Rope queue in front of the order counter.
  solid('queue-rail', 'Queue rope', 4.5, 0.5, 11.75, 4.6, 1.0, 0.12);
  const posts = [2.2, 3.75, 5.25, 6.8];
  for (const [i, x] of posts.entries()) {
    room.add(lathe('queue-post', [[0.001, 0], [0.18, 0], [0.17, 0.035], [0.045, 0.07], [0.032, 0.92], [0.055, 0.95], [0.05, 1.0], [0.001, 1.03]], 16), std(0xd4a62a, 0.25, 0.85), x, 0.01, 11.75);
    if (!i) continue;
    const from = posts[i - 1];
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(from, 0.94, 11.75), new THREE.Vector3((from + x) / 2, 0.66, 11.75), new THREE.Vector3(x, 0.94, 11.75));
    room.add(new THREE.TubeGeometry(curve, 16, 0.03, 8), std(0xa1232c, 0.8), 0, 0, 0);
  }

  // Soda fountain against the washroom return.
  solid('soda-fountain', 'Soda fountain', 5.62, 0.95, 10.6, 0.56, 1.9, 1.0);
  room.block(5.62, 0.5, 10.6, 0.56, 1.0, 1.0, 0x287a78, 0, 0.05);
  room.block(5.6, 1.02, 10.6, 0.62, 0.05, 1.06, 0xc9ced4, 0, 0.015, 0.25, 0.85);
  room.block(5.74, 1.45, 10.6, 0.3, 0.8, 0.96, 0xc93632, 0, 0.08);
  room.block(5.56, 1.72, 10.6, 0.1, 0.22, 0.9, 0xf7ead0, 0, 0.03);
  for (const [i, color] of [0xc93632, 0xf0b913, 0x3f8a48, 0x3596b8].entries()) {
    const z = 10.27 + i * 0.22;
    room.block(5.54, 1.72, z, 0.03, 0.15, 0.16, color);
    room.block(5.52, 1.43, z, 0.09, 0.09, 0.07, 0x2b3238);
    room.block(5.47, 1.46, z, 0.03, 0.16, 0.04, color);
    room.add(cyl(0.055, 0.045, 0.14, 12), std(0xf6efe0, 0.55), 5.45, 1.12, z);
  }

  // Greenery, a gumball machine, framed regulars and a mat at the front door.
  for (const [i, [x, z]] of [[1.95, 16.4], [-10.4, 16.35], [10.4, 16.35], [-10.4, 9.95]].entries()) {
    solid('planter-' + i, 'Potted plant', x, 0.45, z, 0.6, 0.9, 0.6);
    room.plant(x, z, 0, 1.25, i % 2 ? 0x287a78 : 0xc4673a);
  }
  solid('gumballs', 'Gumball machine', -10.4, 0.8, 12.4, 0.55, 1.6, 0.55);
  room.add(lathe('gum-stand', [[0.001, 0], [0.25, 0], [0.22, 0.06], [0.07, 0.12], [0.06, 0.82], [0.17, 0.9], [0.2, 1.05], [0.001, 1.05]], 20), std(0xc93632, 0.3, 0.3), -10.4, 0, 12.4);
  for (let i = 0; i < 60; i++) {
    const a = i * 2.4, k = Math.sqrt((i % 30) / 30) * 0.2;
    room.add(ball(0.045, 8), std([0xe8554e, 0xf6c445, 0x3f9bd4, 0x5aa852, 0xd77ac0][i % 5], 0.25), -10.4 + Math.cos(a) * k, 1.1 + Math.floor(i / 20) * 0.075, 12.4 + Math.sin(a) * k);
  }
  room.add(ball(0.29, 24), new THREE.MeshStandardMaterial({ color: 0xdff5f5, roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.22, depthWrite: false }), -10.4, 1.28, 12.4);
  room.add(cyl(0.09, 0.16, 0.14, 16), std(0xc93632, 0.3, 0.3), -10.4, 1.6, 12.4);
  for (const [z, kind, caption] of [[11.7, 'pig', 'OUR FOUNDER'], [13.0, 'loaf', 'BUN, 1994'], [14.3, 'fish', 'CATCH OF MAY'], [15.6, 'hill', 'BEFORE PAVING']] as const)
    room.frame(kind, caption, -10.85, 1.83, z, east, 0.62, 0.66);
  room.frame('chart', 'SALES-ISH', 10.85, 2.35, 9.2, west, 0.95, 1.0);
  room.rug(0, 15.75, 0.012, 2.4, 1.6, 0x7a2b2b, 0xd4a62a);
  scene.add(room.build());
}

// Trim, lanterns, downpipes and painted lettering for the otherwise blank side walls.
function dressExterior(scene: THREE.Scene) {
  const b = new Batch();
  const red = std(0xc93632, 0.4, 0.1);
  const teal = std(0x287a78, 0.45, 0.1);
  const cream = std(0xf7ead0, 0.55);
  const metal = std(0x4a5258, 0.35, 0.7);
  const glow = new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd9a0).multiplyScalar(1.5) });
  for (const side of [-1, 1]) {
    const x = side * 11.17;
    // Bands stop short of the drive-through openings on the lane side.
    const runs: [number, number][] = side > 0 ? [[7.6, 16.8]] : [[-0.9, 16.8]];
    for (const [z0, z1] of runs) {
      const z = (z0 + z1) / 2;
      const long = z1 - z0;
      b.add(rbox(0.07, 0.5, long, 0.02), teal, x, 0.27, z);
      b.add(rbox(0.09, 0.07, long, 0.02), cream, x, 0.55, z);
      b.add(rbox(0.06, 0.24, long, 0.02), red, x, 1.25, z);
      b.add(rbox(0.06, 0.08, long, 0.02), red, x, 1.5, z);
    }
    b.add(rbox(0.16, 0.3, 17.9, 0.05), cream, side * 11.16, 4.78, 8);
    for (const z of [-0.75, 16.85]) {
      b.add(cyl(0.07, 0.07, 4.8, 10), metal, side * 11.25, 2.4, z);
      for (const y of [0.7, 2.4, 4.1]) b.add(rbox(0.12, 0.07, 0.2, 0.02), metal, side * 11.2, y, z);
    }
    for (const z of [8.2, 11.6, 15]) {
      b.add(rbox(0.1, 0.34, 0.22, 0.03), metal, side * 11.18, 3.55, z);
      b.add(rbox(0.3, 0.08, 0.36, 0.03), metal, side * 11.3, 3.78, z);
      b.add(rbox(0.18, 0.22, 0.2, 0.05), glow, side * 11.29, 3.61, z);
    }
    // Rooftop plant.
    b.add(rbox(2.1, 0.9, 1.5, 0.08), std(0xaab3ba, 0.35, 0.6), side * 6.5, 5.7, 3.5);
    for (const dx of [-0.5, 0.5]) b.add(cyl(0.4, 0.4, 0.08, 24), metal, side * 6.5 + dx, 6.18, 3.5);
    b.add(cyl(0.22, 0.22, 1.3, 14), metal, side * 3.2, 5.8, 2);
    b.add(cyl(0.34, 0.24, 0.2, 14), metal, side * 3.2, 6.5, 2);
  }
  scene.add(b.build());
  for (const side of [-1, 1]) {
    const lettering = painted(1024, 192, (ctx) => {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = "130px 'Luckiest Guy', Impact";
      ctx.lineJoin = 'round';
      ctx.lineWidth = 16;
      ctx.strokeStyle = '#7d1f1b';
      const text = side > 0 ? 'DRIVE IT THRU' : 'SLOP SINCE TUESDAY';
      ctx.strokeText(text, 512, 104, 990);
      ctx.fillStyle = '#ffc93c';
      ctx.fillText(text, 512, 104, 990);
    });
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 1.5),
      new THREE.MeshStandardMaterial({ map: lettering, transparent: true, depthWrite: false, roughness: 0.6 }),
    );
    sign.position.set(side * 11.19, 2.5, 11.8);
    sign.rotation.y = (side * Math.PI) / 2;
    sign.userData.catalog = true;
    scene.add(sign);
  }
}
