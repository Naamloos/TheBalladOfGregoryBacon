import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Batch, std } from './props3d';

// Procedural furniture. Every piece is built at its real size with its origin on the floor and +Z as the
// front, so timber grain and cloth keep one scale and nothing is stretched to fit its collider.

export type Tone = { wood: number; cloth: number; accent: number; paint: number };
const plain: Tone = { wood: 0x9a6336, cloth: 0xa5433a, accent: 0xe3b04b, paint: 0xd9e0d3 };

function weave(paint: (c: CanvasRenderingContext2D, random: () => number) => void) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d')!;
  let seed = 7;
  paint(c, () => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  });
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  return map;
}

// Grain runs along U. Every line spans the tile and repeats across it, so there is no seam.
const grain = weave((c, random) => {
  c.fillStyle = '#f1e7dc';
  c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) {
    const y = random() * 256, bend = random() * 7;
    c.strokeStyle = i % 4 ? `rgba(70,32,10,${0.06 + random() * 0.13})` : 'rgba(255,240,215,0.28)';
    c.lineWidth = 0.6 + random() * 2.2;
    for (const shift of [-256, 0, 256]) {
      c.beginPath();
      for (let x = 0; x <= 256; x += 16) c.lineTo(x, y + shift + Math.sin((x * Math.PI) / 128 + i) * bend);
      c.stroke();
    }
  }
});
const linen = weave((c, random) => {
  c.fillStyle = '#efefef';
  c.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 4)
    for (let x = 0; x < 256; x += 4) {
      const dark = (x + y) % 8 ? 0.13 : 0.02;
      c.fillStyle = `rgba(30,20,20,${dark * (0.5 + random())})`;
      c.fillRect(x, y, 3.4, 3.4);
    }
});

const grained = new Map<string, THREE.MeshStandardMaterial>();
function textured(map: THREE.Texture, color: number, roughness: number) {
  const key = map.id + '/' + color;
  let material = grained.get(key);
  // A little self light matches the wall finishes, which stand in for bounce light indoors.
  if (!material)
    grained.set(key, (material = new THREE.MeshStandardMaterial({
      color, map, roughness, emissive: color, emissiveMap: map, emissiveIntensity: 0.07,
    })));
  return material;
}
const timber = (color: number) => textured(grain, color, 0.5);
const fabric = (color: number) => textured(linen, color, 0.95);
const tint = (color: number, light: number) => new THREE.Color(color).offsetHSL(0, 0, light).getHex();

const porcelain = std(0xf4f3ec, 0.16);
const enamel = std(0xeef0ee, 0.28, 0.05);
const steel = std(0xc6cdd3, 0.27, 0.55);
const iron = std(0x2b3036, 0.45, 0.35);
const brass = std(0xd8a93a, 0.3, 0.55);
const stone = std(0xe7e2d6, 0.3);
const black = std(0x15181c, 0.35);
const paper = std(0xf6f1e3, 0.9);
const linenWhite = fabric(0xf6f0e2);
const mirror = std(0xb9d3dd, 0.06, 0.55, 0x3c525c, 0.5);
const pane = new THREE.MeshStandardMaterial({
  color: 0xb8dde6, roughness: 0.06, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide,
});
const shade = std(0xfff0d0, 0.8, 0, 0xffc873, 0.75);
const diffuser = std(0xfff8e4, 0.6, 0, 0xffecc2, 0.95);
const spines = [0xb23a34, 0x2c6f74, 0xd9a233, 0x46568a, 0xeadcb8, 0x7d4560, 0x55874f].map((c) => std(c, 0.7));

const screens = new Map<string, THREE.MeshStandardMaterial>();
function screen(kind: 'sheet' | 'static') {
  let material = screens.get(kind);
  if (material) return material;
  const map = weave((c, random) => {
    if (kind === 'static') {
      const bars = ['#e9e4d2', '#e0c22f', '#35b7bb', '#3da64a', '#b8469c', '#c93a32', '#33479d'];
      bars.forEach((color, i) => {
        c.fillStyle = color;
        c.fillRect((i * 256) / 7, 0, 38, 190);
      });
      c.fillStyle = '#12141a';
      c.fillRect(0, 190, 256, 66);
      for (let i = 0; i < 700; i++) {
        c.fillStyle = `rgba(255,255,255,${random() * 0.25})`;
        c.fillRect(random() * 256, random() * 256, 5, 1);
      }
      return;
    }
    c.fillStyle = '#1d5f73';
    c.fillRect(0, 0, 256, 256);
    c.fillStyle = '#f4f4ec';
    c.fillRect(18, 26, 220, 196);
    c.fillStyle = '#c93632';
    c.fillRect(18, 26, 220, 24);
    for (let row = 0; row < 7; row++)
      for (let col = 0; col < 4; col++) {
        c.fillStyle = col ? '#8b9698' : '#2c3f4a';
        c.fillRect(28 + col * 52, 62 + row * 22, 14 + random() * 28, 8);
      }
  });
  material = new THREE.MeshStandardMaterial({
    color: 0x222222, map, roughness: 0.25, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: 0.75,
  });
  screens.set(kind, material);
  return material;
}

// Projects UVs in metres from the nearest axis, with U along the part's longest side.
function project(geometry: THREE.BufferGeometry, offset: number) {
  geometry.computeBoundingBox();
  const size = geometry.boundingBox!.getSize(new THREE.Vector3()).toArray();
  const long = size.indexOf(Math.max(...size));
  const { position, normal, uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) {
    const n = [Math.abs(normal.getX(i)), Math.abs(normal.getY(i)), Math.abs(normal.getZ(i))];
    const facing = n.indexOf(Math.max(...n));
    const [a, b] = [0, 1, 2].filter((axis) => axis !== facing);
    const u = b === long ? b : a;
    const v = u === a ? b : a;
    uv.setXY(i, position.getComponent(i, u) / 0.9 + offset, position.getComponent(i, v) / 0.9 + offset * 1.7);
  }
}

type Part = { geometry: THREE.BufferGeometry; material: THREE.Material };
class Kit {
  readonly parts: Part[] = [];
  add(geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    const map = (material as THREE.MeshStandardMaterial).map;
    if (map === grain || map === linen) {
      geometry = geometry.index ? geometry.toNonIndexed() : geometry;
      project(geometry, this.parts.length * 0.37);
    }
    // Bake local rotation so a whole piece can be turned afterwards.
    const matrix = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)),
      new THREE.Vector3(sx, sy, sz),
    );
    this.parts.push({ geometry: geometry.applyMatrix4(matrix), material });
  }
  // Box centred on the given point. Small or square-edged parts skip the rounding to save triangles.
  box(material: THREE.Material, x: number, y: number, z: number, w: number, h: number, d: number, r = 0.012, rx = 0, ry = 0, rz = 0) {
    const thin = Math.min(w, h, d);
    const geometry = r && thin > 0.035
      ? new RoundedBoxGeometry(w, h, d, r > 0.03 ? 3 : 1, Math.min(r, thin / 2 - 0.001))
      : new THREE.BoxGeometry(w, h, d);
    this.add(geometry, material, x, y, z, rx, ry, rz);
  }
  rod(material: THREE.Material, x: number, y: number, z: number, top: number, bottom: number, h: number, rx = 0, rz = 0, sides = 14) {
    this.add(new THREE.CylinderGeometry(top, bottom, h, sides), material, x, y, z, rx, 0, rz);
  }
  turned(material: THREE.Material, x: number, y: number, z: number, profile: [number, number][], sx = 1, sz = sx) {
    this.add(new THREE.LatheGeometry(profile.map(([r, h]) => new THREE.Vector2(r, h)), 22), material, x, y, z, 0, 0, 0, sx, 1, sz);
  }
  ring(material: THREE.Material, x: number, y: number, z: number, radius: number, tube: number, rx = 0) {
    this.add(new THREE.TorusGeometry(radius, tube, 7, 26), material, x, y, z, rx);
  }
  orb(material: THREE.Material, x: number, y: number, z: number, r: number, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    this.add(new THREE.SphereGeometry(r, 12, 8), material, x, y, z, rx, ry, rz, sx, sy, sz);
  }
}

