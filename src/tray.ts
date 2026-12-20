import * as THREE from 'three';
import type { Prop } from './main';
import type { Grill } from './grills';
import { hide, place, names } from './grills';
import { playMechanical } from './ambience';

export class Tray {
  readonly parts: string[] = [];
  private readonly contents = new THREE.Group();
  constructor(prop: Prop, private stock: Map<string, number>, private props: Map<string, Prop>) {
    prop.mesh.add(this.contents);
  }
  get label() {
    return this.parts.length ? names(this.parts) : 'Use on ingredients';
  }
  // Stock is charged on pickup. Moving the batch to a grill never charges it again.
  collect(item: Prop) {
    const count = this.stock.get(item.id);
    if (!count || this.parts.length >= 3) return false;
    this.stock.set(item.id, count - 1);
    if (count === 1) hide(item);
    else place(item);
    this.parts.push(item.id);
    this.draw();
    playMechanical('pop');
    return true;
  }
  unload(grill?: Grill) {
    for (const id of this.parts) {
      const item = this.props.get(id)!;
      if (grill) grill.add(item);
      else {
        this.stock.set(id, this.stock.get(id)! + 1);
        place(item);
      }
    }
    this.restore([]);
    playMechanical('pop');
  }
  restore(parts: string[]) {
    this.parts.splice(0, this.parts.length, ...parts);
    this.draw();
  }
  private draw() {
    this.contents.clear();
    this.parts.forEach((id, i) => {
      const piece = this.props.get(id)!.mesh.clone();
      piece.visible = true;
      piece.rotation.set(0, 0, 0);
      piece.position.set(0, 0, 0);
      const bounds = new THREE.Box3().setFromObject(piece);
      const size = bounds.getSize(new THREE.Vector3());
      const scale = 0.21 / Math.max(size.x, size.z);
      piece.scale.multiplyScalar(scale);
      piece.position.set((i - (this.parts.length - 1) / 2) * 0.22, 0.046 - bounds.min.y * scale, 0);
      this.contents.add(piece);
    });
  }
}
