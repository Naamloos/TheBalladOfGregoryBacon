import * as THREE from 'three';
import { quadrants } from './menu';

// Clean procedural placeholder cutouts for characters awaiting final art.
// Produces both a Three.js texture (for 3D camera-facing sprites) and a PNG data URL
// (for the Cast page and Career conversation panels).

export type PlaceholderSpec = {
  id: string;
  name: string;
  role: string;
  accent: string;
  coat: string;
  badge: string;
  hat: 'toque' | 'visor' | 'bucket' | 'headband';
};

const cache = new Map<string, { canvas: HTMLCanvasElement; url?: string; texture?: THREE.CanvasTexture }>();

function drawPlaceholder(spec: PlaceholderSpec): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const outline = '#181416';
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Standee cardboard backing card (clean cutout silhouette with transparent exterior).
  const roundRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  };

  // Subtle shadow base under feet.
  ctx.fillStyle = 'rgba(24, 20, 22, 0.22)';
  ctx.beginPath();
  ctx.ellipse(256, 738, 138, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs / trousers.
  ctx.fillStyle = '#2c3038';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 10;
  roundRect(184, 520, 58, 210, 22);
  ctx.fill();
  ctx.stroke();
  roundRect(270, 520, 58, 210, 22);
  ctx.fill();
  ctx.stroke();

  // Shoes.
  ctx.fillStyle = '#18161a';
  roundRect(164, 694, 88, 42, 18);
  ctx.fill();
  ctx.stroke();
  roundRect(262, 694, 88, 42, 18);
  ctx.fill();
  ctx.stroke();

  // Torso / shop uniform coat.
  ctx.fillStyle = spec.coat;
  roundRect(132, 300, 248, 248, 56);
  ctx.fill();
  ctx.stroke();

  // Apron / lapel accent stripe.
  ctx.fillStyle = spec.accent;
  roundRect(184, 344, 144, 194, 24);
  ctx.fill();
  ctx.stroke();

  // Arms.
  ctx.fillStyle = spec.coat;
  roundRect(78, 326, 62, 168, 28);
  ctx.fill();
  ctx.stroke();
  roundRect(372, 326, 62, 168, 28);
  ctx.fill();
  ctx.stroke();

  // Hands.
  ctx.fillStyle = '#f3dcc2';
  ctx.beginPath();
  ctx.arc(109, 496, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(403, 496, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Head.
  ctx.fillStyle = '#f3dcc2';
  ctx.beginPath();
  ctx.arc(256, 214, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Deadpan eyes & expression.
  ctx.fillStyle = outline;
  ctx.beginPath();
  ctx.arc(224, 210, 10, 0, Math.PI * 2);
  ctx.arc(288, 210, 10, 0, Math.PI * 2);
  ctx.fill();
  // Flat deadpan eyebrows.
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(202, 188);
  ctx.lineTo(244, 192);
  ctx.moveTo(268, 192);
  ctx.lineTo(310, 188);
  ctx.stroke();
  // Serious straight mouth.
  ctx.beginPath();
  ctx.moveTo(226, 254);
  ctx.lineTo(286, 254);
  ctx.stroke();

  // Role headwear silhouette.
  ctx.lineWidth = 10;
  if (spec.hat === 'toque') {
    ctx.fillStyle = '#fff9ee';
    ctx.beginPath();
    ctx.arc(216, 98, 44, 0, Math.PI * 2);
    ctx.arc(256, 80, 50, 0, Math.PI * 2);
    ctx.arc(296, 98, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    roundRect(184, 108, 144, 46, 12);
    ctx.fill();
    ctx.stroke();
  } else if (spec.hat === 'visor') {
    ctx.fillStyle = '#1f6b47';
    roundRect(156, 126, 200, 34, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#2da86c';
    roundRect(172, 146, 168, 24, 10);
    ctx.fill();
    ctx.stroke();
    // Glasses on banker.
    ctx.strokeStyle = outline;
    ctx.lineWidth = 6;
    ctx.strokeRect(198, 196, 46, 30);
    ctx.strokeRect(268, 196, 46, 30);
    ctx.beginPath();
    ctx.moveTo(244, 210);
    ctx.lineTo(268, 210);
    ctx.stroke();
  } else if (spec.hat === 'bucket') {
    ctx.fillStyle = '#335b8a';
    roundRect(142, 134, 228, 26, 12);
    ctx.fill();
    ctx.stroke();
    roundRect(178, 86, 156, 56, 18);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#5c4b8a';
    roundRect(166, 132, 180, 30, 14);
    ctx.fill();
    ctx.stroke();
  }

  // Chest badge / role emblem.
  ctx.fillStyle = '#fff3d4';
  ctx.strokeStyle = outline;
  ctx.lineWidth = 7;
  roundRect(156, 372, 200, 114, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = outline;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 46px sans-serif';
  ctx.fillText(spec.badge, 256, 412, 180);
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#5a3d2b';
  ctx.fillText(spec.role.toUpperCase(), 256, 458, 180);

  // Name & placeholder banner across the lower front.
  ctx.fillStyle = '#181416';
  roundRect(96, 568, 320, 96, 18);
  ctx.fill();
  ctx.strokeStyle = '#ffd15c';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.fillStyle = '#fff5d8';
  ctx.font = "bold 32px 'Luckiest Guy', Impact, sans-serif";
  ctx.fillText(spec.name.toUpperCase(), 256, 604, 292);
  ctx.fillStyle = '#ffd15c';
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PLACEHOLDER ART', 256, 642, 292);

  return canvas;
}

function getEntry(spec: PlaceholderSpec) {
  let entry = cache.get(spec.id);
  if (!entry) {
    entry = { canvas: drawPlaceholder(spec) };
    cache.set(spec.id, entry);
  }
  return entry;
}

export function placeholderTexture(spec: PlaceholderSpec): THREE.CanvasTexture {
  const entry = getEntry(spec);
  if (!entry.texture) {
    const tex = new THREE.CanvasTexture(entry.canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    entry.texture = tex;
  }
  return entry.texture;
}

export function placeholderDataUrl(spec: PlaceholderSpec): string {
  const entry = getEntry(spec);
  if (!entry.url) entry.url = entry.canvas.toDataURL('image/png');
  return entry.url;
}

// Placeholder wall posters awaiting artwork from an image generator.
// Each poster has a stable ID so generated PNGs can swap in without changing placement or annotations.
export type PosterSpec = {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  bg: string;
  accent: string;
  ink: string;
  line: string;
};

export const wallPosters: Record<string, PosterSpec> = {
  'poster-kitchen-safety': {
    id: 'poster-kitchen-safety',
    name: 'Kitchen safety poster',
    title: 'WASH HANDS',
    subtitle: 'EMPLOYEES MUST RINSE (AT LEAST ONCE PER QUARTER)',
    bg: '#f4e8c8',
    accent: '#c93632',
    ink: '#182433',
    line: 'Kitchen poster: "Employees must wash hands, or at least gesture politely toward the sink."',
  },
  'poster-slop-pyramid': {
    id: 'poster-slop-pyramid',
    name: 'Slop Food Pyramid poster',
    title: 'FOOD PYRAMID',
    subtitle: 'BASE: PICKLES · MIDDLE: SPONGES · APEX: CAR BATTERY',
    bg: '#e5f0e2',
    accent: '#287a78',
    ink: '#17232c',
    line: 'Nutritional chart approved by Gregory Bacon’s nephew. Car batteries count as iron.',
  },
  'poster-combo-promo': {
    id: 'poster-combo-promo',
    name: 'Battery Combo poster',
    title: 'VALUE COMBO',
    subtitle: 'NOW WITH 12 VOLTS OF LEGALLY DISTINCT FLAVOUR',
    bg: '#1c2b3d',
    accent: '#ffcf46',
    ink: '#fff5d8',
    line: 'Promotional poster: "Upgrade any slop to a Combo for $4 and a firmer nod."',
  },
  'poster-gregory-motivate': {
    id: 'poster-gregory-motivate',
    name: 'Motivational poster',
    title: 'HANG IN THERE',
    subtitle: 'YOUR SLEEPING BAG IS A BENEFIT, NOT A CRY FOR HELP',
    bg: '#f7dec0',
    accent: '#9c2d27',
    ink: '#1c181a',
    line: 'Corporate motivational poster signed "G. Bacon — Sent from Yacht #4."',
  },
  'poster-health-grade': {
    id: 'poster-health-grade',
    name: 'Health inspection poster',
    title: 'GRADE: PENDING',
    subtitle: 'INSPECTED BY A SALMON IN GOOD STANDING',
    bg: '#e6f3f2',
    accent: '#236b73',
    ink: '#13242b',
    line: 'Municipal sanitation notice. Someone crossed out "B" and wrote "ENTHUSIASTIC" in pencil.',
  },
  'poster-shop-loaf': {
    id: 'poster-shop-loaf',
    name: 'The Loaf heritage poster',
    title: 'MOTHER NO. 4',
    subtitle: 'FERMENTING WITH QUIET RESENTMENT SINCE 1987',
    bg: '#f2e0c2',
    accent: '#a83c2b',
    ink: '#2a1c16',
    line: 'Bakery poster honouring Mother #4, legally listed as co-owner of The Loaf.',
  },
  'poster-shop-bank': {
    id: 'poster-shop-bank',
    name: 'Gravy Bank rates poster',
    title: 'GRAVY BONDS',
    subtitle: '4.2% APY PAID IN THICKENED MUNICIPAL RESERVE',
    bg: '#dfeadd',
    accent: '#1f5e46',
    ink: '#162620',
    line: 'Banking poster: "Ask Millicent about our high-yield brown gravy certificates."',
  },
  'poster-shop-bytes': {
    id: 'poster-shop-bytes',
    name: 'Bait & Bytes promo poster',
    title: '64KB + WORMS',
    subtitle: 'FREE FLOPPY DISK WITH EVERY DOZEN NIGHTCRAWLERS',
    bg: '#dce6f5',
    accent: '#28569c',
    ink: '#162133',
    line: 'Shop poster: "Do not insert nightcrawlers into Drive A. Again."',
  },
  'poster-shop-suds': {
    id: 'poster-shop-suds',
    name: 'Suds laundry rules poster',
    title: 'SORT YOUR LOAD',
    subtitle: 'SEPARATE LIGHTS, DARKS AND AUTOMOTIVE BATTERIES',
    bg: '#e6e4f5',
    accent: '#59458f',
    ink: '#1b182c',
    line: 'Laundromat poster. Rule #4 simply reads: "Sidney, please return the red sock."',
  },
};

const posterOrder = [
  'poster-kitchen-safety',
  'poster-slop-pyramid',
  'poster-combo-promo',
  'poster-gregory-motivate',
  'poster-health-grade',
  'poster-shop-loaf',
  'poster-shop-bank',
  'poster-shop-bytes',
  'poster-shop-suds',
];

let posterTiles: THREE.Texture[] | null = null;

// Slices the 3x3 wall poster sheet (/posters.png, 546x1024, ~0.533 cell aspect) in reading order.
export function placeholderPosterTexture(spec: PosterSpec): THREE.Texture {
  if (!posterTiles) posterTiles = quadrants('posters', 3, 3);
  const index = posterOrder.indexOf(spec.id);
  return posterTiles[index >= 0 ? index : 0];
}