type Maker = (k: Kit, w: number, h: number, d: number, tone: Tone) => void;

// A raised front: frame, recessed field and a knob or bar handle.
function door(k: Kit, m: THREE.Material, field: THREE.Material, x: number, y: number, z: number, w: number, h: number, pull: 'left' | 'right' | 'bar') {
  k.box(m, x, y, z, w, h, 0.03, 0);
  const inset = Math.min(0.065, h * 0.24);
  k.box(field, x, y, z + 0.018, w - inset * 2, h - inset * 2, 0.008, 0);
  if (pull === 'bar') k.box(brass, x, y + h * 0.05, z + 0.035, Math.min(0.2, w * 0.45), 0.02, 0.028, 0);
  else k.orb(brass, x + (pull === 'left' ? -1 : 1) * (w / 2 - 0.045), y + Math.min(0.12, h * 0.2), z + 0.035, 0.019);
}

function legs(k: Kit, m: THREE.Material, w: number, d: number, h: number, thick = 0.07) {
  const spans = w > 3 ? [-1, 0, 1] : [-1, 1];
  for (const x of spans)
    for (const z of [-1, 1]) {
      k.box(m, x * (w / 2 - thick), h / 2 + h * 0.2, z * (d / 2 - thick), thick, h * 0.6, thick, 0.008);
      k.rod(m, x * (w / 2 - thick), h * 0.2, z * (d / 2 - thick), thick * 0.5, thick * 0.32, h * 0.4, 0, 0, 10);
    }
}

function bed(k: Kit, w: number, h: number, d: number, t: Tone, sleepers: number) {
  const wood = timber(t.wood), panel = timber(tint(t.wood, 0.07));
  const cover = fabric(t.cloth), fold = fabric(tint(t.cloth, 0.14)), throwOver = fabric(t.accent);
  const back = -d / 2;
  for (const x of [-1, 1]) {
    k.box(wood, x * (w / 2 - 0.045), h * 0.5, back + 0.05, 0.09, h, 0.09);
    k.orb(brass, x * (w / 2 - 0.045), h + 0.03, back + 0.05, 0.045);
    k.box(wood, x * (w / 2 - 0.045), 0.31, d / 2 - 0.05, 0.09, 0.62, 0.09);
    k.box(wood, x * (w / 2 - 0.04), 0.27, 0, 0.05, 0.2, d - 0.1);
  }
  k.box(wood, 0, h - 0.06, back + 0.05, w - 0.1, 0.11, 0.08);
  k.box(wood, 0, 0.36, back + 0.05, w - 0.1, 0.4, 0.05);
  const slats = Math.round(w / 0.24);
  for (let i = 0; i < slats; i++)
    k.box(panel, (i - (slats - 1) / 2) * ((w - 0.16) / slats), h * 0.66, back + 0.05, (w - 0.16) / slats - 0.03, h * 0.56, 0.035, 0);
  k.box(wood, 0, 0.36, d / 2 - 0.05, w - 0.1, 0.36, 0.05);
  k.box(linenWhite, 0, 0.42, 0.02, w - 0.12, 0.24, d - 0.2, 0.06);
  const long = (d - 0.2) * 0.66, front = d / 2 - 0.08;
  k.box(cover, 0, 0.47, front - long / 2, w - 0.03, 0.27, long, 0.08);
  k.box(fold, 0, 0.5, front - long - 0.03, w - 0.02, 0.24, 0.24, 0.08);
  k.box(throwOver, 0, 0.485, front - 0.32, w, 0.27, 0.38, 0.06);
  const span = (w - 0.16) / sleepers;
  for (let i = 0; i < sleepers; i++) {
    const x = (i - (sleepers - 1) / 2) * span;
    k.box(linenWhite, x, 0.63, back + 0.32, span - 0.06, 0.17, 0.38, 0.08, -0.32);
    k.box(cover, x + 0.03, 0.66, back + 0.52, span * 0.52, 0.14, 0.26, 0.065, -0.5, i % 2 ? 0.12 : -0.08);
  }
}

function sofa(k: Kit, w: number, h: number, d: number, t: Tone, seats: number, slim = false) {
  const cloth = fabric(t.cloth), seat = fabric(tint(t.cloth, 0.05)), pillow = fabric(t.accent), wood = timber(tint(t.wood, -0.1));
  const arm = slim ? 0.13 : Math.min(0.24, w * 0.16);
  for (const x of [-1, 1]) {
    for (const z of [-1, 1]) k.rod(wood, x * (w / 2 - 0.12), 0.07, z * (d / 2 - 0.12), 0.038, 0.024, 0.14, 0, 0, 10);
    k.box(cloth, x * (w / 2 - arm / 2), h * 0.36, 0.01, arm, h * 0.5, d - 0.03, 0.06);
    if (!slim) k.rod(cloth, x * (w / 2 - arm / 2), h * 0.61, 0.01, arm * 0.56, arm * 0.56, d - 0.02, Math.PI / 2, 0, 16);
  }
  k.box(cloth, 0, 0.24, 0, w - arm, 0.22, d - 0.06, 0.03);
  k.box(cloth, 0, h * 0.54 + 0.05, -d / 2 + 0.12, w - arm * 1.4, h * 0.9 - 0.1, 0.22, 0.08);
  const span = (w - arm * 2) / seats;
  for (let i = 0; i < seats; i++) {
    const x = (i - (seats - 1) / 2) * span;
    k.box(seat, x, 0.42, 0.09, span - 0.012, 0.19, d - 0.3, 0.06);
    k.box(seat, x, 0.5 + (h - 0.5) * 0.44, -d / 2 + 0.29, span - 0.02, (h - 0.5) * 0.84, 0.19, 0.08, -0.17);
  }
  if (w > 1.5)
    for (const x of [-1, 1])
      k.box(x < 0 ? pillow : linenWhite, x * (w / 2 - arm - 0.2), 0.68, -d / 2 + 0.45, 0.36, 0.34, 0.13, 0.06, -0.3, x * -0.25, x * 0.12);
}

function table(k: Kit, w: number, h: number, d: number, t: Tone) {
  const top = timber(tint(t.wood, 0.05)), wood = timber(t.wood);
  const planks = Math.max(2, Math.round(d / 0.24));
  for (let i = 0; i < planks; i++)
    k.box(top, 0, h - 0.028, (i - (planks - 1) / 2) * (d / planks), w, 0.055, d / planks - 0.004, 0.008);
  for (const z of [-1, 1]) k.box(wood, 0, h - 0.11, z * (d / 2 - 0.08), w - 0.16, 0.11, 0.03, 0);
  for (const x of [-1, 1]) k.box(wood, x * (w / 2 - 0.08), h - 0.11, 0, 0.03, 0.11, d - 0.16, 0);
  legs(k, wood, w, d, h - 0.055, 0.085);
}

