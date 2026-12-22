import { loadCatalog, model, replacements } from './catalog';
import { localShift, bodyState } from './save';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeSky } from './sky';
import { plan } from './layout';
import * as THREE from 'three';
import { residents } from './visitors';
import R from '@dimforge/rapier3d-compat';
import { Controls } from './controls';
import { buildWorld } from './world';
import { addSwingDoor } from './door';
import { titleTheme } from './jukebox';
import { junkDrop, bagModel } from './junk';
import { goods, goodsById } from './wares';
import { openNotes } from './notes';
import { startService } from './service';
import { finish, mergeStill, textureScene, trimShadows } from './surfaces';
import { wind } from './foliage';
import { createShading } from './shading';
import { connectEffects } from './effects';
import { connectAmbience } from './ambience';
import { connectSpeech, speak } from './tts';
import { shopkeepers } from './shops';
import { iceVendingDrop } from './fixtures';
import { loadingStep, loadingDone } from './loading';
import { chapters as legacyChapters } from './story';
import { chapters, newProgress } from './chapters';
import { Campaign } from './campaign';
import { district } from './district';
import { createCurios } from './curios';
import { createDressing } from './dressing';
import { goldenGregory } from './goldenGregory';
import { texture } from './menu';
import './game.css';
import './shift.css';
import './ui.css';
import './menu.css';
import './hud.css';
import './receipts.css';

let campaign: Campaign | undefined;

const caption = document.querySelector('output')!;
const prompt = document.querySelector('#target')!;
const hands = document.createElement('div');
hands.id = 'hands';
for (const side of ['left', 'right']) {
  for (const pose of ['fist', 'punch', 'psychic']) {
    const image = new Image();
    image.src = '/' + pose + '.webp';
    image.alt = '';
    image.className = side + ' ' + pose;
    hands.append(image);
  }
}
document.querySelector('#hud')!.prepend(hands);
let throwingUntil = 0;
let timeout = 0;

function say(line: string) {
  caption.textContent = line;
  clearTimeout(timeout);
  timeout = window.setTimeout(() => (caption.textContent = ''), Math.max(3000, line.length * 70));
}

await loadingStep('Warming up the fryers…', 0.12);
const signFont = new FontFace('Luckiest Guy', 'url(/LuckiestGuy-Regular.ttf)');
await Promise.all([
  R.init(),
  signFont
    .load()
    .then((font) => document.fonts.add(font))
    .catch(() => undefined),
]);
const physics = new R.World({ x: 0, y: -16, z: 0 });
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x99d9ed);
// Phones and tablets get a lighter renderer: no antialiasing, smaller shadow map, shorter view distance.
const mobile = matchMedia('(pointer:coarse)').matches;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
scene.fog = new THREE.Fog(0xffe2bf, mobile ? 32 : 38, mobile ? 98 : 112);
const camera = new THREE.PerspectiveCamera(76, 1, 0.035, mobile ? 100 : 105);
const titleCamera = new THREE.PerspectiveCamera(64, 1, 0.1, 105);
// Title shot: a low camera in the parking lot looks up at Gregory with the lit roof sign behind him.
// The camera drifts side to side and his figure turns to face it, so the shot keeps its depth.
const titleStage = new THREE.Group();
const mogul = new THREE.Mesh(
  new THREE.PlaneGeometry(1, 1),
  new THREE.MeshBasicMaterial({ map: texture('gregory-full'), transparent: true, alphaTest: 0.6, side: THREE.DoubleSide, color: 0xf2e6d6 }),
);
const mogulShadow = new THREE.Mesh(
  new THREE.CircleGeometry(1, 24),
  new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false }),
);
mogulShadow.rotation.x = -Math.PI / 2;
mogulShadow.scale.set(1.5, 0.55, 1);
titleStage.add(mogulShadow, mogul);
scene.add(titleStage);
const titleTarget = new THREE.Vector3();
let narrowTitle = false;
function updateTitleCamera(elapsedSeconds: number) {
  const height = narrowTitle ? 3.3 : 4.2;
  const gx = narrowTitle ? 0 : 5.2;
  mogul.scale.set(height * 0.8, height, 1);
  mogul.position.set(gx, height / 2, 24.6);
  mogulShadow.position.set(gx, 0.06, 24.6);
  const sway = reducedMotion ? 0 : Math.sin(elapsedSeconds * 0.17);
  const bob = reducedMotion ? 0 : Math.sin(elapsedSeconds * 0.11);
  titleCamera.position.set(gx - (narrowTitle ? 1.2 : 4.6) + sway * (narrowTitle ? 0.9 : 3), 1.35 + bob * 0.25, 32.5 + bob * 0.6);
  titleTarget.set(gx - (narrowTitle ? 0.2 : 3) + sway * 0.8, narrowTitle ? 4.4 : 4.1, 20);
  titleCamera.lookAt(titleTarget);
  mogul.rotation.y = Math.atan2(titleCamera.position.x - gx, titleCamera.position.z - 24.6);
}
let title = true;
let titleTime = 0;
const renderer = new THREE.WebGLRenderer({
  canvas: document.querySelector('#game')!,
  antialias: false,
  powerPreference: 'high-performance',
});
const controls = new Controls(renderer.domElement);
connectSpeech(document.querySelector<HTMLInputElement>('#speech')!);
connectEffects(document.querySelector<HTMLInputElement>('#effects')!);
connectAmbience(document.querySelector<HTMLInputElement>('#ambience')!);
const sun = new THREE.DirectionalLight(0xffe0b0, 2.25);
sun.position.set(-12, 22, -9);
sun.shadow.mapSize.setScalar(mobile ? 1024 : 2048);
sun.shadow.radius = 2.5;
sun.shadow.bias = -0.0003;
Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 25, bottom: -25, far: 75 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.normalBias = 0.025;
renderer.shadowMap.enabled = sun.castShadow = true;
// Shadows are redrawn every other frame; the sun moves slowly enough that nobody notices.
renderer.shadowMap.autoUpdate = false;
const updateSky = makeSky(scene, sun);
const renderScene = createShading(renderer, scene, mobile);

