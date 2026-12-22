import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Batch, ball, cyl, lathe, rbox, std } from './props3d';
import { furnishInto, type Furniture, type Tone } from './furniture';

// Interior finishes and set dressing shared by the branch, the shops and the walk-in buildings.
// Surfaces carry their own painted textures, so textureScene leaves them alone.

export type Pattern =
  | 'plaster' | 'stripe' | 'dots' | 'damask' | 'subway' | 'panel'
  | 'planks' | 'checker' | 'hex' | 'carpet' | 'ceiling' | 'pegboard';

// Metres covered by one repeat of each pattern.
const tiles: Record<Pattern, number> = {
  plaster: 2, stripe: 0.8, dots: 0.9, damask: 0.9, subway: 1.2, panel: 1.2,
  planks: 2, checker: 1, hex: 1.2, carpet: 1.5, ceiling: 1.6, pegboard: 0.8,
};

const hex = (color: number) => '#' + color.toString(16).padStart(6, '0');
const shade = (color: number, amount: number) =>
  hex(new THREE.Color(color).offsetHSL(0, 0, amount).getHex());

function draw(pattern: Pattern, color: number, ink: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const c = canvas.getContext('2d')!;
  c.fillStyle = hex(color);
  c.fillRect(0, 0, 256, 256);
  const random = (n: number) => {
    const v = Math.sin(n * 91.7 + color) * 43758.5453;
    return v - Math.floor(v);
  };
  if (pattern === 'stripe') {
    c.fillStyle = hex(ink);
    for (let x = 0; x < 256; x += 64) c.fillRect(x + 20, 0, 24, 256);
    c.fillStyle = shade(color, 0.08);
    for (let x = 0; x < 256; x += 64) c.fillRect(x + 4, 0, 4, 256);
  } else if (pattern === 'dots') {
    c.fillStyle = hex(ink);
    for (let y = 0; y < 5; y++)
      for (let x = 0; x < 5; x++) {
        c.beginPath();
        c.arc(x * 64 + (y % 2) * 32, y * 64, 7, 0, Math.PI * 2);
        c.fill();
      }
  } else if (pattern === 'damask') {
    c.fillStyle = hex(ink);
    for (const [x, y] of [[64, 64], [192, 192], [192, -64], [-64, 192], [64, 320], [320, 64]])
      for (let petal = 0; petal < 8; petal++) {
        const a = (petal * Math.PI) / 4;
        c.beginPath();
        c.ellipse(x + Math.cos(a) * 24, y + Math.sin(a) * 30, petal % 2 ? 8 : 20, petal % 2 ? 8 : 9, a, 0, Math.PI * 2);
        c.fill();
      }
  } else if (pattern === 'subway') {
    for (let row = 0; row < 8; row++)
      for (let x = -1; x < 4; x++) {
        const left = x * 64 + (row % 2) * 32;
        c.fillStyle = shade(color, (random(row * 9 + ((x + 4) % 4)) - 0.5) * 0.05);
        c.fillRect(left + 2, row * 32 + 2, 61, 29);
        c.fillStyle = 'rgba(255,255,255,0.22)';
        c.fillRect(left + 6, row * 32 + 5, 42, 3);
      }
    c.strokeStyle = hex(ink);
    c.lineWidth = 3;
    for (let row = 0; row <= 8; row++) {
      c.strokeRect(-4, row * 32, 264, 0.1);
      for (let x = 0; x <= 4; x++) c.strokeRect(x * 64 + (row % 2) * 32, row * 32, 0.1, 32);
    }
  } else if (pattern === 'panel') {
    for (let x = 0; x < 256; x += 128) {
      c.fillStyle = shade(color, -0.07);
      c.fillRect(x + 14, 18, 100, 220);
      c.fillStyle = shade(color, 0.07);
      c.fillRect(x + 20, 24, 88, 208);
      c.fillStyle = hex(color);
      c.fillRect(x + 26, 30, 76, 196);
    }
  } else if (pattern === 'planks') {
    for (let row = 0; row < 8; row++) {
      c.fillStyle = shade(color, (random(row) - 0.5) * 0.1);
      c.fillRect(0, row * 32, 256, 31);
      c.fillStyle = shade(color, -0.18);
      c.fillRect(0, row * 32 + 31, 256, 1);
      c.fillRect((row * 97) % 256, row * 32, 2, 32);
      c.strokeStyle = 'rgba(60,30,10,0.14)';
      for (let k = 0; k < 4; k++) {
        const y = row * 32 + 5 + k * 6;
        c.beginPath();
        c.moveTo(0, y);
        c.bezierCurveTo(80, y + random(row + k) * 6 - 3, 160, y - random(k + 9) * 6 + 3, 256, y);
        c.stroke();
      }
    }
  } else if (pattern === 'checker') {
    c.fillStyle = hex(ink);
    for (let y = 0; y < 4; y++)
      for (let x = y % 2; x < 4; x += 2) c.fillRect(x * 64, y * 64, 64, 64);
    c.fillStyle = 'rgba(40,30,25,0.3)';
    for (let n = 0; n < 4; n++) {
      c.fillRect(n * 64, 0, 2, 256);
      c.fillRect(0, n * 64, 256, 2);
    }
  } else if (pattern === 'hex') {
    c.strokeStyle = hex(ink);
    c.lineWidth = 4;
    const w = 256 / 6, h = 256 / 7;
    for (let row = -1; row <= 7; row++)
      for (let col = -1; col <= 6; col++) {
        const x = col * w + (row % 2 ? w / 2 : 0), y = row * h;
        c.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 + Math.PI / 6;
          c.lineTo(x + Math.cos(a) * w * 0.57, y + Math.sin(a) * h * 0.65);
        }
        c.closePath();
        c.stroke();
      }
  } else if (pattern === 'ceiling') {
    c.strokeStyle = shade(color, -0.1);
    c.lineWidth = 5;
    for (let n = 0; n <= 2; n++) {
      c.strokeRect(n * 128, -5, 0.1, 266);
      c.strokeRect(-5, n * 128, 266, 0.1);
    }
  } else if (pattern === 'pegboard') {
    c.fillStyle = shade(color, -0.16);
    for (let y = 16; y < 256; y += 32)
      for (let x = 16; x < 256; x += 32) {
        c.beginPath();
        c.arc(x, y, 4, 0, Math.PI * 2);
        c.fill();
      }
  }
  // Fine grain keeps large flat areas from looking like plastic.
  if (pattern === 'plaster' || pattern === 'carpet' || pattern === 'ceiling')
    for (let i = 0; i < 2600; i++) {
      c.fillStyle = i % 2 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';
      const size = pattern === 'carpet' ? 3 : 2;
      c.fillRect(random(i) * 256, random(i + 4000) * 256, size, size);
    }
  return canvas;
}