function desk(k: Kit, w: number, h: number, d: number, t: Tone) {
  const wood = timber(t.wood), light = timber(tint(t.wood, 0.06)), top = timber(tint(t.wood, -0.05));
  k.box(top, 0, h - 0.03, 0, w, 0.06, d, 0.015);
  k.box(brass, 0, h - 0.066, d / 2 - 0.025, w - 0.06, 0.012, 0.012, 0);
  const front = d / 2 - 0.07;
  const body = h - 0.07;
  if (w > 2.35) {
    // Wide desks face the public, so they get a panelled counter front.
    k.box(wood, 0, body / 2 + 0.04, 0, w - 0.1, body - 0.08, d - 0.14, 0.015);
    k.box(iron, 0, 0.05, 0, w - 0.16, 0.1, d - 0.2, 0);
    const count = Math.max(3, Math.round(w / 0.62));
    const span = (w - 0.14) / count;
    for (const side of [-1, 1])
      for (let i = 0; i < count; i++) {
        const x = (i - (count - 1) / 2) * span;
        k.box(light, x, body * 0.53, side * front, span - 0.07, body * 0.66, 0.026, 0);
        k.box(wood, x, body * 0.53, side * (front + 0.012), span - 0.16, body * 0.66 - 0.09, 0.02, 0);
      }
    k.rod(brass, 0, 0.17, front + 0.05, 0.016, 0.016, w - 0.2, 0, Math.PI / 2, 8);
  } else {
    const pedestal = Math.min(0.46, w * 0.27);
    for (const side of [-1, 1]) {
      const x = side * (w / 2 - pedestal / 2 - 0.03);
      k.box(wood, x, body / 2 + 0.03, 0, pedestal, body - 0.06, d - 0.1, 0.01);
      k.box(iron, x, 0.03, 0, pedestal - 0.05, 0.06, d - 0.16, 0);
      for (let i = 0; i < 3; i++) door(k, light, wood, x, 0.08 + (i + 0.5) * ((body - 0.08) / 3), front + 0.03, pedestal - 0.04, (body - 0.08) / 3 - 0.02, 'bar');
    }
    k.box(wood, 0, body * 0.62, -d / 2 + 0.1, w - pedestal * 2, body * 0.7, 0.03, 0);
  }
  // Paperwork stays at one end, clear of lamps and screens placed by the room.
  const px = -w / 2 + 0.24;
  for (let i = 0; i < 4; i++) k.box(paper, px + (i % 2) * 0.012, h + 0.005 + i * 0.009, -0.02, 0.21, 0.008, 0.29, 0, 0, i * 0.09 - 0.1);
  k.rod(iron, px, h + 0.05, -d / 2 + 0.13, 0.04, 0.036, 0.1);
  for (let i = 0; i < 3; i++) k.rod(spines[i], px + (i - 1) * 0.016, h + 0.12, -d / 2 + 0.13, 0.006, 0.006, 0.12, 0, (i - 1) * 0.16, 6);
}

function bookcase(k: Kit, w: number, h: number, d: number, t: Tone, tall = true) {
  const wood = timber(t.wood), back = timber(tint(t.wood, -0.1));
  const crown = tall ? 0.09 : 0.05;
  for (const x of [-1, 1]) k.box(wood, x * (w / 2 - 0.025), h / 2, 0, 0.05, h, d, 0.008);
  k.box(back, 0, h / 2, -d / 2 + 0.02, w - 0.06, h - 0.04, 0.025, 0);
  k.box(wood, 0, h - crown / 2, 0.01, w + 0.05, crown, d + 0.03, 0.015);
  k.box(wood, 0, 0.05, 0, w - 0.06, 0.1, d - 0.03, 0);
  const rows = Math.max(2, Math.round((h - 0.15) / 0.44));
  const gap = (h - crown - 0.1) / rows;
  const bays = Math.max(1, Math.round(w / 1.15));
  const bay = (w - 0.08) / bays;
  for (let b = 1; b < bays; b++) k.box(wood, -w / 2 + 0.04 + b * bay, h / 2, 0.005, 0.035, h - 0.12, d - 0.04, 0);
  for (let row = 0; row < rows; row++) {
    const y = 0.1 + row * gap;
    if (row) k.box(wood, 0, y, 0.005, w - 0.08, 0.035, d - 0.03, 0);
    for (let b = 0; b < bays; b++) {
      const left = -w / 2 + 0.07 + b * bay, room = bay - 0.07;
      const pick = (row * 2 + b * 3 + Math.round(w * 4)) % 5;
      const floor = y + 0.018;
      if (pick === 3 || (!row && pick % 2)) {
        // Storage baskets with a label.
        for (const n of [0, 1]) {
          const x = left + room * (0.26 + n * 0.49), bh = gap * 0.58;
          k.box(fabric(n ? t.accent : tint(t.cloth, 0.04)), x, floor + bh / 2, 0.02, room * 0.44, bh, d * 0.72, 0.025);
          k.box(paper, x, floor + bh * 0.55, 0.02 + d * 0.36, 0.11, 0.06, 0.006, 0);
        }
        continue;
      }
      let x = left, i = row * 11 + b * 7;
      const end = left + room * (pick === 1 ? 0.62 : 0.94);
      while (x < end - 0.06) {
        const thick = 0.034 + ((i * 7) % 5) * 0.009, tallness = gap * (0.56 + ((i * 5) % 7) * 0.045);
        const lean = i % 9 === 8 ? 0.16 : 0;
        k.box(spines[(i * 3 + row) % 7], x + thick / 2 + lean * 0.1, floor + tallness / 2, d * 0.08, thick, tallness, d * 0.62, 0, 0, 0, lean);
        x += thick + 0.004 + lean * 0.24;
        i++;
      }
      if (pick === 1) {
        k.turned(std(t.accent, 0.35), left + room * 0.8, floor, 0.03, [[0.001, 0], [0.06, 0], [0.1, 0.09], [0.05, 0.19], [0.062, 0.23], [0.001, 0.2]]);
      }
    }
  }
}

function units(k: Kit, w: number, h: number, d: number, t: Tone, drawers: boolean, top = h) {
  const body = std(t.paint, 0.45), field = std(tint(t.paint, -0.05), 0.5);
  k.box(iron, 0, 0.05, -0.02, w - 0.04, 0.1, d - 0.1, 0);
  k.box(body, 0, (top - 0.05) / 2 + 0.05, -0.01, w - 0.01, top - 0.15, d - 0.05, 0.01);
  k.box(stone, 0, top - 0.025, 0, w + 0.02, 0.05, d + 0.02, 0.014);
  const count = Math.max(1, Math.round(w / 0.58)), span = w / count, z = d / 2 - 0.02;
  const low = 0.12, high = top - 0.07;
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * span;
    if (drawers || i % 4 === 2) {
      const each = (high - low) / 3;
      for (let j = 0; j < 3; j++) door(k, body, field, x, low + (j + 0.5) * each, z, span - 0.025, each - 0.02, 'bar');
    } else {
      door(k, body, field, x, high - 0.08, z, span - 0.025, 0.14, 'bar');
      door(k, body, field, x, (low + high - 0.17) / 2, z, span - 0.025, high - low - 0.19, i % 2 ? 'left' : 'right');
    }
  }
}

function tap(k: Kit, x: number, y: number, z: number, size = 1) {
  k.rod(steel, x, y + 0.11 * size, z, 0.016 * size, 0.022 * size, 0.22 * size, 0, 0, 10);
  k.add(new THREE.TorusGeometry(0.065 * size, 0.014 * size, 7, 14, Math.PI), steel, x, y + 0.22 * size, z + 0.065 * size, 0, Math.PI / 2);
  k.rod(steel, x, y + 0.2 * size, z + 0.13 * size, 0.014 * size, 0.014 * size, 0.05 * size, 0, 0, 10);
  for (const s of [-1, 1]) k.box(steel, x + s * 0.09 * size, y + 0.03 * size, z, 0.05 * size, 0.035 * size, 0.02 * size, 0);
}