// Adaptive resolution: renderScale drops when frames run slow and creeps back up when there is headroom.
const maxRatio = Math.min(devicePixelRatio, 1.5);
const minScale = mobile ? 0.55 : 0.7;
let renderScale = 1;
function resize() {
  narrowTitle = innerWidth <= 700;
  // Wide screens slide the shot right of the menu; phones lift it above the menu stack.
  const offset = narrowTitle ? 0 : Math.min(innerWidth * 0.26, 230 + innerWidth * 0.035);
  titleCamera.setViewOffset(innerWidth, innerHeight, -offset, narrowTitle ? innerHeight * 0.2 : 0, innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(maxRatio * renderScale);
  renderer.setSize(innerWidth, innerHeight);
}
let frameMs = 16,
  sinceTune = 0,
  frame = 0;
function tuneResolution(ms: number) {
  frameMs += (Math.min(ms, 100) - frameMs) * 0.05;
  sinceTune += ms;
  if (sinceTune < 1000) return;
  sinceTune = 0;
  let next = renderScale;
  if (frameMs > 21) next = Math.max(minScale, renderScale - 0.1);
  else if (frameMs < 17.5) next = Math.min(1, renderScale + 0.05);
  if (next !== renderScale) {
    renderScale = next;
    renderer.setPixelRatio(maxRatio * renderScale);
  }
}
resize();
window.addEventListener('resize', resize);

export type Prop = {
  collider: R.Collider;
  id: string;
  name: string;
  line?: string;
  mesh: THREE.Mesh;
  home: THREE.Vector3;
  body?: R.RigidBody;
};
const props = new Map<number, Prop>();
const loose: Prop[] = [];
// Transient dynamic props (e.g. dispensed single ice cubes) stay outside `loose` so saved body lists remain compatible.
const transient: Prop[] = [];
function box(
  id: string,
  name: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  dynamic = false,
  line?: string,
) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color }));
  finish(id, mesh, w, h, d);
  if (
    /^(booth-|back-|seat-|table-|pillow|sleeping-bag|jukebox|fridge|cash-register|tray|trash-can|payphone|kitchen-island|specials-bench|service-counter|counter-top|grill)/.test(
      id,
    )
  ) {
    mesh.geometry.dispose();
    mesh.geometry = new RoundedBoxGeometry(w, h, d, 2, Math.min(0.075, Math.min(w, h, d) * 0.24));
  }
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  mesh.castShadow = h > 0.08;
  scene.add(mesh);
  const toy = goodsById.get(id);
  const shape =
    id === 'eyeball' || toy?.shape === 'ball'
      ? R.ColliderDesc.ball(w / 2)
      : ['beans', 'soap', 'pickle-jar', 'soda-cup', 'ketchup', 'mustard', 'salt-shaker'].includes(id) ||
          toy?.shape === 'cylinder'
        ? R.ColliderDesc.cylinder(h / 2, w / 2)
        : R.ColliderDesc.cuboid(w / 2, h / 2, d / 2);
  if (dynamic)
    shape
      .setMass(toy?.mass ?? (id.startsWith('seat-') ? 6 : id === 'battery' ? 3 : 0.45))
      .setFriction(0.72)
      .setRestitution(toy?.bounce ?? (id === 'eyeball' ? 0.42 : 0.06));
  const body = dynamic
    ? physics.createRigidBody(
        R.RigidBodyDesc.dynamic().setTranslation(x, y, z).setCcdEnabled(true).setAngularDamping(0.6),
      )
    : undefined;
  if (!body) shape.setTranslation(x, y, z);
  const collider = physics.createCollider(shape, body);
  const prop = { collider, id, name, line, mesh, body, home: mesh.position.clone() };
  props.set(collider.handle, prop);
  if (dynamic) loose.push(prop);
  return mesh;
}
box(
  'lot',
  'Asphalt',
  0,
  -0.25,
  5,
  100,
  0.5,
  110,
  0x535563,
  false,
  'Your landlord calls this a studio apartment.',
);
await loadingStep('Building the restaurant…', 0.4);
await loadCatalog();
const worldRig = buildWorld(scene, box);
const updateDoor = addSwingDoor(scene, physics, R, -9.45, plan.counterZ, 2.84);
for (const suffix of ['-2', '-3']) {
  box('customer' + suffix, 'Customer', 0, -12, 0, 0.8, 2, 0.38, 0xffffff).visible = false;
  box('car' + suffix, 'Car', 0, -12, 0, 1.87, 0.88, 4, 0xffffff).visible = false;
  box('driver' + suffix, 'Driver', 0, -12, 0, 0.42, 2, 1.02, 0xffffff).visible = false;
}
box('customer', 'Customer', 0, 1.03, 21, 0.8, 2.04, 0.38, 0xffffff).visible = false;
// Special visitors: colliders only, their models live in visitors.ts.
box('john-visit', 'Gregory Bacon', 0, -12, 0, 0.9, 2.2, 0.4, 0xffffff).visible = false;
box('irs-agent', 'Beverly Talon', 0, -12, 0, 0.6, 1.9, 0.4, 0xffffff).visible = false;
box('health-inspector', 'Sal Monella', 0, -12, 0, 0.7, 2.0, 0.4, 0xffffff).visible = false;
box('food-critic', 'Francine Fork', 0, -12, 0, 0.7, 2.0, 0.4, 0xffffff).visible = false;
for (const { id, name, x, z } of residents)
  box(id, name, x, 1, z, 0.8, 1.8, 0.5, 0xffffff).visible = false;
