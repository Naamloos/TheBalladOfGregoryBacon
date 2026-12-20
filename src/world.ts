import { model, replacements } from './catalog';
import { cityBlocks, streetFront } from './city';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { modelSpecial } from './models';
import { plan, bins, pantryIslands } from './layout';
import { ingredients } from './menu';
import { checker } from './surfaces';
import { buildShops } from './shops';
import { placeholderPosterTexture, wallPosters } from './placeholders';
import {
  Batch,
  booth,
  cabinet,
  pickupBell,
  cyl,
  grillRig,
  houseDressing,
  jukebox,
  leafClump,
  packingBench,
  pantryFittings,
  payphone,
  pedestal,
  pendantShade,
  rbox,
  register,
  slab,
  std,
  streetLamp,
  urn,
} from './props3d';
import * as THREE from 'three';

export type WorldRig = {
  ceilingLights: THREE.MeshBasicMaterial[];
  washerDrum: THREE.Object3D;
  vaultWheel: THREE.Object3D;
};

// Where the payphone stands; the Career compass points here.
export const payphoneSpot = { x: -10.5, z: -2 };

export function buildWorld(
  scene: THREE.Scene,
  box: (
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
  ) => THREE.Mesh,
): WorldRig {
  const mat = (color: number, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, roughness });
  // Detailed models sit at the same transform as the collider box, whose own mesh is hidden.
  const hide = (mesh: THREE.Mesh) => {
    mesh.visible = false;
    return mesh;
  };
  const place = (model: THREE.Object3D, x: number, y: number, z: number, yaw = 0) => {
    model.position.set(x, y, z);
    model.rotation.y += yaw;
    scene.add(model);
    return model;
  };
  const cream = 0xf2e5c4;
  const red = 0xc93632;
  const teal = 0x287a78;

  const text = (
    value: string,
    x: number,
    y: number,
    z: number,
    size: number,
    color = cream,
    yaw = 0,
    width = 8,
    layer = 1,
  ) => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.font = `${size}px 'Luckiest Guy', Impact, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(6, size * 0.115);
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#160e0f';
    ctx.strokeText(value.toUpperCase(), 512, 128, 975);
    ctx.fillStyle = `#${color.toString(16).padStart(6, '0')}`;
    ctx.fillText(value.toUpperCase(), 512, 128, 975);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, width / 4),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    // Overlapping lines of text must blend in a fixed order, not hide each other's clear pixels.
    mesh.renderOrder = layer;
    mesh.rotation.y = yaw;
    mesh.position.set(x, y, z);
    scene.add(mesh);
  };
  const lamp = (x: number, z: number, idZ = z) => {
    hide(box('lamp-' + x + '-' + idZ, 'Parking lot lamp', x, 3.8, z, 0.2, 7.6, 0.2, 0x383c40));
    place(streetLamp(), x, 0, z);
  };

  const detail = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };
  function sign(title: string, x: number, y: number, z: number, width: number, color: number, yaw = 0) {
    const horizontal = Math.abs(Math.sin(yaw)) < 0.5;
    detail(x, y, z, horizontal ? width : 0.09, width * 0.225, horizontal ? 0.09 : width, color);
    text(
      title,
      x + 0.051 * Math.sin(yaw),
      y,
      z + 0.051 * Math.cos(yaw),
      Math.min(149, 1240 / title.length),
      cream,
      yaw,
      width * 0.97,
    );
  }
  const { wall, front, rear, orderZ, pickupZ, orderX, pickupX, counterZ, grills } = plan;
  box('west-wall', 'Right wall', -wall, 2.5, 8, 0.28, 5, 18, cream);
  for (const [z, d] of [
    [-0.06, 1.88],
    [4.175, 1.35],
    [12.225, 9.55],
  ]) {
    box('lane-wall-' + z, 'Drive-through wall', wall, 2.5, z, 0.28, 5, d, cream);
  }
  for (const [id, z, label] of [
    ['drive-order', orderZ, '1   ORDER'],
    ['window-ledge', pickupZ, '2   PICKUP'],
  ] as const) {
    const color = z === orderZ ? red : teal;
    box(id, label, wall, 0.5, z, 0.7, 1, 2.72, color);
    box(id + '-header', 'Window header', wall, 3.8, z, 0.29, 2.4, 2.72, cream);
    detail(wall, 1.015, z, 0.82, 0.055, 2.72, cream);
    for (const side of [-1, 1]) detail(wall, 1.81, z + side * 1.3, 0.36, 1.62, 0.12, teal);
    const pane = box(id + '-pane', label, wall, 1.8, z, 0.05, 1.6, 2.58, teal);
    pane.visible = false;
    box(id + '-awning', 'Service awning', 11.9, 3.65, z, 2.2, 0.18, 2.95, red);
  }
  box('front-wall-header', 'Front facade', 0, 4.45, front, 22.3, 1.1, 0.3, cream);
  box('rear-header', 'Staff entrance', 0, 4.25, rear, 3.3, 1.5, 0.3, cream);
  for (const side of [-1, 1]) {
    const suffix = side < 0 ? 'left' : 'right';
    box('rear-' + suffix, 'Rear wall', side * 6.35, 2.5, rear, 9.5, 5, 0.3, cream);
    box('front-wall-' + suffix, 'Front facade', side * 10.4, 2.5, front, 1.4, 5, 0.3, cream);
    box('window-base-' + side, 'Window sill', side * 5.6, 0.47, front, 8.2, 0.94, 0.3, red);
    const pane = box('glass-' + side, 'Dining room window', side * 5.6, 2.42, front, 8.2, 2.96, 0.1, teal);
    pane.material = new THREE.MeshPhysicalMaterial({ color: 0x85b8b8, transparent: true, opacity: 0.22 });
    for (const x of [1.5, 4.2, 7, 9.7]) detail(side * x, 2.4, front, 0.12, 3, 0.19, teal);
    box('door-frame-' + side, 'Staff entrance', side * 1.55, 1.75, -1.2, 0.12, 3.5, 0.2, teal);
    box('stripe-' + side, 'Wall stripe', side * 6.35, 1.1, -1.17, 9.5, 0.35, 0.08, red);
  }
  box('awning', 'Red diner awning', 0, 4.1, 17.7, 22.6, 0.5, 1.5, red);
  for (let i = -11; i <= 11; i++) detail(i, 3.86, 17.71, 0.49, 0.11, 1.55, cream);
  box('roofline', 'Diner roof trim', 0, 5.12, 8, 22.5, 0.25, 18.5, red);
  box('interior-ceiling-trim', 'Cream ceiling trim', 0, 4.92, 8, 22, 0.16, 18, 0xd8c8a7);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 18),
    new THREE.MeshStandardMaterial({ map: checker }),
  );
  checker.repeat.set(18, 15);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0.01, 8);
  floor.receiveShadow = true;
  scene.add(floor);
  const ceilingLights: THREE.MeshBasicMaterial[] = [];
  for (const x of [-9, -4.5, 0, 4.5, 9])
    for (const z of [1, 5, 9, 13, 16]) {
      const light = detail(x, 4.78, z, 1.8, 0.12, 0.38, cream);
      const glow = new THREE.MeshBasicMaterial({ color: 0xfff8d5 });
      light.material = glow;
      ceilingLights.push(glow);
    }
  const bossArt = new THREE.TextureLoader().load('/gregory.png');
  bossArt.colorSpace = THREE.SRGBColorSpace;
  // Big lit roof sign centred on the front roofline.
  const roofSign = { x: 0, y: 7.3, z: 17.45, w: 12.6, h: 3.4 };
  detail(roofSign.x, roofSign.y, roofSign.z, roofSign.w + 0.6, roofSign.h + 0.6, 0.3, red);
  detail(roofSign.x, roofSign.y, roofSign.z + 0.17, roofSign.w, roofSign.h, 0.06, 0x192f3c);
  for (const x of [-5.2, 0, 5.2]) {
    detail(x, 5.45, 17.4, 0.3, 0.45, 0.3, 0x444952);
    detail(x, 5.7, 17.1, 0.16, 1.2, 0.16, 0x444952);
  }
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffe6a1 });
  const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), bulbMat, 80);
  const spot = new THREE.Matrix4();
  let bulbCount = 0;
  const addBulb = (x: number, y: number) => bulbs.setMatrixAt(bulbCount++, spot.setPosition(x, y, roofSign.z + 0.22));
  for (let x = -roofSign.w / 2 + 0.2; x <= roofSign.w / 2; x += 0.8)
    for (const y of [-1, 1]) addBulb(roofSign.x + x, roofSign.y + y * (roofSign.h / 2 + 0.15));
  for (let y = -roofSign.h / 2 + 0.5; y < roofSign.h / 2; y += 0.7)
    for (const x of [-1, 1]) addBulb(roofSign.x + x * (roofSign.w / 2 + 0.15), roofSign.y + y);
  bulbs.count = bulbCount;
  scene.add(bulbs);
  text("GREGORY BACON'S", roofSign.x, roofSign.y + 0.95, roofSign.z + 0.22, 104, cream, 0, 10.6);
  // The two lines sit at different depths and the glyphs are spaced so neither covers the other.
  text('SLOPPERIA', roofSign.x, roofSign.y - 0.7, roofSign.z + 0.27, 175, 0xffcf46, 0, 11.5, 2);
  sign('EXIT', 0, 4.18, 16.75, 2, teal, Math.PI);

  streetFront(scene, 0, front, 1, 22, 5.2, 9);
  // The washroom opens onto the dining aisle, away from the order queue.
  box('restroom-dining-back', 'Washroom', 8.5, 1.65, 10.1, 5, 3.3, .16, teal);
  box('restroom-dining-front', 'Washroom', 8.5, 1.65, 13, 5, 3.3, .16, cream);
  box('restroom-dining-return', 'Washroom', 6, 1.65, 10.6, .16, 3.3, 1.1, teal);
  box('restroom-dining-ceiling', 'Washroom', 8.5, 3.35, 11.55, 5, .15, 3, cream);
  text('WC', 5.89, 2.45, 10.6, 130, cream, -Math.PI / 2, .8);
  for (const [asset, px, pz] of [['toilet', 10, 11.5], ['bathroomSink', 7.65, 10.75]] as const) {
    hide(box('restroom-dining-' + asset, 'Washroom', px, .5, pz, .9, 1, .9, cream));
    place(model(asset, .9, 1, .9, asset === 'toilet' ? -1 : 0), px, .51, pz);
  }
  hide(box('table-cafe', 'Cafe table', 3.4, .47, 12.8, 1.4, .94, 1.4, cream));
  place(model('tableRound', 1.4, .94, 1.4), 3.4, .48, 12.8);
  place(model('cup-coffee', .24, .24, .24), 3.62, 1.07, 12.8);
  place(model('plate', .44, .06, .44), 3.14, .98, 12.8);
  place(model('donut-sprinkles', .32, .14, .32), 3.14, 1.08, 12.8);
  // Wall stock stays clear of the two drive-through service openings.
  for (const [px, pz, turn] of [[8.04, -.29, 0], [10.33, 4.18, -1]]) {
    const w = turn ? .9 : 2.35, d = turn ? .92 : .95;
    hide(box('reserve-' + pz, 'Reserve bins', px, .58, pz, w, 1.16, d, teal));
    place(model('kitchenCabinet', w, 1.16, d, turn), px, .58, pz);
    for (const offset of turn ? [0] : [-.73, 0, .73])
      place(model('cardboardBoxClosed', .64, .48, .64), px + offset, 1.4, pz);
  }
  // Five sections leave a staff passage at the left end.
  for (const [id, x, width, name] of [
    ['counter-end', 6.62, 0.84, 'Counter'],
    ['service-counter', orderX, 2.7, 'Order here'],
    ['shift-desk', 2, 3, 'Shift manager'],
    ['counter-top', pickupX, 2.3, 'Collect meals'],
    ['pass', -4.9, 6.2, 'Service counter'],
  ] as const) {
    hide(box(id, name, x, 0.52, counterZ, width, 1.04, 1.26, id === 'counter-top' ? teal : red));
    place(cabinet(width, 1.26, id === 'counter-top' ? teal : red), x, 0, counterZ);
  }
  hide(box('cash-register', 'Order screen', orderX, 1.31, 8.76, 0.58, 0.46, 0.48, teal));
  place(register(teal), orderX, 1.08, 8.76, Math.PI);
  hide(box('manager', 'Shift manager', 2, 1.4, 8.81, 0.94, 0.63, 0.24, 0x263230));
  place(model('computerScreen', .94, .63, .24, 2), 2, 1.4, 8.81);
  text('SHIFT', 2, 1.42, 8.68, 134, 0xffcf46, Math.PI, 0.92);
  hide(box(
    'coffee-urn',
    'Coffee urn',
    -6,
    1.41,
    9,
    0.48,
    0.64,
    0.48,
    0x35312d,
    false,
    'Fresh coffee brewed Tuesday. Reheated Wednesday, roughly.',
  ));
  place(urn(), -6, 1.09, 9, Math.PI);
  hide(box('coffee-cups', 'Paper cups', -6.9, 1.26, 9, 0.87, 0.43, 0.4, cream, false, 'Small, smaller, and corporate small.'));
  place(model('mug', .27, .33, .29), -6.71, 1.245, 9);
  place(model('carton-small', .26, .4, .26), -7.11, 1.28, 9);
  hide(box('daily-board', 'Employee of the Day', -2.87, 1.37, 9.16, 1.42, 0.64, 0.06, red));
  hide(box('pickup-bell', 'Service bell', pickupX - 0.88, 1.14, 9.35, 0.26, 0.19, 0.26, teal, false,
    'Ding! You are the employee you just called.'));
  place(pickupBell(), pickupX - 0.88, 1.045, 9.35);
  hide(box('jukebox', 'Jukebox', -2.55, 1.2, 16.26, 1.28, 2.4, 0.84, red));
  place(jukebox(red), -2.55, 0, 16.26, Math.PI);
  detail(-2.55, 1.17, 15.82, 0.97, 2, 0.08, 0x18384a);
  for (let i = 0; i < 9; i++) detail(-2.55, 0.38 + i * 0.12, 15.76, 0.85, 0.042, 0.04, cream);
  const record = new THREE.Mesh(new THREE.CircleGeometry(0.365, 36), mat(0x15151f));
  record.rotation.y = Math.PI;
  record.position.set(-2.55, 1.81, 15.77);
  scene.add(record);
  for (const r of [0.32, 0.36]) {
    const trim = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.012, 6, 40),
      new THREE.MeshBasicMaterial({ color: r > 0.33 ? 0xffab29 : 0x5cf4d6 }),
    );
    trim.position.set(-2.55, 1.81, 15.765);
    scene.add(trim);
  }
  text('♫', -2.55, 1.81, 15.75, 205, 0xffcf46, Math.PI, 1.24);
  for (const [i, { x, z }] of plan.booths.entries()) {
    hide(box('booth-' + i, 'Diner booth', x, 0.26, z, 2.2, 0.52, 0.62, red));
    hide(box('back-' + i, 'Booth back', x, 0.83, z - 0.32, 2.2, 0.92, 0.16, red));
    place(booth(red), x, 0, z);
    hide(box('base-' + i, 'Table pedestal', x, 0.36, z + 1, 0.25, 0.72, 0.25, 0x454954));
    place(pedestal(), x, 0, z + 1);
    hide(box('table-' + i, 'Table ' + (i + 1), x, 0.77, z + 1, 2.05, 0.1, 1.05, 0xe6ddca));
    const tabletop = new Batch()
      .add(slab(2.09, 1.09, 0.04, 0.15), std(0xaab3ba, 0.28, 0.75), 0, 0.75, 0)
      .add(slab(2.05, 1.05, 0.1, 0.14), std(0xe6ddca, 0.3), 0, 0.72, 0)
      .add(slab(1.42, 0.78, 0.008, 0.08, 0.002), std(0x287a78), -0.19, 0.821, 0)
      .add(slab(1.37, 0.73, 0.006, 0.06, 0.002), std(0xf3d7a7), -0.19, 0.83, 0)
      .build();
    place(tabletop, x, 0, z + 1);
    hide(box('caddy-' + i, 'Condiments and napkins', x + 0.74, 1, z + 1, 0.4, 0.36, 0.47,
      teal, false, 'One napkin per customer. Two if you cry.'));
    place(model('bottle-ketchup', .14, .35, .14), x + .74, .995, z + 1.13);
    place(model('shaker-salt', .1, .2, .1), x + .66, .92, z + .9);
    place(model('shaker-pepper', .1, .2, .1), x + .82, .92, z + .9);
    for (const dx of [-0.54, 0.54]) {
      const stool = box(
        'seat-' + i + '-' + dx,
        'Dining stool',
        x + dx,
        0.25,
        z + 1.86,
        0.48,
        0.5,
        0.48,
        teal,
        true,
      );
      (stool.material as THREE.Material).visible = false;
      stool.add(model('stoolBar', .48, .5, .48));
    }
  }
  for (const [id, shelfId, c] of [
    ['kitchen-island', 'rear-rack', pantryIslands.right],
    ['specials-bench', 'side-rack', pantryIslands.left],
  ] as const) {
    hide(box(id, 'Ingredient boxes', c.x, 0.44, c.z, 4.2, 0.88, 2, teal));
    place(cabinet(4.2, 2, teal, cream, 0.83, false), c.x, 0, c.z);
    place(pantryFittings(), c.x, 0, c.z);
    box(shelfId, 'Top shelf', c.x, 1.26, c.z, 3.8, 0.12, 0.8, teal);
    for (const side of [-1, 1]) {
      detail(c.x + side * 1.8, 1.06, c.z, 0.08, 0.32, 0.76, 0x444952);
    }
  }
  for (const bin of bins) {
    const island = bin.x > 0 ? pantryIslands.right : pantryIslands.left;
    const face = bin.z >= island.z ? 1 : -1;
    const yaw = face < 0 ? Math.PI : 0;
    const label = ingredients[bin.id].toUpperCase();
    if (bin.upper) {
      for (const f of [-1, 1])
        sign(label, bin.x, 1.247, bin.z + 0.43 * f, 0.88, 0x192f3c, f < 0 ? Math.PI : 0);
      continue;
    }
    sign(label, bin.x, 0.64, island.z + face * 1.03, 0.88, 0x192f3c, yaw);
  }
  for (const [i, { id, x, z: grillZ }] of grills.entries()) {
    hide(box(id, 'Grill ' + (i + 1), x, 0.51, grillZ, 3.14, 1.02, 2, 0x454449));
    place(grillRig(), x, 0, grillZ);
  }
  hide(box('fridge', 'Restock fridge', -9.53, 1.5, 0.24, 2.44, 3, 2.05, 0xafbfbb));
  place(model('kitchenFridgeLarge', 2.44, 3, 2.05), -9.53, 1.5, .24);
  for (const g of grills) place(model('hoodLarge', 3.08, 1.59, 1.55), g.x, 3.98, -.02);
  hide(box('trash-can', 'Discard batch', 9.9, 0.55, -0.35, 0.75, 1.1, 0.73, 0x394857));
  place(model('trashcan', .75, 1.1, .73), 9.9, .55, -.35);

  for (const side of [-1, 1]) {
    detail(10.82 * side, 1.15, 13.43, 0.04, 0.18, 6.84, teal);
    detail(10.82 * side, 1.34, 13.43, 0.04, 0.08, 6.84, red);
    sign(
      side > 0 ? 'NO REFUNDS' : 'CHEW AT OWN RISK',
      10.76 * side,
      2.7,
      side > 0 ? 14.93 : 13.6,
      side > 0 ? 3.24 : 4.2,
      red,
      (-side * Math.PI) / 2,
    );
  }
  for (const { x, z } of plan.booths) {
    detail(x, 4.15, z + 1, 0.04, 1.4, 0.04, 0x303935);
    const shade = new THREE.Mesh(pendantShade(), std(0xc93632, 0.4, 0.2));
    shade.castShadow = true;
    shade.position.set(x, 3.38, z + 1);
    scene.add(shade);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0xffe6a1 }),
    );
    ceilingLights.push(bulb.material);
    bulb.position.set(x, 3.21, z + 1);
    scene.add(bulb);
  }
  // Branch interactive fixtures: wall light switch, tip jar, Employee of the Month plaque,
  // suggestion box and kitchen fire extinguisher.
  hide(box('light-switch', 'Light switch', 10.78, 1.45, 8.1, 0.16, 0.3, 0.2, cream));
  const sw = new Batch();
  sw.add(rbox(0.04, 0.26, 0.18, 0.01), std(cream, 0.4), 0, 0, 0);
  sw.add(rbox(0.07, 0.09, 0.05, 0.01), std(red, 0.4), -0.04, 0.01, 0, 0, 0, 0.25);
  place(sw.build(), 10.82, 1.45, 8.1);

  hide(box('tip-jar', 'Tip jar', 3.65, 1.2, 8.95, 0.3, 0.34, 0.3, 0x85b8b8));
  const jar = new Batch();
  jar.add(cyl(0.11, 0.11, 0.28, 16), new THREE.MeshPhysicalMaterial({ color: 0xdff5f5, transparent: true, opacity: 0.45 }), 0, 0.14, 0);
  jar.add(cyl(0.12, 0.12, 0.04, 16), std(0x287a78, 0.4), 0, 0.28, 0);
  jar.add(rbox(0.08, 0.12, 0.03, 0.005), std(0x498a4a), -0.02, 0.09, 0.01, 0, 0.3, 0.2);
  jar.add(rbox(0.07, 0.1, 0.03, 0.005), std(0x63a65e), 0.03, 0.08, -0.02, 0, -0.4, -0.15);
  place(jar.build(), 3.65, 1.05, 8.95);

  hide(box('employee-plaque', 'Employee of the Month', -10.8, 2.05, 10.1, 0.14, 1.15, 0.9, 0xd4a62a));
  detail(-10.82, 2.05, 10.1, 0.08, 1.12, 0.88, 0xd4a62a);
  detail(-10.77, 2.05, 10.1, 0.05, 0.96, 0.74, 0x192f3c);
  const plaqueFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.62, 0.74),
    new THREE.MeshBasicMaterial({ map: bossArt, transparent: true, side: THREE.DoubleSide }),
  );
  plaqueFace.rotation.y = Math.PI / 2;
  plaqueFace.position.set(-10.73, 2.11, 10.1);
  scene.add(plaqueFace);
  text('EMPLOYEE OF MONTH', -10.71, 1.67, 10.1, 66, 0xffcf46, Math.PI / 2, 0.74, 2);

  // Wall posters inside the branch, sized to the 546x1024 (3x3) sheet cell ratio (~0.533).
  const wallPoster = (id: string, x: number, y: number, z: number, yaw: number, w = 1.07, h = 2.0) => {
    const spec = wallPosters[id];
    const facingZ = Math.abs(Math.sin(yaw)) < 0.5;
    hide(box(spec.id, spec.name, x, y, z, facingZ ? w : 0.12, h, facingZ ? 0.12 : w, 0x262228, false, spec.line));
    const frame = detail(x, y, z, facingZ ? w + 0.08 : 0.06, h + 0.08, facingZ ? 0.06 : w + 0.08, 0x262228);
    void frame;
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: placeholderPosterTexture(spec), side: THREE.DoubleSide }),
    );
    art.rotation.y = yaw;
    art.position.set(x + Math.sin(yaw) * 0.045, y, z + Math.cos(yaw) * 0.045);
    scene.add(art);
  };
  wallPoster('poster-kitchen-safety', -10.82, 2.45, 4.5, Math.PI / 2);
  wallPoster('poster-slop-pyramid', -10.82, 2.45, 6.8, Math.PI / 2);
  wallPoster('poster-combo-promo', 8.5, 2.12, 13.14, 0);
  wallPoster('poster-gregory-motivate', -2.45, 2.45, -0.82, 0, 0.99, 1.85);
  wallPoster('poster-health-grade', 2.45, 2.8, -0.82, 0, 0.99, 1.85);

  hide(box('suggestion-box', 'Suggestion box', 3.55, 1.42, 16.75, 0.48, 0.56, 0.32, teal));
  const sug = new Batch();
  sug.add(rbox(0.46, 0.52, 0.28, 0.03), std(teal, 0.45), 0, 0, 0);
  sug.add(rbox(0.32, 0.03, 0.06, 0.005), std(0x14191a), 0, 0.27, 0);
  place(sug.build(), 3.55, 1.42, 16.74);
  text('IDEAS', 3.55, 1.45, 16.58, 112, 0xffcf46, Math.PI, 0.42, 2);

  hide(box('fire-extinguisher', 'Fire extinguisher', 2.35, 1.25, -0.76, 0.3, 0.76, 0.3, red));
  const ext = new Batch();
  ext.add(cyl(0.11, 0.11, 0.58, 16), std(red, 0.35, 0.15), 0, 0.29, 0);
  ext.add(cyl(0.035, 0.045, 0.12, 12), std(0x232933), 0, 0.62, 0);
  ext.add(rbox(0.05, 0.05, 0.18, 0.01), std(0x232933), 0, 0.66, 0.08);
  place(ext.build(), 2.35, 0.9, -0.76);
  // Loose countertop props invite grabbing, stacking and improvised meals.
  const sizes: Record<string, [number, number, number, number]> = {
    beans: [0.46, 0.58, 0.46, 0xca592e],
    soap: [0.41, 0.76, 0.41, 0x33cddd],
    sponge: [0.65, 0.25, 0.41, 0xf1c92f],
    eyeball: [0.46, 0.46, 0.46, 0xfff0de],
    battery: [0.86, 0.54, 0.61, 0x283434],
    tire: [0.62, 0.62, 0.22, 0x242832],
    paste: [0.25, 0.62, 0.2, 0xfdf6eb],
    rock: [0.55, 0.44, 0.49, 0x908679],
    lava: [0.46, 0.48, 0.46, 0x493640],
    clock: [0.52, 0.55, 0.23, red],
    snail: [0.64, 0.44, 0.37, 0xbb6937],
    cactus: [0.52, 0.7, 0.32, 0x489451],
    void: [0.49, 0.49, 0.49, 0x141128],
    bun: [0.55, 0.28, 0.55, 0xd79c52],
    'pickle-jar': [0.34, 0.58, 0.34, 0x57924a],
    ketchup: [0.28, 0.56, 0.28, 0xc2342d],
    mustard: [0.28, 0.56, 0.28, 0xe9bd36],
    cheese: [0.58, 0.08, 0.58, 0xffc934],
    'soda-cup': [0.34, 0.65, 0.34, 0x75b9bc],
    'salt-shaker': [0.24, 0.45, 0.24, 0xf0eee4],
  };
  box(
    'tray',
    'Prep tray',
    -4.1,
    1.18,
    8.9,
    0.7,
    0.09,
    0.51,
    0x85a4a0,
    true,
    'Table service, spiritually.',
  );
  for (const { id, x, z, upper } of bins) {
    const [w, h, d, color] = sizes[id];
    const scale = 0.66;
    const item = box(
      id,
      ingredients[id],
      x,
      (upper ? 1.34 : 0.96) + (h * scale) / 2,
      z,
      w * scale,
      h * scale,
      d * scale,
      color,
      true,
    );
    const replacement = replacements[id];
    if (replacement) {
      (item.material as THREE.Material).visible = false;
      item.add(model(replacement, w * scale, h * scale, d * scale));
      continue;
    }
    item.geometry.dispose();
    item.geometry = new RoundedBoxGeometry(w, h, d, 2, 0.028);
    item.scale.setScalar(scale);
    if (upper) {
      modelSpecial(item, id);
      continue;
    }
    if (id === 'sponge') {
      const scrub = new THREE.Mesh(new THREE.BoxGeometry(w, 0.065, d), mat(0x287153));
      scrub.position.y = h / 2;
      item.add(scrub);
      for (let i = 0; i < 9; i++) {
        const pore = new THREE.Mesh(new THREE.SphereGeometry(0.018 + (i % 3) * 0.006, 8, 6), mat(0xc4932a));
        pore.position.set((i - 4) * 0.068, Math.sin(i * 12) * 0.074, 0.192);
        item.add(pore);
      }
      continue;
    }
    if (id === 'eyeball') {
      item.geometry.dispose();
      item.geometry = new THREE.SphereGeometry(0.23, 24, 16);
      for (const side of [-1, 1])
        for (const pupil of [false, true]) {
          const iris = new THREE.Mesh(
            new THREE.SphereGeometry(pupil ? 0.072 : 0.125, 18, 12),
            mat(pupil ? 0x10131e : 0x42c8bb),
          );
          iris.position.z = side * (pupil ? 0.21 : 0.162);
          item.add(iris);
        }
      continue;
    }
    if (id === 'battery') {
      for (const side of [-1, 1]) {
        const terminal = new THREE.Mesh(
          new THREE.CylinderGeometry(0.065, 0.065, 0.09),
          mat(side < 0 ? red : 0x888888),
        );
        terminal.position.set(side * 0.28, 0.31, 0);
        item.add(terminal);
        const label = new THREE.Mesh(new THREE.BoxGeometry(0.61, 0.24, 0.02), mat(0xffc330));
        label.position.set(0, 0, side * 0.31);
        item.add(label);
        for (const tilt of [-1, 1]) {
          const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.127, 0.012), mat(0x282837));
          bolt.rotation.z = -0.49;
          bolt.position.set(tilt * 0.018, -tilt * 0.049, side * 0.327);
          item.add(bolt);
        }
      }
      continue;
    }
    if (id === 'cheese') {
      for (const [x, z] of [
        [-0.14, 0.13],
        [0.12, 0.08],
        [0.02, -0.16],
      ]) {
        const hole = new THREE.Mesh(new THREE.CircleGeometry(0.052, 14), mat(0xe8a00c));
        hole.position.set(x, 0.041, z);
        hole.rotation.x = -Math.PI / 2;
        item.add(hole);
      }
      continue;
    }

    item.geometry.dispose();
    if (id === 'bun') {
      item.geometry = new THREE.SphereGeometry(w / 2, 20, 12);
      item.scale.y *= h / w;
      const seam = new THREE.Mesh(new THREE.TorusGeometry(w * 0.48, 0.018, 8, 28), mat(0x96521d));
      seam.rotation.x = Math.PI / 2;
      seam.position.y = -0.065;
      item.add(seam);
      const sesame = new THREE.SphereGeometry(0.012, 6, 5);
      const seedMat = mat(0xffe6aa);
      for (let i = 0; i < 17; i++) {
        const a = i * 2.4,
          r = Math.sqrt(i) * 0.055;
        const seed = new THREE.Mesh(sesame, seedMat);
        seed.position.set(Math.cos(a) * r, Math.sqrt((w * 0.5) ** 2 - r * r), Math.sin(a) * r);
        seed.rotation.y = a;
        seed.scale.z = 1.7;
        item.add(seed);
      }
      continue;
    }
    item.geometry = new THREE.CylinderGeometry(w * 0.46, w * 0.5, h, 16);
    const top = id === 'beans' ? 0xb0a899 : id === 'pickle-jar' ? 0x3c5630 : cream;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.44, w * 0.49, 0.04, 24), mat(top));
    lid.position.y = h * 0.5;
    item.add(lid);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(w * 0.48, 0.012, 8, 24), mat(top, 0.32));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -h * 0.46;
    item.add(rim);
    if (id === 'salt-shaker' || id === 'beans') {
      for (let i = 0; i < 5; i++) {
        const dot = new THREE.Mesh(new THREE.CircleGeometry(0.011, 8), mat(0x4c4945));
        dot.rotation.x = -Math.PI / 2;
        dot.position.set(0.059 * Math.cos(i * 1.257), h / 2 + 0.021, 0.059 * Math.sin(i * 1.257));
        item.add(dot);
      }
    }
    const cap = id === 'soda-cup' || id === 'mustard' || id === 'ketchup' || id === 'soap';
    if (cap) {
      const straw = id === 'soda-cup';
      const nozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(straw ? 0.018 : 0.023, straw ? 0.018 : 0.078, straw ? 0.25 : 0.14, 12),
        mat(straw ? red : color),
      );
      nozzle.position.y = h * 0.5 + (straw ? 0.125 : 0.08);
      item.add(nozzle);
    }
    const names: Record<string, string> = {
      'pickle-jar': 'DILL',
      'salt-shaker': 'SALT',
      'soda-cup': 'FIZZ',
      beans: 'BEANS',
      soap: 'SOAP',
      ketchup: 'KETCHUP',
      mustard: 'MUSTARD',
    };
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 112;
    const label = canvas.getContext('2d')!;
    label.fillStyle = '#ffedbb';
    label.fillRect(0, 0, 512, 112);
    label.fillStyle = '#932522';
    label.fillRect(0, 4, 512, 6);
    label.fillRect(0, 102, 512, 6);
    label.font = "44px 'Luckiest Guy', Impact, Arial";
    label.textAlign = 'center';
    for (const x of [128, 384]) label.fillText(names[id], x, 72, 194);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(w * 0.5, w * 0.51, h * 0.38, 32, 1, true),
      new THREE.MeshStandardMaterial({ map }),
    );
    band.rotation.y = Math.PI / 2;
    item.add(band);
  }

  box('drive-canopy', 'Drive canopy', 12.15, 4.16, 4.18, 2.4, 0.15, 7.2, red);
  box('drive-menu', 'Drive-through menu', 14.48, 1.56, 6, 0.22, 2.6, 2.5, teal);
  sign('SLOPPERIA', 14.29, 1.81, 6, 2.42, red, -Math.PI / 2);
  // Parking approach, sleeping bag spawn landmark, lights, trees and roadside clutter.
  const bag = box(
    'sleeping-bag',
    'Your sleeping bag',
    0,
    0.22,
    -9.5,
    1.35,
    0.35,
    2.8,
    teal,
    false,
    'Rise and grind. Mostly rise.',
  );
  hide(bag);
  const quilt = new Batch().add(slab(1.35, 2.8, 0.35, 0.55, 0.09), std(teal, 0.85), 0, 0.045, 0);
  for (let i = 0; i < 9; i++) quilt.add(cyl(0.04, 0.04, 1.05, 8), std(0x1f6361, 0.85), 0, 0.39, (i - 4) * 0.3, 0, 0, Math.PI / 2);
  place(quilt.build(), 0, 0, -9.5);
  box('rear-door-sign', 'Staff entrance sign', 0, 3.35, -1.28, 3.2, 0.75, 0.12, red);
  text('STAFF ENTRANCE', 0, 3.35, -1.36, 88, 0xffdf83, Math.PI, 3.2);
  box(
    'pillow',
    'Executive pillow',
    0,
    0.46,
    -10.51,
    1.14,
    0.16,
    0.59,
    cream,
    false,
    'Dental insurance is inside. Just kidding.',
  );
  for (const x of [-0.61, 0.61])
    box('bag-trim-' + x, 'Sleeping bag zipper', x, 0.4, -9.5, 0.04, 0.025, 2.7, 0xe7bd64);
  for (const side of [-1, 1]) {
    const x = 3.45 * side;
    box('awning-back-' + side, 'Staff canopy', x, 3.54, -1.62, 4.1, 0.19, 1.08, red);
    for (let i = 0; i < 5; i++)
      box(
        'stripe-back-' + side + '-' + i,
        'Canopy stripe',
        x - 1.6 + i * 0.8,
        3.53,
        -1.64,
        0.36,
        0.23,
        1.1,
        cream,
      );
    box(
      'poster-' + side,
      'Corporate propaganda',
      x,
      2.34,
      -1.24,
      2.5,
      1.69,
      0.06,
      teal,
      false,
      side < 0 ? 'Breaks are a state of mind.' : 'Smile! Your boss is on vacation.',
    );
    text(side < 0 ? 'BREAKS ARE' : 'SMILE FOR', x, 2.68, -1.28, 140, cream, Math.PI, 2.45);
    text(side < 0 ? 'A MINDSET' : 'THE BOSS', x, 2.12, -1.28, 142, 0xffcf46, Math.PI, 2.45);
  }
  box('welcome-mat', 'Back door mat', 0, 0.06, -2.7, 2.3, 0.12, 1, red);
  // Town: grass, roads with lane markings, raised sidewalks, the parking lot
  // and trees. Main Street runs along the front, the back road behind the branch, and the drive-through
  // lane joins them along x = 11.2 to 14.1.
  const grass = 0x5f8f4a;
  const asphalt = 0x2f3036;
  const concrete = 0xb9b4a6;
  const flat = (x0: number, x1: number, z0: number, z1: number, y: number, color: number, h: number) =>
    detail((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, h, z1 - z0, color);
  const walkway = (id: string, x0: number, x1: number, z0: number, z1: number) =>
    box(id, 'Sidewalk', (x0 + x1) / 2, 0.07, (z0 + z1) / 2, x1 - x0, 0.14, z1 - z0, concrete);
  // Grass leaves the building footprint open so the interior floor stays visible.
  for (const [x0, x1, z0, z1] of [
    [-50, -11.3, -50, 50],
    [11.3, 50, -50, 50],
    [-11.3, 11.3, 17.3, 50],
    [-11.3, 11.3, -50, -1.3],
  ])
    flat(x0, x1, z0, z1, 0.01, grass, 0.02);
  const laneX0 = 11.2;
  flat(-105, 105, -100, 110, -0.08, grass, 0.06);
  flat(-50, 50, 50, 60, 0.01, grass, 0.02);
  for (const x of [-75, 75])
    for (const z of [-18, 35]) flat(x - 25, x + 25, z - 4, z + 4, 0.03, asphalt, 0.04);
  const laneX1 = 14.1;
  flat(-50, 50, 31, 39, 0.03, asphalt, 0.04);
  flat(-50, 50, -22, -14, 0.03, asphalt, 0.04);
  flat(laneX0, laneX1, -14, 31, 0.03, asphalt, 0.04);
  flat(-9, -3, 28.3, 31, 0.03, asphalt, 0.04);
  flat(-10.6, 10.2, 19.3, 28.3, 0.03, 0x3a3b42, 0.04);
  flat(-3, 3, -11.4, -1.2, 0.03, 0xa7a392, 0.02);
  walkway('front-walk', -11.2, 11.2, 17.2, 19.3);
  for (const [x0, x1] of [
    [-50, -9],
    [-3, laneX0],
    [laneX1, 50],
  ])
    walkway(`sidewalk-main-north-${x0}`, x0, x1, 28.5, 31);
  walkway('sidewalk-main-south', -50, 50, 39, 41.5);
  walkway('sidewalk-back-north', -50, 50, -24.5, -22);
  for (const [x0, x1] of [
    [-50, laneX0],
    [laneX1, 50],
  ])
    walkway(`sidewalk-back-south-${x0}`, x0, x1, -14, -11.5);

  // Lot curbs, with the entrance gap at x -9 to -3.
  box('parking-curb', 'Parking curb', -10.75, 0.07, 23.8, 0.3, 0.14, 9.1, 0xffd88b);
  box('parking-curb-east', 'Parking curb', 10.35, 0.07, 23.8, 0.3, 0.14, 9.1, 0xffd88b);
  for (const [x0, x1] of [
    [-10.9, -9],
    [-3, 10.5],
  ])
    box(`parking-curb-north-${x0}`, 'Parking curb', (x0 + x1) / 2, 0.07, 28.35, x1 - x0, 0.14, 0.3, 0xffd88b);
  for (const { x } of plan.stalls) detail(x, 0.1, 19.85, 1.4, 0.12, 0.25, concrete);

  // Road paint is batched into one instanced mesh. Entries are [x, z, width, depth, color].
  const paint: [number, number, number, number, number][] = [];
  const yellow = 0xffcf46;
  const white = 0xf4f0e0;
  const dashes = (x0: number, x1: number, z: number, color: number) => {
    for (let x = x0 + 1; x < x1 - 1; x += 5) paint.push([x, z, 2.6, 0.12, color]);
  };
  for (const z of [34.88, 35.12]) paint.push([0, z, 100, 0.1, yellow]);
  paint.push([0, 38.6, 100, 0.12, white]);
  paint.push([(-50 + laneX0) / 2, 31.4, laneX0 + 50, 0.12, white]);
  paint.push([(laneX1 + 50) / 2, 31.4, 50 - laneX1, 0.12, white]);
  dashes(-50, 50, -18, yellow);
  paint.push([0, -21.6, 100, 0.12, white]);
  paint.push([(-50 + laneX0) / 2, -14.4, laneX0 + 50, 0.12, white]);
  paint.push([(laneX1 + 50) / 2, -14.4, 50 - laneX1, 0.12, white]);
  paint.push([13.95, 8.5, 0.1, 45, yellow]);
  for (let z = -12; z < 29; z += 3.5) paint.push([laneX0 + 0.25, z, 0.1, 1.6, white]);
  for (let x = -9; x <= 9; x += 3) paint.push([x, 21.9, 0.12, 4.8, white]);
  for (let z = 31.6; z < 38.5; z += 1) paint.push([-1, z, 4, 0.5, white]);
  const markings = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1, 0.01, 1),
    new THREE.MeshStandardMaterial({ roughness: 0.9 }),
    paint.length,
  );
  const placement = new THREE.Matrix4();
  for (const [i, [x, z, w, d, color]] of paint.entries()) {
    markings.setMatrixAt(i, placement.makeScale(w, 1, d).setPosition(x, 0.055, z));
    markings.setColorAt(i, new THREE.Color(color));
  }
  markings.receiveShadow = true;
  scene.add(markings);

  // Curb parking leaves the pedestrian crossings, field objectives and drive lane clear.
  for (const [asset, px, pz, length, height, turn] of [
    ['cars/taxi', -19, 32.35, 4.3, 1.68, 1],
    ['cars/sedan', -26, 32.35, 4.4, 1.5, 1],
    ['cars/hatchback-sports', 25, 37.6, 3.96, 1.56, -1],
    ['cars/van', -31, -15.44, 5.2, 2.25, -1],
    ['cars/garbage-truck', 34, -20.6, 6.85, 3.1, 1],
  ] as const) {
    hide(box('parked-' + asset, 'Parked vehicle', px, height / 2 + .05, pz, length, height, 1.98, asphalt));
    place(model(asset, length, height, 1.98, turn), px, height / 2 + .05, pz);
    for (const end of [-1, 1]) detail(px + end * (length / 2 + .45), .066, pz, .08, .01, 2.4, white);
  }

  const clump = leafClump();
  // Shrubs and flower clumps merge into one mesh and have no colliders, so the player walks through them.
  const shrubs = new Batch();
  const shrubGreens = [0x3f7d3c, 0x4f8f3f, 0x356b38].map((c) => std(c, 0.85));
  const shrubBlooms = [0xff745c, 0xffcf56, 0xf4f0e6, 0xd77ad0].map((c) => std(c, 0.7));
  const bush = (x: number, z: number, radius: number, seed: number) => {
    shrubs.add(clump, shrubGreens[seed % 3], x, radius * 0.6, z, 0, seed, 0, radius, radius * 0.8, radius);
    if (seed % 2)
      for (let k = 0; k < 4; k++) {
        const a = seed + k * 1.6;
        shrubs.add(clump, shrubBlooms[(seed + k) % 4], x + Math.cos(a) * radius * 0.7, radius * 1.1,
          z + Math.sin(a) * radius * 0.7, 0, a, 0, 0.12, 0.1, 0.12);
      }
  };
  const tree = (x: number, z: number, i: number) => {
    for (let k = 0; k < 3; k++) {
      const a = i * 1.7 + k * 2.1;
      bush(x + Math.cos(a) * 1.5, z + Math.sin(a) * 1.5, 0.45 + 0.12 * k, i + k);
    }
    const height = 2.4 + (i % 3) * 0.3;
    const trunk = box(`tree-trunk-${x}-${z}`, 'Tree trunk', x, height / 2, z, 0.64, height, 0.64, 0x62432e);
    trunk.visible = false;
    const treeHeight = height + 3;
    place(model(i % 2 ? 'tree_pineDefaultA' : 'tree_oak', 3.8, treeHeight, 3.8), x, treeHeight / 2, z, i);
  };
  for (const [i, [x, z]] of [
    [-18, -6],
    [-18, 4],
    [-17, 13],
    [20.3, -6],
    [19, 5],
    [19, 14],
    [-14, 21],
    [17.5, 22.2],
    [17.5, 26.4],
    [-22, 26.5],
    [22, 26.5],
    [0, -29.5],
    [-13.6, -9],
    [16, -9],
  ].entries())
    tree(x, z, i);

  for (const [x, z] of [
    [-10.9, 20],
    [-10.9, 27],
    [10.5, 27],
    [-24, 29.2],
    [24, 29.2],
    [-20, -11.8],
    [22, -11.8],
    [-3, -23.2],
    [3, -23.2],
  ])
    lamp(x, z);

  // Boss billboard beside the parking lot, readable from the road.
  // Black-and-gold panel faces the lot (-z); Gregory stands on the viewer's left, his boasts on the right.
  const gold = 0xd4a62a;
  box('sign-post', 'Billboard support', -34.5, 1.6, 24.5, 0.5, 3.2, 0.5, 0x454954);
  box('sign-post-east', 'Billboard support', -27.5, 1.6, 24.5, 0.5, 3.2, 0.5, 0x454954);
  box('roadside-billboard', 'Boss billboard', -31, 6.2, 24.5, 12, 6, 0.5, 0x121015);
  for (const [x, y, w, h] of [
    [-31, 9.15, 12.2, 0.22],
    [-31, 3.25, 12.2, 0.22],
    [-37, 6.2, 0.22, 6.1],
    [-25, 6.2, 0.22, 6.1],
  ])
    detail(x, y, 24.2, w, h, 0.08, gold);
  detail(-31, 3.85, 24.2, 11.8, 0.75, 0.05, red);
  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 4.5),
    new THREE.MeshBasicMaterial({ map: bossArt, transparent: true, side: THREE.DoubleSide }),
  );
  board.rotation.y = Math.PI;
  board.position.set(-27.6, 6.5, 24.1);
  scene.add(board);
  // Overlapping transparent text planes each get their own depth so they never z-fight.
  text('GREGORY BACON', -32.8, 8.25, 24.08, 136, 0xffcf46, Math.PI, 6.8);
  text('OWNS THIS TOWN', -32.8, 7.1, 24.06, 130, cream, Math.PI, 6.8);
  text('NET WORTH: YES', -32.8, 5.95, 24.04, 120, 0xff4a3d, Math.PI, 5.8);
  text('YOUR TIPS BOUGHT HIS FOURTH YACHT', -32.8, 4.85, 24.02, 80, cream, Math.PI, 6.8);
  text('HE IS WATCHING. HE CAN AFFORD TO.', -31, 3.85, 24.0, 90, 0xffdf83, Math.PI, 10);
  // The back faces the main street: the same panel mirrored so it reads correctly from +z.
  for (const [x, y, w, h] of [
    [-31, 9.15, 12.2, 0.22],
    [-31, 3.25, 12.2, 0.22],
    [-37, 6.2, 0.22, 6.1],
    [-25, 6.2, 0.22, 6.1],
  ])
    detail(x, y, 24.8, w, h, 0.08, gold);
  detail(-31, 3.85, 24.8, 11.8, 0.75, 0.05, red);
  const backBoard = board.clone();
  backBoard.rotation.y = 0;
  backBoard.position.set(-34.4, 6.5, 24.9);
  scene.add(backBoard);
  text('GREGORY BACON', -29.2, 8.25, 24.92, 136, 0xffcf46, 0, 6.8);
  text('OWNS THIS TOWN', -29.2, 7.1, 24.94, 130, cream, 0, 6.8);
  text('NET WORTH: YES', -29.2, 5.95, 24.96, 120, 0xff4a3d, 0, 5.8);
  text('YOUR TIPS BOUGHT HIS FOURTH YACHT', -29.2, 4.85, 24.98, 80, cream, 0, 6.8);
  text('HE IS WATCHING. HE CAN AFFORD TO.', -31, 3.85, 25.0, 90, 0xffdf83, 0, 10);
  // Floodlights hang over the top edge and wash the panel.
  for (const x of [-35, -31, -27]) {
    detail(x, 9.55, 24.15, 0.12, 0.6, 0.12, 0x454954);
    detail(x, 9.85, 23.85, 0.12, 0.12, 0.7, 0x454954);
    const head = detail(x, 9.75, 23.45, 0.6, 0.3, 0.35, 0xfff1b8);
    head.material = new THREE.MeshBasicMaterial({ color: 0xfff1b8 });
  }

  // Night delivery houses. The door ID stays stable as the address list grows.
  const gardens = new Batch();
  const block = new THREE.BoxGeometry();
  const picket = std(0xffedc7);
  for (const x of [-40, -24, -8, 8, 24, 40]) tree(x, x === -8 ? 45.8 : 44, Math.abs(x) / 8);
  for (const [i, h] of plan.houses.entries()) {
    streetFront(scene, h.x, h.z - 4, -1, 9, 5.2, i);
    const doorZ = h.z - h.side * 4.05;
    box('house-' + i, h.name, h.x, 2.6, h.z, 9, 5.2, 8, h.color, false, 'Somebody lives here. Allegedly.');
    place(houseDressing(h.color, [0x365466, 0x924136, 0x533955, 0x31584c, 0x315378][i], i), h.x, 0, h.z, h.side < 0 ? 0 : Math.PI);
    hide(box('door-' + i, 'Front door · ' + h.name, h.x, 1.4, doorZ, 1.8, 2.8, 0.2, 0x5b3424));
    box('doormat-' + i, 'Doormat', h.x, 0.04, doorZ - h.side * 0.9, 1.8, 0.08, 0.9, red);
    const roadEdge = 41.5;
    const pathStart = doorZ - h.side * 1.35;
    detail(h.x, 0.03, (pathStart + roadEdge) / 2, 1.8, 0.02, Math.abs(roadEdge - pathStart), concrete);
    sign(h.name, h.x, 3.9, doorZ - h.side * 0.18, 3.1, teal, Math.PI);
    lamp(h.x + 5.5, Math.max(42.65, doorZ - h.side * 2), doorZ - h.side * 2);
    for (const side of [-1, 1]) {
      const x = h.x + side * 4.1;
      hide(box('garden-' + i + '-' + side, 'Garden fence', x, 0.55, 42, 5.8, 1.1, 0.12, cream));
      for (const y of [0.3, 0.78]) gardens.add(block, picket, x, y, 42, 0, 0, 0, 5.8, 0.1, 0.12);
      for (let j = -9; j <= 9; j++)
        gardens.add(block, picket, x + j * 0.31, 0.55, 41.92, 0, 0, 0, 0.18, 1.1, 0.08);
      for (let j = 0; j < 5; j++)
        gardens.add(leafClump(), std(j % 2 ? 0x43763c : 0x548535), h.x + side * (2 + j * 0.78),
          0.38, doorZ - 0.65, 0, j, 0, 0.67, 0.6, 0.62);
    }
  }
  scene.add(gardens.build());
  // Shrubs in the gaps between houses.
  if (plan.houses.length) {
    const rowZ = plan.houses[0].z;
    for (const [n, gx] of [-24, -8, 8, 24].entries())
      for (let k = 0; k < 3; k++) {
        const x = gx + (k - 1) * 1.5, z = rowZ + (k % 2 ? 1.6 : -1.4);
        // Houses are walk-in shells, so a shrub must not sit inside any of them.
        if (plan.houses.some((h) => Math.abs(x - h.x) < 5.6 && Math.abs(z - h.z) < 5)) continue;
        bush(x, z, 0.55 + 0.1 * ((n + k) % 3), n * 3 + k);
      }
  }
  scene.add(shrubs.build());
  // A continuous collider behind each boundary railing keeps the rails from snagging the player.
  const landscape = new Batch();
  const timber = std(0x374458);
  cityBlocks(scene);
  for (const side of [-1, 1]) {
    const z = side < 0 ? plan.town.back : plan.town.front;
    box('town-fence-' + side, 'Boundary railing', 0, 1.45, z, 96, 2.9, 0.18, 0x485768).visible = false;
    for (let x = -48; x <= 48; x += 0.5)
      landscape.add(block, timber, x, 1.45, z, 0, 0, 0, 0.055, 2.9, 0.07);
    for (let x = -48; x <= 48; x += 4)
      landscape.add(block, timber, x, 1.55, z, 0, 0, 0, 0.22, 3.1, 0.38);
    for (const y of [0.55, 2.42, 2.91])
      landscape.add(block, timber, 0, y, z, 0, 0, 0, 96, 0.14, 0.31);
    for (const x of [side * 39, side * 34]) tree(x, -28.5, 1);
    for (const z of [-18, 35]) {
      const x = side * 42;
      box('edge-post-' + x + '-' + z, 'Town limits', x, 1.45, z - 4.65, 0.14, 2.9, 0.14, 0x495348);
      sign('TRIP HAZARD', x - side * 0.16, 2.5, z - 4.65, 3.4, red, -side * Math.PI / 2);
      const stone = std(0x807d72);
      const mouth = side * 51;
      const liner = std(0x303443), glow = std(0xffdf99, .5, 0, 0xffc460, 1.3);
      landscape.add(block, std(0x10121a), side * 65, 2.7, z, 0, 0, 0, .3, 5.4, 9);
      landscape.add(block, stone, side * 58, 7.3, z, 0, 0, 0, 14, 3.8, 14);
      landscape.add(block, std(0x3c474f), mouth, 8.86, z, 0, 0, 0, .6, .48, 14.6);
      for (const edge of [-1, 1]) {
        landscape.add(block, stone, side * 58, 2.7, z + edge * 5.75, 0, 0, 0, 14, 5.4, 2.5);
        for (let j = 0; j < 5; j++) {
          const px = mouth + side * j * 3;
          landscape.add(block, liner, px, 2.65, z + edge * 4.45, 0, 0, 0, .52, 5.3, .46);
          landscape.add(block, liner, px, 5.22, z + edge * 2.2, 0, 0, 0, .52, .36, 4.4);
          landscape.add(block, glow, px, 4.99, z + edge * 2.2, 0, 0, 0, .54, .12, 1.56);
          landscape.add(block, glow, px - side * .29, .85, z + edge * 4.38, 0, 0, 0, .1, .52, .24);
        }
      }
    }
  }
  scene.add(landscape.build(false));
  // Enterable back-road shops behind the restaurant (Gravy Bank, The Loaf, Bait & Bytes, Suds).
  const shopRig = buildShops(scene, box, detail, sign, text);

  // Exterior gags & interactive town fixtures:
  // 1. Ice Cube Vending Machine (front-west corner of the branch, sells single ice cubes on credit).
  hide(box('ice-vending', 'Ice Cube Vending Machine', -12.4, 1.15, 16.2, 1.25, 2.3, 1.05, 0x3596b8));
  const iceMach = new Batch();
  iceMach.add(rbox(1.22, 2.26, 1.02, 0.06), std(0x3596b8, 0.38), 0, 1.13, 0);
  iceMach.add(rbox(0.86, 0.88, 0.06, 0.03), std(0xbef6ff, 0.15, 0, 0x5bdcff, 0.9), -0.08, 1.56, 0.5);
  iceMach.add(rbox(0.22, 0.42, 0.06, 0.02), std(0x1f2830), 0.44, 1.48, 0.5);
  iceMach.add(rbox(0.92, 0.38, 0.12, 0.03), std(0x182128), 0, 0.58, 0.48);
  place(iceMach.build(), -12.4, 0, 16.2);
  text('SINGLE ICE $2', -12.4, 2.08, 16.75, 118, 0xffcf46, 0, 1.18, 2);

  // 2. Cross-street Luxury Water Buyback Kiosk (buys melted ice cubes back as artisanal water).
  hide(box('water-kiosk', 'Luxury Water Buyback Kiosk', -8.0, 1.15, 42.3, 1.35, 2.3, 1.05, 0x1a2842));
  const kiosk = new Batch();
  kiosk.add(rbox(1.32, 2.26, 1.02, 0.06), std(0x1a2842, 0.35, 0.15), 0, 1.13, 0);
  kiosk.add(rbox(1.36, 0.14, 1.06, 0.03), std(0xd4a62a, 0.3, 0.7), 0, 2.24, 0);
  kiosk.add(rbox(0.88, 0.78, 0.06, 0.03), std(0x88f4ff, 0.15, 0, 0x3ec8f2, 1.0), 0, 1.5, -0.5);
  kiosk.add(rbox(0.86, 0.34, 0.12, 0.03), std(0xd4a62a, 0.35, 0.65), 0, 0.66, -0.49);
  place(kiosk.build(), -8.0, 0, 42.3);
  text('LUXURY H2O $7', -8.0, 2.04, 41.75, 112, 0xffdf83, Math.PI, 1.24, 2);

  // 3. Executive Staff Restroom behind the branch (open-front stall with toilet & hand dryer).
  box('restroom-back', 'Staff restroom wall', -8.35, 1.35, -7.6, 0.2, 2.7, 2.4, cream);
  box('restroom-north', 'Staff restroom wall', -7.2, 1.35, -8.7, 2.3, 2.7, 0.2, cream);
  box('restroom-south', 'Staff restroom wall', -7.2, 1.35, -6.5, 2.3, 2.7, 0.2, cream);
  box('restroom-roof', 'Staff restroom roof', -7.2, 2.75, -7.6, 2.5, 0.18, 2.6, teal);
  sign('STAFF RESTROOM', -6.05, 2.48, -7.6, 2.2, red, Math.PI / 2);
  hide(box('staff-toilet', 'Executive toilet', -7.75, 0.45, -7.85, 0.65, 0.9, 0.56, 0xf7f5ef));
  place(model('toilet', .65, .9, .56, 1), -7.75, .45, -7.85);

  hide(box('hand-dryer', 'Wall hand dryer', -7.1, 1.35, -6.68, 0.36, 0.42, 0.24, 0xcbd2d8));
  const dryer = new Batch();
  dryer.add(rbox(0.32, 0.38, 0.2, 0.05), std(0xcbd2d8, 0.3, 0.65), 0, 0, 0);
  dryer.add(cyl(0.045, 0.055, 0.08, 12), std(0x283038), 0, -0.2, -0.02);
  place(dryer.build(), -7.1, 1.35, -6.68);

  // 4. Corporate Archives Dumpster behind the east rear wall.
  hide(box('back-dumpster', 'Corporate Archives Dumpster', 7.4, 0.72, -6.8, 2.2, 1.44, 1.35, 0x2a543c));
  const dump = new Batch();
  dump.add(rbox(2.15, 1.24, 1.3, 0.05), std(0x2a543c, 0.65), 0, 0.62, 0);
  dump.add(rbox(2.2, 0.14, 1.34, 0.04), std(0x1f2529, 0.55), 0, 1.32, -0.08, -0.18, 0, 0);
  dump.add(rbox(2.18, 0.14, 0.04, 0.01), std(0xffcf46, 0.45), 0, 0.98, 0.66);
  place(dump.build(), 7.4, 0, -6.8);

  // 5. Municipal Gazette Newspaper Box & Fire Hydrant along Main Street sidewalk.
  hide(box('news-box', 'Municipal Gazette Box', 9.9, 0.62, 28.9, 0.62, 1.24, 0.54, red));
  const nbox = new Batch();
  nbox.add(rbox(0.58, 1.18, 0.5, 0.04), std(red, 0.4), 0, 0.59, 0);
  nbox.add(rbox(0.44, 0.42, 0.04, 0.02), std(0xf2e5c4, 0.5), 0, 0.84, 0.25);
  nbox.add(rbox(0.48, 0.08, 0.08, 0.02), std(0xaab3ba, 0.3, 0.7), 0, 0.56, 0.26);
  place(nbox.build(), 9.9, 0, 28.9);
  text('GAZETTE', 9.9, 0.88, 29.18, 92, 0x161416, 0, 0.44, 2);

  hide(box('fire-hydrant', 'Municipal fire hydrant', -12.6, 0.48, 29.2, 0.46, 0.96, 0.46, red));
  const hyd = new Batch();
  hyd.add(cyl(0.14, 0.17, 0.72, 14), std(red, 0.4), 0, 0.36, 0);
  hyd.add(cyl(0.16, 0.16, 0.12, 14), std(red, 0.4), 0, 0.74, 0);
  hyd.add(new THREE.SphereGeometry(0.14, 14, 10), std(red, 0.4), 0, 0.8, 0);
  hyd.add(cyl(0.065, 0.065, 0.42, 10), std(0xaab3ba, 0.3, 0.7), 0, 0.56, 0, 0, 0, Math.PI / 2);
  place(hyd.build(), -12.6, 0, 29.2);

  // Bagging table: night deliveries are bagged here, then carried out as physical bags.
  const bagging = plan.bagging;
  hide(box(
    'bagging-table',
    'Bagging table',
    bagging.x,
    0.45,
    bagging.z,
    1.8,
    0.9,
    0.9,
    0x8a5a3a,
    false,
    'Bag it, tag it, regret it.',
  ));
  place(packingBench(), bagging.x, 0, bagging.z);
  hide(box(
    'payphone',
    'Payphone',
    -10.5,
    1.2,
    -2,
    0.8,
    2.4,
    0.55,
    red,
    false,
    'No signal. Somehow the phone is still ringing.',
  ));
  place(payphone(), payphoneSpot.x, 0, payphoneSpot.z, Math.PI);
  return { ceilingLights, ...shopRig };
}
