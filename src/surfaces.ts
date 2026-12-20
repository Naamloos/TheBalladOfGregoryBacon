import * as THREE from 'three';

// Shared repeatable surfaces. Scale UVs by the dimensions of each box face.
function surface(draw: (ctx: CanvasRenderingContext2D) => void, grain: number) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#eeeeeb';
  ctx.fillRect(0, 0, 512, 512);
  draw(ctx);
  const pixels = ctx.getImageData(0, 0, 512, 512);
  let seed = 381;
  for (let i = 0; i < pixels.data.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
    const noise = (seed / 2147483648) * grain;
    for (let n = 0; n < 3; n++) pixels.data[i + n] += noise;
  }
  ctx.putImageData(pixels, 0, 0);
  const map = new THREE.CanvasTexture(canvas);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}
function masonry(ctx: CanvasRenderingContext2D, brick: boolean) {
  ctx.fillStyle = brick ? '#b8a595' : '#958d83';
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 8; y++)
    for (let x = -1; x < (brick ? 4 : 8); x++) {
      const left = x * (brick ? 128 : 64) + (brick && y % 2 ? 64 : 0);
      const shade = 230 + Math.round(15 * Math.sin(13 * x + y * 41));
      ctx.fillStyle = 'rgb(' + shade + ',' + (shade - 4) + ',' + (shade - 10) + ')';
      ctx.fillRect(left + 2, y * 64 + 2, brick ? 124 : 61, 61);
      ctx.fillStyle = '#ffffff99';
      ctx.fillRect(left + 2, y * 64 + 2, brick ? 124 : 61, 2);
    }
}
const tile = surface((ctx) => masonry(ctx, false), 6);
const brick = surface((ctx) => masonry(ctx, true), 19);
const asphalt = surface((ctx) => {
  for (let i = 0; i < 1900; i++) {
    ctx.fillStyle = i % 3 ? '#818385' : '#ffffff';
    ctx.fillRect((i * 71) % 512, (i * 137 + i * i) % 512, 1 + (i % 3), 2);
  }
  ctx.strokeStyle = '#69696999';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let i = 0; i < 48; i++)
    ctx.lineTo(115 + i * 4 + Math.sin(i * 31.7) * 7, 87 + i * 6 + Math.sin(i * 9) * 7);
  ctx.stroke();
}, 54);
const metal = surface((ctx) => {
  for (let y = 0; y < 512; y++) {
    ctx.fillStyle = 'rgba(50,60,70,' + (0.09 + 0.08 * Math.sin(y * 91.7)) + ')';
    ctx.fillRect(0, y, 512, 1);
  }
}, 8);
const wood = surface((ctx) => {
  for (let i = 0; i < 125; i++) {
    ctx.strokeStyle = 'rgba(108,55,17,' + (0.12 + 0.1 * Math.sin(i * 41)) + ')';
    ctx.lineWidth = 1 + (i % 3);
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 8)
      ctx.lineTo(x, 4.1 * i + Math.sin((x * Math.PI) / 128 + i * 0.2) * 4 + Math.sin((x * Math.PI) / 64) * 2);
    ctx.stroke();
  }
}, 7);
export const upholstery = surface((ctx) => {
  for (let x = 0; x < 512; x += 64) {
    const gradient = ctx.createLinearGradient(x, 0, x + 64, 0);
    gradient.addColorStop(0, '#ad9991');
    gradient.addColorStop(0.15, '#fff8eb');
    gradient.addColorStop(0.8, '#eddeda');
    gradient.addColorStop(1, '#968581');
    ctx.fillStyle = gradient;
    ctx.fillRect(x, 0, 64, 512);
  }
}, 6);
export const checker = surface((ctx) => {
  ctx.fillStyle = '#5e6057';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * 256,
      y = Math.floor(i / 2) * 256;
    ctx.fillStyle = i === 0 || i === 3 ? '#f8e6c1' : '#4b746f';
    ctx.fillRect(x + 2, y + 2, 252, 252);
    ctx.strokeStyle = '#ffffff57';
    ctx.strokeRect(x + 4, y + 4, 248, 248);
    for (let j = 0; j < 90; j++) {
      ctx.fillStyle = j % 2 ? '#ffffff36' : '#3c322529';
      ctx.fillRect(x + 6 + ((j * 31) % 243), y + 5 + ((j * j * 17) % 244), 2 + (j % 5), 2);
    }
  }
}, 10);
checker.repeat.set(12, 15);

const paint = surface(() => {}, 12);
export const shingles = surface((ctx) => {
  for (let y = 0; y < 16; y++) {
    for (let x = -1; x < 16; x++) {
      const left = x * 32 + (y % 2) * 16;
      ctx.fillStyle = '#777777';
      ctx.fillRect(left, y * 32, 32, 32);
      ctx.fillStyle = 'rgba(255,255,255,' + (0.74 + 0.14 * Math.sin(x * 13 + y)) + ')';
      ctx.fillRect(left, y * 32, 31, 29);
    }
  }
}, 18);
const concrete = surface((ctx) => {
  for (let i = 0; i < 3600; i++) {
    ctx.fillStyle = i % 2 ? '#776d6350' : '#ffffff95';
    ctx.fillRect((i * 73) % 512, (i * 137 + Math.sin(i) * 67 + 70) % 512, 2, 2);
  }
}, 27);
const grass = surface((ctx) => {
  for (let i = 0; i < 16000; i++) {
    const x = (i * 173 + Math.sin(i) * 17 + 20) % 512;
    const y = (i * 97 + Math.cos(i * 3) * 39 + 40) % 512;
    ctx.strokeStyle = i % 3 ? '#53674670' : '#ffffbeaa';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(i * 13) * 5, y - 3 - (i % 7));
    ctx.stroke();
  }
}, 22);

