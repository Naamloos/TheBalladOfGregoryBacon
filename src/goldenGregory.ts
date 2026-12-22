import * as THREE from 'three';
import { coin, document as page, type Model } from './curioModels';
import { upright } from './upright';
import { playMechanical } from './ambience';
import { speak } from './tts';
import type { Box } from './district';

// The secret. At night, four tiny gold tokens must be taken in the order the riddle gives.
// A wrong token, or morning, resets the count. The ghost then comes for the player.
const found = 'slopperia.golden.v1';import { bark } from './dialogue';

const tokens: [name: string, x: number, y: number, z: number][] = [
  // Behind the roadside billboard, behind the dumpster, behind the back tree, behind the top-floor desk.
  ['billboard', -27.1, 0.13, 25],
  ['dumpster', 8.3, 0.13, -7.75],
  ['tree', 0, 0.13, -30.2],
  ['desk', 38.5, 14.2, 9.55],
];

function remembered() {
  try {
    return localStorage.getItem(found) === '1';
  } catch {
    return false;
  }
}

// If golden-gregory.webp arrives with a solid backdrop, clear it inwards from the edges.
function cutout(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 1024 / image.naturalHeight);
  const w = (canvas.width = Math.round(image.naturalWidth * scale));
  const h = (canvas.height = Math.round(image.naturalHeight * scale));
  const c = canvas.getContext('2d')!;
  c.drawImage(image, 0, 0, w, h);
  const data = c.getImageData(0, 0, w, h);
  const px = data.data;
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  // A transparent corner means the art is already cut out.
  if (px[3] < 250) return canvas;
  const key = [px[0], px[1], px[2]];
  const visit = (i: number) => {
    if (seen[i]) return;
    seen[i] = 1;
    if (Math.abs(px[i * 4] - key[0]) + Math.abs(px[i * 4 + 1] - key[1]) + Math.abs(px[i * 4 + 2] - key[2]) > 70) return;
    px[i * 4 + 3] = 0;
    stack.push(i);
  };
  for (let x = 0; x < w; x++) visit(x), visit((h - 1) * w + x);
  for (let y = 0; y < h; y++) visit(y * w), visit(y * w + w - 1);
  while (stack.length) {
    const i = stack.pop()!;
    const x = i % w;
    if (x) visit(i - 1);
    if (x < w - 1) visit(i + 1);
    if (i >= w) visit(i - w);
    if (i < w * (h - 1)) visit(i + w);
  }
  c.putImageData(data, 0, 0);
  return canvas;
}

// Stand-in until golden-gregory.webp is supplied: the normal cutout, gilded, with red eyes.
function gilded(image: HTMLImageElement) {
  const canvas = document.createElement('canvas');
  const w = (canvas.width = image.naturalWidth), h = (canvas.height = image.naturalHeight);
  const c = canvas.getContext('2d')!;
  c.filter = 'grayscale(1) sepia(1) saturate(4.2) brightness(1.08) contrast(1.15)';
  c.drawImage(image, 0, 0);
  c.filter = 'none';
  c.globalCompositeOperation = 'source-atop';
  for (const x of [0.442, 0.567]) {
    const eye = c.createRadialGradient(w * x, h * 0.148, 0, w * x, h * 0.148, w * 0.04);
    eye.addColorStop(0, '#fff0e0');
    eye.addColorStop(0.25, '#ff1500');
    eye.addColorStop(1, 'rgba(255,0,0,0)');
    c.fillStyle = eye;
    c.fillRect(w * (x - 0.05), h * 0.1, w * 0.1, h * 0.1);
  }
  return canvas;
}

