import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Procedural trees, shrubs, flowers and lawn tufts. Everything is instanced, so the whole town's planting
// costs a handful of draw calls, and it sways in a shared wind.

export const wind = { value: 0 };
const coarse = matchMedia('(pointer:coarse)').matches;

const random = (() => {
  let seed = 9173;
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
})();
const between = (a: number, b: number) => a + (b - a) * random();

// A spray of leaves with a clear background, shared by every card.
function leafTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  for (let i = 0; i < 70; i++) {
    const a = random() * Math.PI * 2;
    const r = Math.sqrt(random()) * 100;
    ctx.save();
    ctx.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r);
    ctx.rotate(random() * Math.PI * 2);
    const shade = Math.round(between(175, 255));
    ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
    const long = between(19, 31);
    ctx.beginPath();
    ctx.moveTo(-long, 0);
    ctx.quadraticCurveTo(0, -long * 0.62, long, 0);
    ctx.quadraticCurveTo(0, long * 0.62, -long, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(70,70,70,0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-long, 0);
    ctx.lineTo(long * 0.8, 0);
    ctx.stroke();
    ctx.restore();
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

// Sway grows with height above the instance's base and differs between neighbours.
function swaying<T extends THREE.Material>(material: T, strength: number) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.wind = wind;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float wind;')
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 root = instanceMatrix[3].xyz;
          float phase = root.x * 0.37 + root.z * 0.53;
          float lift = max(position.y, 0.) * ${strength.toFixed(4)};
          transformed.x += (sin(wind * 1.3 + phase) + 0.4 * sin(wind * 3.1 + phase + position.z * 2.)) * lift;
          transformed.z += cos(wind * 1.1 + phase * 1.7 + position.x * 2.) * lift * 0.7;
        #endif`,
      );
  };
  material.customProgramCacheKey = () => 'sway' + strength;
  return material;
}

const paint = (geometry: THREE.BufferGeometry, shade: (p: THREE.Vector3) => THREE.Color) => {
  const position = geometry.attributes.position;
  const colors = new Float32Array(position.count * 3);
  const p = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) shade(p.fromBufferAttribute(position, i)).toArray(colors, i * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geometry;
};

// Normals point away from the crown centre, so a cloud of flat cards shades like one soft volume.
function puffNormals(geometry: THREE.BufferGeometry, centre: THREE.Vector3) {
  const position = geometry.attributes.position;
  const normals = geometry.attributes.normal;
  const n = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    n.fromBufferAttribute(position, i).sub(centre).normalize();
    n.y += 0.35;
    n.normalize();
    normals.setXYZ(i, n.x, n.y, n.z);
  }
}

type Puff = { at: [number, number, number]; r: number };

// Leaf cards over a set of overlapping puffs, plus a small dark core so no crown is see-through.
function crown(puffs: Puff[], cards: number, size: number, dark: number, light: number) {
  const leaves: THREE.BufferGeometry[] = [];
  const cores: THREE.BufferGeometry[] = [];
  const low = Math.min(...puffs.map((p) => p.at[1] - p.r));
  const high = Math.max(...puffs.map((p) => p.at[1] + p.r));
  const a = new THREE.Color(dark);
  const b = new THREE.Color(light);
  const color = new THREE.Color();
  const shade = (p: THREE.Vector3) =>
    color.copy(a).lerp(b, THREE.MathUtils.clamp((p.y - low) / (high - low), 0, 1) ** 1.3);
  const q = new THREE.Quaternion();
  const out = new THREE.Vector3();
  const forward = new THREE.Vector3(0, 0, 1);
  for (const { at, r } of puffs) {
    const centre = new THREE.Vector3(...at);
    for (let i = 0; i < cards; i++) {
      const y = 1 - (2 * (i + 0.5)) / cards;
      const turn = i * 2.39996 + random();
      const ring = Math.sqrt(1 - y * y);
      out.set(Math.cos(turn) * ring, y, Math.sin(turn) * ring);
      const card = new THREE.PlaneGeometry(size * between(0.8, 1.25), size * between(0.8, 1.25));
      q.setFromUnitVectors(forward, out);
      card.applyQuaternion(q);
      card.translate(
        centre.x + out.x * r * between(0.78, 1.05),
        centre.y + out.y * r * between(0.72, 0.95),
        centre.z + out.z * r * between(0.78, 1.05),
      );
      puffNormals(card, centre);
      leaves.push(paint(card, shade));
    }
    const core = new THREE.IcosahedronGeometry(r * 0.66, 1);
    core.translate(...at);
    cores.push(paint(core, (p) => shade(p).multiplyScalar(0.72)));
  }
  return { leaves: mergeGeometries(leaves), core: mergeGeometries(cores) };
}

