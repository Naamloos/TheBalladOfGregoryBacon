import { places } from './chapters';
import { plan } from './layout';
import { payphoneSpot } from './world';

// Top-down plan of the town in world units. North (up) is -Z and east (right) is +X.
const west = -50;
const north = -38;
const size = 100;

// Footprint centre of an addressed building. `places` holds the visitor's spot outside the door.
export function placeCentre(i: number) {
  const d = places[i];
  if (i < plan.houses.length) return { x: d.x, z: plan.houses[i].z, w: 9, d: 8, door: -1 };
  if (i === 5) return { x: d.x, z: -29, w: 12, d: 7, door: 1 };
  // Mercy General and Union Print face the back road; the tower and flat face Main Street.
  if (i < 8) return { x: d.x, z: 1, w: 11, d: 8, door: -1 };
  return { x: d.x, z: 13, w: 11, d: 8, door: 1 };
}

// Position on the map as CSS percentages, clamped so distant objectives stay visible.
export function mapPosition(x: number, z: number) {
  const percent = (n: number) => Math.min(97, Math.max(3, (n / size) * 100)) + '%';
  return { left: percent(x - west), top: percent(z - north) };
}

const rect = (x0: number, x1: number, z0: number, z1: number, fill: string, extra = '') =>
  `<rect x="${x0}" y="${z0}" width="${x1 - x0}" height="${z1 - z0}" fill="${fill}" ${extra}/>`;
const label = (text: string, x: number, z: number, size = 2.4, fill = '#231815') =>
  `<text x="${x}" y="${z}" font-size="${size}" fill="${fill}" text-anchor="middle" font-weight="800">${text}</text>`;
const building = (x: number, z: number, w: number, d: number, fill: string, door: number) =>
  rect(x - w / 2, x + w / 2, z - d / 2, z + d / 2, fill, 'stroke="#231815" stroke-width="0.5"') +
  rect(x - 1, x + 1, z + (door * d) / 2 - 0.5, z + (door * d) / 2 + 0.5, '#231815');

export function townMap() {
  const paving = '#d9d2c0';
  const asphalt = '#55565e';
  let svg = rect(west, west + size, north, north + size, '#b9d6a0');
  // Sidewalks, then the two streets and the drive-through lane that joins them.
  for (const [z0, z1] of [
    [-24.5, -11.5],
    [28.5, 41.5],
  ])
    svg += rect(west, west + size, z0, z1, paving);
  svg += rect(west, west + size, -22, -14, asphalt) + rect(west, west + size, 31, 39, asphalt);
  svg += rect(11.2, 14.1, -14, 31, asphalt);
  for (const z of [-18, 35])
    svg += `<path d="M${west} ${z}H${west + size}" stroke="#f4d35e" stroke-width="0.4" stroke-dasharray="3 2"/>`;
  // Parking lot and its driveway, front walk and back path.
  svg += rect(-10.6, 10.2, 19.3, 28.3, asphalt) + rect(-9, -3, 28.3, 31, asphalt);
  for (const stall of plan.stalls)
    svg += `<path d="M${stall.x - 1.5} 20v5" stroke="#fff" stroke-width="0.25"/>`;
  svg += rect(-11.2, 11.2, 17.2, 19.3, paving) + rect(-3, 3, -11.4, -1.2, paving);
  // The viaduct along the western edge.
  svg += rect(-50, -46.3, north, north + size, '#8f8a7c', 'opacity="0.85"');
  svg += `<path d="M-48.2 ${north}V${north + size}" stroke="#231815" stroke-width="1.2" stroke-dasharray="0.4 1"/>`;

  svg += building(0, 8, plan.wall * 2, plan.front - plan.rear, '#e5705c', 1);
  svg += label('SLOPPERIA', 0, 9, 3, '#fff6e0');
  for (const [name, x] of [
    ['LOAF', -9],
    ['BAIT', 9],
    ['SUDS', 23],
  ] as const)
    svg += building(x, -29, 12, 7, '#f3e3bd', 1) + label(name, x, -28);
  places.forEach((place, i) => {
    const c = placeCentre(i);
    svg += building(c.x, c.z, c.w, c.d, '#' + place.color.toString(16).padStart(6, '0'), c.door);
  });
  svg += rect(-37, -25, 24, 25.2, '#231815') + label('BILLBOARD', -31, 22.8, 2);
  svg += `<circle cx="${payphoneSpot.x}" cy="${payphoneSpot.z}" r="1" fill="#2a6fd6"/>`;
  svg += label('PHONE', payphoneSpot.x - 4.5, payphoneSpot.z + 0.8, 2);
  svg +=
    label('BACK ROAD', -34, -17, 2.2, '#fff6e0') + label('MAIN STREET', -34, 36, 2.2, '#fff6e0');
  svg += label('DRIVE-THRU', 0, 0, 2, '#231815').replace(
    'x="0" y="0"',
    'transform="translate(16.6 8) rotate(-90)"',
  );

  const map = document.createElement('div');
  map.className = 'town-map';
  map.innerHTML = `<svg viewBox="${west} ${north} ${size} ${size}" role="img" aria-label="Town map">${svg}</svg>`;
  return map;
}