// Differentiate the height field across tile boundaries. Canvas rows run opposite to UV V.
const relief = new Map<THREE.Texture, THREE.CanvasTexture>();
function normalFor(map: THREE.Texture) {
  const cached = relief.get(map);
  if (cached) return cached;
  const source = map.image as HTMLCanvasElement;
  const { width, height } = source;
  const pixels = source.getContext('2d')!.getImageData(0, 0, width, height).data;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  const result = ctx.createImageData(width, height);
  const sample = (x: number, y: number) => {
    const i = ((y + height) % height * width + (x + width) % width) * 4;
    // Both checker colours sit at the same height above the grout.
    if (map !== checker) return pixels[i];
    const u = (x + width) % 256;
    const v = (y + height) % 256;
    if (Math.min(u, v, 255 - u, 255 - v) < 2) return 80;
    return pixels[i + 1] > 170 ? pixels[i + 1] - 112 : pixels[i + 1];
  };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dx = sample(x - 1, y) - sample(x + 1, y);
      const dy = sample(x, y + 1) - sample(x, y - 1);
      const scale = 127 / Math.sqrt(dx * dx + dy * dy + 80 * 80);
      const i = (y * width + x) * 4;
      result.data[i] = 128 + dx * scale;
      result.data[i + 1] = 128 + dy * scale;
      result.data[i + 2] = 128 + 80 * scale;
      result.data[i + 3] = 255;
    }
  }
  ctx.putImageData(result, 0, 0);
  const normal = new THREE.CanvasTexture(canvas);
  normal.wrapS = map.wrapS;
  normal.wrapT = map.wrapT;
  normal.repeat.copy(map.repeat);
  normal.anisotropy = map.anisotropy;
  relief.set(map, normal);
  return normal;
}

// Run once after furnishings, visitors, vehicles and pooled items have been constructed.
export function textureScene(scene: THREE.Scene) {
  const lamps = new Map<THREE.MeshBasicMaterial, THREE.MeshStandardMaterial>();
  scene.traverse((object) => {
    // Imported palette textures can be ImageBitmaps. normalFor reads our painted canvases only.
    if (!(object instanceof THREE.Mesh) || object.userData.catalog) return;
    const original = object.material;
    if (original instanceof THREE.MeshBasicMaterial && !original.map && !original.transparent) {
      let lamp = lamps.get(original);
      if (!lamp) {
        lamp = new THREE.MeshStandardMaterial({
          color: original.color.clone().multiplyScalar(0.15),
          emissive: original.color,
          emissiveIntensity: 0.92,
          emissiveMap: paint,
        });
        lamps.set(original, lamp);
      }
      object.material = lamp;
    }
    const material = object.material;
    if (!(material instanceof THREE.MeshStandardMaterial)) return;
    if (!material.map) {
      const color = material.color.getHex();
      if (color === 0x5f8f4a) material.map = grass;
      else if (color === 0x2f3036 || color === 0x3a3b42) material.map = asphalt;
      else if ([0xa8743a, 0x865337, 0xab784f, 0x956543, 0x5b3424].includes(color)) material.map = wood;
      else if (material.metalness >= 0.2) material.map = metal;
      else if (material.roughness >= 0.75 || material.flatShading) material.map = concrete;
      else material.map = paint;
      if (object.geometry.type === 'BoxGeometry') {
        const { width, height, depth } = object.geometry.parameters;
        tileBox(object.geometry, width, height, depth, material.map === asphalt ? 5 : 2);
      }
    }
    if (!material.normalMap) {
      material.normalMap = normalFor(material.map);
      material.normalScale.setScalar(material.transparent ? 0.08 : material.map === asphalt ? 0.38 : 0.65);
    }
  });
}

export function finish(
  id: string,
  mesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>,
  w: number,
  h: number,
  d: number,
) {
  let map: THREE.Texture;
  let scale = 2;
  if (id === 'lot') {
    map = asphalt;
    scale = 5;
  } else if (/^district-[6789]-(back|side|jamb|corner|sill|lintel|header)/.test(id)) {
    map = /^district-[79]-/.test(id) ? brick : concrete;
  } else if (/^district-.*-fit-/.test(id)) {
    map = id.startsWith('district-6-') ? tile : h <= 1 ? wood : paint;
  } else if (/^(shop-|rear-left|rear-right|rear-header|front-wall)/.test(id)) map = brick;
  else if (/^(west-wall|east-wall|interior-ceiling|window-ledge)/.test(id)) map = tile;
  else if (/^(table-|service-counter|counter-top|tree-trunk)/.test(id)) map = wood;
  else if (/^(booth-|seat-|sleeping-bag)/.test(id)) map = upholstery;
  else if (/^(town-fence-|bagging-table)/.test(id)) map = wood;
  else if (/^(sidewalk-|parking-curb)/.test(id)) map = concrete;
  else if (
    /^(fridge|fryer|grill|range|kitchen-island|specials-bench|trash-can|coffee-urn|tray|lamp-)/.test(id)
  ) {
    map = metal;
    mesh.material.metalness = 0.22;
    mesh.material.roughness = 0.4;
  } else return;
  tileBox(mesh.geometry, w, h, d, scale);
  mesh.material.map = map;
}

function tileBox(geometry: THREE.BoxGeometry, w: number, h: number, d: number, scale: number) {
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) {
    const axis = Math.floor(i / 8);
    uv.setXY(i, (uv.getX(i) * (axis === 0 ? d : w)) / scale, (uv.getY(i) * (axis === 1 ? d : h)) / scale);
  }
}