const finishes = new Map<string, THREE.MeshStandardMaterial>();
export function finish(pattern: Pattern, color: number, ink = 0xffffff) {
  const key = pattern + color + ':' + ink;
  let material = finishes.get(key);
  if (!material) {
    const map = new THREE.CanvasTexture(draw(pattern, color, ink));
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.anisotropy = 4;
    const glossy = pattern === 'subway' || pattern === 'checker' || pattern === 'hex';
    material = new THREE.MeshStandardMaterial({
      map,
      roughness: glossy ? 0.3 : 0.86,
      // A little self light stands in for bounce light inside closed rooms.
      emissive: 0xffffff,
      emissiveMap: map,
      emissiveIntensity: 0.09,
    });
    finishes.set(key, material);
  }
  return material;
}

// Scales a geometry's UVs so a pattern keeps its real size.
function metres(geometry: THREE.BufferGeometry, pattern: Pattern, width: number, height: number) {
  const uv = geometry.attributes.uv;
  const tile = tiles[pattern];
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) * width) / tile, (uv.getY(i) * height) / tile);
  return geometry;
}

// Re-skins an existing collider box, such as a partition, with a patterned finish.
export function reskin(mesh: THREE.Mesh, pattern: Pattern, color: number, ink?: number) {
  const { width, height, depth } = (mesh.geometry as THREE.BoxGeometry).parameters;
  const geometry = new THREE.BoxGeometry(width, height, depth);
  // Each pair of faces has its own size, so narrow ends do not squash the pattern.
  const uv = geometry.attributes.uv;
  const tile = tiles[pattern];
  for (let i = 0; i < uv.count; i++) {
    const axis = Math.floor(i / 8);
    uv.setXY(i, (uv.getX(i) * (axis === 0 ? depth : width)) / tile, (uv.getY(i) * (axis === 1 ? depth : height)) / tile);
  }
  mesh.geometry = geometry;
  mesh.material = finish(pattern, color, ink);
  mesh.userData.catalog = true;
}

