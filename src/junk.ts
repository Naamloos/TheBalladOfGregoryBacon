import { speakerBox } from './dialogue';
import * as THREE from 'three';
import { Batch, rbox, std } from './props3d';

// Payphone catalogue: physical toys with no kitchen purpose. Each has one pre-registered body in main.ts,
// disabled until bought, so saves keep a fixed body list.
export type Junk = {
  id: string;
  name: string;
  price: number;
  size: [number, number, number];
  shape: 'ball' | 'box' | 'cylinder';
  mass: number;
  bounce: number;
  pitch: string;
  // Set on goods sold by a shopkeeper (wares.ts). Payphone offers skip these.
  shop?: string;
  build: () => THREE.Object3D;
};

export const mat = (color: number, roughness = 0.5, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
export function group(...parts: [THREE.BufferGeometry, THREE.Material, number?, number?, number?][]) {
  const g = new THREE.Group();
  for (const [geometry, material, x = 0, y = 0, z = 0] of parts) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    g.add(mesh);
  }
  return g;
}

export const junk: Junk[] = [
  {
    id: 'junk-bowling',
    name: 'Bowling ball',
    price: 12,
    size: [0.44, 0.44, 0.44],
    shape: 'ball',
    mass: 7,
    bounce: 0.05,
    pitch: 'Sixteen pounds of regret. Holes pre-drilled.',
    build: () => {
      const g = group([new THREE.SphereGeometry(0.22, 24, 16), mat(0x2a1d5c, 0.15, 0.2)]);
      for (const [x, y] of [
        [-0.05, 0.12],
        [0.05, 0.12],
        [0, 0.04],
      ])
        g.add(group([new THREE.CylinderGeometry(0.025, 0.025, 0.02, 10), mat(0x0a0a0a), x, y, 0.205]));
      return g;
    },
  },
  {
    id: 'junk-beachball',
    name: 'Beach ball',
    price: 3,
    size: [0.7, 0.7, 0.7],
    shape: 'ball',
    mass: 0.15,
    bounce: 0.85,
    pitch: 'Inflated by a professional. Lung capacity not guaranteed.',
    build: () => {
      const g = new THREE.Group();
      const colors = [0xe8412f, 0xfafafa, 0x2b78e4, 0xfafafa, 0xf5c518, 0xfafafa];
      colors.forEach((color, i) =>
        g.add(
          new THREE.Mesh(
            new THREE.SphereGeometry(0.35, 12, 14, (i * Math.PI) / 3, Math.PI / 3),
            mat(color, 0.4),
          ),
        ),
      );
      return g;
    },
  },
  {
    id: 'junk-cone',
    name: 'Traffic cone',
    price: 4,
    size: [0.42, 0.72, 0.42],
    shape: 'cylinder',
    mass: 1.2,
    bounce: 0.2,
    pitch: 'Borrowed from Ronald. Do not tell Ronald.',
    build: () =>
      group(
        [new THREE.BoxGeometry(0.42, 0.04, 0.42), mat(0xe8611a), 0, -0.34, 0],
        [new THREE.CylinderGeometry(0.035, 0.17, 0.66, 20), mat(0xf26a1b, 0.6), 0, 0, 0],
        [new THREE.CylinderGeometry(0.1, 0.13, 0.1, 20), mat(0xf4f4f4, 0.3), 0, -0.07, 0],
      ),
  },
  {
    id: 'junk-duck',
    name: 'Giant rubber duck',
    price: 6,
    size: [0.5, 0.5, 0.62],
    shape: 'box',
    mass: 0.6,
    bounce: 0.6,
    pitch: 'Squeaks in three languages. None of them polite.',
    build: () =>
      group(
        [new THREE.SphereGeometry(0.26, 20, 14).scale(1, 0.75, 1.2), mat(0xf7d417, 0.35), 0, -0.07, 0],
        [new THREE.SphereGeometry(0.16, 18, 12), mat(0xf7d417, 0.35), 0, 0.13, 0.16],
        [new THREE.ConeGeometry(0.06, 0.14, 12).rotateX(Math.PI / 2), mat(0xf08a1c), 0, 0.12, 0.33],
        [new THREE.SphereGeometry(0.025, 8, 6), mat(0x111111), 0.07, 0.18, 0.29],
        [new THREE.SphereGeometry(0.025, 8, 6), mat(0x111111), -0.07, 0.18, 0.29],
      ),
  },
  {
    id: 'junk-anvil',
    name: 'Anvil',
    price: 25,
    size: [0.7, 0.42, 0.3],
    shape: 'box',
    mass: 45,
    bounce: 0,
    pitch: 'Cartoon accurate. Gravity sold separately.',
    build: () =>
      group(
        [new THREE.BoxGeometry(0.4, 0.12, 0.28), mat(0x3d4148, 0.4, 0.8), 0, -0.15, 0],
        [new THREE.BoxGeometry(0.2, 0.14, 0.16), mat(0x3d4148, 0.4, 0.8), 0, -0.02, 0],
        [new THREE.BoxGeometry(0.5, 0.12, 0.26), mat(0x4a4f57, 0.35, 0.85), 0.04, 0.12, 0],
        [new THREE.ConeGeometry(0.11, 0.2, 4).rotateZ(-Math.PI / 2), mat(0x4a4f57, 0.35, 0.85), 0.38, 0.12, 0],
      ),
  },
  {
    id: 'junk-toilet',
    name: 'Brand new toilet',
    price: 30,
    size: [0.46, 0.8, 0.7],
    shape: 'box',
    mass: 18,
    bounce: 0.05,
    pitch: 'Never used. Probably. The lid has a warranty.',
    build: () => {
      const porcelain = mat(0xf2f2ee, 0.18);
      return group(
        [new THREE.CylinderGeometry(0.15, 0.12, 0.38, 20), porcelain, 0, -0.21, 0.08],
        [new THREE.CylinderGeometry(0.22, 0.17, 0.14, 24).scale(1, 1, 1.25), porcelain, 0, 0.03, 0.08],
        [new THREE.TorusGeometry(0.19, 0.03, 8, 24).rotateX(Math.PI / 2).scale(1, 1, 1.2), mat(0xffffff, 0.3), 0, 0.11, 0.08],
        [new THREE.BoxGeometry(0.42, 0.34, 0.16), porcelain, 0, 0.2, -0.26],
        [new THREE.BoxGeometry(0.06, 0.02, 0.03), mat(0xc0c4c8, 0.2, 0.9), 0.14, 0.33, -0.19],
      );
    },
  },
  {
    id: 'junk-trophy',
    name: "World's Best Boss trophy",
    price: 15,
    size: [0.3, 0.56, 0.3],
    shape: 'cylinder',
    mass: 1.5,
    bounce: 0.1,
    pitch: 'Engraved for Gregory. Give it to him and see what happens.',
    build: () => {
      const gold = mat(0xd9a52b, 0.25, 0.9);
      return group(
        [new THREE.BoxGeometry(0.26, 0.1, 0.26), mat(0x2a2a2a, 0.4), 0, -0.23, 0],
        [new THREE.CylinderGeometry(0.03, 0.05, 0.16, 12), gold, 0, -0.1, 0],
        [new THREE.LatheGeometry([0, 0.05, 0.12, 0.14, 0.14].map((r, i) => new THREE.Vector2(r, i * 0.05)), 20), gold, 0, -0.02, 0],
        [new THREE.TorusGeometry(0.06, 0.015, 6, 14, Math.PI), gold, 0.15, 0.1, 0],
        [new THREE.TorusGeometry(0.06, 0.015, 6, 14, Math.PI), gold, -0.15, 0.1, 0],
      );
    },
  },
  {
    id: 'junk-mannequin',
    name: 'Mannequin head',
    price: 8,
    size: [0.32, 0.46, 0.34],
    shape: 'box',
    mass: 2,
    bounce: 0.15,
    pitch: 'Great listener. Better than your manager.',
    build: () => {
      const skin = mat(0xe6d3bf, 0.45);
      return group(
        [new THREE.SphereGeometry(0.15, 20, 16).scale(1, 1.25, 1.05), skin, 0, 0.06, 0],
        [new THREE.CylinderGeometry(0.07, 0.09, 0.14, 14), skin, 0, -0.15, 0],
        [new THREE.ConeGeometry(0.025, 0.06, 8).rotateX(Math.PI / 2), skin, 0, 0.05, 0.16],
      );
    },
  },
];
export const junkById = new Map(junk.map((j) => [j.id, j]));
// Where the payphone courier leaves purchases, beside the phone behind the restaurant.
export const junkDrop = new THREE.Vector3(-9.2, 1.1, -3.6);