export function goldenGregory(
  scene: THREE.Scene,
  box: Box,
  say: (line: string) => void,
  collider: (mesh: THREE.Mesh) => { setEnabled(on: boolean): void } | undefined,
) {
  function place(id: string, name: string, x: number, y: number, z: number, model: Model, size: number) {
    const mesh = box(id, name, x, y, z, size, size, size, 0);
    mesh.material.visible = false;
    model.group.position.set(x, y, z);
    model.group.traverse((part) => (part.userData.catalog = true));
    scene.add(model.group);
    return { id, mesh, model, collider: collider(mesh), taken: false };
  }
  const coins = tokens.map(([name, x, y, z]) => place('golden-token-' + name, 'Gold token', x, y, z, coin(), 0.24));
  // The riddle hides in the staff restroom, readable at any hour.
  const riddle = place('golden-riddle', 'Scratched note', -7.95, 1.3, -6.95,
    page('AFTER DARK', 'SIGN·PAPER·TREE·TOP'), 0.5);
  riddle.model.group.rotation.set(Math.PI / 2, Math.PI / 2, 0, 'YXZ');

  const ghost = new THREE.Sprite(upright(new THREE.SpriteMaterial({ transparent: true, depthWrite: false, fog: false })));
  ghost.visible = false;
  ghost.scale.set(2, 2.6, 1);
  scene.add(ghost);
  function skin(canvas: HTMLCanvasElement) {
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    ghost.material.map?.dispose();
    ghost.material.map = map;
    ghost.material.needsUpdate = true;
    ghost.scale.set((2.6 * canvas.width) / canvas.height, 2.6, 1);
  }
  const art = new Image();
  art.onload = () => skin(cutout(art));
  art.onerror = () => {
    const fallback = new Image();
    fallback.onload = () => skin(gilded(fallback));
    fallback.src = '/gregory-full.webp';
  };
  art.src = '/golden-gregory.webp';

  // A small gold bust on the branch counter remembers that it happened.
  const reward = new THREE.Group();
  {
    const eyes = coin();
    eyes.group.position.y = 0.09;
    reward.add(eyes.group);
    reward.position.set(1, 1.09, 8.95);
    reward.rotation.y = Math.PI;
    reward.visible = remembered();
    scene.add(reward);
  }

  let step = 0;
  let haunting = false;
  let age = 0;
  let night = false;

  function reset() {
    step = 0;
    for (const token of coins) token.taken = false;
  }
  function finish() {
    haunting = false;
    ghost.visible = false;
    reward.visible = true;
    try {
      localStorage.setItem(found, '1');
    } catch {
      // Private browsing only loses the trophy.
    }
    playMechanical('cash');
    say('THE GOLDEN GREGORY BACON. Something cold and expensive now sits on your counter.');
    reset();
  }
  function use(id: string) {
    if (id === riddle.id) {
      say('Scratched into the paper: "After dark he counts them. The SIGN he bought, the PAPER he buried, the TREE that owes him, the chair at the TOP."');
      return true;
    }
    const index = coins.findIndex((token) => token.id === id);
    if (index < 0) return false;
    if (!night || coins[index].taken) return true;
    if (index !== step) {
      reset();
      playMechanical('clunk');
      say('The token goes cold. Somewhere, coins return to where they were.');
      return true;
    }
    coins[index].taken = true;
    playMechanical('ding');
    step++;
    if (step < coins.length) say(['One.', 'Two. Something is counting with you.', 'Three. Do not stop now.'][step - 1]);
    else {
      haunting = true;
      age = 0;
      say('The air smells of money.');
      speak('You picked up my change.', 'male', 'Golden Gregory');
      bark('Golden Gregory', 'You picked up my change.');
    }
    return true;
  }
  function tick(dt: number, viewer: THREE.Vector3, isNight: boolean) {
    if (night && !isNight) {
      haunting = false;
      reset();
    }
    night = isNight;
    for (const token of coins) {
      const show = night && !token.taken && !haunting;
      token.model.group.visible = show && token.model.group.position.distanceTo(viewer) < 14;
      token.collider?.setEnabled(show);
      token.model.group.rotation.y += dt * 1.6;
    }
    ghost.visible = haunting && !!ghost.material.map;
    if (!haunting) return;
    if (!age) {
      // He rises a short way off, then glides straight through the walls.
      ghost.position.copy(viewer).add(new THREE.Vector3(7, -0.4, 7));
    }
    age += dt;
    const target = new THREE.Vector3(viewer.x, viewer.y - 0.35 + Math.sin(age * 2.2) * 0.18, viewer.z);
    const gap = ghost.position.distanceTo(target);
    if (age > 2) ghost.position.addScaledVector(target.sub(ghost.position).normalize(), Math.min(gap, dt * 1.1));
    ghost.material.opacity = Math.min(1, age / 2) * (0.82 + Math.sin(age * 13) * 0.1);
    if (age > 2 && gap < 1) {
      speak('Keep it. I will invoice you forever.', 'male', 'Golden Gregory');
      bark('Golden Gregory', 'Keep it. I will invoice you forever.');
      finish();
    }
  }
  return {
    has: (id: string) => id === riddle.id || coins.some((token) => token.id === id),
    hint: (id: string) => (id === riddle.id ? 'Read the scratched note' : night ? 'Take the gold token' : ''),
    use,
    tick,
  };
}