function chair(k: Kit, w: number, h: number, d: number, t: Tone, cushion: boolean, round = false) {
  const wood = timber(t.wood), seat = Math.min(0.5, h * 0.44);
  for (const x of [-1, 1]) {
    k.box(wood, x * (w / 2 - 0.035), seat / 2, d / 2 - 0.05, 0.05, seat, 0.05, 0.01);
    k.box(wood, x * (w / 2 - 0.035), h / 2, -d / 2 + 0.04, 0.05, h, 0.05, 0.01, -0.03);
    k.box(wood, x * (w / 2 - 0.035), seat * 0.42, 0, 0.026, 0.03, d - 0.1, 0);
  }
  k.box(wood, 0, seat, 0, w, 0.05, d, 0.02);
  if (cushion) k.box(fabric(t.cloth), 0, seat + 0.055, 0.02, w - 0.05, 0.08, d - 0.08, 0.035);
  if (round) {
    k.box(fabric(t.cloth), 0, seat + (h - seat) * 0.58, -d / 2 + 0.07, w - 0.09, (h - seat) * 0.62, 0.08, 0.038);
    k.box(wood, 0, h - 0.03, -d / 2 + 0.04, w - 0.02, 0.07, 0.05, 0.02);
    return;
  }
  k.box(wood, 0, h - 0.05, -d / 2 + 0.03, w - 0.06, 0.1, 0.035, 0);
  for (const x of [-0.27, 0, 0.27]) k.box(wood, x * w, (h + seat) / 2 - 0.02, -d / 2 + 0.035, 0.05, h - seat - 0.08, 0.018, 0);
}

function lamp(k: Kit, w: number, h: number, t: Tone, tall: boolean) {
  const r = w / 2, high = tall ? 0.36 : h * 0.46;
  k.rod(brass, 0, 0.018, 0, r * 0.62, r * 0.66, 0.036, 0, 0, 22);
  if (tall) k.rod(brass, 0, h / 2, 0, 0.016, 0.016, h - 0.1, 0, 0, 10);
  else k.turned(std(t.accent, 0.3), 0, 0.03, 0, [[0.001, 0], [r * 0.3, 0.02], [r * 0.48, h * 0.17], [r * 0.24, h * 0.36], [0.02, h * 0.44], [0.018, h * 0.62]]);
  k.turned(shade, 0, h - high, 0, [[r, 0], [r * 0.68, high], [r * 0.66, high], [r * 0.97, 0.004]]);
  for (const [y, size] of [[0.008, 1.005], [high - 0.008, 0.69]]) k.ring(brass, 0, h - high + y, 0, r * size, 0.009, Math.PI / 2);
}

function drumMachine(k: Kit, w: number, h: number, d: number, base: number, tone: Tone) {
  const z = d / 2, r = Math.min(w, h) * 0.3, y = base + h * 0.44;
  k.box(enamel, 0, base + h / 2, 0, w, h - 0.01, d - 0.04, 0.03);
  k.box(std(tone.accent, 0.4), 0, base + h * 0.9, z - 0.01, w - 0.05, h * 0.13, 0.03, 0);
  k.box(black, w * 0.1, base + h * 0.9, z + 0.008, w * 0.24, h * 0.07, 0.01, 0);
  k.rod(steel, w * 0.36, base + h * 0.9, z + 0.02, h * 0.042, h * 0.046, 0.04, Math.PI / 2);
  k.box(steel, -w * 0.3, base + h * 0.9, z + 0.01, w * 0.22, h * 0.05, 0.02, 0);
  k.ring(steel, 0, y, z - 0.005, r, r * 0.13);
  k.rod(std(0x24485a, 0.08, 0.3), 0, y, z - 0.02, r, r, 0.03, Math.PI / 2, 0, 26);
  // Laundry pressed against the glass.
  k.orb(fabric(tone.cloth), -r * 0.25, y - r * 0.42, z - 0.012, r * 0.42, 1.2, 0.7, 0.12);
  k.orb(linenWhite, r * 0.34, y - r * 0.5, z - 0.012, r * 0.34, 1.2, 0.7, 0.12);
  k.box(steel, r * 1.02, y, z + 0.02, 0.03, r * 0.5, 0.03, 0);
  k.box(iron, 0, base + 0.03, z - 0.02, w - 0.08, 0.05, 0.02, 0);
}

function cooker(k: Kit, w: number, h: number, d: number, electric: boolean) {
  const top = h - 0.02, z = d / 2;
  k.box(electric ? enamel : std(0x3c4247, 0.4, 0.25), 0, top / 2, -0.01, w, top, d - 0.04, 0.02);
  k.box(black, 0, top, 0, w - 0.01, 0.025, d - 0.02, 0);
  k.box(steel, 0, top + 0.09, -z + 0.035, w, 0.19, 0.05, 0.015);
  for (const x of [-1, 1])
    for (const dz of [-1, 1]) {
      const px = x * w * 0.24, pz = dz * d * 0.2 + 0.03;
      k.ring(electric ? std(0xb03a24, 0.5, 0, 0x6c1508, 0.6) : iron, px, top + 0.018, pz, 0.1, electric ? 0.008 : 0.016, Math.PI / 2);
      k.rod(iron, px, top + 0.014, pz, 0.04, 0.05, 0.02);
      if (!electric) for (const turn of [0, 1]) k.box(iron, px, top + 0.04, pz, turn ? 0.02 : 0.28, 0.016, turn ? 0.28 : 0.02, 0);
    }
  const count = Math.max(4, Math.round(w / 0.22));
  for (let i = 0; i < count; i++) k.rod(steel, (i - (count - 1) / 2) * ((w - 0.1) / count), top - 0.09, z, 0.024, 0.028, 0.04, Math.PI / 2);
  k.box(steel, 0, top * 0.48, z - 0.015, w - 0.08, top * 0.56, 0.03, 0.01);
  k.box(std(0x2a1a14, 0.12, 0.2, 0x4a1c06, 0.7), 0, top * 0.46, z + 0.002, w - 0.26, top * 0.34, 0.012, 0);
  k.rod(steel, 0, top * 0.73, z + 0.035, 0.014, 0.014, w - 0.18, 0, Math.PI / 2, 8);
}

function foliage(k: Kit, w: number, h: number, t: Tone) {
  const pot = Math.min(w * 0.34, h * 0.24), high = Math.min(h * 0.34, 0.52);
  k.turned(std(t.accent, 0.6), 0, 0, 0, [[0.001, 0], [pot * 0.68, 0], [pot, high * 0.86], [pot * 1.08, high * 0.86], [pot * 1.08, high], [pot * 0.9, high], [pot * 0.86, high * 0.9], [0.001, high * 0.9]]);
  k.rod(std(0x3a2618, 0.95), 0, high * 0.9, 0, pot * 0.86, pot * 0.86, 0.02);
  const greens = [std(0x2f7a3e, 0.55), std(0x4b9a4a, 0.55), std(0x77b455, 0.6)];
  const count = 24;
  for (let i = 0; i < count; i++) {
    const a = i * 2.4, rise = i / (count - 1);
    const reach = w * (0.32 - rise * 0.2), y = high + (h - high) * (0.16 + rise * 0.76);
    const x = Math.cos(a) * reach, z = Math.sin(a) * reach;
    const stem = new THREE.Vector3(x, y - high, z);
    const turn = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), stem.clone().normalize()));
    k.add(new THREE.CylinderGeometry(0.007, 0.012, stem.length(), 5), greens[0], x / 2, (y + high) / 2, z / 2, turn.x, turn.y, turn.z);
    const size = Math.min(w, h) * (0.27 - rise * 0.09);
    k.orb(greens[i % 3], x * 1.12, y, z * 1.12, size, 1, 0.09, 0.56, 0, -a, -0.5 + rise * 0.9);
  }
}