// Four random items each opening. Owned items can be redelivered for free.
export function openShop(
  balance: number,
  owned: Set<string>,
  buy: (item: Junk) => void,
  speak: (line: string) => void,
) {
  const offer = junk.filter((j) => !j.shop).sort(() => Math.random() - 0.5).slice(0, 4);
  const dialog = document.createElement('dialog');
  dialog.className = 'supplier junk-shop';
  dialog.innerHTML = `<form method="dialog"><header><b>DIAL-A-DEAL HOTLINE</b><button aria-label="Close">×</button></header>
  <p>Totally unrelated to food · Delivered behind the restaurant · Balance $${balance}</p><section></section>
  <footer><strong>Personal purchases are not tax deductible.</strong><button>Hang up</button></footer></form>`;
  for (const item of offer) {
    const row = document.createElement('div');
    const have = owned.has(item.id);
    row.innerHTML = `<span>${item.name}<small> · ${item.pitch}</small></span><em>${have ? 'owned' : '$' + item.price}</em><button type="button">${have ? 'Redeliver' : 'Buy'}</button>`;
    row.querySelector('button')!.onclick = () => {
      dialog.close();
      buy(item);
    };
    dialog.querySelector('section')!.append(row);
  }
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();
  const line = 'Dial a deal. Whatever you need, we have something worse.';
  const box = speakerBox();
  box.show('Dial a Deal', line);
  dialog.querySelector('header')!.after(box.root);
  speak(line);
}

