import * as THREE from 'three';
import { Batch, ball, rbox, std } from './props3d';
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
  const board = lettering(768, 480);
  const face = new THREE.MeshStandardMaterial({ map: board.map, roughness: 0.45 });
  face.emissive.set(0xffffff);
  face.emissiveMap = board.map;
  face.emissiveIntensity = 0.16;
  const home = props.get('daily-board')!.home;
  // A framed certificate on the counter: wooden surround, brass trim and the same print on both sides.
  const frame = new Batch();
  const wood = std(0x6e3b22, 0.5);
  const brass = std(0xd4a62a, 0.28, 0.85);
  frame.add(rbox(1.5, 0.96, 0.07, 0.035), wood, 0, 0, 0);
  for (const side of [-1, 1]) {
    for (const [w, h, x, y] of [[1.36, 0.022, 0, 0.415], [1.36, 0.022, 0, -0.415], [0.022, 0.84, 0.685, 0], [0.022, 0.84, -0.685, 0]])
      frame.add(rbox(w, h, 0.02, 0.008), brass, x, y, side * 0.04);
    for (const dx of [-1, 1]) for (const dy of [-1, 1]) frame.add(ball(0.028, 10), brass, dx * 0.705, dy * 0.435, side * 0.035);
    frame.add(rbox(0.16, 0.06, 0.2, 0.025), wood, side * 0.55, -0.49, 0);
  }
  const stand = frame.build();
  stand.position.copy(home);
  scene.add(stand);
  for (const side of [1, -1]) {
    const print = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.82), face);
    print.position.copy(home).z += side * 0.0365;
    print.rotation.y = side > 0 ? 0 : Math.PI;
    print.userData.catalog = true;
    scene.add(print);
  }
  let lastAward = '';
  function updateBoard() {
    if (shift.award === lastAward) return;
    lastAward = shift.award;
    const c = board.pen;
    c.fillStyle = '#fbf0d0';
    c.fillRect(0, 0, 768, 480);
    c.strokeStyle = '#b98a2a';
    c.lineWidth = 5;
    c.strokeRect(18, 18, 732, 444);
    c.fillStyle = '#b3261f';
    c.fillRect(18, 18, 732, 104);
    c.fillStyle = '#fff3cc';
    c.font = '52px "Luckiest Guy", sans-serif';
    c.fillText('EMPLOYEE OF THE DAY', 384, 90, 690);
    // Sunburst rosette with a gold star.
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12;
      c.fillStyle = i % 2 ? '#e2b33c' : '#c9962a';
      c.beginPath();
      c.moveTo(170, 262);
      c.arc(170, 262, 108, a, a + Math.PI / 12);
      c.fill();
    }
    c.fillStyle = '#287a78';
    c.beginPath();
    c.arc(170, 262, 76, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = '#fff3cc';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5, r = i % 2 ? 24 : 58;
      c.lineTo(170 + Math.sin(a) * r, 264 - Math.cos(a) * r);
    }
    c.fill();
    c.fillStyle = '#23303c';
    c.font = '150px "Luckiest Guy", sans-serif';
    c.fillText('YOU', 500, 285, 420);
    c.font = 'italic bold 28px Georgia, serif';
    c.fillText('the only one on the schedule', 500, 340, 420);
    c.fillStyle = '#23303c';
    c.fillRect(60, 385, 648, 58);
    c.fillStyle = '#ffd569';
    c.font = 'bold 30px sans-serif';
    c.fillText(lastAward, 384, 425, 620);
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