// Delivery bags: one dormant body per house, homes spread along the bagging table.
for (const i of plan.houses.keys()) {
  const { x, z } = plan.bagging;
  const mesh = box('bag-' + i, 'Delivery bag', x + (i - 2) * 0.36, 1.18, z, 0.34, 0.42, 0.22, 0xffffff, true);
  (mesh.material as THREE.MeshStandardMaterial).visible = false;
  mesh.add(bagModel());
  loose[loose.length - 1].body!.setEnabled(false);
  mesh.visible = false;
}
// Payphone junk: one dormant body per catalogue item, home at the courier drop spot.
for (const [i, toy] of goods.entries()) {
  const [w, h, d] = toy.size;
  const { x, y, z } = junkDrop;
  const mesh = box(toy.id, toy.name, x, y + i * 0.01, z, w, h, d, 0xffffff, true, toy.pitch);
  (mesh.material as THREE.MeshStandardMaterial).visible = false;
  const asset = replacements[toy.id];
  mesh.add(asset ? model(asset, w, h, d, asset === 'fish' ? 1 : 0) : toy.build());
  const prop = loose[loose.length - 1];
  prop.body!.setEnabled(false);
  mesh.visible = false;
}
for (const [i, seat] of plan.booths.entries()) {
  box('diner-' + i, 'Dining guest', seat.x, 1, seat.z, 0.76, 1.72, 0.35, 0xffffff).visible = false;
}
for (const base of plan.grills) {
  box(base.meal, 'Meal', base.x, 1.33, base.z, 0.42, 0.44, 0.4, 0xffffff, true);
}
// Three reusable transient single ice cubes for the Ice Cube Vending Machine / Luxury Water Buyback gag.
const iceCubes: Prop[] = [];
for (let i = 0; i < 3; i++) {
  const mesh = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.28, 0.28, 2, 0.04),
    new THREE.MeshPhysicalMaterial({
      color: 0xbef6ff,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.78,
    }),
  );
  mesh.position.copy(iceVendingDrop);
  mesh.castShadow = true;
  mesh.visible = false;
  scene.add(mesh);
  const body = physics.createRigidBody(
    R.RigidBodyDesc.dynamic()
      .setTranslation(iceVendingDrop.x, iceVendingDrop.y, iceVendingDrop.z)
      .setCcdEnabled(true)
      .setAngularDamping(0.5),
  );
  const shape = R.ColliderDesc.cuboid(0.14, 0.14, 0.14).setMass(0.35).setFriction(0.12).setRestitution(0.22);
  const collider = physics.createCollider(shape, body);
  body.setEnabled(false);
  const prop: Prop = {
    collider,
    id: 'ice-cube-' + i,
    name: 'Single ice cube',
    line: 'Purchased on credit. Worth $7 across the street as Artisanal Luxury Water.',
    mesh,
    body,
    home: iceVendingDrop.clone(),
  };
  props.set(collider.handle, prop);
  transient.push(prop);
  iceCubes.push(prop);
}
box('car', 'Drive-through car', plan.carX, 0.69, 23, 1.87, 0.88, 4, 0xffffff).visible = false;
box('driver', 'Driver', plan.carX - 0.47, 1.27, 23, 0.42, 2, 1.02, 0xffffff).visible = false;
await loadingStep('Hiring the staff…', 0.65);
function resetPlayerToSpawn() {
  held = undefined;
  flights.clear();
  vertical = grace = jumpQueue = 0;
  momentum.setScalar(0);
  bob = 0;
  height = standing;
  eyeHeight = 2 * height - 0.15;
  capsule.setShape(new R.Capsule(height - radius, radius));
  controls.yaw = Math.PI;
  controls.pitch = 0;
  player.setTranslation(spawn, true);
  player.setNextKinematicTranslation(spawn);
  view();
}
const service = startService(
  scene,
  props,
  say,
  controls.suspend,
  speak,
  resetPlayerToSpawn,
  { rig: worldRig, setLights: renderScene.setLights, iceCubes },
);
await loadingStep('Greasing the walls…', 0.85);
const colliderOf = (mesh: THREE.Mesh) => [...props.values()].find((prop) => prop.mesh === mesh)?.collider;
const curios = createCurios(scene, box, say, colliderOf);
const golden = goldenGregory(scene, box, say, colliderOf);
const dressing = createDressing(scene);
textureScene(scene);
mergeStill(scene, worldRig.statics);
trimShadows(scene, loose.map((prop) => prop.mesh));
const theme = titleTheme();
controls.onResume = service.resume;
const customerCollider = [...props.values()].find((prop) => prop.id === 'customer')!.collider;
const flights = new Map<Prop, number>();
const visitorColliders = [
  'john-visit',
  'irs-agent',
  'health-inspector',
  'food-critic',
  ...residents.map((r) => r.id),
  ...shopkeepers.map((s) => s.id),
].map((id) => [id, [...props.values()].find((prop) => prop.id === id)!.collider] as const);
const outline = new THREE.BoxHelper(camera, 0xffd351);
outline.visible = false;
scene.add(outline);

