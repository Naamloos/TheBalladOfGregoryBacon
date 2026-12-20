import * as THREE from 'three';
import { plan } from './layout';
import { ingredients, recipe, dishes, missingParts } from './menu';
import type { Prop } from './main';

// Cooking time in seconds. The Overclocked grills upgrade (Bait & Bytes) shortens it.
export const grillTuning = { cookTime: 1.6 };
export function place(item: Prop) {
  const body = item.body!;
  body.setEnabled(true);
  body.setTranslation(item.home, true);
  body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
  body.setLinvel({ x: 0, y: 0, z: 0 }, true);
  body.setAngvel({ x: 0, y: 0, z: 0 }, true);
  item.mesh.position.copy(item.home);
  item.mesh.visible = true;
}
export function hide(item: Prop) {
  item.body!.setEnabled(false);
  item.mesh.visible = false;
}
export function names(parts: string[]) {
  const counts = new Map<string, number>();
  for (const id of parts) counts.set(id, (counts.get(id) ?? 0) + 1);
  return [...counts].map(([id, n]) => (n > 1 ? n + '× ' : '') + ingredients[id]).join(' + ');
}

export class Grill {
  private readonly reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  readonly parts: string[] = [];
  readonly staged = new THREE.Group();
  readonly steam = new THREE.Group();
  readonly food: THREE.Sprite;
  readonly target: THREE.Vector3;
  readonly id: string;
  readonly meal: Prop;
  readonly label: string;
  ready = false;
  remaining = 0;

  constructor(
    scene: THREE.Scene,
    byId: Map<string, Prop>,
    readonly maps: THREE.Texture[],
    i: number,
  ) {
    const base = plan.grills[i];
    this.label = 'Grill ' + (i + 1);
    this.id = base.id;
    this.meal = byId.get(base.meal)!;
    this.target = new THREE.Vector3(base.x, 1.24, base.z);
    this.food = new THREE.Sprite(new THREE.SpriteMaterial({ map: maps[0], alphaTest: 0.12 }));
    this.food.scale.set(0.52, 0.52, 1);
    this.staged.position.copy(this.target);
    this.steam.position.copy(this.target);
    const puff = new THREE.SphereGeometry(0.09, 6, 5);
    for (let n = 0; n < 10; n++)
      this.steam.add(
        new THREE.Mesh(
          puff,
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.35, depthWrite: false }),
        ),
      );
    scene.add(this.food, this.staged, this.steam);
    this.clear();
  }
  get status() {
    if (this.ready) return this.meal.name;
    if (this.remaining) return 'Cooking';

    return this.parts.length ? 'Prep' : 'Empty';
  }
  fits(items: string[]) {
    return !missingParts(items, this.parts).length;
  }
  clear() {
    this.parts.length = 0;
    this.staged.clear();
    this.steam.visible = this.food.visible = this.ready = false;
    this.remaining = 0;
    hide(this.meal);
  }
  add(item: Prop) {
    const piece = item.mesh.clone();
    piece.visible = true;
    piece.rotation.set(0, 0, 0);
    piece.scale.multiplyScalar(0.72);
    piece.position.set(0, 0, 0);
    piece.userData.base = -0.196 - new THREE.Box3().setFromObject(piece).min.y;
    piece.userData.settle = 0;
    piece.userData.size = piece.scale.clone();
    this.staged.add(piece);
    this.parts.push(item.id);
    this.arrange();
  }
  private arrange() {
    this.staged.children.forEach((piece, i) => {
      piece.position.set(
        ((i % 4) - 1.5) * 0.62,
        piece.userData.base + Math.floor(i / 8) * 0.42,
        Math.floor((i % 8) / 4) * 0.64 - 0.32,
      );
    });
    this.staged.updateMatrixWorld(true);
  }
  remove(index: number) {
    this.staged.remove(this.staged.children[index]);
    this.parts.splice(index, 1);
    this.arrange();
  }
  cook() {
    this.remaining = grillTuning.cookTime;
    this.steam.visible = true;
  }
  finish() {
    this.remaining = 0;
    this.staged.clear();
    this.steam.visible = false;
    const index = recipe(this.parts);
    this.meal.name = dishes[index];
    this.food.material.map = this.maps[index];
    this.ready = true;
    place(this.meal);
  }
  tick(dt: number, clock: number) {
    for (const [i, piece] of this.staged.children.entries()) {
      if (piece.userData.settle >= 1) continue;
      const t = this.reduceMotion.matches ? 1 : Math.min(1, piece.userData.settle + dt / 0.34);
      piece.userData.settle = t;
      const squash = Math.cos(t * Math.PI * 4) * (1 - t) * 0.17;
      piece.scale.copy(piece.userData.size);
      piece.scale.y *= 1 - squash;
      piece.scale.x *= 1 + squash;
      piece.position.y = piece.userData.base + Math.floor(i / 8) * 0.42 +
        Math.abs(Math.sin(t * Math.PI * 2)) * (1 - t) * 0.19;
    }
    let changed = false;
    if (this.remaining > 0) {
      this.remaining = Math.max(0, this.remaining - dt);
      this.steam.children.forEach((p, i) => {
        const t = (clock * 1.35 + i * 0.27) % 1;
        p.position.set(-1.04 + i * 0.23, t * 0.97, 0.31 * Math.sin(i * 12 + clock));
        p.scale.setScalar(0.4 + t);
        (p as THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>).material.opacity = (1 - t) * 0.48;
      });
      if (!this.remaining) {
        this.finish();
        changed = true;
      }
    }
    this.meal.mesh.visible = false;
    this.food.visible = this.ready;
    if (this.ready) this.food.position.copy(this.meal.mesh.position);
    return changed;
  }
}