export function painting(
  width: number,
  height: number,
  paint: (c: CanvasRenderingContext2D, w: number, h: number) => void,
  glow = 0.12,
) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * 220);
  canvas.height = Math.round(height * 220);
  paint(canvas.getContext('2d')!, canvas.width, canvas.height);
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const material = new THREE.MeshStandardMaterial({
    map, roughness: 0.55, emissive: 0xffffff, emissiveMap: map, emissiveIntensity: glow,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
  mesh.userData.catalog = true;
  return mesh;
}

export type Art = 'hill' | 'sun' | 'pig' | 'sock' | 'loaf' | 'fish' | 'chart' | 'eye';

// Each sheet is a 3x3 grid in reading order. Empty cells are unused.
const gallery = [
  ['GRAMPS HILL', 'PAID OFF?', 'SLEEP WELL', 'RENT VS ME', 'THE OTHER ONE', 'ROOMMATE', 'BRINE TIME', 'LOW TIDE', 'INLAND'],
  ['IT SEES', 'MOSS DAWN', 'COMPOST', '', '', 'EYE CHART', 'BILLING', 'GET WELL-ISH', 'CIRCULATION'],
  ['PAGE SIX', 'LOST: ONE', 'LOAD SIZES', 'DINNER', 'SOMEDAY', 'GROWTH', 'DENIALS', 'MY FIRST SUNSET', 'HANG ON'],
  ['A WINDOW', '', 'WEEKEND', 'Q4: MORE', 'Q5: MOST', 'BUN, 1994', 'CATCH OF MAY', 'GRAVY INDEX', 'BLUE SCREEN'],
  ['LANDLORD', '', 'CENSORED', 'OUR VALUES', 'ALSO VALUES', 'CHAIRMAN', 'AT LUNCH', 'FOREVER', 'FOUNDER'],
  ['BEFORE PAVING', 'AFTER THE RAIN', 'OUR FOUNDER', '', 'COLLATERAL', 'THE ONE THAT COMPILED', 'SALES-ISH', '', 'AT BIRTH'],
  ['', '', '', '', '', '', 'LEASE', '', ''],
];
const sheets = new Map<string, HTMLImageElement>();

function loadArtwork(mesh: ReturnType<typeof painting>, caption: string) {
  const sheet = gallery.findIndex(row => row.includes(caption));
  if (sheet < 0) return;
  const cell = gallery[sheet].indexOf(caption);
  loadPrint(mesh, '/gallery-' + sheet + '.webp', cell, 3, 3);
}

export function loadPrint(mesh: ReturnType<typeof painting>, path: string, cell: number, columns: number, rows: number) {
  let image = sheets.get(path);
  if (!image) {
    image = new Image();
    image.src = path;
    sheets.set(path, image);
  }
  const draw = () => {
    const map = mesh.material.map!;
    const canvas = map.image as HTMLCanvasElement;
    const w = image.naturalWidth / columns, h = image.naturalHeight / rows;
    // Inset the crop to exclude seams between prints.
    const ctx = canvas.getContext('2d')!;
    const height = canvas.height * .78;
    const width = Math.min(canvas.width, height * 1.15);
    const margin = (canvas.width - width) / 2;
    ctx.fillStyle = '#fff8e6';
    ctx.fillRect(0, 0, margin, height);
    ctx.fillRect(canvas.width - margin, 0, margin, height);
    ctx.drawImage(image, (cell % columns + .025) * w, (Math.floor(cell / columns) + .025) * h,
      w * .95, h * .95, margin, 0, width, height);
    map.needsUpdate = true;
  };
  if (image.complete && image.naturalWidth) draw();
  else image.addEventListener('load', draw, { once: true });
}

// A tiny painted scene with a caption underneath.
export function artwork(kind: Art, caption: string) {
  return (c: CanvasRenderingContext2D, w: number, h: number) => {
    const skies: Record<Art, string> = {
      hill: '#9fd3e6', sun: '#f6b96b', pig: '#7d2734', sock: '#d8e6d0',
      loaf: '#f4dfae', fish: '#2f6f8f', chart: '#f6f1e2', eye: '#312b52',
    };
    c.fillStyle = skies[kind];
    c.fillRect(0, 0, w, h);
    const s = h * 0.72;
    const x = w / 2, y = s / 2 + h * 0.03;
    const blob = (color: string, bx: number, by: number, rx: number, ry: number, turn = 0) => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x + bx * s, y + by * s, rx * s, ry * s, turn, 0, Math.PI * 2);
      c.fill();
    };
    if (kind === 'hill' || kind === 'sun') {
      blob('#ffe27a', 0.22, -0.18, 0.13, 0.13);
      blob(kind === 'sun' ? '#8a4a68' : '#5f9a58', -0.3, 0.48, 0.62, 0.36);
      blob(kind === 'sun' ? '#5c3560' : '#3f7a47', 0.34, 0.55, 0.58, 0.34);
    } else if (kind === 'pig') {
      blob('#e8a0a0', 0, 0.02, 0.3, 0.3);
      for (const side of [-1, 1]) {
        blob('#e8a0a0', side * 0.22, -0.24, 0.08, 0.14, side * 0.6);
        blob('#22161a', side * 0.12, -0.05, 0.028, 0.04);
      }
      blob('#d27f86', 0, 0.11, 0.14, 0.1);
      for (const side of [-1, 1]) blob('#7d3b44', side * 0.05, 0.11, 0.025, 0.04);
      c.strokeStyle = '#ffd567';
      c.lineWidth = s * 0.025;
      c.beginPath();
      c.arc(x + 0.12 * s, y - 0.05 * s, s * 0.09, 0, Math.PI * 2);
      c.stroke();
    } else if (kind === 'sock') {
      blob('#c73d38', -0.04, -0.08, 0.13, 0.28);
      blob('#c73d38', 0.08, 0.18, 0.25, 0.13, 0.25);
      blob('#f4efe2', -0.04, -0.33, 0.14, 0.06);
    } else if (kind === 'loaf') {
      blob('#b06a2c', 0, 0.06, 0.46, 0.26);
      for (const dx of [-0.2, 0, 0.2]) blob('#f0cf92', dx, -0.02, 0.04, 0.15, -0.5);
    } else if (kind === 'fish') {
      blob('#f5a43c', -0.04, 0, 0.34, 0.19);
      blob('#f5a43c', 0.34, 0, 0.1, 0.18);
      blob('#ffffff', -0.2, -0.04, 0.05, 0.05);
      blob('#15202a', -0.21, -0.04, 0.026, 0.026);
    } else if (kind === 'chart') {
      ['#287a78', '#e0a52c', '#c93632', '#4a5a8a'].forEach((color, i) => {
        c.fillStyle = color;
        const bar = s * (0.2 + i * 0.17);
        c.fillRect(x - s * 0.45 + i * s * 0.24, y + s * 0.4 - bar, s * 0.17, bar);
      });
    } else {
      blob('#fdf2e2', 0, 0, 0.36, 0.24);
      blob('#36a89c', 0, 0, 0.16, 0.16);
      blob('#0b0d12', 0, 0, 0.07, 0.07);
    }
    c.fillStyle = '#fff8e6';
    c.fillRect(0, h * 0.78, w, h * 0.22);
    c.fillStyle = '#2b2230';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `${Math.round(h * 0.12)}px 'Luckiest Guy', Impact`;
    c.fillText(caption, w / 2, h * 0.9, w * 0.94);
  };
}

