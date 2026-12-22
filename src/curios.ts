import * as THREE from 'three';
import { curios, type Curio } from './curioList';
import { playMechanical } from './ambience';
import { newProgress, type Progress } from './chapters';
import type { Box } from './district';
import type { Shift } from './shift';
import type { Model } from './curioModels';

type Live = {
  spec: Curio;
  model: Model;
  mesh: THREE.Mesh;
  collider?: { setEnabled(on: boolean): void };
  // Seconds left in the current reaction.
  age: number;
  uses: number;
  paidDay: number;
  available: boolean;
  rest: { x: number; y: number; z: number; ry: number; scale: number };
};

// Places every curio, then runs their hints, reactions, progression and distance culling.
export function createCurios(
  scene: THREE.Scene,
  box: Box,
  say: (line: string) => void,
  collider: (mesh: THREE.Mesh) => { setEnabled(on: boolean): void } | undefined,
) {
  const live = new Map<string, Live>();
  for (const spec of curios) {
    const [x, y, z] = spec.at;
    const [w, h, d] = spec.size;
    const sideways = Math.abs(Math.sin(spec.yaw)) > 0.5;
    const mesh = box(spec.id, spec.name, x, y + spec.lift, z, sideways ? d : w, h, sideways ? w : d, 0);
    mesh.material.visible = false;
    const model = spec.build();
    model.group.position.set(x, y, z);
    model.group.rotation.y += spec.yaw;
    model.group.traverse((part) => (part.userData.catalog = true));
    scene.add(model.group);
    const part = model.part ?? model.group;
    live.set(spec.id, {
      spec, model, mesh, collider: collider(mesh), age: 0, uses: 0, paidDay: -1, available: true,
      rest: { x: part.position.x, y: part.position.y, z: part.position.z, ry: part.rotation.y, scale: part.scale.y },
    });
  }

  let signature = '';
  // Progression decides which objects exist. Endless passes nothing and gets the plain town.
  function refresh(progress?: Progress) {
    const p = progress ?? newProgress();
    const next = p.chapter + '/' + p.votes.join('') + '/' + p.purchases.map(Number).join('');
    if (next === signature) return;
    signature = next;
    for (const item of live.values()) {
      item.available = item.spec.when?.(p) ?? true;
      item.collider?.setEnabled(item.available);
    }
  }

  function use(id: string, shift: Shift) {
    const item = live.get(id);
    if (!item?.available) return false;
    const { spec } = item;
    const line = spec.lines[item.uses++ % spec.lines.length];
    item.age = 0.7;
    playMechanical(spec.sound ?? 'clunk');
    if (spec.fee) {
      shift.personal += spec.fee;
      say(line + '  (−$' + spec.fee + ')');
    } else say(line);
    return true;
  }

  function animate(item: Live, dt: number) {
    if (item.age <= 0) return;
    item.age = Math.max(0, item.age - dt);
    const part = item.model.part ?? item.model.group;
    const { rest, spec } = item;
    const t = 1 - item.age / 0.7;
    const swell = Math.sin(t * Math.PI);
    if (spec.react === 'spin') part.rotation.y = rest.ry + t * Math.PI * 4;
    else if (spec.react === 'turn') part.rotation.y = rest.ry + swell * 1.3;
    else if (spec.react === 'door') part.rotation.y = rest.ry - swell * 1.7;
    else if (spec.react === 'hop') part.position.y = rest.y + Math.abs(Math.sin(t * Math.PI * 3)) * 0.13 * (1 - t);
    else if (spec.react === 'squash') part.scale.y = rest.scale * (1 - Math.sin(t * Math.PI * 3) * 0.3 * (1 - t));
    else if (spec.react === 'drop') part.position.y = rest.y - swell * (part.position.z === 0 && rest.y > 0.4 ? 0.12 : -0.08);
    else part.position.x = rest.x + Math.sin(t * Math.PI * 9) * 0.025 * (1 - t);
    if (!item.age) {
      part.position.set(rest.x, rest.y, rest.z);
      part.rotation.y = rest.ry;
      part.scale.y = rest.scale;
    }
  }

  function tick(dt: number, viewer: THREE.Vector3) {
    for (const item of live.values()) {
      const at = item.model.group.position;
      const near = Math.hypot(at.x - viewer.x, at.z - viewer.z) < 34 && Math.abs(at.y - viewer.y) < 9;
      item.model.group.visible = item.available && near;
      animate(item, dt);
    }
  }

  refresh();
  return {
    has: (id: string) => live.has(id),
    hint: (id: string) => {
      const item = live.get(id);
      return item?.available ? item.spec.hint + (item.spec.fee ? ' ($' + item.spec.fee + ')' : '') : '';
    },
    use,
    refresh,
    tick,
  };
}