const step = 1 / 60;
physics.timestep = step;
const radius = 0.31;
const standing = 0.9;
const low = 0.54;
let height = standing;
const momentum = new THREE.Vector3();
let stride = 0,
  bob = 0,
  eyeHeight = standing * 2 - 0.15;
const spawn = new THREE.Vector3(0, 1.34, -9.5);
const player = physics.createRigidBody(
  R.RigidBodyDesc.kinematicPositionBased().setTranslation(...spawn.toArray()),
);
const capsule = physics.createCollider(R.ColliderDesc.capsule(height - radius, radius), player);
const motor = physics.createCharacterController(0.015);
motor.enableAutostep(0.19, 0.22, false);
motor.enableSnapToGround(0.15);
motor.setApplyImpulsesToDynamicBodies(true);
motor.setCharacterMass(65);
let vertical = 0,
  grace = 0,
  jumpQueue = 0;
let held: Prop | undefined;
const direction = new THREE.Vector3();
const up = new THREE.Vector3(0, 1, 0);

const blackout = document.createElement('div');
blackout.style.cssText = 'position:fixed;inset:0;background:black;pointer-events:none;z-index:19';
blackout.hidden = true;
document.body.append(blackout);
let trip: { time: number; yaw: number; pitch: number } | undefined;

function advanceTrip() {
  if (!trip) return;
  const before = trip.time;
  trip.time += step;
  controls.clearInput();
  blackout.style.opacity = String(THREE.MathUtils.clamp(Math.min((trip.time - 0.38) / 0.45, (1.85 - trip.time) / 0.55), 0, 1));
  if (before < 1 && trip.time >= 1) {
    vertical = grace = jumpQueue = bob = 0;
    momentum.setScalar(0);
    height = standing;
    eyeHeight = 2 * height - 0.15;
    capsule.setShape(new R.Capsule(height - radius, radius));
    player.setTranslation(spawn, true);
    player.setNextKinematicTranslation(spawn);
    if (held?.body) {
      held.mesh.position.copy(spawn).z += 1.6;
      held.body.setTranslation(held.mesh.position, true);
      held.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      held.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
  }
  if (trip.time >= 1) {
    controls.yaw = Math.PI;
    controls.pitch = 0;
  }
  if (trip.time >= 1.85) {
    trip = undefined;
    blackout.hidden = true;
    document.querySelector<HTMLElement>('#hud')!.style.visibility = '';
    say('You tripped and fell. You woke up behind the restaurant again.');
  }
  view();
}

function view() {
  camera.position.copy(player.translation()).y += eyeHeight - height + bob;
  camera.rotation.set(controls.pitch, controls.yaw, 0, 'YXZ');
  if (trip && trip.time < 1) {
    const fall = Math.min(1, (trip.time / 0.75) ** 2);
    const forward = reducedMotion ? 0 : fall * 0.68;
    camera.position.x -= Math.sin(trip.yaw) * forward;
    camera.position.z -= Math.cos(trip.yaw) * forward;
    camera.position.y -= (eyeHeight - 0.16) * fall;
    camera.rotation.set(THREE.MathUtils.lerp(trip.pitch, -1.48, fall), trip.yaw, 0, 'YXZ');
  }
  camera.getWorldDirection(direction);
}

function move() {
  const position = new THREE.Vector3().copy(player.translation());
  const desired = controls.crouch ? low : standing;
  if (height !== desired) {
    const center = position.clone().addScaledVector(up, desired - height);
    const shape = new R.Capsule(desired - radius, radius);
    if (
      desired < height ||
      !physics.intersectionWithShape(center, player.rotation(), shape, undefined, undefined, capsule)
    ) {
      height = desired;
      position.copy(center);
      player.setTranslation(center, true);
      capsule.setShape(shape);
    }
  }
  const grounded = motor.computedGrounded();
  if (grounded) grace = 0.1;
  else grace -= step;
  if (controls.take('jump')) jumpQueue = 0.13;
  else jumpQueue -= step;
  if (grounded && vertical < 0) vertical = 0;
  if (jumpQueue > 0 && grace > 0 && height === standing) {
    vertical = 8.05;
    grace = jumpQueue = 0;
  }
  vertical -= 25 * step;
  const wish = new THREE.Vector3(controls.x, 0, -controls.forward)
    .clampLength(0, 1)
    .applyAxisAngle(up, controls.yaw)
    .multiplyScalar((height === low ? 2.45 : controls.sprint ? 7.45 * (campaign?.speed ?? 1) : 4.85) * service.speedMultiplier);
  const acceleration = grounded ? (wish.lengthSq() ? 46 : 68) : 14;
  momentum.add(wish.sub(momentum).clampLength(0, acceleration * step));
  const delta = momentum.clone().multiplyScalar(step);
  delta.y = vertical * step;
  motor.computeColliderMovement(capsule, delta);
  const actual = motor.computedMovement();
  if (vertical > 0 && actual.y < delta.y - 0.005) vertical = 0;
  const travel = grounded ? Math.hypot(actual.x, actual.z) : 0;
  stride += travel * 3.1;
  bob += ((reducedMotion ? 0 : Math.sin(stride) * Math.min(0.022, travel * 0.24)) - bob) * 0.28;
  eyeHeight += (height * 2 - 0.15 - eyeHeight) * 0.28;
  position.add(actual);
  if (position.y < -4 || (Math.abs(position.x) > plan.town.end && town.roomAt(position.x, position.y, position.z) < 0) ||
      position.z >= plan.town.front || position.z <= plan.town.back) {
    trip = { time: 0, yaw: controls.yaw, pitch: controls.pitch };
    blackout.hidden = false;
    blackout.style.opacity = '0';
    document.querySelector<HTMLElement>('#hud')!.style.visibility = 'hidden';
  }
  player.setNextKinematicTranslation(position);
}

function simulate() {
  move();
  if (held?.body) {
    // Keep the load inside the turning landing as the player rounds the stair spine.
    const reach = town.nearStairs(camera.position) ? Math.min(.81, controls.reach) : controls.reach;
    const hand = camera.position.clone().addScaledVector(up, held.id === 'tray' ? -.32 : -.12);
    const obstruction = physics.castShape(
      hand, held.body.rotation(), direction, held.collider.shape, .04, reach, true,
      undefined, undefined, capsule, held.body,
    );
    const distance = obstruction ? Math.max(.58, obstruction.time_of_impact) : reach;
    const offset = hand.addScaledVector(direction, distance).sub(held.mesh.position);
    if (offset.length() > 4.2) held = undefined;
    else {
      const velocity = new THREE.Vector3().copy(held.body.linvel());
      velocity.lerp(offset.multiplyScalar(21).add(momentum).clampLength(0, 20), 0.72);
      velocity.y += 16 * step;
      held.body.setLinvel(velocity, true);
      const rotation = held.mesh.quaternion;
      const correction = new THREE.Vector3(rotation.x, rotation.y, rotation.z)
        .multiplyScalar(rotation.w < 0 ? 10 : -10)
        .clampLength(0, 5);
      held.body.setAngvel(correction, true);
    }
  }
  physics.step();
  updateDoor();
  for (const [item, age] of flights) {
    const body = item.body!;
    if (!body.isEnabled() || service.catchThrow(item, age)) {
      flights.delete(item);
      continue;
    }
    physics.contactPair(item.collider, customerCollider, () => {
      service.hitByProp(item);
      flights.delete(item);
    });
    for (const [id, collider] of visitorColliders)
      physics.contactPair(item.collider, collider, () => {
        service.hitVisitor(id, item);
        flights.delete(item);
      });
    const v = body.linvel();
    if (age > 2.5 || Math.hypot(v.x, v.y, v.z) < 0.55) flights.delete(item);
    else if (flights.has(item)) flights.set(item, age + step);
  }
  for (const list of [loose, transient])
    for (const { body, mesh, home } of list) {
      if (!body?.isEnabled()) continue;
      const location = body.translation();
      if (
        location.y < -4 ||
        Math.abs(location.x) > plan.town.end + 3 ||
        location.z < plan.town.back ||
        location.z > plan.town.front
      ) {
        body.setTranslation(home, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      }
      mesh.position.copy(body.translation());
      mesh.quaternion.copy(body.rotation());
    }
  view();
  const foot = player.translation();
  const onTable =
    motor.computedGrounded() &&
    Math.abs(foot.y - height - 0.82) < 0.065 &&
    plan.booths.some(({ x, z }) => Math.abs(foot.x - x) < 1.07 && Math.abs(foot.z - z - 1) < 0.62);
  if (campaign) campaign.tick(step,camera);
  else town.tickDoors(service.shift.night, town.roomAt(camera.position.x, camera.position.y, camera.position.z));
  if (!campaign?.modal) service.tick(step, camera, held, onTable, height === low, vertical > 0);
}

function interact() {
  if (controls.take('manage') && !campaign?.scripted) {
    service.manage();
    return;
  }
  if (controls.take('switch') && !campaign?.scripted) service.switchTicket();
  const ray = new R.Ray(camera.position, direction);
  const hit = physics.castRay(ray, 24, true, undefined, undefined, capsule, held?.body);
  const target = hit && props.get(hit.collider.handle);
  let nearby = hit && hit.timeOfImpact < 4 ? target : null;
  const touch = matchMedia('(pointer:coarse)').matches;
  // Assist narrow items only if the direct ray misses a grabbable prop.
  if ((!held || held.id === 'tray') && !nearby?.body) {
    let best = touch ? 0.145 : 0.085;
    for (const list of [loose, transient])
      for (const item of list) {
        if (item === held || !item.body?.isEnabled()) continue;
        const aim = item.mesh.position.clone().sub(camera.position);
        const distance = aim.length();
        if (distance > 3.9 || distance < 0.01) continue;
        aim.normalize();
        const error = aim.distanceTo(direction);
        if (error >= best) continue;
        const test = physics.castRay(
          new R.Ray(camera.position, aim),
          distance + 0.05,
          true,
          undefined,
          undefined,
          capsule,
          held?.body,
        );
        if (test?.collider.handle === item.collider.handle) {
          best = error;
          nearby = item;
        }
      }
  }
  const landing = nearby && town.routes.get(nearby.id);
  if (landing && !held && (controls.take('use') || controls.take('primary'))) {
    const target = new THREE.Vector3(landing.x, landing.y + height + .18, landing.z);
    player.setTranslation(target, true);
    player.setNextKinematicTranslation(target);
    vertical = jumpQueue = grace = 0;
    momentum.setScalar(0);
    controls.yaw = Math.PI;
    controls.pitch = 0;
    view();
    say(nearby!.name);
    return;
  }
  const curio = nearby && !held && !campaign?.state.fight && !campaign?.nearContact
    ? curios.has(nearby.id) ? curios : golden.has(nearby.id) ? golden : undefined
    : undefined;
  if (curio && (controls.take('use') || controls.take('primary'))) {
    curio.use(nearby!.id, service.shift);
    return;
  }
  if (campaign) {
    const hand = controls.take('left') ? 1 : controls.take('right') ? 2 : 0;
    if (campaign.interact(camera,nearby?.id ?? '',hit?.timeOfImpact ?? 24,!!held,
        hand,controls.crouch,vertical>0,controls.take('phone'),()=>controls.take('use') || (!held && controls.take('primary')))) {
      hands.className = campaign.pose || 'guard';
      prompt.textContent = '';
      outline.visible = false;
      return;
    }
  }
  const staged = !campaign?.scripted && !held
    ? service.staged(camera.position, direction, Math.min(3.5, hit?.timeOfImpact ?? 24))
    : undefined;
  const aim = held ? service.aim(held, camera.position, direction) : undefined;
  const action = landing && !held ? nearby!.name : curio ? curio.hint(nearby!.id) : nearby && service.hint(nearby.id, held);
  let hint = '';
  if (staged)
    hint = touch
      ? 'GRAB · ' + staged.item.name + '  /  COOK'
      : 'LMB · ' + staged.item.name + '   /   E · Cook';
  else if (held?.id === 'tray' && nearby && service.acceptsDrop(nearby.id, held))
    hint = (touch ? 'USE' : 'E') + ' · ' + action;
  else if (aim) hint = (touch ? 'THROW' : 'LMB / F') + ' · ' + aim.label;
  else if (nearby?.body && !held) hint = (touch ? 'GRAB' : 'LMB') + ' · ' + (action || nearby.name);
  else if (action && !nearby?.body)
    hint = touch
      ? 'USE · ' + action
      : (held && nearby && service.acceptsDrop(nearby.id, held) ? 'G / E' : 'E') + ' · ' + action;
  else if (held) hint = touch ? held.name : held.name + '  /  G Drop · F Throw';

  const karate = !campaign?.scripted && !held && !staged && nearby?.id === 'irs-agent' && service.canPunch();
  const canGive = !!(held && nearby && service.acceptsDrop(nearby.id, held));
  controls.setTouchState(
    karate
      ? { mainLabel: 'KARATE', mainAction: 'throw', mainTone: 'karate', mainReady: true, altLabel: 'PAY', altAction: 'use' }
      : staged
        ? { mainLabel: 'GRAB', mainAction: 'grab', mainTone: 'grab', mainReady: true, altLabel: 'COOK', altAction: 'use' }
        : held
          ? {
              mainLabel: 'THROW',
              mainAction: 'throw',
              mainTone: 'throw',
              mainReady: true,
              altLabel: canGive ? 'USE' : 'DROP',
              altAction: canGive ? 'use' : 'grab',
            }
          : nearby?.body
            ? { mainLabel: 'GRAB', mainAction: 'grab', mainTone: 'grab', mainReady: true, altLabel: '', altAction: '' }
            : { mainLabel: 'USE', mainAction: 'use', mainTone: 'use', mainReady: !!nearby || !!campaign?.nearContact, altLabel: '', altAction: '' },
  );
  const punch = service.punchTime;
  const pose = punch >= 0
    ? punch < 0.26 ? 'jab' : punch < 0.34 ? 'guard' : punch < 0.63 ? 'cross' : 'guard'
    : held || campaign?.transporting ? 'carry' : karate ? 'guard' : performance.now() < throwingUntil ? 'throw' : 'idle';
  if (hands.className !== (campaign?.pose || pose)) hands.className = campaign?.pose || pose;
  if (campaign && !held && nearby) hint = campaign.hint(nearby.id, touch, controls.crouch) ?? hint;
  if (campaign?.nearContact && !held) {
    hint = campaign.fieldHint || campaign.contactHint(touch);
    controls.setTouchState({mainAction:'use',mainLabel:'USE',mainReady:true,mainTone:'use',altAction:'',altLabel:''});
  }

  if (karate) hint = touch ? 'Beverly Talon · KARATE or PAY' : hint + ' / F · Karate';
  outline.visible = !!(nearby?.body && !held);
  if (outline.visible && nearby) outline.setFromObject(nearby.mesh);
  if (staged) {
    outline.visible = true;
    outline.setFromObject(staged.piece);
  }
  if (prompt.textContent !== hint) prompt.textContent = hint;

  const note = controls.take('note');
  if (note || controls.take('notes')) {
    const annotated = staged?.item ?? target;
    const point = staged
      ? staged.piece.getWorldPosition(new THREE.Vector3())
      : new THREE.Vector3().copy(ray.pointAt(hit?.timeOfImpact ?? 10));
    const areaOf = (pt: THREE.Vector3) => {
      if (campaign?.roomName) return campaign.roomName;
      if (Math.abs(pt.x) <= plan.wall + 0.2 && pt.z >= -1.2 && pt.z <= 17.2)
        return pt.z < plan.counterZ ? 'Kitchen' : 'Dining Room';
      if (pt.x > plan.wall && pt.x < 15 && pt.z >= -1.5 && pt.z <= 17.5) return 'Drive-Through';
      if (pt.z <= -25.2 && pt.z >= -32.8) {
        if (Math.abs(pt.x + 23) <= 6.2) return 'Gravy Bank';
        if (Math.abs(pt.x + 9) <= 6.2) return 'The Loaf';
        if (Math.abs(pt.x - 9) <= 6.2) return 'Bait & Bytes';
        if (Math.abs(pt.x - 23) <= 6.2) return 'Suds';
      }
      if (pt.x >= -8.6 && pt.x <= -5.8 && pt.z >= -9 && pt.z <= -6.2) return 'Staff Restroom';
      if (pt.z >= 28.5) return 'Main Street';
      return 'Parking Lot';
    };
    controls.pause();
    openNotes(
      say,
      note
        ? {
            targetId: annotated?.id ?? 'scenery',
            type: annotated ? (annotated.body ? 'prop' : 'fixture') : 'location',
            name: annotated?.name ?? 'Scenery',
            area: areaOf(point),
            position: (staged ? point : (annotated?.mesh.position ?? point)).toArray(),
            hit: point.toArray(),
            player: playerPosition(),
            view: direction.toArray(),
            ...service.noteMeta(),
          }
        : undefined,
    );
    return;
  }
  const usePressed = controls.take('use');
  const primary = controls.take('primary');
  const grabPressed = controls.take('grab') || (primary && !held);
  const throwPressed = controls.take('throw') || (primary && held);
  if (throwPressed && karate) {
    service.punch();
    return;
  }
  if (staged && (grabPressed || usePressed)) {
    if (usePressed) staged.cook();
    else {
      held = staged.grab();
      flights.delete(held);
    }
    return;
  }
  if (usePressed && (!nearby?.body || held)) {
    if (service.use(nearby ?? undefined, held)) held = undefined;
    return;
  }
  if (grabPressed || usePressed) {
    if (held) {
      if (nearby && service.acceptsDrop(nearby.id, held)) {
        if (service.use(nearby, held)) held = undefined;
      } else {
        held.body?.setLinvel({ x: 0, y: 0, z: 0 }, true);
        held.body?.setAngvel({ x: 0, y: 0, z: 0 }, true);
        held = undefined;
      }
    } else if (nearby?.body) {
      held = nearby;
      flights.delete(held);
    } else if (nearby) {
      if (!plan.grills.some((g) => g.id === nearby.id)) service.use(nearby, undefined);
    } else say('Reach for a loose object.');
  }
  if (throwPressed && held?.body) {
    throwingUntil = performance.now() + 300;
    const velocity = direction.clone().multiplyScalar(14);
    if (aim) {
      // Compensate for gravity while leaving the actual flight and obstructions to Rapier.
      const offset = aim.center.clone().sub(held.mesh.position);
      const t = Math.max(0.12, offset.length() / 16);
      velocity.copy(offset).divideScalar(t);
      velocity.y += 8 * t;
    }
    flights.set(held, 0);
    held.body.setLinvel(velocity, true);
    held.body.setAngvel({ x: 5, y: 2, z: 3 }, true);
    held = undefined;
  }
}

function playerPosition() {
  const { x, y, z } = player.translation();
  return [x, y, z];
}

const shiftSave = localShift(
  () => ({
    version: 2,
    game: service.snapshot(),
    bodies: loose.map((item) => bodyState(item, flights.get(item))),
    player: {
      ...player.translation(),
      yaw: controls.yaw,
      pitch: controls.pitch,
      height,
      vertical,
      held: held?.id ?? '',
    },
  }),
  (data) => {
    service.restore(data.game);
    const p = data.player;
    height = p.height;
    eyeHeight = 2 * height - 0.15;
    capsule.setShape(new R.Capsule(height - radius, radius));
    // Older saves can be out of bounds or inside a newly placed building/fixture.
    const outOfBounds =
      p.y < -2 ||
      (Math.abs(p.x) > plan.town.end && town.roomAt(p.x, p.y, p.z) < 0) ||
      p.z <= plan.town.back ||
      p.z >= plan.town.front;
    const blocked =
      outOfBounds ||
      [...props.values()].some(
        ({ id, collider }) =>
          collider.isEnabled() &&
          (id.startsWith('house-') ||
            id.startsWith('district-') ||
            id.startsWith('shop-') ||
            id.startsWith('restroom-') ||
            id.startsWith('parked-') ||
            id.startsWith('reserve-') ||
            id === 'table-cafe' ||
            id.startsWith('curio-') ||
            town.routes.has(id) ||
            id === 'ice-vending' ||
            id === 'water-kiosk' ||
            id === 'back-dumpster') &&
          collider.containsPoint(p),
      );
    player.setTranslation(blocked ? spawn : p, true);
    player.setNextKinematicTranslation(blocked ? spawn : p);
    if (blocked) say('Restored behind the restaurant so you are not stuck inside scenery.');
    vertical = p.vertical;
    controls.yaw = p.yaw;
    controls.pitch = p.pitch;
    data.bodies.forEach((state, i) => {
      const item = loose[i],
        body = item.body!;
      if (!body.isEnabled()) return;
      body.setTranslation(state.position, true);
      body.setRotation(state.rotation, true);
      body.setLinvel(state.velocity, true);
      body.setAngvel(state.spin, true);
      item.mesh.position.copy(state.position);
      item.mesh.quaternion.copy(state.rotation);
      if (p.held === item.id) held = item;
      else if (state.flight >= 0) flights.set(item, state.flight);
    });
  },
  () => campaign?.state ?? service.storyState(),
);
controls.onNotes = () => openNotes(say);
controls.onUnstuck = () => {
  if(campaign?.state.fight) return;
  campaign?.leave();
  resetPlayerToSpawn();
  say('Moved back behind the restaurant.');
};
const saveShift = shiftSave.save;
// The same open buildings exist in every mode. Endless gets them with the flat unlocked and no story state.
const town = district(scene, box, service.portrait, props);
town.refresh({ ...newProgress(), purchases: newProgress().purchases.map(() => true) });
controls.titleFor(
  shiftSave.endlessDay,
  shiftSave.inTutorial,
  shiftSave.careerChapter === null
    ? null
    : shiftSave.careerChapter >= (shiftSave.legacy ? legacyChapters : chapters).length
      ? 'COMPLETE'
      : (shiftSave.legacy ? 'CLASSIC ' : 'DAY ') + (shiftSave.careerChapter + 1),
);
// Continue restores the save; New game and Tutorial keep the untouched world loaded with the page.
controls.onStart = (mode, kind) => {
  title = false;
  titleStage.visible = false;
  service.setNpcsVisible(true);
  theme.stop();
  const story = shiftSave.begin(kind, mode !== 'continue');
  if (mode === 'tutorial') service.beginTutorial();
  if (kind === 'career') {
    if (story && !('votes' in story)) service.beginCareer(story);
    else {
      controls.rightClick = 'right';
      campaign = new Campaign(story ?? newProgress(),scene,town,service,controls.suspend,
        (x,y,z,yaw)=>{
          held=undefined;
          vertical=jumpQueue=grace=0;
          momentum.setScalar(0);
          const target = new THREE.Vector3(x,y+height+.18,z);
          player.setTranslation(target,true);
          player.setNextKinematicTranslation(target);
          controls.yaw=yaw;
          controls.pitch=0;
          view();
        },saveShift,say);
      saveShift();
    }
  }
};
controls.onQuit = () => {
  saveShift();
  location.reload();
};
controls.onWipe = () => {
  shiftSave.clear();
  location.reload();
};
let saveIn = 2;
let playing = false;
let previous = performance.now();
let elapsed = 0;
let drawn = false;
updateTitleCamera(0);
view();
service.sync(camera);
renderer.setAnimationLoop((now) => {
  // Gameplay panels keep the world running; only the pause screen stops it.
  controls.flushPause();
  if (controls.panel && !document.querySelector('dialog[open]')) controls.release();
  const running = controls.active || controls.panel;
  if (playing !== running) {
    playing = running;
    if (!playing) {
      service.pause();
      saveShift();
    }
  }
  const dtFrame = Math.min(0.1, Math.max(0, (now - previous) / 1000));
  if (running) tuneResolution(now - previous);
  elapsed = running && !campaign?.modal ? elapsed + dtFrame : 0;
  if (title) {
    titleTime += dtFrame;
    updateTitleCamera(titleTime);
  }
  previous = now;
  if (running) {
    controls.update();
    view();
    if (controls.active && !trip) interact();
    while (!campaign?.modal && (controls.active || controls.panel) && elapsed >= step) {
      if (trip) advanceTrip();
      else simulate();
      saveIn -= step;
      if (saveIn <= 0) {
        saveShift();
        saveIn = 2;
      }
      elapsed -= step;
    }
  }
  const activeCamera = title ? titleCamera : campaign?.movie.frame(dtFrame,camera.aspect) ?? camera;
  town.showInteriors(activeCamera);
  const passed = running && !campaign?.modal ? dtFrame : 0;
  curios.refresh(campaign?.state);
  curios.tick(passed, activeCamera.position);
  golden.tick(passed, activeCamera.position, !title && service.shift.night);
  dressing.tick(reducedMotion ? 0 : passed, activeCamera.position);
  if (!reducedMotion) wind.value = now / 1000;
  updateSky(activeCamera, service.minutes);
  renderer.shadowMap.needsUpdate = renderer.shadowMap.enabled && frame++ % 2 === 0;
  renderScene(activeCamera);
  if (!drawn) {
    drawn = true;
    loadingDone();
  }
});