// Kraft paper delivery bag with a folded top and a red Slopperia band. Local origin at its centre.
export function bagModel() {
  const b = new Batch();
  const kraft = std(0xc49a6c, 0.85);
  const red = std(0xc93632);
  const paper = std(0xffedcb);
  b.add(rbox(0.34, 0.28, 0.22, 0.012), kraft, 0, -0.07, 0);
  b.add(rbox(0.344, 0.083, 0.224, 0.01), red, 0, -0.06, 0);
  b.add(rbox(0.342, 0.033, 0.046, 0.008), kraft, 0, 0.157, 0);
  b.add(rbox(0.049, 0.04, 0.05, 0.005), red, 0, 0.157, 0);
  for (const side of [-1, 1]) {
    b.add(rbox(0.336, 0.135, 0.015, 0.005), kraft, 0, 0.111, side * 0.059, -side * 0.79);
    b.add(rbox(0.108, 0.059, 0.006, 0.003), paper, 0, -0.06, side * 0.114);
    for (const x of [-0.021, 0.021])
      b.add(new THREE.CircleGeometry(0.012, 12), red, x, -0.06, side * 0.118);
    b.add(rbox(0.09, 0.102, 0.004, 0.002), paper, side * 0.095, 0.012, side * 0.114);
    for (let i = 0; i < 4; i++)
      b.add(new THREE.BoxGeometry(0.056, 0.004, 0.002), std(0x44332e), side * 0.095, 0.036 - i * 0.013, side * 0.117);
  }
  return b.build();
}
