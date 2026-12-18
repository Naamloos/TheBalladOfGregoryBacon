import * as THREE from 'three';
import { routes, type Progress, type Stop } from './chapters';

// Keep each day's saved cursor valid across both branches.
export function fieldStop(p: Progress): Stop | undefined {
  const base = routes[p.chapter]?.[p.stop];
  if (!base) return;
  const v = p.votes;
  if (p.stop === 0) {
    switch (p.chapter) {
      case 5:
        if (v[1] === 1)
          return {
            name: 'Collect the spare print from Rita',
            x: 32,
            z: 40,
            action: 'use',
            clue: 'Rita slipped a carbon copy between two slices of toast.',
          };
        break;
      case 6:
        if (v[3] === 2)
          return {
            name: 'Lift the folding chair from the car park',
            x: 6,
            z: 24,
            action: 'use',
            clue: 'The public gallery is now in session. Take the chair to William.',
          };
        break;
      case 7:
        if (v[6] === 2)
          return {
            name: 'Collect the subsidiary payroll',
            x: -9,
            z: -23,
            action: 'use',
            clue: 'Every chair has its own employee number.',
          };
        break;
      case 8:
        if (v[7] === 2)
          return {
            name: 'Search the impound lot',
            x: 26,
            z: 27,
            action: 'crouch',
            clue: 'Douglas’s blanket is tagged as evidence. Take it to Rita.',
          };
        break;
      case 9:
        if (v[2] === 1)
          return {
            name: 'Align the negative with the bank seal',
            x: -23,
            z: -23,
            action: 'crouch',
            clue: 'The signature matches. The bank was built on rented ground.',
          };
        break;
      case 11:
        if (v[5] === 1)
          return {
            name: 'Read the private line in payroll',
            x: -32,
            z: 40,
            action: 'use',
            clue: 'The train conductor has been told to charge for breathing.',
          };
        break;
      case 12:
        if (v[10] === 2)
          return {
            name: 'Find the relocated ballot box',
            x: 40,
            z: 22,
            action: 'use',
            clue: 'The campaign office has agreed to count its own votes.',
          };
        break;
      case 13:
        if (v[9] === 1)
          return {
            name: 'Collect the tenants’ spare key',
            x: 0,
            z: 39,
            action: 'use',
            clue: 'The key opens the station gate. Someone has left a sandwich on the bench.',
          };
        break;
    }
  }
  if (p.chapter === 5 && p.stop === 1 && v[4] === 2)
    return {
      name: 'Break the second camera seal',
      x: -34.5,
      z: 23.4,
      action: 'right',
      clue: 'Your commission paid for a second camera.',
    };
  return base;
}

export class Fieldwork {
  private chair = new THREE.Group();
  private parcel = new THREE.Group();
  private carrying?: THREE.Group;
  private elapsed = 0;
  private origin = new THREE.Vector3();
  private observing = false;
  private position = new THREE.Vector3();
  reading = 0;

  constructor(scene: THREE.Scene) {
    const block = (
      parent: THREE.Group,
      color: number,
      w: number,
      h: number,
      d: number,
      x: number,
      y: number,
      z: number,
    ) => {
      const part = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }));
      part.position.set(x, y, z);
      parent.add(part);
    };
    for (const x of [-0.24, 0.24])
      for (const z of [-0.24, 0.24]) block(this.chair, 0x523626, 0.06, 0.55, 0.06, x, 0.275, z);
    block(this.chair, 0xb03b2b, 0.58, 0.1, 0.58, 0, 0.56, 0);
    block(this.chair, 0x783c28, 0.58, 0.54, 0.07, 0, 0.85, -0.26);
    block(this.parcel, 0xc79462, 0.54, 0.36, 0.4, 0, 0.18, 0);
    block(this.parcel, 0xffddaa, 0.09, 0.37, 0.41, 0, 0.18, 0);
    block(this.parcel, 0xfff8db, 0.19, 0.12, 0.02, 0.15, 0.23, 0.201);
    scene.add(this.chair, this.parcel);
  }
  get transporting() {
    return !!this.carrying;
  }
  hide() {
    this.chair.visible = false;
    this.parcel.visible = false;
  }
  refresh(p: Progress, stop?: Stop) {
    const outside = p.stage === 1 && p.room < 0;
    this.chair.visible = outside && p.chapter === 6;
    this.parcel.visible = outside && (stop?.action === 'jump' || p.chapter === 8);
    this.carrying = undefined;
    if (this.chair.visible) {
      if (stop) this.chair.position.set(stop.x, 0.1, stop.z);
      else this.carrying = this.chair;
    }
    if (this.parcel.visible && p.chapter === 8) {
      if (stop) this.parcel.position.set(stop.x, 0.1, stop.z);
      else this.carrying = this.parcel;
    }
    this.resetReading();
  }
  steady() {
    if (!this.observing) {
      this.observing = true;
      this.origin.copy(this.position);
    }
    return this.reading >= 1;
  }
  resetReading() {
    this.reading = 0;
    this.observing = false;
  }
  tick(dt: number, camera: THREE.Camera, stop: Stop | undefined, marker: THREE.Object3D) {
    this.elapsed += dt;
    this.position.copy(camera.position);
    if (this.observing) {
      if (Math.hypot(this.origin.x - this.position.x, this.origin.z - this.position.z) > 0.22)
        this.resetReading();
      else this.reading = Math.min(1, this.reading + dt / 2);
    }
    if (stop?.action === 'jump') {
      marker.position.x = stop.x + Math.sin(this.elapsed * 1.25) * 4;
      this.parcel.position.copy(marker.position).y -= 0.7;
      this.parcel.rotation.y = this.elapsed;
    }
    if (this.carrying) {
      const prop = this.carrying;
      prop.position
        .set(0.66, -0.83 + Math.sin(this.elapsed * 3) * 0.035, -1.55)
        .applyQuaternion(camera.quaternion)
        .add(camera.position);
      prop.rotation.set(0, this.elapsed * 0.8, 0.08 * Math.sin(this.elapsed * 2));
    }
  }
}