export const board = (title: string, rows: string[], paper = '#1d2b2c', ink = '#f4f0dc') =>
  (c: CanvasRenderingContext2D, w: number, h: number) => {
    c.fillStyle = paper;
    c.fillRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#ffcf46';
    c.font = `${Math.round(h * 0.2)}px 'Luckiest Guy', Impact`;
    c.fillText(title, w / 2, h * 0.18, w * 0.92);
    c.fillStyle = ink;
    c.font = `${Math.round(h * 0.14)}px 'Luckiest Guy', Impact`;
    rows.forEach((row, i) => c.fillText(row, w / 2, h * (0.44 + i * 0.2), w * 0.9));
  };

export type Goods = 'books' | 'loaves' | 'bottles' | 'boxes' | 'jars' | 'towels';

const cube = new THREE.BoxGeometry();
const colors = [0xc93632, 0x287a78, 0xe0a52c, 0x4a5a8a, 0xf2e5c4, 0x8a4a68, 0x5f9a58];

// Collects one room's surfaces and props. Positions are world coordinates; yaw 0 faces +z.
export class Dresser {
  readonly group = new THREE.Group();
  private surfaces = new Map<THREE.Material, THREE.BufferGeometry[]>();
  private batch = new Batch();

  private sheet(pattern: Pattern, color: number, ink: number | undefined, w: number, h: number) {
    const geometry = metres(new THREE.PlaneGeometry(w, h), pattern, w, h);
    const material = finish(pattern, color, ink);
    let list = this.surfaces.get(material);
    if (!list) this.surfaces.set(material, (list = []));
    list.push(geometry);
    return geometry;
  }
  // A wall panel centred on (x, z), from height y0 to y1, facing yaw.
  wall(pattern: Pattern, color: number, ink: number | undefined, x: number, z: number, yaw: number, width: number, y0: number, y1: number) {
    if (width <= 0 || y1 - y0 <= 0.001) return;
    this.sheet(pattern, color, ink, width, y1 - y0).rotateY(yaw).translate(x, (y0 + y1) / 2, z);
  }
  floor(pattern: Pattern, color: number, ink: number | undefined, x0: number, x1: number, z0: number, z1: number, y: number, ceiling = false) {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    this.sheet(pattern, color, ink, w, d)
      .rotateX(ceiling ? Math.PI / 2 : -Math.PI / 2)
      .translate((x0 + x1) / 2, y, (z0 + z1) / 2);
  }
  // Skirting or a rail running along a wall panel.
  rail(x: number, y: number, z: number, yaw: number, width: number, color: number, height = 0.1, depth = 0.05) {
    this.batch.add(cube, std(color, 0.5), x + Math.sin(yaw) * depth / 2, y, z + Math.cos(yaw) * depth / 2, 0, yaw, 0, width, height, depth);
  }
  block(x: number, y: number, z: number, w: number, h: number, d: number, color: number, yaw = 0, radius = 0.02, roughness = 0.55, metalness = 0) {
    this.batch.add(rbox(w, h, d, radius), std(color, roughness, metalness), x, y, z, 0, yaw, 0);
  }
  add(geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
    this.batch.add(geometry, material, x, y, z, rx, ry, rz, sx, sy, sz);
  }
  furnish(name: Furniture, x: number, y: number, z: number, w: number, h: number, d: number, turns = 0, tone?: Partial<Tone>) {
    furnishInto(this.batch, name, x, y, z, w, h, d, turns, tone);
  }
  place(mesh: THREE.Object3D, x: number, y: number, z: number, yaw = 0) {
    mesh.position.set(x, y, z);
    mesh.rotation.y = yaw;
    this.group.add(mesh);
  }
  // A framed picture hung flat on a wall at (x, z).
  frame(kind: Art, caption: string, x: number, y: number, z: number, yaw: number, w = 0.9, h = 1.05, wood = 0x6b4128) {
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    this.block(x + nx * 0.025, y, z + nz * 0.025, w + 0.12, h + 0.12, 0.05, wood, yaw);
    const print = painting(w, h, artwork(kind, caption));
    if (caption === '97.3 FM' || caption === 'LILY POND')
      loadPrint(print, '/exhibits.webp', caption === '97.3 FM' ? 10 : 11, 4, 3);
    else loadArtwork(print, caption);
    this.place(print, x + nx * 0.062, y, z + nz * 0.062, yaw);
  }
  notice(title: string, rows: string[], x: number, y: number, z: number, yaw: number, w = 1.6, h = 1.1, paper?: string, ink?: string) {
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    this.block(x + nx * 0.025, y, z + nz * 0.025, w + 0.1, h + 0.1, 0.05, 0x6b4128, yaw);
    this.place(painting(w, h, board(title, rows, paper, ink), 0.3), x + nx * 0.062, y, z + nz * 0.062, yaw);
  }
  // Wall shelving stocked with goods. (x, z) lies on the wall.
  shelf(goods: Goods, x: number, z: number, yaw: number, width: number, heights: number[], wood = 0x8a5b38) {
    const nx = Math.sin(yaw), nz = Math.cos(yaw), tx = Math.cos(yaw), tz = -Math.sin(yaw);
    const at = (along: number, out: number): [number, number] => [x + tx * along + nx * out, z + tz * along + nz * out];
    heights.forEach((y, row) => {
      const [px, pz] = at(0, 0.17);
      this.block(px, y, pz, width, 0.05, 0.34, wood, yaw, 0.012);
      for (const end of [-1, 1]) {
        const [bx, bz] = at(end * (width / 2 - 0.12), 0.1);
        this.block(bx, y - 0.11, bz, 0.04, 0.18, 0.2, 0x2b3238, yaw, 0.01);
      }
      const step = goods === 'books' ? 0.11 : goods === 'loaves' ? 0.46 : goods === 'boxes' || goods === 'towels' ? 0.4 : 0.22;
      const count = Math.floor((width - 0.1) / step);
      for (let i = 0; i < count; i++) {
        const [px, pz] = at((i - (count - 1) / 2) * step, 0.17);
        const n = i * 7 + row * 3 + Math.round(x);
        const color = colors[Math.abs(n) % colors.length];
        const vary = ((Math.abs(n) * 13) % 7) / 7;
        if (goods === 'books') {
          const h = 0.24 + vary * 0.13;
          if (Math.abs(n) % 11 !== 4) this.block(px, y + 0.025 + h / 2, pz, 0.085, h, 0.24, color, yaw, 0.01);
        } else if (goods === 'loaves') {
          const crust = std(vary > 0.5 ? 0xb8692a : 0xd08f3f, 0.6);
          this.add(ball(0.14, 12), crust, px, y + 0.13, pz, 0, yaw, 0, 1.35, 0.72, 0.9);
          for (const dx of [-0.07, 0.03]) {
            const [sx, sz] = at((i - (count - 1) / 2) * step + dx, 0.17);
            this.add(cube, std(0xf3d9a0, 0.7), sx, y + 0.228, sz, 0, yaw + 0.5, 0, 0.022, 0.012, 0.15);
          }
        } else if (goods === 'bottles') {
          this.add(cyl(0.065, 0.072, 0.26, 12), std(color, 0.25), px, y + 0.155, pz);
          this.add(cyl(0.028, 0.05, 0.09, 10), std(color, 0.25), px, y + 0.33, pz);
          this.add(cyl(0.032, 0.032, 0.04, 10), std(0xf4ead2, 0.4), px, y + 0.39, pz);
          this.add(cyl(0.074, 0.074, 0.09, 12), std(0xf6efdc, 0.6), px, y + 0.14, pz);
        } else if (goods === 'jars') {
          this.add(cyl(0.08, 0.08, 0.19, 14), std(color, 0.15, 0.2), px, y + 0.12, pz);
          this.add(cyl(0.085, 0.085, 0.045, 14), std(0xcbd2d8, 0.3, 0.8), px, y + 0.24, pz);
        } else if (goods === 'boxes') {
          const h = 0.2 + vary * 0.16;
          this.block(px, y + 0.025 + h / 2, pz, 0.3, h, 0.27, vary > 0.5 ? 0xc69a62 : color, yaw + vary * 0.2 - 0.1);
          this.block(px + nx * 0.14, y + 0.025 + h / 2, pz + nz * 0.14, 0.14, 0.08, 0.012, 0xf4ead2, yaw);
        } else {
          for (let k = 0; k < 2 + (Math.abs(n) % 2); k++) this.block(px, y + 0.07 + k * 0.085, pz, 0.32, 0.075, 0.27, color, yaw, 0.035, 0.95);
        }
      }
    });
  }
  plant(x: number, z: number, y = 0, size = 1, pot = 0xc4673a) {
    this.add(lathe('room-pot', [[0.001, 0], [0.19, 0], [0.26, 0.42], [0.29, 0.43], [0.29, 0.5], [0.001, 0.47]], 18), std(pot, 0.7), x, y, z, 0, 0, 0, size);
    const leaf = new THREE.ConeGeometry(0.09, 0.66, 5);
    for (let i = 0; i < 16; i++) {
      const a = i * 2.4, lean = 0.2 + (i % 4) * 0.2;
      this.add(leaf, std(i % 3 ? 0x3f8a48 : 0x5aa852, 0.6),
        x + Math.cos(a) * lean * 0.3 * size, y + (0.76 - lean * 0.12) * size, z + Math.sin(a) * lean * 0.3 * size,
        Math.sin(a) * lean, 0, -Math.cos(a) * lean, size, size, size * 0.3);
    }
  }
  rug(x: number, z: number, y: number, w: number, d: number, color: number, border: number) {
    this.block(x, y + 0.008, z, w, 0.016, d, border, 0, 0.006, 0.98);
    this.block(x, y + 0.018, z, w - 0.24, 0.012, d - 0.24, color, 0, 0.005, 0.98);
    this.block(x, y + 0.025, z, w - 0.6, 0.008, d - 0.6, border, 0, 0.003, 0.98);
    this.block(x, y + 0.03, z, w - 0.72, 0.006, d - 0.72, color, 0, 0.002, 0.98);
  }
  // A hanging lamp: cord, shade and glowing bulb.
  pendant(x: number, ceiling: number, z: number, drop: number, color: number) {
    const y = ceiling - drop;
    this.add(cyl(0.012, 0.012, drop, 6), std(0x1d2226), x, ceiling - drop / 2, z);
    this.add(lathe('room-shade', [[0.05, 0.14], [0.12, 0.1], [0.3, -0.12], [0.27, -0.12], [0.1, 0.06], [0.05, 0.1]], 20), std(color, 0.35, 0.3), x, y, z);
    this.add(ball(0.09, 12), std(0xfff0c0, 0.4, 0, 0xffd27a, 1.6), x, y - 0.07, z);
  }
  // Two gathered curtains and a pelmet framing a window on a wall.
  curtains(x: number, z: number, yaw: number, width: number, y0: number, y1: number, color: number) {
    const nx = Math.sin(yaw), nz = Math.cos(yaw), tx = Math.cos(yaw), tz = -Math.sin(yaw);
    for (const side of [-1, 1])
      for (let k = 0; k < 4; k++) {
        const along = side * (width / 2 + 0.06 - k * 0.09);
        this.add(cyl(0.06, 0.075, y1 - y0, 8), std(color, 0.92), x + tx * along + nx * (0.09 + (k % 2) * 0.03), (y0 + y1) / 2, z + tz * along + nz * (0.09 + (k % 2) * 0.03));
      }
    this.block(x + nx * 0.1, y1 + 0.08, z + nz * 0.1, width + 0.4, 0.2, 0.18, color, yaw, 0.04, 0.9);
  }
  clock(x: number, y: number, z: number, yaw: number) {
    const nx = Math.sin(yaw), nz = Math.cos(yaw);
    this.place(painting(0.6, 0.6, (c, w) => {
      c.fillStyle = '#fff6df';
      c.fillRect(0, 0, w, w);
      c.strokeStyle = c.fillStyle = '#222a33';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        c.fillRect(w / 2 + Math.sin(a) * w * 0.37 - 3, w / 2 - Math.cos(a) * w * 0.37 - 3, 6, 6);
      }
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(w * 0.72, w * 0.36);
      c.lineTo(w / 2, w / 2);
      c.lineTo(w / 2, w * 0.18);
      c.stroke();
    }), x + nx * 0.05, y, z + nz * 0.05, yaw);
    this.add(new THREE.TorusGeometry(0.33, 0.04, 8, 32), std(0x2b3238, 0.3, 0.7), x + nx * 0.05, y, z + nz * 0.05, 0, yaw, 0);
    // Masks the square corners of the dial.
    this.add(new THREE.RingGeometry(0.3, 0.43, 32), std(0x2b3238, 0.5), x + nx * 0.056, y, z + nz * 0.056, 0, yaw, 0);
  }
  build() {
    for (const [material, list] of this.surfaces) {
      const mesh = new THREE.Mesh(list.length > 1 ? mergeGeometries(list, false) : list[0], material);
      mesh.receiveShadow = true;
      mesh.userData.catalog = true;
      this.group.add(mesh);
    }
    const props = this.batch.build(false);
    props.traverse((part) => (part.userData.catalog = true));
    this.group.add(props);
    return this.group;
  }
}
