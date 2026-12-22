import { upright } from './upright';
import { streetFront } from './city';
import { furnish, storey, type Landing } from './interiors';
import * as THREE from 'three';
import { facade, furnishings, grounds } from './architecture';
import { artwork, finish, Dresser, loadPrint, painting, reskin } from './rooms';
import { exhibits, favors, favorStep } from './favors';
import { texture } from './menu';
import { boss, facesBack, hosts, names, places, type Progress } from './chapters';
import type { Prop } from './main';

export type Box = (
  id: string,
  label: string,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  depth: number,
  color: number,
) => THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;

// A furnished room above the outdoor render distance shares the same controller and physics.
export const floor = 110;
export function district(scene: THREE.Scene, box: Box, portrait: (i: number) => THREE.Texture, props: Map<number, Prop>) {
  // One backing, print and caption share the same centre and face into the room.
  function exhibitFrame(i: number, x: number, z: number, direction: number) {
    const y = 1.84;
    reskin(box('panel-1', 'Inspect exhibit', x, y, z, .92, 1.16, .08, 0x6b4128), 'panel', 0x6b4128);
    const print = painting(.82, 1.06, artwork('hill', exhibits[i][0]), .35);
    loadPrint(print, '/exhibits.webp', i, 4, 3);
    print.position.set(x, y, z + direction * .052);
    print.rotation.y = direction < 0 ? Math.PI : 0;
    scene.add(print);
    let last = '';
    return (caption: string, color = '#163649') => {
      if (last === caption + color) return;
      last = caption + color;
      const map = print.material.map!;
      const canvas = map.image as HTMLCanvasElement;
      const ctx = canvas.getContext('2d')!;
      const { width, height } = canvas;
      ctx.fillStyle = color;
      ctx.fillRect(0, height * .78, width, height * .22);
      ctx.fillStyle = '#ffeda9';
      ctx.font = 'bold 22px Georgia';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(caption, width / 2, height * .89, width * .92);
      map.needsUpdate = true;
    };
  }
  const mogul = texture('gregory-full');
  const face = (i: number) => (i === boss ? mogul : portrait(i));
  function actor() {
    const sprite = new THREE.Sprite(upright(new THREE.SpriteMaterial({ map: mogul, alphaTest: 0.18 })));
    scene.add(sprite);
    sprite.scale.set(1.6, 2.2, 1);
    return sprite;
  }
  function board(x: number, y: number, z: number, width: number, reverse = false, parent: THREE.Object3D = scene) {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 144;
    const ctx = canvas.getContext('2d')!;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, (width * 144) / 768),
      new THREE.MeshBasicMaterial({ map }),
    );
    mesh.position.set(x, y, z);
    if (reverse) mesh.rotation.y = Math.PI;
    parent.add(mesh);
    let last = '';
    return (caption: string, color = '#163649') => {
      if (last === caption + color) return;
      last = caption + color;
      mesh.visible = !!caption;
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, 768, 144);
      ctx.strokeStyle = ctx.fillStyle = '#ffeda9';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 752, 128);
      ctx.textAlign = 'center';
      ctx.font = 'bold 78px Georgia';
      ctx.fillText(caption.toUpperCase(), 384, 99, 720);
      map.needsUpdate = true;
    };
  }
  // Every building is a real walk-in shell with a doorway, like the back-road shops.
  // Placement is in the facade's frame: local +z is outward, mapped to world by s (+1 or -1).
  type Room = {
    i: number; x: number; z: number; s: number; w: number; d: number;
    decor: THREE.Group; hostX: number; hostZ: number; height: number;
    exhibit: ReturnType<typeof board>; tenant: THREE.Sprite;
  };
  const rooms: Room[] = [];
  const routes = new Map<string, Landing>();
  const thick = 0.3;
  let lock: Prop | undefined;
  function shell(i: number, x: number, z: number, s: number, w: number, d: number, h: number, door: number) {
    const { name, color } = places[i];
    const at = (lz: number) => z + s * lz;
    const wall = (id: string, px: number, py: number, lz: number, bw: number, bh: number, bd: number) =>
      box(`district-${i}-${id}`, name, px, py, at(lz), bw, bh, bd, color);
    wall('back', x, h / 2, -d / 2 + thick / 2, w, h, thick);
    for (const side of [-1, 1]) wall('side' + side, x + side * (w / 2 - thick / 2), h / 2, 0, thick, h, d);
    const levels = i === 8 ? 5 : i === 9 ? 2 : 1;
    const piece = (w - door) / 2;
    const front = d / 2 - thick / 2;
    for (const side of [-1, 1]) {
      const px = x + side * (door / 2 + piece / 2);
      if (i < 5) {
        wall('front' + side, px, h / 2, front, piece, h, thick);
        continue;
      }
      const windowX = x + side * 3.4;
      wall('jamb' + side, x + side * 1.5, h / 2, front, 1.2, h, thick);
      wall('corner' + side, x + side * 5.1, h / 2, front, .8, h, thick);
      let bottom = 0;
      for (let level = 0; level < levels; level++) {
        const y = 1.6 + level * storey;
        const top = y - .9;
        wall('sill-' + side + '-' + level, windowX, (bottom + top) / 2, front, 2.6, top - bottom, thick);
        const pane = box('glass-' + i + '-' + side + '-' + y, name, windowX, y, at(front), 2.6, 1.8, .08, 0x8ac6cd);
        pane.material.transparent = true;
        pane.material.opacity = .21;
        pane.material.depthWrite = false;
        pane.castShadow = false;
        bottom = y + .9;
      }
      wall('lintel' + side, windowX, (bottom + h) / 2, front, 2.6, h - bottom, thick);
    }
    wall('header', x, (2.8 + h) / 2, front, door, h - 2.8, thick);
    box(`district-${i}-ceiling`, name, x, levels > 1 ? h - .1 : 4.9, z, w - 2 * thick, 0.2, d - 2 * thick, 0xffebce);
    const floor = new THREE.Mesh(
      new THREE.BoxGeometry(w - 2 * thick, 0.1, d - 2 * thick),
      new THREE.MeshStandardMaterial({ color: i === 6 ? 0xd8dde0 : i === 9 ? 0xc9a27a : 0xb38262 }),
    );
    floor.position.set(x, 0.05, z);
    floor.receiveShadow = true;
    scene.add(floor);
    const decor = new THREE.Group();
    scene.add(decor);
    furnish(decor, (...args) => {
      const mesh = box(...args);
      // Slabs remain visible through the glazing even when the small props are culled.
      if (!args[0].includes('-floor-')) decor.add(mesh);
      return mesh;
    }, (px, py, pz, width, reverse) => board(px, py, pz, width, reverse, decor), routes, i, x, z, s, w, levels);
    // The box factory creates axis-aligned colliders. Match the pitch of each stair ramp.
    if (levels > 1) {
      for (const { mesh, collider } of props.values()) {
        if (mesh.parent === decor && mesh.rotation.x) collider.setRotation(mesh.quaternion);
      }
    }
    // Keep the resident in the public part of each plan, clear of the furniture.
    const [u, v] = [[6.7, 5.2], [4.1, 4.8], [5.65, 5.9], [2, 4.8], [4.5, 2.2],
      [], [2, 4.63], [8.6, 5.34], [3.7, 2.42], [5.5, 3]][i];
    const hostX = x + s * (u - w / 2), hostZ = at(v - d / 2);
    const panelZ = at(d / 2 - thick - .05);
    // Use the clear side of each entry, between the door trim and curtains.
    const panelX = x + s * ([0, 6, 7].includes(i) ? -1.45 : 1.45);
    const exhibit = exhibitFrame(i, panelX, panelZ, -s);
    board(x, 2.98, panelZ - s * .08, 3, s > 0)(name);
    const tenant = actor();
    tenant.position.set(hostX, 1.1, hostZ);
    rooms.push({ i, x, z, s, w, d, exhibit, tenant, decor, hostX, hostZ, height: h });
  }
  function homeDoor(x: number, z: number, s: number, d: number) {
    const mesh = box('entry-9', 'Your flat', x, 1.4, z + s * (d / 2 - thick / 2), 1.8, 2.8, thick, 0x214746);
    reskin(mesh, 'panel', 0x214746);
    const door = new Dresser();
    for (const side of [-1, 1]) {
      for (const dx of [-.39, .39]) {
        for (const y of [-.63, .63]) {
          door.block(dx, y, side * .17, .71, 1.12, .05, 0x122f30);
          door.block(dx, y, side * .2, .61, 1.02, .04, 0x326663);
        }
      }
      door.block(.68, -.15, side * .24, .12, .32, .05, 0xb78535);
      door.block(.56, -.12, side * .3, .32, .065, .08, 0xe7be68);
    }
    mesh.add(door.build());
    lock = [...props.values()].find((prop) => prop.mesh === mesh);
  }
  const notices = places.map(({ x, z, name, color }, i) => {
    const back = facesBack(places[i]);
    const s = back ? -1 : 1;
    if (i < 5) {
      // Campaign houses become walkable. The solid box goes, and the leaf opens by day.
      for (const prop of props.values())
        if (prop.id === 'house-' + i) {
          prop.mesh.visible = false;
          prop.collider.setEnabled(false);
        }
      shell(i, x, z + 6, s, 9, 8, 5.2, 1.8);
      return board(x, 3.2, z + 1.78, 3, true);
    }
    if (i === 5) {
      // The bank has a separate shop shell and keeper.
      exhibitFrame(i, x - 4.2, -29.32, 1)(exhibits[i][0]);
      return board(x, 3.8, z - .7, 5);
    }
    const height = i === 8 ? 5 * storey : i === 9 ? 2 * storey : 5;
    // Buildings facing the back road are the same model turned half a circle about the front wall.
    const wallZ = z - 2 * s;
    const exterior = facade(i, height);
    exterior.position.set(x, 0, wallZ);
    exterior.rotation.y = back ? Math.PI : 0;
    scene.add(exterior);
    streetFront(scene, x, wallZ, s, 11, height, i === 9 ? 5 : i);
    const yard = grounds(i);
    yard.position.copy(exterior.position);
    yard.rotation.y = exterior.rotation.y;
    scene.add(yard);
    const cz = wallZ - 4 * s;
    shell(i, x, cz, s, 11, 8, height, 1.8);
    if (i === 9) homeDoor(x, cz, s, 8);
    box('awning-' + i, name, x, 2.8, wallZ + 0.45 * s, 5, 0.16, 1.2, 0xf5c462);
    return board(x, 3.65, wallZ + 0.15 * s, 7, back);
  });
  box('suite-floor', 'Parquet', 0, floor - 0.1, 0, 14, 0.2, 14, 0xb38262);
  box('suite-ceiling', 'Ceiling', 0, floor + 5, 0, 14, 0.2, 14, 0xffebce);
  const walls = [];
  for (const s of [-1, 1]) {
    walls.push(box('suite-side' + s, 'Wallpaper', s * 7, floor + 2.5, 0, 0.2, 5, 14, 0xffffff));
    walls.push(box('suite-end' + s, 'Wallpaper', 0, floor + 2.5, s * 7, 14, 5, 0.2, 0xffffff));
    box('bench' + s, 'Bench', s * 5.8, floor + 0.35, 0, 1.6, 0.7, 5, 0x472732);
    box('cushion' + s, 'Upholstery', s * 5.8, floor + 0.79, 0, 1.7, 0.2, 5, 0xf3cb8b);
    box('panel' + s, s < 0 ? 'Inspect exhibit' : 'Shelves', s * 4, floor + 2.4, -6.84, 3, 2.6, 0.14, 0xbcdade);
  }
  // Papered in white so each room's own colour tints the stripes.
  const paper = finish('stripe', 0xffffff, 0xd9d4cc).map!.clone();
  paper.repeat.set(12, 1);
  for (const wall of walls) {
    wall.material.map = paper;
    wall.userData.catalog = true;
  }
  const trim = new Dresser();
  trim.floor('planks', 0xb0793f, undefined, -6.9, 6.9, -6.9, 6.9, floor + 0.004);
  trim.floor('ceiling', 0xf3ecdc, undefined, -6.9, 6.9, -6.9, 6.9, floor + 4.89, true);
  for (const [x, z, yaw] of [[0, -6.895, 0], [0, 6.895, Math.PI], [-6.895, 0, Math.PI / 2], [6.895, 0, -Math.PI / 2]]) {
    trim.wall('panel', 0x6b4128, undefined, x, z, yaw, 13.8, floor, floor + 1.15);
    trim.rail(x, floor + 1.17, z, yaw, 13.8, 0xf4e8cc, 0.09, 0.04);
    trim.rail(x, floor + 4.82, z, yaw, 13.8, 0xf4e8cc, 0.16, 0.07);
  }
  for (const x of [-3, 3]) trim.block(x, floor + 4.82, 0, 0.3, 0.16, 13.8, 0x5a3a26);
  scene.add(trim.build());
  box('suite-out', 'Return to street', 0, floor + 1.4, 6.8, 2, 2.8, 0.2, 0x533627);
  board(0, floor + 2, 6.65, 1.8, true)('Exit');
  const exhibit = board(-4, floor + 3.45, -6.5, 2.7);
  const interiors = new Map<number, THREE.Group>();
  const plaque = board(0, floor + 3, -6.8, 4);
  const desk = box('suite-desk', 'Desk', 0, floor + 0.55, -4.8, 4, 1.1, 1.4, 0x5e3428);
  const lamp = new THREE.PointLight(0xffedcd, 65, 13);
  lamp.position.set(0, floor + 4, 0);
  scene.add(lamp);
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(7, 0.02, 6),
    new THREE.MeshBasicMaterial({ color: 0x9a253c }),
  );
  rug.position.set(0, floor + 0.02, 0);
  scene.add(rug);
  const contact = actor(),
    opponent = actor();
  const tenants = new Map(rooms.map((r) => [r.i, r.tenant]));
  opponent.position.set(0, floor + 1.1, -2);
  const marker = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.32),
    new THREE.MeshBasicMaterial({ color: 0xffc53f }),
  );
  scene.add(marker);
  const cast = [actor(), actor(), actor()];
  const crowd = Array.from({ length: 10 }, actor);
  const rally = board(0, 3.8, 41, 9, true);
  const banner = board(-31, 5.8, 24.08, 10, true);
  function set(sprite: THREE.Sprite, i: number, x: number, y: number, z: number) {
    sprite.material.map = face(i);
    sprite.position.set(x, y + 1.1, z);
  }
  function refresh(p: Progress) {
    const publicMeeting = p.chapter >= 6 && p.votes[6] === 1;
    const broadcast = p.votes[10];
    const onAir = p.seen.includes('radio-clear');
    rally(publicMeeting ? (p.votes[7] === 2 ? 'Meeting cancelled' : 'One hand • one vote') : '', '#893620');
    banner(broadcast === 1 ? 'Read the deed' : broadcast === 2 ? 'Your next chairman' : '', '#134448');
    crowd.forEach((s, i) => {
      s.visible = publicMeeting && p.votes[7] !== 2 && i < (broadcast === 1 && onAir ? 10 : 4);
      set(s, 5 + i, ((i % 5) - 2) * 1.8, 0, 40 + Math.floor(i / 5) * 1.2);
    });
    opponent.position.set(p.foeX, floor + 1.1, p.foeZ);
    notices.forEach((draw, i) => {
      const seized =
        (i === 3 && p.votes[3] === 2) ||
        (i === 7 && p.votes[1] === 2) ||
        (i === 6 && p.votes[8] === 2) ||
        (i === 4 && p.votes[7] === 2);
      draw(
        seized
          ? 'Seized • Bacon Inc.'
          : i < 5
            ? names[hosts[i]]
            : i === 6 && p.votes[8] === 1
              ? 'Free clinic'
              : i === 9 && !p.purchases[0]
                ? 'For sale'
                : places[i].name,
        seized ? '#882730' : p.chapter >= 10 && p.votes[10] === 1 ? '#126347' : '#163649',
      );
    });
    opponent.visible = p.fight;
    for (const r of rooms) {
      const active = favors.some((f) => {
        const step = favorStep(p, f);
        return step && !step.offer && step.room === r.i;
      });
      r.exhibit(exhibits[r.i][0], active ? '#ab4318' : '#163649');
      r.tenant.visible = r.i !== 9 && !p.fight;
      if (r.i !== 9) set(r.tenant, hosts[r.i], r.hostX, 0, r.hostZ);
    }
    if (lock) {
      // The flat is the one closed door until its deed is bought.
      lock.collider.setEnabled(!p.purchases[0]);
      lock.mesh.visible = !p.purchases[0];
    }
    rug.visible = p.room === 9 && p.purchases[1];
    for (const [id, group] of interiors) group.visible = id === p.room;
    if (p.room >= 0) {
      if (!interiors.has(p.room)) {
        const group = furnishings(p.room);
        group.position.y = floor;
        scene.add(group);
        interiors.set(p.room, group);
      }
      exhibit(exhibits[p.room][0], '#163649');
      lamp.color.setHex(p.room === 6 ? 0xd4faff : p.room === 8 ? 0xffc674 : 0xffedcd);
      const room = places[p.room];
      plaque(room.name);
      for (const wall of walls) wall.material.color.setHex(room.color);
      desk.material.color.setHex(p.room === 6 ? 0xeeeeee : 0x5e3428);
    }
  }
  // Which building's footprint holds this point, or -1.
  function roomAt(x: number, y: number, z: number) {
    if (y < 5 && Math.abs(x - places[5].x) < 5.85 && z > -32.3 && z < -25.6) return 5;

    const r = rooms.find(
      (r) => y < r.height && Math.abs(x - r.x) < r.w / 2 - 0.2 && Math.abs(z - r.z) < r.d / 2 - 0.2,
    );
    return r ? r.i : -1;
  }
  // A spot just inside the doorway, looking at the back wall.
  function inside(i: number) {
    const r = rooms.find((r) => r.i === i)!;
    return { x: r.x, z: r.z + r.s * 1.4, yaw: r.s > 0 ? Math.PI : 0 };
  }
  // House doors are open by day and shut at night, when deliveries use them.
  const doors = [...props.values()].filter((item) => /^door-\d$/.test(item.id));
  const leaves = new Map<number, THREE.Object3D>();
  scene.traverse((node) => {
    if (node.userData.houseDoor !== undefined) {
      node.visible = false;
      leaves.set(node.userData.houseDoor, node);
    }
  });
  function tickDoors(night: boolean, room: number) {
    doors.forEach((door, i) => {
      const shut = night && room !== i;
      if (door.collider.isEnabled() !== shut) door.collider.setEnabled(shut);
      const leaf = leaves.get(i);
      if (leaf && leaf.visible !== shut) leaf.visible = shut;
    });
  }
  // Story actors stay hidden until a scene or objective places them.
  marker.visible = contact.visible = false;
  cast.forEach((sprite) => (sprite.visible = false));
  // Where a building's resident stands, so the story contact can take their place instead of duplicating them.
  function spot(i: number) {
    const r = rooms.find((r) => r.i === i);
    return r && { x: r.hostX, z: r.hostZ };
  }
  // Frame dialogue down the entry aisle so the camera stays on the public side of partitions.
  function sceneMark(i: number) {
    const room = rooms.find(r => r.i === i);
    if (!room) return;
    return { x: room.x, z: room.z + room.s * (i === 7 ? 2 : 1.25) };
  }
  // Two warm lights follow the player into whichever building is nearest. The count never changes, so
  // no shader recompiles, and they fade out before the next building becomes the nearest one.
  const suite = { position: lamp.position.clone(), intensity: lamp.intensity, distance: lamp.distance, decay: lamp.decay };
  const second = matchMedia('(pointer:coarse)').matches ? undefined : new THREE.PointLight(0xffdca8, 0, 9);
  if (second) scene.add(second);
  let lit = false;
  function lightRooms(p: THREE.Vector3) {
    let near: Room | undefined, gap = 8;
    if (p.y < floor - 20)
      for (const r of rooms) {
        const away = p.y < r.height ? Math.hypot(p.x - r.x, p.z - r.z) : Infinity;
        if (away < gap) [near, gap] = [r, away];
      }
    if (!near) {
      if (!lit) return;
      lit = false;
      lamp.position.copy(suite.position);
      lamp.intensity = suite.intensity;
      lamp.distance = suite.distance;
      lamp.decay = suite.decay;
      if (second) second.intensity = 0;
      return;
    }
    const level = Math.max(0, Math.floor((p.y - .2) / storey));
    const y = near.i > 7 ? level * storey + 2.7 : 3.5;
    const strength = (1 - THREE.MathUtils.smoothstep(gap, 5, 8)) * (second ? 2.6 : 4);
    const spread = second ? near.w * .24 : 0;
    for (const [light, side] of [[lamp, -1], [second, 1]] as const) {
      if (!light) continue;
      // Ease between storeys on the stairs, but jump when entering another building.
      const eased = lit && Math.abs(light.position.x - near.x) < 4 ? THREE.MathUtils.lerp(light.position.y, y, .12) : y;
      light.position.set(near.x + side * spread, eased, near.z + near.s * 1.1);
      light.intensity = strength;
      // Gentle falloff: these stand in for bounced light as well, and must not burn nearby walls.
      light.distance = 9;
      light.decay = 0.9;
    }
    lit = true;
  }
  function showInteriors(camera: THREE.Camera) {
    const p = camera.position;
    for (const r of rooms) r.decor.visible = p.y < r.height + 15 && Math.hypot(p.x - r.x, p.z - r.z) < 36;
    lightRooms(p);
  }
  function nearStairs(p: THREE.Vector3) {
    return rooms.some(r => (r.i === 8 || r.i === 9) && p.y < r.height &&
      p.x > r.x + 2.3 && p.x < r.x + 5.2 && p.z > r.z - 3.7 && p.z < r.z + 1.4);
  }
  return { nearStairs, sceneMark, showInteriors, routes, refresh, marker, cast, contact, tenants, opponent, desk, set, roomAt, inside, spot, tickDoors };
}
export type District = ReturnType<typeof district>;