function limb(from: THREE.Vector3, to: THREE.Vector3, r0: number, r1: number) {
  const along = to.clone().sub(from);
  const g = new THREE.CylinderGeometry(r1, r0, along.length(), 8, 1, true);
  g.translate(0, along.length() / 2, 0);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), along.normalize()));
  g.translate(from.x, from.y, from.z);
  return g;
}

// Unit trees are 5.4 m tall with the origin at the roots.
function broadleaf(variant: number) {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
  const puffs: Puff[] = [{ at: [0, 4.05, 0], r: 1.18 }];
  const wood = [limb(v(0, 0, 0), v(0.05, 0.3, 0), 0.42, 0.25), limb(v(0.05, 0.3, 0), v(-0.03, 3, 0), 0.25, 0.14)];
  const arms = 4 + (variant % 2);
  for (let i = 0; i < arms; i++) {
    const a = (i * Math.PI * 2) / arms + variant * 1.3;
    const reach = between(0.95, 1.3);
    const height = between(3.1, 3.9);
    puffs.push({ at: [Math.cos(a) * reach, height, Math.sin(a) * reach], r: between(0.72, 0.98) });
    wood.push(limb(v(0, between(1.7, 2.3), 0), v(Math.cos(a) * reach * 0.8, height - 0.2, Math.sin(a) * reach * 0.8), 0.13, 0.05));
  }
  puffs.push({ at: [between(-0.3, 0.3), 4.7, between(-0.3, 0.3)], r: 0.74 });
  const tints: [number, number][] = [
    [0x2c5a22, 0x9cc440],
    [0x1f5230, 0x6fae48],
    [0x6a5a14, 0xd8b83a],
  ];
  return { wood: mergeGeometries(wood), ...crown(puffs, coarse ? 30 : 48, 0.62, ...tints[variant]) };
}

// Ragged, drooping tiers with darker undersides.
function pine(variant: number) {
  const tiers: THREE.BufferGeometry[] = [];
  const dark = new THREE.Color(variant ? 0x183f33 : 0x1f4a26);
  const light = new THREE.Color(variant ? 0x4f9468 : 0x6b9a3c);
  const color = new THREE.Color();
  const count = 7;
  for (let t = 0; t < count; t++) {
    const k = t / (count - 1);
    const radius = THREE.MathUtils.lerp(1.55, 0.42, k);
    const height = THREE.MathUtils.lerp(1.2, 0.95, k);
    const g = new THREE.ConeGeometry(radius, height, 22, 3, true);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const down = 0.5 - p.getY(i) / height;
      const a = Math.atan2(p.getZ(i), p.getX(i));
      const tooth = 1 + down * (0.09 * Math.sin(a * 11 + t * 2) + 0.06 * Math.sin(a * 5 + t));
      p.setXYZ(i, p.getX(i) * tooth, p.getY(i) - down * down * 0.11 * (1 + Math.sin(a * 11 + t * 2)), p.getZ(i) * tooth);
    }
    g.computeVertexNormals();
    g.translate(0, 1.55 + t * 0.55, 0);
    paint(g, (point) => {
      const edge = Math.min(1, Math.hypot(point.x, point.z) / radius);
      return color.copy(dark).lerp(light, edge * edge * 0.75 + k * 0.25);
    });
    tiers.push(g);
  }
  // Needle sprays ring the hem of each tier and break up its outline.
  const needles: THREE.BufferGeometry[] = [];
  for (let t = 0; t < count; t++) {
    const k = t / (count - 1);
    const radius = THREE.MathUtils.lerp(1.55, 0.42, k);
    const height = THREE.MathUtils.lerp(1.2, 0.95, k);
    // Three rings per tier, from the hem up the slope, so the cone never reads as a flat surface.
    for (const [up, sprays] of [[0, 20 - k * 9], [0.3, 15 - k * 7], [0.58, 9 - k * 4]]) {
      const count = Math.round(sprays * (coarse ? 0.45 : 1));
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + t * 0.7 + up * 5;
        const size = (0.58 - k * 0.2) * between(0.85, 1.2);
        const card = new THREE.PlaneGeometry(size, size);
        card.rotateX(-1.0).rotateY(Math.PI / 2 - a);
        const y = 1.55 + t * 0.55 - height * (0.4 - up);
        const out = radius * (0.93 - up * 0.9);
        card.translate(Math.cos(a) * out, y, Math.sin(a) * out);
        puffNormals(card, new THREE.Vector3(0, y - 0.3, 0));
        needles.push(paint(card, () => color.copy(dark).lerp(light, between(0.25, 0.55) + k * 0.35 + up * 0.2)));
      }
    }
  }
  const trunk = limb(new THREE.Vector3(), new THREE.Vector3(0, 2.2, 0), 0.34, 0.16);
  return { wood: trunk, core: mergeGeometries(tiers), leaves: mergeGeometries(needles) };
}

