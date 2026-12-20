import * as THREE from 'three';
import type { Shift } from './shift';
import type { Prop } from './main';
import type { Ticket } from './customers';
import { playMechanical } from './ambience';

function lettering(width: number, height: number) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d')!;
  pen.textAlign = 'center';
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return { pen, map };
}

export function serviceFeedback(scene: THREE.Group, props: Map<string, Prop>, shift: Shift) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const board = lettering(640, 288);
  const plaque = new THREE.Mesh(props.get('daily-board')!.mesh.geometry,
    new THREE.MeshBasicMaterial({ map: board.map }));
  plaque.position.copy(props.get('daily-board')!.home);
  scene.add(plaque);
  let lastAward = '';
  function updateBoard() {
    if (shift.award === lastAward) return;
    lastAward = shift.award;
    const c = board.pen;
    c.fillStyle = '#57241e';
    c.fillRect(0, 0, 640, 288);
    c.strokeStyle = c.fillStyle = '#ffd569';
    c.lineWidth = 6;
    c.strokeRect(12, 12, 616, 264);
    c.font = '36px "Luckiest Guy", sans-serif';
    c.fillText('EMPLOYEE OF THE DAY', 320, 69);
    c.font = '84px "Luckiest Guy", sans-serif';
    c.fillStyle = '#fff6db';
    c.fillText('★ YOU ★', 320, 166);
    c.font = 'bold 34px sans-serif';
    c.fillText(lastAward, 320, 235, 572);
    board.map.needsUpdate = true;
  }
  const note = lettering(192, 96);
  note.pen.fillStyle = '#a4ef93';
  note.pen.fillRect(0, 0, 192, 96);
  note.pen.strokeStyle = note.pen.fillStyle = '#165439';
  note.pen.lineWidth = 5;
  note.pen.strokeRect(7, 7, 178, 82);
  note.pen.font = 'bold 70px serif';
  note.pen.fillText('$', 96, 71);
  const paper = new THREE.PlaneGeometry(0.27, 0.135);
  const ink = new THREE.MeshBasicMaterial({ map: note.map, side: THREE.DoubleSide });
  const bills = Array.from({ length: 5 }, () => new THREE.Mesh(paper, ink));
  for (const bill of bills) bill.visible = false;
  scene.add(...bills);
  const origin = new THREE.Vector3();
  let elapsed = Infinity;
  const rings = Array.from({ length: 3 }, () => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.024, 6, 32),
      new THREE.MeshBasicMaterial({ color: 0xffdc50 }));
    ring.visible = false;
    ring.rotation.x = Math.PI / 2;
    scene.add(ring);
    return ring;
  });
  let needed: string[] = [];
  function tick(dt: number, camera: THREE.Camera, held?: Prop) {
    elapsed += dt;
    bills.forEach((bill, i) => {
      const t = (elapsed - i * 0.045) / 0.62;
      bill.visible = !reduced.matches && t >= 0 && t < 1;
      if (!bill.visible) return;
      bill.position.lerpVectors(origin, camera.position, t * t);
      bill.position.y += Math.sin(Math.PI * t) * 0.68;
      bill.position.x += (i - 2) * 0.2 * Math.sin(Math.PI * t);
      bill.quaternion.copy(camera.quaternion);
      bill.rotateZ((i - 2) * (0.25 + t));
      bill.scale.setScalar(1 - t ** 3);
    });
    rings.forEach((ring, i) => {
      const item = props.get(needed[i]);
      ring.visible = !!item && held !== item && item.mesh.visible &&
        item.mesh.position.distanceToSquared(camera.position) < 225;
      if (item && ring.visible) {
        ring.position.copy(item.mesh.position);
        ring.position.y -= 0.05;
      }
    });
  }
  function flash(line: string, report = false) {
    const label = document.createElement('div');
    label.className = report ? 'service-report' : 'service-pay';
    label.textContent = line;
    const hud = document.querySelector('#hud')!;
    hud.querySelector('.' + label.className)?.remove();
    hud.append(label);
    setTimeout(() => label.remove(), report ? 7000 : 2100);
  }
  function sale(lane: Ticket, amount: number, tip: number, perfect: boolean, thrown: boolean) {
    const id = (lane.lane === 'drive' ? 'driver' : 'customer') + (lane.slot ? '-' + (lane.slot + 1) : '');
    origin.copy(props.get(id)!.mesh.position);
    elapsed = 0;
    playMechanical('sale', shift.combo, perfect);
    const badge = thrown ? 'TRICK SHOT' : perfect ? '★ PERFECT' : 'SERVED';
    flash(badge + '  +$' + amount + '  ·  $' + tip + ' tip' + (shift.combo > 1 ? '  ×' + shift.combo : ''));
  }
  function report() {
    flash('DAY ' + shift.day + '  ·  ' + shift.award + '\n' +
      shift.served + ' served  ·  $' + (shift.sales.counter + shift.sales.drive) + ' sales  ·  $' + shift.bonus +
      ' bonuses\nBest day  ' + shift.recordServed + ' orders  ·  ×' + shift.recordCombo + ' combo record', true);
  }
  return { tick, sale, report, guide(ids: string[]) {
    needed = [...new Set(ids)];
    updateBoard();
  } };
}