function set(k: Kit, w: number, h: number, d: number) {
  // Monitor on a stand. The screen face is a plane so its picture is not wrapped around a box.
  const lift = h * 0.2;
  k.box(iron, 0, 0.012, 0, w * 0.42, 0.024, d * 0.85, 0);
  k.box(iron, 0, lift / 2 + 0.02, -d * 0.12, w * 0.08, lift + 0.06, 0.04, 0);
  k.box(iron, 0, lift + (h - lift) / 2, 0, w, h - lift, Math.min(0.07, d * 0.4), 0.015);
  k.add(new THREE.PlaneGeometry(w - 0.06, h - lift - 0.06), screen('sheet'), 0, lift + (h - lift) / 2, Math.min(0.07, d * 0.4) / 2 + 0.003);
}

const makers = {
  bedDouble: (k, w, h, d, t) => bed(k, w, h, d, t, 2),
  bedSingle: (k, w, h, d, t) => bed(k, w, h, d, t, 1),
  loungeSofa: (k, w, h, d, t) => sofa(k, w, h, d, t, w > 2.6 ? 3 : 2),
  loungeSofaLong: (k, w, h, d, t) => sofa(k, w, h, d, t, 3),
  loungeDesignSofa: (k, w, h, d, t) => sofa(k, w, h, d, t, 3, true),
  loungeChair: (k, w, h, d, t) => sofa(k, w, h, d, t, 1),
  loungeChairRelax: (k, w, h, d, t) => sofa(k, w, h, d, t, 1),
  benchCushion: (k, w, h, d, t) => sofa(k, w, h, d, t, Math.max(2, Math.round(w / 0.75)), true),
  table: (k, w, h, d, t) => table(k, w, h, d, t),
  tableCoffee(k, w, h, d, t) {
    table(k, w, h, d, t);
    k.box(timber(tint(t.wood, 0.05)), 0, h * 0.3, 0, w - 0.14, 0.03, d - 0.14, 0);
    k.box(spines[1], 0.04, h + 0.012, 0.12, 0.24, 0.022, 0.32, 0, 0, 0.3);
    k.box(spines[2], 0.05, h + 0.032, 0.12, 0.22, 0.018, 0.3, 0, 0, 0.55);
    k.turned(std(t.accent, 0.3), -0.02, h, -0.24, [[0.001, 0.01], [0.05, 0], [0.13, 0.06], [0.12, 0.06], [0.001, 0.02]]);
  },
  tableRound(k, w, h, d, t) {
    const r = Math.min(w, d) / 2, wood = timber(t.wood);
    k.rod(timber(tint(t.wood, 0.05)), 0, h - 0.03, 0, r, r - 0.02, 0.06, 0, 0, 36);
    k.ring(wood, 0, h - 0.03, 0, r, 0.02, Math.PI / 2);
    k.turned(wood, 0, 0.1, 0, [[0.13, 0], [0.16, 0.05], [0.07, 0.16], [0.055, h * 0.42], [0.1, h * 0.55], [0.06, h * 0.66], [0.17, h - 0.16]]);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      k.box(wood, Math.cos(a) * r * 0.32, 0.085, Math.sin(a) * r * 0.32, r * 0.62, 0.075, 0.07, 0.02, 0, -a, -0.12);
    }
  },
  desk,
  bookcaseOpen: (k, w, h, d, t) => bookcase(k, w, h, d, t),
  bookcaseOpenLow: (k, w, h, d, t) => bookcase(k, w, h, d, t, false),
  bookcaseClosedWide(k, w, h, d, t) {
    const wood = timber(t.wood), field = timber(tint(t.wood, 0.06));
    k.box(wood, 0, h / 2, -0.02, w, h, d - 0.06, 0.012);
    k.box(wood, 0, h - 0.05, 0, w + 0.06, 0.1, d + 0.02, 0.02);
    k.box(wood, 0, 0.06, 0, w + 0.03, 0.12, d, 0.015);
    const count = Math.max(2, Math.round(w / 0.62)), span = (w - 0.06) / count;
    for (let i = 0; i < count; i++) {
      const x = (i - (count - 1) / 2) * span;
      door(k, wood, field, x, h * 0.62, d / 2 - 0.035, span - 0.02, h * 0.62, i % 2 ? 'left' : 'right');
      door(k, wood, field, x, h * 0.185, d / 2 - 0.035, span - 0.02, h * 0.2, 'bar');
    }
  },
  books(k, w, h, d) {
    for (let i = 0; i < 4; i++) {
      const thick = h / 4, turn = [0.06, -0.1, 0.16, -0.04][i];
      k.box(paper, 0, (i + 0.5) * thick, 0, w * 0.84, thick * 0.7, d * 0.84, 0, 0, turn);
      for (const y of [0.09, 0.91]) k.box(spines[(i * 2) % 7], 0, (i + y) * thick, 0, w * 0.9, thick * 0.16, d * 0.9, 0, 0, turn);
      k.box(spines[(i * 2) % 7], -Math.cos(turn) * w * 0.44, (i + 0.5) * thick, Math.sin(turn) * w * 0.44, 0.012, thick * 0.94, d * 0.9, 0, 0, turn);
    }
  },
  cardboardBoxClosed(k, w, h, d) {
    const card = std(0xc79a63, 0.9), tape = std(0xe2c68f, 0.5);
    k.box(card, 0, h / 2, 0, w, h, d, 0.01);
    k.box(tape, 0, h + 0.002, 0, 0.09, 0.006, d + 0.004, 0);
    for (const z of [-1, 1]) k.box(tape, 0, h - 0.07, z * (d / 2 + 0.002), 0.09, 0.14, 0.005, 0);
    k.box(paper, w * 0.24, h * 0.55, d / 2 + 0.003, w * 0.3, h * 0.26, 0.005, 0);
    k.box(black, w * 0.24, h * 0.6, d / 2 + 0.006, w * 0.22, 0.014, 0.004, 0);
    k.box(spines[0], w * 0.24, h * 0.5, d / 2 + 0.006, w * 0.16, 0.02, 0.004, 0);
  },
  chair: (k, w, h, d, t) => chair(k, w, h, d, t, false),
  chairCushion: (k, w, h, d, t) => chair(k, w, h, d, t, true),
  chairRounded: (k, w, h, d, t) => chair(k, w, h, d, t, true, true),
  chairDesk(k, w, h, d, t) {
    const leather = std(t.cloth, 0.42);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5;
      k.box(steel, Math.cos(a) * w * 0.2, 0.085, Math.sin(a) * w * 0.2, w * 0.4, 0.035, 0.05, 0, 0, -a);
      k.orb(black, Math.cos(a) * w * 0.4, 0.04, Math.sin(a) * w * 0.4, 0.04);
    }
    k.rod(steel, 0, 0.27, 0, 0.026, 0.036, 0.36);
    k.box(leather, 0, 0.5, 0.03, w * 0.74, 0.12, d * 0.72, 0.055);
    k.box(iron, 0, 0.62, -d * 0.36, 0.08, 0.4, 0.03, 0);
    const high = h - 0.62;
    for (let i = 0; i < 3; i++) k.box(leather, 0, 0.62 + (i + 0.5) * (high / 3), -d * 0.32 - i * 0.022, w * 0.68, high / 3 - 0.006, 0.11, 0.05, -0.08);
    for (const x of [-1, 1]) {
      k.box(steel, x * w * 0.42, 0.61, 0, 0.03, 0.2, 0.04, 0);
      k.box(black, x * w * 0.42, 0.72, 0.02, 0.07, 0.035, d * 0.42, 0.015);
    }
  },
  computerScreen: (k, w, h, d) => set(k, w, h, d),
  laptop(k, w, h, d) {
    k.box(steel, 0, 0.016, d * 0.12, w, 0.03, d * 0.72, 0);
    for (let row = 0; row < 4; row++) k.box(black, 0, 0.034, d * (-0.1 + row * 0.095), w * 0.84, 0.006, d * 0.07, 0);
    k.box(steel, 0, h * 0.5, -d * 0.31, w, h * 0.96, 0.022, 0, -0.22);
    k.add(new THREE.PlaneGeometry(w * 0.92, h * 0.84), screen('sheet'), 0, h * 0.505, -d * 0.31 + 0.013, -0.22);
  },
  computerKeyboard(k, w, h, d) {
    k.box(std(0xd8d2c0, 0.6), 0, h * 0.3, 0, w, h * 0.6, d, 0.01);
    for (let row = 0; row < 4; row++)
      for (let i = 0; i < 11; i++) k.box(paper, (i - 5) * (w / 12), h * 0.75, (row - 1.5) * (d / 5), w / 14, h * 0.4, d / 6, 0);
  },
  computerMouse: (k, w, h, d) => k.orb(std(0xd8d2c0, 0.5), 0, h / 2, 0, 0.5, w, h, d),
  washer: (k, w, h, d, t) => drumMachine(k, w, h, d, 0, t),
  dryer: (k, w, h, d, t) => drumMachine(k, w, h, d, 0, t),
  washerDryerStacked(k, w, h, d, t) {
    drumMachine(k, w, h / 2, d, 0, t);
    drumMachine(k, w, h / 2, d, h / 2, t);
  },
  kitchenCabinet: (k, w, h, d, t) => units(k, w, h, d, t, false),
  kitchenCabinetDrawer: (k, w, h, d, t) => units(k, w, h, d, t, true),
  kitchenSink(k, w, h, d, t) {
    const top = h * 0.94;
    units(k, w, h, d, t, false, top);
    const bowl = Math.min(0.72, w * 0.5);
    k.box(steel, 0, top + 0.004, 0.03, bowl + 0.08, 0.018, d * 0.62, 0);
    k.box(std(0x59636b, 0.35, 0.4), 0, top + 0.01, 0.03, bowl, 0.014, d * 0.5, 0);
    k.rod(iron, 0, top + 0.02, 0.03, 0.03, 0.03, 0.008);
    tap(k, 0, top, -d * 0.33, 1.1);
    if (w > 1.7) {
      // Dish rack beside the bowl.
      k.box(steel, w * 0.34, top + 0.02, 0, 0.4, 0.02, d * 0.55, 0);
      for (let i = 0; i < 5; i++) k.rod(i % 2 ? porcelain : std(t.accent, 0.3), w * 0.34 - 0.14 + i * 0.07, top + 0.14, 0, 0.11, 0.11, 0.014, 0, Math.PI / 2 - 0.16, 20);
    }
  },
  kitchenBar(k, w, h, d, t) {
    const wood = timber(t.wood), field = timber(tint(t.wood, 0.07));
    k.box(iron, 0, 0.05, 0, w - 0.08, 0.1, d - 0.14, 0);
    k.box(wood, 0, h / 2, 0, w - 0.04, h - 0.14, d - 0.1, 0.012);
    k.box(stone, 0, h - 0.03, 0, w, 0.06, d, 0.018);
    const count = Math.max(2, Math.round(w / 0.55)), span = (w - 0.08) / count;
    for (const side of [-1, 1])
      for (let i = 0; i < count; i++) k.box(field, (i - (count - 1) / 2) * span, h * 0.5, side * (d / 2 - 0.045), span - 0.09, h * 0.62, 0.022, 0);
    k.rod(brass, 0, 0.2, d / 2 + 0.015, 0.015, 0.015, w - 0.12, 0, Math.PI / 2, 8);
  },
  kitchenStove: (k, w, h, d) => cooker(k, w, h, d, false),
  kitchenStoveElectric: (k, w, h, d) => cooker(k, w, h, d, true),
  kitchenFridgeSmall(k, w, h, d, t) {
    const skin = std(tint(t.paint, -0.04), 0.25, 0.1), z = d / 2;
    k.box(skin, 0, h / 2, -0.03, w, h, d - 0.08, 0.05);
    for (const [y, high] of [[0.35, 0.62], [0.835, 0.29]]) {
      k.box(skin, 0, h * y, z - 0.035, w - 0.02, h * high, 0.07, 0.035);
      k.box(steel, -w * 0.38, h * y, z + 0.02, 0.03, h * high * 0.5, 0.035, 0);
    }
    k.box(paper, w * 0.12, h * 0.46, z + 0.003, 0.2, 0.26, 0.004, 0, 0, 0, 0.06);
    for (const [i, x, y] of [[0, 0.12, 0.57], [2, 0.3, 0.52], [1, -0.05, 0.8]]) k.box(spines[i], w * x, h * y, z + 0.008, 0.05, 0.05, 0.012, 0);
  },
  kitchenMicrowave(k, w, h, d) {
    k.box(enamel, 0, h / 2, 0, w, h, d - 0.03, 0.025);
    k.box(black, -w * 0.13, h * 0.5, d / 2 - 0.01, w * 0.62, h * 0.74, 0.02, 0);
    k.box(std(0xffd68a, 0.3, 0, 0xe09a35, 0.45), -w * 0.13, h * 0.5, d / 2 + 0.003, w * 0.48, h * 0.5, 0.006, 0);
    k.box(steel, w * 0.21, h * 0.5, d / 2 + 0.02, 0.025, h * 0.66, 0.03, 0);
    k.box(std(0x0d2b1c, 0.3, 0, 0x2be07a, 0.5), w * 0.36, h * 0.77, d / 2, w * 0.17, h * 0.12, 0.012, 0);
    for (let i = 0; i < 9; i++) k.box(iron, w * (0.3 + (i % 3) * 0.06), h * (0.58 - Math.floor(i / 3) * 0.14), d / 2, w * 0.045, h * 0.09, 0.012, 0);
  },
  lampRoundFloor: (k, w, h, _d, t) => lamp(k, w, h, t, true),
  lampRoundTable: (k, w, h, _d, t) => lamp(k, w, h, t, false),
  lampSquareCeiling(k, w, h, d) {
    k.box(brass, 0, h * 0.6, 0, w, h * 0.5, d, 0.02);
    k.box(diffuser, 0, h * 0.3, 0, w - 0.1, h * 0.32, d - 0.1, 0.03);
    for (const turn of [0, 1]) k.box(brass, 0, h * 0.13, 0, turn ? 0.025 : w - 0.1, 0.012, turn ? d - 0.1 : 0.025, 0);
  },
  lampWall(k, w, h, d) {
    k.box(brass, 0, h * 0.42, -d / 2 + 0.015, w * 0.34, h * 0.6, 0.03, 0);
    k.rod(brass, 0, h * 0.3, -d * 0.18, 0.014, 0.014, d * 0.6, Math.PI / 2 - 0.4, 0, 8);
    k.turned(shade, 0, h * 0.42, d * 0.06, [[w * 0.46, 0], [w * 0.28, h * 0.54], [w * 0.27, h * 0.54], [w * 0.45, 0.004]]);
  },
  ceilingFan(k, w, h, _d, t) {
    k.rod(brass, 0, h - 0.03, 0, 0.09, 0.07, 0.06);
    k.rod(brass, 0, h * 0.7, 0, 0.016, 0.016, h * 0.6, 0, 0, 8);
    k.rod(brass, 0, h * 0.4, 0, 0.12, 0.15, 0.15, 0, 0, 20);
    for (let i = 0; i < 5; i++) {
      const a = (i * Math.PI * 2) / 5, r = w * 0.3;
      k.box(timber(t.wood), Math.cos(a) * r, h * 0.42, Math.sin(a) * r, w * 0.38, 0.018, 0.16, 0, 0.14, -a);
      k.box(brass, Math.cos(a) * w * 0.1, h * 0.41, Math.sin(a) * w * 0.1, w * 0.11, 0.014, 0.05, 0, 0, -a);
    }
    k.orb(diffuser, 0, h * 0.2, 0, 0.13, 1, 0.8, 1);
  },
  pottedPlant: (k, w, h, _d, t) => foliage(k, w, h, t),
  radio(k, w, h, d, t) {
    k.box(timber(t.wood), 0, h * 0.44, 0, w, h * 0.88, d, 0.04);
    k.rod(fabric(0xcbb48a), -w * 0.23, h * 0.44, d / 2, h * 0.31, h * 0.31, 0.014, Math.PI / 2, 0, 22);
    k.ring(brass, -w * 0.23, h * 0.44, d / 2 + 0.006, h * 0.31, 0.01);
    k.box(diffuser, w * 0.23, h * 0.62, d / 2 + 0.004, w * 0.36, h * 0.18, 0.012, 0);
    k.box(spines[0], w * 0.27, h * 0.62, d / 2 + 0.012, 0.008, h * 0.17, 0.006, 0);
    for (const x of [0.12, 0.34]) k.rod(brass, w * x, h * 0.28, d / 2 + 0.012, h * 0.07, h * 0.08, 0.035, Math.PI / 2);
    k.rod(steel, w * 0.42, h * 0.98, -d * 0.3, 0.005, 0.005, h * 0.6, 0, -0.35, 6);
  },
  stoolBar(k, w, h, d, t) {
    const r = Math.min(w, d) / 2;
    k.rod(steel, 0, 0.02, 0, r * 0.66, r * 0.74, 0.04, 0, 0, 24);
    k.rod(steel, 0, h * 0.44, 0, 0.034, 0.042, h * 0.78);
    k.rod(steel, 0, h - 0.1, 0, r, r * 0.95, 0.05, 0, 0, 28);
    k.turned(std(t.cloth, 0.34), 0, h - 0.08, 0, [[r * 0.98, 0], [r, 0.035], [r * 0.9, 0.07], [r * 0.4, 0.08], [0.001, 0.074]]);
  },
  sideTableDrawers(k, w, h, d, t) {
    const wood = timber(t.wood), field = timber(tint(t.wood, 0.07));
    k.box(wood, 0, h / 2 + 0.05, -0.01, w - 0.04, h - 0.14, d - 0.05, 0.012);
    k.box(timber(tint(t.wood, -0.05)), 0, h - 0.025, 0, w, 0.05, d, 0.014);
    for (let i = 0; i < 3; i++) door(k, field, wood, 0, 0.16 + (i + 0.5) * ((h - 0.24) / 3), d / 2 - 0.02, w - 0.1, (h - 0.24) / 3 - 0.02, 'bar');
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.rod(wood, x * (w / 2 - 0.07), 0.06, z * (d / 2 - 0.07), 0.03, 0.02, 0.12, 0, 0, 8);
  },
  bathroomMirror(k, w, h, d) {
    k.box(brass, 0, h / 2, 0, w, h, d * 0.6, 0.02);
    k.box(mirror, 0, h / 2, d * 0.3, w - 0.08, h - 0.08, 0.012, 0);
    k.box(paper, -w * 0.18, h * 0.62, d * 0.3 + 0.008, 0.025, h * 0.4, 0.002, 0, 0, 0, -0.5);
  },
  televisionVintage(k, w, h, d, t) {
    const wood = timber(t.wood), foot = h * 0.24;
    for (const x of [-1, 1]) for (const z of [-1, 1]) k.rod(wood, x * (w / 2 - 0.18), foot / 2, z * (d / 2 - 0.14), 0.042, 0.022, foot, 0, x * 0.12, 10);
    k.box(wood, 0, (h + foot) / 2, 0, w, h - foot, d, 0.05);
    const tall = (h - foot) * 0.78, wide = w * 0.68;
    k.box(iron, -w * 0.12, (h + foot) / 2, d / 2 - 0.01, wide + 0.1, tall + 0.1, 0.05, 0.02);
    k.add(new THREE.PlaneGeometry(wide, tall), screen('static'), -w * 0.12, (h + foot) / 2, d / 2 + 0.018);
    for (const y of [0.8, 0.62]) k.rod(brass, w * 0.38, foot + (h - foot) * y, d / 2 + 0.02, 0.06, 0.07, 0.05, Math.PI / 2, 0, 18);
    for (let i = 0; i < 6; i++) k.box(iron, w * 0.38, foot + (h - foot) * (0.16 + i * 0.05), d / 2 + 0.004, w * 0.14, 0.016, 0.012, 0);
    for (const x of [-1, 1]) k.rod(steel, x * 0.16, h + 0.2, 0, 0.007, 0.007, 0.46, 0, -x * 0.7, 6);
  },
  kitchenCoffeeMachine(k, w, h, d) {
    k.box(std(0xb5382f, 0.3, 0.15), 0, h * 0.5, -d * 0.18, w, h, d * 0.6, 0.03);
    k.box(steel, 0, h * 0.84, d * 0.1, w * 0.98, h * 0.28, d * 0.7, 0.025);
    k.box(steel, 0, h * 0.05, d * 0.12, w, h * 0.1, d * 0.72, 0.01);
    for (const x of [-1, 1]) {
      k.rod(iron, x * w * 0.24, h * 0.64, d * 0.26, 0.035, 0.03, h * 0.14);
      k.rod(black, x * w * 0.24, h * 0.62, d * 0.44, 0.013, 0.016, d * 0.3, Math.PI / 2, 0, 8);
      k.rod(porcelain, x * w * 0.24, h * 0.17, d * 0.26, 0.04, 0.028, h * 0.13);
    }
    k.rod(paper, 0, h * 0.86, d * 0.45, h * 0.075, h * 0.075, 0.012, Math.PI / 2, 0, 18);
  },
  shower(k, w, h, d) {
    k.box(porcelain, 0, 0.06, 0, w, 0.12, d, 0.03);
    k.rod(steel, 0, 0.125, 0, 0.05, 0.05, 0.01);
    for (const x of [-1, 1]) {
      for (const z of [-1, 1]) k.box(steel, x * (w / 2 - 0.02), h / 2, z * (d / 2 - 0.02), 0.035, h - 0.04, 0.035, 0);
      k.box(steel, x * (w / 2 - 0.02), h - 0.03, 0, 0.035, 0.035, d, 0);
      k.box(pane, x * (w / 2 - 0.02), h / 2 + 0.05, 0, 0.012, h - 0.2, d - 0.08, 0);
    }
    for (const z of [-1, 1]) k.box(steel, 0, h - 0.03, z * (d / 2 - 0.02), w, 0.035, 0.035, 0);
    k.box(std(0x9fc6cb, 0.25), 0, h / 2, -d / 2 + 0.03, w - 0.07, h - 0.18, 0.02, 0);
    for (let i = 1; i < 8; i++) k.box(paper, 0, (i * h) / 8, -d / 2 + 0.042, w - 0.07, 0.01, 0.003, 0);
    k.rod(steel, 0, h * 0.7, -d / 2 + 0.07, 0.014, 0.014, h * 0.42, 0, 0, 8);
    k.rod(steel, 0, h * 0.9, -d / 2 + 0.18, 0.1, 0.05, 0.05, 0.35);
    k.box(steel, 0, h * 0.48, -d / 2 + 0.07, 0.2, 0.05, 0.05, 0.015);
    // Half-drawn curtain.
    for (let i = 0; i < 6; i++) k.rod(i % 2 ? linenWhite : fabric(0x6fb0b4), -w / 2 + 0.08 + i * 0.075, h * 0.52, d / 2 - 0.02 + (i % 2) * 0.03, 0.045, 0.055, h * 0.84, 0, 0, 8);
  },
  coatRackStanding(k, w, h, d, t) {
    const wood = timber(t.wood), r = Math.min(w, d) / 2;
    k.rod(wood, 0, h / 2, 0, 0.026, 0.034, h - 0.04);
    k.orb(brass, 0, h, 0, 0.045);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + 0.4;
      k.box(wood, Math.cos(a) * r * 0.5, 0.09, Math.sin(a) * r * 0.5, r, 0.05, 0.05, 0.01, 0, -a, -0.16);
      k.box(wood, Math.cos(a) * r * 0.34, h - 0.13, Math.sin(a) * r * 0.34, r * 0.6, 0.03, 0.03, 0, 0, -a, 0.6);
    }
    const coat = fabric(t.cloth), a = 0.4, x = Math.cos(a) * r * 0.6, z = Math.sin(a) * r * 0.6;
    k.box(coat, x, h * 0.62, z, 0.13, h * 0.42, 0.32, 0.06, 0, -a);
    for (const s of [-1, 1]) k.rod(coat, x - Math.sin(a) * s * 0.19, h * 0.64, z + Math.cos(a) * s * 0.19, 0.05, 0.06, h * 0.32, 0, 0, 10);
    const b = a + Math.PI, hat = std(tint(t.wood, -0.12), 0.9);
    k.rod(hat, Math.cos(b) * r * 0.6, h - 0.04, Math.sin(b) * r * 0.6, 0.17, 0.18, 0.018, 0, 0, 20);
    k.rod(hat, Math.cos(b) * r * 0.6, h + 0.03, Math.sin(b) * r * 0.6, 0.085, 0.1, 0.13, 0, 0, 18);
  },
  bench(k, w, h, d, t) {
    const wood = timber(t.wood);
    const slats = Math.max(3, Math.round(d / 0.16));
    for (let i = 0; i < slats; i++) k.box(wood, 0, h - 0.025, (i - (slats - 1) / 2) * (d / slats), w, 0.05, d / slats - 0.02, 0.012);
    for (const x of [-1, 1]) {
      k.box(iron, x * (w / 2 - 0.2), h - 0.075, 0, 0.06, 0.05, d - 0.05, 0);
      for (const z of [-1, 1]) k.box(iron, x * (w / 2 - 0.2), (h - 0.08) / 2, z * (d / 2 - 0.08), 0.05, h - 0.08, 0.05, 0);
      k.box(iron, x * (w / 2 - 0.2), 0.12, 0, 0.035, 0.035, d - 0.16, 0);
    }
  },
  toilet(k, w, h, d) {
    const seat = h * 0.45, r = w * 0.4, z = d * 0.12;
    k.turned(porcelain, 0, 0, z - 0.02, [[0.001, 0], [r * 0.72, 0], [r * 0.55, seat * 0.25], [r * 0.62, seat * 0.5], [r, seat * 0.86], [r, seat], [r * 0.72, seat], [r * 0.5, seat * 0.62], [0.001, seat * 0.5]], 1, 1.18);
    k.box(porcelain, 0, seat * 0.4, -d * 0.22, w * 0.42, seat * 0.8, d * 0.4, 0.04);
    k.add(new THREE.TorusGeometry(r * 0.84, r * 0.16, 7, 26), enamel, 0, seat + 0.012, z - 0.02, Math.PI / 2, 0, 0, 1, 1.18, 0.35);
    k.rod(std(0x9ed3df, 0.05), 0, seat * 0.72, z - 0.02, r * 0.56, r * 0.5, 0.01, 0, 0, 20);
    k.box(porcelain, 0, h * 0.7, -d / 2 + d * 0.13, w * 0.82, h * 0.44, d * 0.24, 0.035);
    k.box(porcelain, 0, h * 0.94, -d / 2 + d * 0.13, w * 0.88, h * 0.06, d * 0.27, 0.02);
    k.box(steel, -w * 0.26, h * 0.82, -d / 2 + d * 0.26, w * 0.17, 0.025, 0.03, 0);
    k.add(new THREE.CylinderGeometry(r, r, 0.03, 24), enamel, 0, seat + r * 1.1, -d * 0.19, Math.PI / 2 - 0.14, 0, 0, 1, 1, 1.14);
  },
  bathroomSink(k, w, h, d) {
    const top = h * 0.9, r = Math.min(w, d) / 2;
    k.turned(porcelain, 0, 0, -d * 0.08, [[0.001, 0], [r * 0.52, 0], [r * 0.34, h * 0.1], [r * 0.26, h * 0.45], [r * 0.36, h * 0.72]]);
    k.turned(porcelain, 0, top - h * 0.2, 0, [[0.001, 0], [r * 0.5, 0.01], [r * 0.95, h * 0.15], [r, h * 0.2], [r * 0.84, h * 0.2], [r * 0.6, h * 0.1], [0.001, h * 0.08]], w / 2 / r, d / 2 / r);
    k.box(porcelain, 0, top - 0.025, -d / 2 + 0.06, w * 0.86, 0.06, 0.12, 0.02);
    k.rod(iron, 0, top - h * 0.115, 0, 0.022, 0.022, 0.008);
    tap(k, 0, top, -d / 2 + 0.07, 0.7);
  },
  mug(k, w, h, d, t) {
    const r = Math.min(w, d) * 0.38;
    k.turned(std(t.accent, 0.3), 0, 0, 0, [[0.001, 0], [r * 0.9, 0], [r, h * 0.08], [r, h], [r * 0.86, h], [r * 0.86, h * 0.84], [0.001, h * 0.84]]);
    k.rod(std(0x3b2012, 0.2), 0, h * 0.85, 0, r * 0.86, r * 0.86, 0.006);
    k.ring(std(t.accent, 0.3), r * 1.12, h * 0.52, 0, h * 0.24, r * 0.14);
  },
} satisfies Record<string, Maker>;

export type Furniture = keyof typeof makers;
export const isFurniture = (name: string): name is Furniture => name in makers;

// Adds one piece to a batch. Width and depth are world extents, so a quarter turn swaps them.
export function furnishInto(batch: Batch, name: Furniture, x: number, y: number, z: number,
  w: number, h: number, d: number, turns = 0, tone: Partial<Tone> = {}) {
  const kit = new Kit();
  const make: Maker = makers[name];
  if (turns % 2) make(kit, d, h, w, { ...plain, ...tone });
  else make(kit, w, h, d, { ...plain, ...tone });
  for (const { geometry, material } of kit.parts) batch.add(geometry, material, x, y, z, 0, (turns * Math.PI) / 2, 0);
}

// A standalone piece centred on its own middle, like the imported models.
export function furniture(name: Furniture, w: number, h: number, d: number, turns = 0, tone?: Partial<Tone>) {
  const batch = new Batch();
  furnishInto(batch, name, 0, -h / 2, 0, w, h, d, turns, tone);
  const group = batch.build();
  group.traverse((node) => (node.userData.catalog = true));
  return group;
}