const cellSize = 24;

function instanced(
  scene: THREE.Scene,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  matrices: THREE.Matrix4[],
  colors?: THREE.Color[],
  shadow = true,
) {
  // One mesh per map cell, so frustum culling can skip planting that is out of view.
  const cells = new Map<string, number[]>();
  matrices.forEach((m, i) => {
    const key = Math.floor(m.elements[12] / cellSize) + ',' + Math.floor(m.elements[14] / cellSize);
    const cell = cells.get(key);
    if (cell) cell.push(i);
    else cells.set(key, [i]);
  });
  for (const cell of cells.values()) {
    const mesh = new THREE.InstancedMesh(geometry, material, cell.length);
    cell.forEach((source, i) => {
      mesh.setMatrixAt(i, matrices[source]);
      if (colors) mesh.setColorAt(i, colors[source]);
    });
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    // Our own surfaces; textureScene must leave them alone.
    mesh.userData.catalog = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
  }
}

const compose = (x: number, y: number, z: number, sx: number, sy = sx, sz = sx, yaw = 0) =>
  new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw),
    new THREE.Vector3(sx, sy, sz),
  );

export class Planting {
  private trees = Array.from({ length: 5 }, () => [] as THREE.Matrix4[]);
  private bushes: THREE.Matrix4[] = [];
  private blooms: THREE.Matrix4[] = [];
  private bloomColors: THREE.Color[] = [];
  private tufts: THREE.Matrix4[] = [];
  private tuftColors: THREE.Color[] = [];

  tree(x: number, z: number, height: number, i: number) {
    // Variants 0-2 are broadleaf, 3-4 are pines.
    const kind = i % 2 ? 3 + (Math.floor(i / 2) % 2) : [0, 1, 0, 2][Math.floor(i / 2) % 4];
    this.trees[kind].push(compose(x, 0, z, height / 5.4, height / 5.4, height / 5.4, i * 2.1));
  }

  bush(x: number, z: number, radius: number, seed: number) {
    this.bushes.push(compose(x, 0, z, radius, radius * between(0.85, 1.05), radius, seed * 1.3));
    if (seed % 2 === 0) return;
    const tint = new THREE.Color([0xff6f5a, 0xffc93c, 0xfbf6ea, 0xd574d8][seed % 4]);
    for (let k = 0; k < 11; k++) {
      const a = seed + k * 2.4;
      const up = between(0.35, 0.95);
      const ring = Math.sqrt(1 - up * up) * radius * 1.02;
      this.blooms.push(compose(x + Math.cos(a) * ring, radius * 0.55 + up * radius * 0.82, z + Math.sin(a) * ring, between(0.05, 0.085)));
      this.bloomColors.push(tint);
    }
  }

  // Grass tufts with the odd daisy across a rectangle of lawn.
  lawn(x0: number, x1: number, z0: number, z1: number, density: number, clear: (x: number, z: number) => boolean) {
    const count = Math.round((x1 - x0) * (z1 - z0) * density * (coarse ? 0.6 : 1));
    for (let i = 0; i < count; i++) {
      const x = between(x0, x1);
      const z = between(z0, z1);
      if (!clear(x, z)) continue;
      this.tufts.push(compose(x, 0.02, z, between(0.7, 1.45), between(0.6, 1.5), between(0.7, 1.45), random() * 6.3));
      this.tuftColors.push(new THREE.Color().setHSL(between(0.22, 0.29), between(0.45, 0.62), between(0.3, 0.47)));
      if (i % 47 === 0) {
        this.blooms.push(compose(x, between(0.14, 0.24), z, between(0.035, 0.055)));
        this.bloomColors.push(new THREE.Color([0xfff6df, 0xffd23f, 0xff8fa8][i % 3]));
      }
    }
  }

  build(scene: THREE.Scene) {
    const map = leafTexture();
    const bark = new THREE.MeshStandardMaterial({ color: 0x6b4a34, roughness: 0.95 });
    const leaf = swaying(
      new THREE.MeshStandardMaterial({
        map,
        vertexColors: true,
        alphaTest: 0.45,
        side: THREE.DoubleSide,
        roughness: 0.8,
      }),
      0.011,
    );
    // Cards are lit from their puffed normal on both faces.
    const puffed = leaf.onBeforeCompile;
    leaf.onBeforeCompile = (shader, renderer) => {
      puffed.call(leaf, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize( vNormal );',
      );
    };
    const core = swaying(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }), 0.008);

    const builders = [() => broadleaf(0), () => broadleaf(1), () => broadleaf(2), () => pine(0), () => pine(1)];
    for (const [kind, matrices] of this.trees.entries()) {
      if (!matrices.length) continue;
      const tree = builders[kind]();
      instanced(scene, tree.wood, bark, matrices);
      instanced(scene, tree.core, core, matrices);
      // The solid core casts the shadow; drawing every card into it again costs far more than it shows.
      if (tree.leaves) instanced(scene, tree.leaves, leaf, matrices, undefined, false);
    }

    const bush = crown(
      [
        { at: [0, 0.55, 0], r: 0.72 },
        { at: [0.48, 0.4, 0.15], r: 0.5 },
        { at: [-0.42, 0.38, -0.22], r: 0.52 },
      ],
      coarse ? 32 : 40,
      0.42,
      0x28541f,
      0x82b63c,
    );
    instanced(scene, bush.core, core, this.bushes);
    instanced(scene, bush.leaves, leaf, this.bushes, undefined, false);

    instanced(
      scene,
      new THREE.IcosahedronGeometry(1, 0),
      new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true }),
      this.blooms,
      this.bloomColors,
      false,
    );

    // A tuft is five tapered, bent blades; normals point up so lawns shade evenly.
    const blades: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.PlaneGeometry(0.045, 0.19, 1, 2);
      const p = blade.attributes.position;
      for (let j = 0; j < p.count; j++) {
        const k = p.getY(j) / 0.19 + 0.5;
        p.setXYZ(j, p.getX(j) * (1 - k * 0.9), k * 0.19, k * k * 0.07);
        blade.attributes.normal.setXYZ(j, 0, 1, 0);
      }
      blade.rotateY(i * 1.6);
      blade.translate(Math.sin(i * 2.2) * 0.07, 0, Math.cos(i * 2.2) * 0.07);
      paint(blade, (point) => new THREE.Color().setScalar(0.62 + point.y * 3));
      blades.push(blade);
    }
    const grass = swaying(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: THREE.DoubleSide }), 0.11);
    const bent = grass.onBeforeCompile;
    grass.onBeforeCompile = (shader, renderer) => {
      bent.call(grass, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <normal_fragment_begin>',
        '#include <normal_fragment_begin>\nnormal = normalize( vNormal );',
      );
    };
    // Tiles let the camera skip tufts behind it.
    const tiles = new Map<string, number[]>();
    this.tufts.forEach((m, i) => {
      const key = `${Math.floor(m.elements[12] / 24)}/${Math.floor(m.elements[14] / 24)}`;
      let tile = tiles.get(key);
      if (!tile) tiles.set(key, (tile = []));
      tile.push(i);
    });
    const tuft = mergeGeometries(blades);
    for (const tile of tiles.values())
      instanced(scene, tuft, grass, tile.map((i) => this.tufts[i]), tile.map((i) => this.tuftColors[i]), false);
  }
}
