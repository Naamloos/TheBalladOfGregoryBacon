import { upright } from './upright';
import { model, type Model } from './catalog';
import { streetFront } from './city';
import * as THREE from 'three';
import { Batch, ball, cyl, rbox, slab, std } from './props3d';
import { playMechanical } from './ambience';
import { placeholderPosterTexture, wallPosters } from './placeholders';
import { Dresser, reskin } from './rooms';
import type { Prop } from './main';
import type { Shift } from './shift';
import type { VoiceGender } from './tts';

// The four enterable back-road shops behind the restaurant and the four shopkeepers
// who run them: Arthur Crumb (The Loaf), Millicent Ledger (Gravy Bank), Chipper Hook (Bait & Bytes)
// and Dorothy Lint (Suds).

export type ShopkeeperSpec = {
  id: string;
  name: string;
  role: string;
  voice: VoiceGender;
  shop: string;
  x: number;
  z: number;
  age: string;
  about: string;
  likes: string;
  dislikes: string;
  talk: string[];
  hit: string;
};

export const shopkeepers: ShopkeeperSpec[] = [
  {
    id: 'shopkeeper-loaf',
    name: 'Arthur Crumb',
    role: 'Head Baker · The Loaf',
    shop: 'THE LOAF',
    voice: 'male',
    x: -10.6,
    z: -30.46,
    age: '56',
    about: 'Reopened The Loaf three minutes after Brenda Loaf walked out with her sourdough. Treats dense bread as a municipal duty and inspects restaurant buns with grim disapproval.',
    likes: 'Heavy crusts, Mother #4 starter, silent kneading',
    dislikes: 'Round burger buns, Brenda taking the good proofing basket, yeast jokes',
    talk: [
      'Welcome to The Loaf. Brenda walked out with the sourdough, so I promoted Mother Number Four to senior partner.',
      'Please do not tap the glass. The loaves are resting, and two of them are legally classified as masonry.',
      'Bring me one of your restaurant buns if you want an honest assessment. I will pay eight dollars to make it leave my sight.',
      'Gregory Bacon asked to franchise my crust. I handed him a baguette from 1994 and he broke a cufflink.',
      'A proper loaf requires flour, water, salt and forty-five minutes of quiet disappointment.',
    ],
    hit: 'You have struck a licensed baker with loose merchandise. Please leave before I weigh your posture.',
  },
  {
    id: 'shopkeeper-bank',
    name: 'Millicent Ledger',
    role: 'Vault Manager · Gravy Bank',
    shop: 'GRAVY BANK',
    voice: 'female',
    x: -23,
    z: -30.5,
    age: '62',
    about: 'Branch director of Gravy Bank, where the town stores both its checking accounts and four hundred gallons of emergency municipal gravy behind a twelve-inch vault door.',
    likes: 'Tethered pens, exact change, compound interest on sauces',
    dislikes: 'Unfiled taxes, pen thieves, Gregory trying to mortgage the sleeping bag',
    talk: [
      'Good day. Gravy Bank is open for deposits, balance checks and quiet reflection on your spending habits.',
      'The vault behind me contains forty percent cash and sixty percent reserve gravy. Do not ask which half is earning interest.',
      'Use the kiosk on the east wall to collect your daily municipal gravy dividend. It is ten dollars, and it is taxable.',
      'The pen on this counter has been chained down since 2004. Somebody walked out with three of them and opened a rival branch.',
      'Beverly Talon banks here. She keeps her small notebook in a safety deposit box that smells faintly of stamps.',
    ],
    hit: 'That is an unauthorised deposit. Security consists of a brass railing and my stare, and both are active.',
  },
  {
    id: 'shopkeeper-bytes',
    name: 'Chipper Hook',
    role: 'Tech & Tackle · Bait & Bytes',
    shop: 'BAIT & BYTES',
    voice: 'male',
    x: 10.45,
    z: -30.66,
    age: '38',
    about: 'Runs the town’s only combined live-bait shop and vintage computer repair bench. Firmly believes every crashed PC just needs fresh thermal paste or two nightcrawlers.',
    likes: 'Floppy disks, glowing worm coolers, arcade high scores',
    dislikes: 'Water damage, people asking why bait and computers share a fridge',
    talk: [
      'Welcome to Bait and Bytes. Half the shop is worms, half is memory modules, and I strongly recommend not mixing up the trays.',
      'Try the Slop-Man cabinet by the door. One dollar a play, and if you beat the high score it pays five dollars in warm quarters.',
      'If you ever bring me a car battery or an eyeball from your kitchen, I will pay ten dollars. Do not ask which bench it goes on.',
      'Someone asked me to fix Gregory Bacon’s screensaver of four hundred branches. I checked the code. It is literally one JPEG bouncing.',
      'Turn it off, turn it back on, and if it still smells like carp, bring it back here.',
    ],
    hit: 'Watch the hardware! You almost knocked a perfectly good worm into a motherboard.',
  },
  {
    id: 'shopkeeper-suds',
    name: 'Dorothy Lint',
    role: 'Attendant · Suds Laundromat',
    shop: 'SUDS',
    voice: 'female',
    x: 22.4,
    z: -31.34,
    age: '49',
    about: 'Keeps Suds spotless twenty-four hours a day since Sidney Suds walked out on his drain hose. Maintains an exhaustive bulletin board of every orphaned sock in town.',
    likes: 'Balanced loads, industrial dish soap, clean lint traps',
    dislikes: 'Car batteries in the delicate cycle, unpaired socks, Sidney pacing outside',
    talk: [
      'Welcome to Suds. Please check your pockets before washing. Yesterday someone ran three pickles through permanent press.',
      'Sidney Suds is still pacing on the pavement outside. Tell him his rinse cycle is forgiven if he brings back the red sock from 2019.',
      'Machine Number Three has been shaking since Tuesday. Give it a nudge if you want; it occasionally returns forgotten pocket change.',
      'If you bring dish soap or a sponge from the Slopperia, I will pay eight dollars for the trade secret. You may keep the bottle.',
      'Check the lost sock board on the left wall. Gregory Bacon lost a monogrammed cashmere sock and offered a two-dollar reward.',
    ],
    hit: 'Please do not throw objects in the laundromat. The stain removal fee starts at forty dollars.',
  },
];

export const shopkeeperById = new Map(shopkeepers.map((s) => [s.id, s]));

type BoxFn = (
  id: string,
  name: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  color: number,
  dynamic?: boolean,
  line?: string,
) => THREE.Mesh;

type DetailFn = (x: number, y: number, z: number, w: number, h: number, d: number, color: number) => THREE.Mesh;
type SignFn = (title: string, x: number, y: number, z: number, width: number, color: number, yaw?: number) => void;
type TextFn = (
  value: string,
  x: number,
  y: number,
  z: number,
  size: number,
  color?: number,
  yaw?: number,
  width?: number,
  layer?: number,
) => void;

const shopDefs = [
  { id: 'bank', title: 'GRAVY BANK', x: -23, h: 5.0, accent: 0x287a78, brick: 0xc07b58, floor: 0x3b584d },
  { id: 'loaf', title: 'THE LOAF', x: -9, h: 6.4, accent: 0xc93632, brick: 0xd8bd89, floor: 0x7b563b },
  { id: 'bytes', title: 'BAIT & BYTES', x: 9, h: 6.4, accent: 0x254967, brick: 0x538488, floor: 0x3e4b59 },
  { id: 'suds', title: 'SUDS', x: 23, h: 5.0, accent: 0x975081, brick: 0x88c7ce, floor: 0x4b7f84 },
] as const;

// Replaces the solid back-road shop boxes with real enterable rooms, front doorways,
// translucent display windows, interior lighting and unique interactive props.
export function buildShops(
  scene: THREE.Scene,
  box: BoxFn,
  detail: DetailFn,
  sign: SignFn,
  text: TextFn,
): { washerDrum: THREE.Object3D; vaultWheel: THREE.Object3D } {
  const cream = 0xf2e5c4;
  const steel = std(0xaab3ba, 0.28, 0.75);
  const wood = std(0x8a5b38, 0.72);
  const brass = std(0xd4a62a, 0.3, 0.78);
  const dark = std(0x232933, 0.55);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x85b8b8, transparent: true, opacity: 0.24 });

  const hide = (mesh: THREE.Mesh) => {
    mesh.visible = false;
    return mesh;
  };
  const place = (obj: THREE.Object3D, x: number, y: number, z: number, yaw = 0) => {
    obj.position.set(x, y, z);
    obj.rotation.y = yaw;
    scene.add(obj);
    return obj;
  };

  let washerDrum: THREE.Object3D = new THREE.Group();
  let vaultWheel: THREE.Object3D = new THREE.Group();

  const shopPoster = (id: string, x: number, y: number, z: number) => {
    const spec = wallPosters[id];
    const w = 1.04;
    const h = 1.95;
    hide(box(spec.id, spec.name, x, y, z, w, h, 0.12, 0x262228, false, spec.line));
    detail(x, y, z, w + 0.08, h + 0.08, 0.06, 0x262228);
    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: placeholderPosterTexture(spec), side: THREE.DoubleSide }),
    );
    art.position.set(x, y, z + 0.045);
    scene.add(art);
  };

  for (const s of shopDefs) {
    const cx = s.x;
    const h = s.h;
    const zBack = -32.4;
    const zFront = -25.5;
    const zMid = -29;
    streetFront(scene, cx, zFront, 1, 12, h, 10 + shopDefs.indexOf(s));
    let serial = 0;
    function fit(asset: Model, x: number, z: number, w: number, height: number, d: number,
      turns = 0, bottom = .07) {
      const obj = model(asset, w, height, d, turns);
      obj.position.set(cx + x, bottom + height / 2, z);
      scene.add(obj);
      if (bottom < .1) hide(box('shop-' + s.id + '-fit-' + serial++, s.title, cx + x,
        bottom + height / 2, z, w, height, d, cream));
    }
    function divider(x: number, z: number, w: number, d: number, height = 3) {
      reskin(box('shop-' + s.id + '-partition-' + serial++, s.title, cx + x, height / 2, z, w, height, d, s.accent),
        'panel', s.accent);
      detail(cx + x, height, z, w + .06, .09, d + .06, cream);
    }

    // Exterior shell with open 2.6 m wide front doorway at x in [cx - 1.3, cx + 1.3].
    box(`shop-${s.id}-rear`, `${s.title} back wall`, cx, h / 2, zBack, 12, h, 0.28, s.brick);
    box(`shop-${s.id}-west`, `${s.title} west wall`, cx - 5.86, h / 2, zMid, 0.28, h, 7, s.brick);
    box(`shop-${s.id}-east`, `${s.title} east wall`, cx + 5.86, h / 2, zMid, 0.28, h, 7, s.brick);
    box(`shop-${s.id}-roof`, `${s.title} roof`, cx, h - 0.14, zMid, 12.4, 0.32, 7.4, cream);

    // Front wall: low sills, real glass display windows, doorframe posts and header above door.
    const headH = h - 2.9;
    box(`shop-${s.id}-header`, s.title, cx, 2.9 + headH / 2, zFront, 12, headH, 0.28, s.brick);
    for (const side of [-1, 1]) {
      const wx = cx + side * 3.65;
      box(`shop-${s.id}-sill-${side}`, `${s.title} front wall`, wx, 0.55, zFront, 4.5, 1.1, 0.28, s.brick);
      const pane = box(`shop-${s.id}-glass-${side}`, `${s.title} window`, wx, 2.0, zFront, 4.2, 1.8, 0.08, 0x85b8b8);
      pane.material = glassMat;
      detail(cx + side * 1.36, 1.45, zFront, 0.16, 2.9, 0.32, 0x293d49);
    }

    // Interior floor slab, entrance walkway apron & bright ceiling fluorescent fixture.
    box(`shop-${s.id}-floor`, s.title, cx, 0.04, zMid, 11.5, 0.05, 6.7, s.floor);
    detail(cx, 0.06, zFront + 0.55, 3.0, 0.1, 1.1, 0xb9b4a6);
    const tube = detail(cx, h - 0.36, zMid, 5.8, 0.12, 0.52, 0xfff8d5);
    tube.material = new THREE.MeshBasicMaterial({ color: 0xfff8d5 });

    // Striped awning, rooftop fascia sign & OPEN badge.
    sign(s.title, cx, h - 0.95, zFront + 0.19, 6, s.accent);
    const awning = new Batch();
    const block = new THREE.BoxGeometry();
    for (let j = -5; j <= 5; j++) {
      awning.add(block, std(j % 2 ? s.accent : cream), cx + j, 3.22, zFront + 0.56, 0.32, 0, 0, 1, 0.16, 1.25);
    }
    const glow = std(0xffebaa, 0.4, 0, 0xffcb69, 0.8);
    for (const side of [-1, 1]) {
      awning.add(block, dark, cx + side * 5.52, h / 2, zFront, 0, 0, 0, 0.35, h, 0.42);
      awning.add(block, glow, cx + side * 5.52, 2.2, zFront + 0.25, 0, 0, 0, 0.22, 1.12, 0.12);
      awning.add(block, glow, cx + side * 3.65, h - 0.5, zMid, 0, Math.PI / 2, 0, 4, 0.1, 0.24);
    }
    if (s.id === 'bank') {
      for (const x of [-5, -1.6, 1.6, 5]) {
        awning.add(cyl(0.19, 0.27, 3.06), std(cream), cx + x, 1.53, zFront + 0.33);
        awning.add(cyl(0.33, 0.33, 0.18), brass, cx + x, 3.02, zFront + 0.33);
      }
      for (let j = 0; j < 5; j++)
        awning.add(block, j % 2 ? brass : std(cream), cx, h + 0.14 + j * 0.25, zFront, 0, 0, 0, 11 - j * 2, 0.26, 0.64);
    } else if (s.id === 'loaf') {
      awning.add(ball(1), std(0xc97932), cx, h + 0.64, zFront - 0.5, 0, 0, 0, 2.55, 0.89, 0.82);
      for (let j = -2; j <= 2; j++)
        awning.add(ball(1), std(cream), cx + j * 0.69, h + 1.13 - j * j * 0.04, zFront + 0.04 - j * j * 0.04, 0, 0, -0.5, 0.11, 0.44, 0.21);
    } else if (s.id === 'bytes') {
      awning.add(ball(1), steel, cx, h + 0.94, zFront - 0.3, 0, 0, 0, 2.15, 0.91, 0.58);
      awning.add(cyl(1, 0.12, 1.4, 4), brass, cx + 2.39, h + 0.94, zFront - 0.3, 0, 0, -Math.PI / 2);
      awning.add(ball(0.22), dark, cx - 1.28, h + 1.15, zFront + 0.14);
      awning.add(ball(0.09), glow, cx - 1.33, h + 1.19, zFront + 0.32);
    } else {
      for (const [x, y, r] of [[-1.6, 0.62, 0.73], [0, 1, 1.08], [1.73, 0.52, 0.6], [1.42, 1.69, 0.38]]) {
        awning.add(ball(r), std(0x9be5ed, 0.18), cx + x, h + y, zFront - 0.48);
        awning.add(ball(r * 0.19), glow, cx + x - r * 0.34, h + y + r * 0.48, zFront - 0.48 + r * 0.78);
      }
    }
    scene.add(awning.build(false));
    detail(cx + 2.1, 2.15, zFront + 0.16, 0.92, 0.42, 0.05, 0x162426);
    text('OPEN', cx + 2.1, 2.15, zFront + 0.2, 108, 0x7effa2, 0, 0.85, 2);

    // Shopkeeper collider (visual cutout lives in shopController).
    const keeper = shopkeepers.find((k) => k.id === `shopkeeper-${s.id}`)!;
    hide(box(keeper.id, keeper.name, keeper.x, 1.0, keeper.z, 0.85, 1.9, 0.5, 0xffffff));

    dressShop(scene, s.id, cx, h);

    // --- Bespoke interior builds ---
    if (s.id === 'loaf') {
      // Pastry case and short return form the till.
      hide(box('loaf-counter', 'Bakery display case', cx - 2.45, .55, -29.12, 5.94, 1.1, 1.04, cream));
      const caseBatch = new Batch();
      caseBatch.add(rbox(5.94, .62, 1.04, .04), wood, 0, .31, 0);
      caseBatch.add(rbox(6, .06, 1.08, .02), std(cream), 0, .64, 0);
      for (let j = 0; j < 8; j++)
        fit(j % 2 ? 'croissant' : 'loaf-round', -5 + j * .72, -29.13, .57, .25, .48, 0, .67);
      caseBatch.add(rbox(5.93, .44, 1.02, .02), glassMat, 0, .9, 0);
      place(caseBatch.build(), cx - 2.45, 0, -29.12);
      fit('kitchenCabinet', 1, -29.55, .91, 1.04, 2, 1);
      fit('kitchenBar', -3.27, -26.17, 3.75, 1.04, .75, 2);
      fit('kitchenCoffeeMachine', -4.55, -26.18, .64, .75, .58, 2, 1.11);
      fit('kitchenCabinet', -.5, -31.78, 2.35, .97, .81);
      fit('bookcaseOpenLow', 5.12, -28, .9, 1.42, 2.8, -1);
      for (const dz of [-.88, 0, .88]) fit('loaf-baguette', 5.12, -28 + dz, .72, .24, .26, 0, 1.49);
      for (let j = 0; j < 3; j++) fit('loaf', -1.2 + j * .7, -31.78, .62, .32, .44, 0, 1.04);
      fit('kitchenMicrowave', -2.54, -31.56, 1.1, .69, .8, 0, 1.04);
      fit('kitchenCabinetDrawer', -2.54, -31.56, 1.18, .97, .87);
      fit('bowl', -2.5, -26.14, .51, .28, .51, 0, 1.11);
      divider(2, -31.5, .15, 1.8);
      // Rear deck oven.
      hide(box('loaf-oven', 'Deck oven', cx - 4.7, 1.25, -31.08, 1.8, 2.5, 2.2, 0x8f3a2a));
      const oven = new Batch();
      oven.add(rbox(1.8, 2.5, 2.2, 0.06), std(0x964030, 0.85), 0, 1.25, 0);
      oven.add(rbox(0.1, 0.55, 1.4, 0.02), std(0xff8e36, 0.3, 0, 0xff6218, 1.4), 0.9, 1.35, 0);
      oven.add(rbox(0.14, 0.12, 1.5, 0.02), dark, 0.92, 1.0, 0);
      place(oven.build(), cx - 4.7, 0, -31.08);

      // Mother #4 Sourdough Starter Vat on east wall.
      hide(box('loaf-vat', 'Mother #4 Sourdough Vat', cx + 3.25, 0.65, -28.35, 1.15, 1.3, 1.15, 0x9b6d43));
      const vat = new Batch();
      vat.add(cyl(0.56, 0.52, 1.25, 20), wood, 0, 0.625, 0);
      vat.add(cyl(0.57, 0.57, 0.07, 20), steel, 0, 0.35, 0);
      vat.add(cyl(0.57, 0.57, 0.07, 20), steel, 0, 0.92, 0);
      vat.add(cyl(0.49, 0.49, 0.06, 18), std(0xf5e8c2, 0.4), 0, 1.24, 0);
      place(vat.build(), cx + 3.25, 0, -28.35);

      // Industrial Bread Slicer on the rear counter.
      hide(box('loaf-slicer', 'Industrial bread slicer', cx + 4.4, 0.58, -31.36, 1.0, 1.16, 0.95, 0xaab3ba));
      const slicer = new Batch();
      slicer.add(rbox(1.0, 0.82, 0.95, 0.04), std(cream), 0, 0.41, 0);
      slicer.add(rbox(0.84, 0.36, 0.72, 0.03), steel, 0, 0.98, 0);
      place(slicer.build(), cx + 4.4, 0, -31.36);

      sign('TODAY: DENSE BREAD', cx, 3.1, zBack + 0.25, 4.4, 0x192f3c);
      shopPoster('poster-shop-loaf', cx + 3.9, 2.33, zBack + 0.2);
    } else if (s.id === 'bank') {
      // Mahogany teller counter with brass bars.
      divider(-4.2, -29.45, 3.5, .16);
      divider(-2.51, -29.92, .16, 1);
      divider(-2.51, -32, .16, .8);
      divider(3, -26.16, .16, 1.32);
      divider(4.5, -28.4, 3, .16);
      fit('desk', 4.48, -27.62, 2.22, 1, .95);
      fit('chairCushion', 4.72, -26.35, .86, 1.24, .81, 2);
      fit('table', -2.35, -27.4, 1.54, .95, .7);
      fit('books', -2.3, -27.42, .61, .22, .45, 0, 1.02);
      fit('bookcaseClosedWide', 1.24, -31.75, 2.74, 2.35, .81);
      hide(box('bank-counter', 'Teller counter', cx, 0.57, -29.2, 4.8, 1.14, 1.1, 0x5c3622));
      const teller = new Batch();
      teller.add(rbox(4.8, 1.05, 1.1, 0.04), std(0x5c3622, 0.55), 0, 0.525, 0);
      teller.add(slab(4.92, 1.24, 0.09, 0.06), std(0x284e40, 0.25), 0, 1.05, 0);
      for (let i = 0; i < 6; i++) {
        teller.add(rbox(0.72, 0.68, 0.03, 0.01), std(0x7a4a30, 0.5), (i - 2.5) * 0.79, 0.55, 0.56);
        teller.add(rbox(0.54, 0.5, 0.03, 0.01), std(0x4a2a1a, 0.5), (i - 2.5) * 0.79, 0.55, 0.575);
        teller.add(cyl(0.05, 0.05, 0.03, 18), brass, (i - 2.5) * 0.79, 0.55, 0.595, Math.PI / 2);
      }
      teller.add(rbox(4.84, 0.1, 1.16, 0.02), std(0x2b1a12, 0.6), 0, 0.05, 0);
      teller.add(rbox(4.84, 0.03, 0.03, 0.008), brass, 0, 0.99, 0.56);
      for (let x = -2.1; x <= 2.1; x += 0.35) {
        if (Math.abs(x) < 0.45) continue; // teller window opening
        teller.add(cyl(0.018, 0.018, 0.95, 8), brass, x, 1.6, 0.38);
      }
      teller.add(rbox(4.5, 0.08, 0.08, 0.02), brass, 0, 2.08, 0.38);
      place(teller.build(), cx, 0, -29.2);

      // Tethered bank pen on the teller counter.
      hide(box('bank-pen', 'Tethered bank pen', cx + 1.15, 1.27, -28.72, 0.34, 0.26, 0.34, 0xd4a62a));
      const pen = new Batch();
      pen.add(cyl(0.08, 0.1, 0.05, 14), brass, 0, 0.025, 0);
      pen.add(cyl(0.014, 0.012, 0.22, 10), std(0x162426), 0.03, 0.12, 0, 0, 0, -0.35);
      place(pen.build(), cx + 1.15, 1.14, -28.72);

      // Giant steel Gravy Vault door on west wall.
      hide(box('bank-vault', 'Municipal Gravy Vault', cx - 5.3, 1.45, -30.95, 0.85, 2.7, 2.6, 0x6f7a85));
      const vaultFrame = new Batch();
      vaultFrame.add(rbox(0.45, 2.7, 2.6, 0.06), std(0x59626c, 0.4, 0.7), 0, 1.35, 0);
      vaultFrame.add(cyl(0.95, 0.95, 0.28, 28), steel, 0.28, 1.35, 0, 0, 0, Math.PI / 2);
      place(vaultFrame.build(), cx - 5.45, 0, -30.95);

      // Spinning vault wheel (animated when examined!).
      const wheelGroup = new THREE.Group();
      const wheelBatch = new Batch();
      wheelBatch.add(new THREE.TorusGeometry(0.42, 0.045, 8, 24), brass, 0, 0, 0, 0, Math.PI / 2, 0);
      for (let i = 0; i < 4; i++) {
        wheelBatch.add(cyl(0.025, 0.025, 0.82, 8), brass, 0, 0, 0, (i * Math.PI) / 4, 0, 0);
      }
      wheelGroup.add(wheelBatch.build());
      wheelGroup.position.set(cx - 4.96, 1.35, -30.95);
      scene.add(wheelGroup);
      vaultWheel = wheelGroup;

      // Gravy Bank ATM / Dividend Kiosk by the window.
      hide(box('bank-atm', 'Gravy Bank ATM', cx - 4.95, 1.05, -26.7, 1.1, 2.1, 1.1, 0x205446));
      const atm = new Batch();
      atm.add(rbox(1.05, 2.05, 1.05, 0.05), std(0x205446, 0.4), 0, 1.025, 0);
      atm.add(rbox(0.06, 0.58, 0.68, 0.02), std(0x2ce89d, 0.2, 0, 0x18b578, 0.9), -0.52, 1.44, 0);
      atm.add(rbox(0.18, 0.22, 0.62, 0.02), steel, -0.5, 0.95, 0);
      place(atm.build(), cx - 4.95, 0, -26.7, Math.PI);

      sign('INSURED BY GRAVY', cx, 2.93, zBack + 0.25, 3.1, 0x192f3c);
      shopPoster('poster-shop-bank', cx + 3.9, 2.33, zBack + 0.2);
    } else if (s.id === 'bytes') {
      // A low aquarium keeps the repair clerk visible over the fish.
      hide(box('bytes-counter', 'Checkout', cx - 3.62, .59, -26.45, 3.15, 1.04, .84, cream));
      fit('kitchenBar', -3.62, -26.45, 3.15, 1.04, .84, 2, .1);
      fit('coatRackStanding', -5, -28.54, .8, 2.4, .84);
      fit('laptop', -3.62, -26.48, .82, .5, .55, 2, 1.14);
      divider(2.5, -26.66, .16, 2.3, 2.1);
      hide(box('shop-bytes-tank', 'Aquarium', cx - .2, .72, -29, 3.68, 1.44, 1.05, 0x354d66));
      detail(cx - .2, .33, -29, 3.68, .64, 1.05, 0x194358);
      detail(cx - .2, 1.4, -29, 3.68, .1, 1.05, 0x283244);
      const tank = detail(cx - .2, 1, -29, 3.64, .72, 1.02, 0x66e9ea);
      tank.material = new THREE.MeshPhysicalMaterial({color: 0x3cdee1, transparent: true, opacity: .31});
      for (let j = 0; j < 4; j++)
        fit('fish', -1.5 + j * .85, -29, .71, .31, .26, j % 2 ? 1 : -1, .78 + j % 2 * .18);
      fit('desk', 1.4, -31.78, 3, .85, .74);
      // CRT Repair Bench on east wall.
      hide(box('bytes-pc', 'Vintage PC repair bench', cx + 4.5, 0.72, -30.98, 1.6, 1.44, 2.2, 0xd8ceb8));
      fit('desk', 4.52, -30.98, 1.45, .78, 2.12, -1, .1);
      fit('computerScreen', 4.82, -30.92, .4, .7, 1.07, -1, .88);
      fit('computerKeyboard', 4.18, -30.9, .36, .08, .86, -1, .88);
      fit('computerMouse', 4.15, -30.22, .21, .08, .15, -1, .88);
      fit('chairRounded', 3.36, -29.95, .71, 1.03, .71, 1);

      hide(box('bytes-worms', 'Live worm cooler', cx - 4.5, 0.56, -31.08, 1.5, 1.12, 1.9, 0x2f8c8a));
      const cooler = new Batch();
      cooler.add(rbox(1.45, 0.96, 1.85, 0.06), std(0x2f8c8a, 0.35), 0, 0.48, 0);
      cooler.add(rbox(1.5, 0.14, 1.9, 0.05), std(cream, 0.4), 0, 1.01, 0);
      cooler.add(rbox(0.08, 0.28, 1.2, 0.02), std(0x98ffe8, 0.2, 0, 0x3edec0, 1.0), 0.72, 0.62, 0);
      place(cooler.build(), cx - 4.5, 0, -31.08);

      // Playable Slop-Man Arcade Cabinet by the front-east wall.
      hide(box('bytes-arcade', 'Slop-Man Arcade Cabinet', cx + 4.75, 1.02, -27.1, 1.05, 2.04, 1.0, 0x2b2152));
      const cab = new Batch();
      cab.add(rbox(1.0, 2.0, 0.95, 0.05), std(0x2b2152, 0.4), 0, 1.0, 0);
      cab.add(rbox(0.08, 0.28, 0.84, 0.02), std(0xffcf46, 0.2, 0, 0xffa629, 1.2), 0.49, 1.82, 0);
      cab.add(rbox(0.08, 0.56, 0.72, 0.02), std(0x4bf0ff, 0.2, 0, 0x25c4e6, 0.95), 0.48, 1.32, 0);
      cab.add(rbox(0.32, 0.12, 0.88, 0.02), std(0xc93632, 0.4), 0.56, 0.96, 0);
      cab.add(cyl(0.02, 0.02, 0.12, 8), dark, 0.62, 1.06, -0.18);
      cab.add(new THREE.SphereGeometry(0.045, 10, 8), std(0xffcf46), 0.62, 1.13, -0.18);
      place(cab.build(), cx + 4.75, 0, -27.1, Math.PI);

      sign('WORMS · RAM · NO REFUNDS', cx, 3.1, zBack + 0.25, 4.8, 0x192f3c);
      shopPoster('poster-shop-bytes', cx + 3.9, 2.33, zBack + 0.2);
    } else if (s.id === 'suds') {
      // Attendant counter.
      divider(-4.25, -28, 3.5, .15, 1.42);
      fit('benchCushion', -4, -26.43, 3, .94, .87, 2);
      fit('table', -.25, -29.54, 4.5, .95, 1.06);
      fit('bag', -1.65, -29.54, .48, .59, .42, 0, 1.02);
      for (const z of [-31.42, -30.26, -29.1]) fit('dryer', -4.96, z, 1.18, 1.32, 1.1, 1);
      hide(box('suds-counter', 'Laundromat desk', cx - 2.13, .52, -31.16, 2.12, 1.04, .85, 0x357b84));
      fit('kitchenBar', -2.13, -31.16, 2.12, 1, .85, 0, .1);

      // Row of 4 front-load washers along the east wall (Washer #3 visibly spins!).
      for (let i = 0; i < 4; i++) {
        const wz = -31.1 + i * 1.22;
        const id = i === 2 ? 'suds-washer-spin' : `suds-washer-${i}`;
        const label = i === 2 ? 'Washer #3 (Unbalanced)' : `Washing machine #${i + 1}`;
        hide(box(id, label, cx + 4.9, 0.62, wz, 1.05, 1.24, 1.05, 0xeef3f5));
        if (i !== 2) {
          fit('washer', 4.9, wz, 1.04, 1.16, 1.04, -1, .1);
          continue;
        }
        const w = new Batch();
        w.add(rbox(1.0, 1.2, 1.0, 0.05), std(0xeef3f5, 0.35), 0, 0.6, 0);
        w.add(new THREE.TorusGeometry(0.32, 0.045, 8, 22), steel, -0.5, 0.58, 0, 0, Math.PI / 2, 0);
        w.add(cyl(0.29, 0.29, 0.05, 18), std(0x2a5464, 0.2), -0.49, 0.58, 0, 0, 0, Math.PI / 2);
        w.add(rbox(0.06, 0.16, 0.82, 0.02), std(0x293d49), -0.49, 1.06, 0);
        place(w.build(), cx + 4.9, 0, wz);
        if (i === 2) {
          // Spinning soapy sock inside Washer #3's porthole!
          const drum = new THREE.Group();
          const spinBatch = new Batch();
          spinBatch.add(rbox(0.05, 0.16, 0.12, 0.02), std(0xd93b3b), 0, 0.12, 0.06);
          spinBatch.add(rbox(0.05, 0.12, 0.14, 0.02), std(0xffef9e), 0, -0.1, -0.08);
          spinBatch.add(rbox(0.05, 0.11, 0.11, 0.02), std(0x7be0ff), 0, 0.02, -0.13);
          drum.add(spinBatch.build(false));
          drum.position.set(cx + 4.37, 0.58, wz);
          scene.add(drum);
          washerDrum = drum;
        }
      }

      // Change machine by the entrance.
      hide(box('suds-changer', 'Quarter change machine', cx + 2.4, 1.15, -26.54, 0.85, 1.65, 0.9, 0x265c6b));
      const ch = new Batch();
      ch.add(rbox(0.8, 1.6, 0.85, 0.05), std(0x265c6b, 0.4), 0, 0.8, 0);
      ch.add(rbox(0.06, 0.34, 0.58, 0.02), std(0xffcf46, 0.3), 0.41, 1.24, 0);
      ch.add(rbox(0.12, 0.24, 0.42, 0.02), dark, 0.39, 0.62, 0);
      place(ch.build(), cx + 2.4, 0, -26.54, Math.PI);

      // Lost sock board behind the folding island.
      hide(box('suds-socks', 'Lost sock notice board', cx + 2, 0.85, -31.57, 2.1, 1.7, 1.2, 0x9c7248));
      const board = new Batch();
      board.add(rbox(1.1, 0.84, 2.0, 0.04), std(cream, 0.4), 0, 0.42, 0);
      board.add(rbox(0.12, 1.0, 1.75, 0.03), std(0x9c7248, 0.8), -0.5, 1.48, 0);
      // Tiny pinned socks on the board.
      for (const [dz, col] of [
        [-0.5, 0xd43b38],
        [0, 0xffd562],
        [0.48, 0x5c6bc0],
      ] as const) {
        board.add(rbox(0.06, 0.24, 0.14, 0.02), std(col), -0.43, 1.52, dz, 0, 0, 0.12);
      }
      place(board.build(), cx + 2, 0, -31.57, Math.PI / 2);

      sign('NO CAR BATTERIES IN DELICATE', cx, 3.0, zBack + 0.25, 5.2, 0x192f3c);
      shopPoster('poster-shop-suds', cx - 3.9, 2.46, zBack + 0.2);
    }
  }

  return { washerDrum, vaultWheel };
}

const looks = {
  loaf: { wall: ['plaster', 0xf6e2b6, 0], low: ['subway', 0xf7efe0, 0xb8603c], floor: ['hex', 0xc0714a, 0x74402a] },
  bank: { wall: ['damask', 0x2f5a4c, 0x40705f], low: ['panel', 0x5c3622, 0], floor: ['checker', 0xece5d4, 0x50655c] },
  bytes: { wall: ['pegboard', 0x7a98a6, 0], low: ['panel', 0x254967, 0], floor: ['planks', 0x66584e, 0] },
  suds: { wall: ['plaster', 0xd9f0f2, 0], low: ['subway', 0xbfe4e8, 0x5c8f98], floor: ['checker', 0xf4f1e8, 0x8ac3c9] },
} as const;

// Linings for one shop, then the stock and fittings that make it look in business.
function dressShop(scene: THREE.Scene, id: keyof typeof looks, cx: number, h: number) {
  const room = new Dresser();
  const look = looks[id];
  const top = h - 0.31, back = -32.255, front = -25.645, side = 5.715;
  const east = Math.PI / 2, west = -Math.PI / 2;
  const panel = (x: number, z: number, yaw: number, w: number, y0: number, y1: number) => {
    const split = 1.2;
    room.wall(look.low[0], look.low[1], look.low[2] || undefined, x, z, yaw, w, y0, Math.min(y1, split));
    room.wall(look.wall[0], look.wall[1], look.wall[2] || undefined, x, z, yaw, w, Math.max(y0, split), y1);
    if (y0 < split && y1 > split) room.rail(x, split, z, yaw, w, 0xf2e5c4, 0.09, 0.03);
    if (y1 === top) room.rail(x, top - 0.08, z, yaw, w, 0xf2e5c4, 0.14, 0.05);
  };
  panel(cx, back, 0, side * 2, 0, top);
  panel(cx - side, -28.95, east, 6.6, 0, top);
  panel(cx + side, -28.95, west, 6.6, 0, top);
  panel(cx, front, Math.PI, side * 2, 2.9, top);
  for (const dir of [-1, 1]) panel(cx + dir * 3.65, front, Math.PI, 4.1, 0, 1.08);
  room.floor(look.floor[0], look.floor[1], look.floor[2] || undefined, cx - side, cx + side, back, front, 0.07);
  room.floor('ceiling', 0xf3ecdc, undefined, cx - side, cx + side, back, front, top, true);
  // Exposed joists break up the tall ceilings.
  for (const z of [-31, -27.4]) room.block(cx, top - 0.1, z, side * 2, 0.2, 0.22, 0x5a3a26);

  if (id === 'loaf') {
    room.shelf('loaves', cx - 0.5, back, 0, 2.9, [1.6, 2.08]);
    room.shelf('loaves', cx - side, -27.3, east, 2.6, [1.45, 2.05, 2.65]);
    room.shelf('jars', cx + side, -30.3, west, 2, [1.7, 2.3]);
    room.notice('TODAY', ['THE VERDICT  $6', 'THE APPEAL  $7', 'HEELS, LOOSE  $1'], cx + side, 2.7, -28, west, 2.2, 1.4);
    room.notice('EST. THIS MORNING', ['Mother No. 4, Senior Partner'], cx, 4.55, back, 0, 4.6, 0.9, '#7a2e22');
    room.clock(cx + 2.8, 1.95, back, 0);
    for (const x of [-4, -2.1, -0.2]) room.pendant(cx + x, top, -28.85, top - 3.05, 0xc93632);
    for (const [x, y, z] of [[2.9, 0, -31.75], [3.45, 0, -31.65], [3.15, 0.42, -31.72]]) {
      room.add(ball(0.33), std(0xead9b5, 0.95), cx + x, y + 0.27, z, 0, 0, 0, 0.95, 0.75, 0.75);
      room.add(cyl(0.07, 0.17, 0.13, 10), std(0xead9b5, 0.95), cx + x, y + 0.54, z);
    }
    room.rug(cx, -26.3, 0.07, 2.4, 1.1, 0x8a2f28, 0xe8cf9c);
  } else if (id === 'bank') {
    // Safety deposit boxes, each with its own keyhole.
    room.block(cx - 1.25, 1.35, back + 0.04, 2.2, 2.1, 0.08, 0x59626c, 0, 0.02, 0.4, 0.7);
    for (let column = 0; column < 7; column++)
      for (let row = 0; row < 8; row++) {
        const x = cx - 2.18 + column * 0.31, y = 0.45 + row * 0.26;
        room.block(x, y, back + 0.09, 0.28, 0.23, 0.04, 0xaab3ba, 0, 0.012, 0.3, 0.8);
        room.block(x, y - 0.03, back + 0.115, 0.05, 0.06, 0.012, 0xd4a62a, 0, 0.006, 0.3, 0.8);
      }
    for (const [x, kind, caption] of [[-3.9, 'pig', 'FOUNDER'], [-1.5, 'chart', 'GRAVY INDEX'], [1.5, 'loaf', 'COLLATERAL']] as const)
      room.frame(kind, caption, cx + x, 3.86, back, 0, 0.95, 0.85, 0xb8892a);
    room.clock(cx + 3.9, 3.9, back, 0);
    for (const x of [-5.55, 5.55])
      for (const z of [-32.05, -25.85]) {
        room.add(cyl(0.16, 0.2, top, 14), std(0xece3cc, 0.5), cx + x, top / 2, z);
        room.add(cyl(0.25, 0.25, 0.16, 14), std(0xd4a62a, 0.3, 0.8), cx + x, top - 0.08, z);
        room.add(cyl(0.25, 0.27, 0.18, 14), std(0x3c2418, 0.4), cx + x, 0.09, z);
      }
    room.notice('TODAY\'S RATE', ['BROWN  1.02', 'WHITE  0.98', 'SOCKS  NO'], cx + side, 2.6, -30.4, west, 1.9, 1.3);
    for (const x of [-2, 2]) room.pendant(cx + x, top, -27.4, 1.3, 0xd4a62a);
    room.rug(cx, -27, 0.07, 2.6, 2.4, 0x7a1f2c, 0xd4a62a);
    room.plant(cx - 2.9, -26.2, 0.06, 1.1, 0xd4a62a);
  } else if (id === 'bytes') {
    room.shelf('boxes', cx - side, -28.4, east, 2.8, [1.55, 2.2, 2.85]);
    room.shelf('jars', cx + 0.2, back, 0, 2.2, [1.55, 2.05]);
    // Rods on pegs, spare reels and a prize catch.
    for (let i = 0; i < 5; i++) {
      const y = 3.55 + i * 0.22;
      room.add(cyl(0.012, 0.028, 2.5, 8), std([0x8a5b38, 0x2b3238, 0xc93632][i % 3], 0.5), cx - 3.7, y, back + 0.08, 0, 0, Math.PI / 2 + 0.03);
      room.add(cyl(0.085, 0.085, 0.07, 14), std(0xaab3ba, 0.25, 0.85), cx - 4.75, y - 0.06, back + 0.1, Math.PI / 2);
    }
    for (let i = 0; i < 4; i++) room.add(new THREE.TorusGeometry(0.17, 0.045, 8, 20), std([0x2f8c8a, 0x222a33][i % 2], 0.6), cx - 2 + i * 0.45, 1.6, back + 0.06);
    room.frame('fish', 'THE ONE THAT COMPILED', cx - 0.4, 4.45, back, 0, 1.9, 1.1);
    room.frame('eye', 'BLUE SCREEN', cx + 2.2, 4.45, back, 0, 0.9, 1.1, 0x2b3238);
    room.notice('BENCH FEES', ['REBOOT  $20', 'WORMS  $3/DOZ', 'BOTH AT ONCE  NO'], cx + side, 2.55, -28.9, west, 2, 1.35);
    for (const x of [-1.2, 0.8]) room.pendant(cx + x, top, -29, top - 2.9, 0x254967);
    for (const [x, z] of [[2.9, -31.9], [3.35, -31.95]]) {
      room.block(cx + x, 0.25, z, 0.4, 0.4, 0.4, 0xd8ceb8, 0.2);
      room.block(cx + x, 0.65, z, 0.34, 0.36, 0.34, 0xc9c0aa, -0.15);
    }
    room.rug(cx, -26.5, 0.07, 2.4, 1.4, 0x254967, 0x4bf0ff);
  } else {
    room.shelf('bottles', cx - side, -30.3, east, 3, [1.85, 2.4]);
    room.shelf('towels', cx - 1.6, back, 0, 2.4, [1.55, 2.05]);
    room.notice('PRICES', ['WASH  $2', 'DRY  $2', 'FORGIVE  $9'], cx + side, 2.55, -29.3, west, 2.2, 1.35, '#5c2d55');
    room.clock(cx + 3.9, 2.35, back, 0);
    // Galvanised duct run with hangers above the machines.
    const duct = std(0xc7ced4, 0.32, 0.85);
    room.add(cyl(0.22, 0.22, 6.6, 16), duct, cx + 5.05, top - 0.55, -28.95, Math.PI / 2);
    room.add(cyl(0.18, 0.18, 10.4, 16), duct, cx - 0.1, top - 0.5, back + 0.35, 0, 0, Math.PI / 2);
    for (let z = -31.5; z < -26; z += 1.1) {
      room.add(new THREE.TorusGeometry(0.23, 0.022, 6, 18), duct, cx + 5.05, top - 0.55, z);
      room.add(cyl(0.012, 0.012, 0.35, 6), duct, cx + 5.05, top - 0.17, z);
    }
    for (const [x, color] of [[0.6, 0xf2e5c4], [1.45, 0x8ac3c9]] as const) {
      room.add(cyl(0.3, 0.23, 0.36, 18), std(color, 0.7), cx + x, 1.2, -29.54);
      for (let i = 0; i < 6; i++)
        room.add(ball(0.11, 8), std([0xc93632, 0x4a5a8a, 0xf2e5c4][i % 3], 0.95), cx + x + Math.cos(i * 2.4) * 0.13, 1.38 + (i % 2) * 0.05, -29.54 + Math.sin(i * 2.4) * 0.13, 0, 0, 0, 1, 0.6, 1);
    }
    for (const x of [-2.4, 2.4]) room.pendant(cx + x, top, -28.2, 1.2, 0x975081);
    room.plant(cx + 3.5, -26.2, 0.06, 1.1);
    room.rug(cx, -26.6, 0.07, 2.2, 1.4, 0x975081, 0xf2e5c4);
  }
  scene.add(room.build());
}

type ShopContext = {
  shift: Shift;
  dialogue: (name: string, line: string, voice: VoiceGender) => void;
  say: (line: string) => void;
  effect: (name: 'angry' | 'wow' | 'shock' | 'boom' | 'sad') => void;
  returnProp: (item: Prop) => void;
  renderShift: () => void;
  has: (upgrade: string) => boolean;
  talk: (keeper: string) => void;
};

const sockBulletins = [
  'LOST SOCK #1: Single crimson dress sock (2019). Suspect: Sidney Suds. Reward: closure.',
  'LOST SOCK #2: Monogrammed cashmere sock ("G.B."). Gregory Bacon offers $2 and a handshake.',
  'LOST SOCK #3: Wet frog-sized wool sock. If found, do not dry. Glen Ribbit prefers it damp.',
  'LOST SOCK #4: Left sock only. Right sock filed for legal separation in March.',
];

const arcadeNames = [
  'RANDALL ROO',
  'GREGORY BACON',
  'PETRIK HOP',
  'MOUSEBERT',
  'BEVERLY TALON',
  'GAIL MAIL',
];

export function shopController(
  scene: THREE.Object3D,
  byId: Map<string, Prop>,
  rig: { washerDrum: THREE.Object3D; vaultWheel: THREE.Object3D },
  ctx: ShopContext,
) {
  const loader = new THREE.TextureLoader();
  const sprites = shopkeepers.map((spec) => {
    const map = loader.load(`/${spec.id}.webp`);
    map.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(
      upright(new THREE.SpriteMaterial({ map, transparent: true, alphaTest: 0.25 })),
    );
    sprite.scale.set(1.28, 1.92, 1);
    sprite.position.set(spec.x, 0.96, spec.z);
    scene.add(sprite);
    return { spec, sprite, line: 0, bounce: 0 };
  });

  // Per-day shop bonuses so each shop has a genuine daily interaction without infinite money exploits.
  const claimed = new Set<string>();
  let washerRunning = true;
  let vaultSpin = 0;
  let sockIndex = 0;
  let ovenTaps = 0;
  let clock = 0;

  const shopFixtureIds = [
    ...shopkeepers.map((s) => s.id),
    'loaf-counter',
    'loaf-oven',
    'loaf-vat',
    'loaf-slicer',
    'bank-counter',
    'bank-pen',
    'bank-vault',
    'bank-atm',
    'bytes-counter',
    'bytes-pc',
    'bytes-worms',
    'bytes-arcade',
    'suds-counter',
    'suds-washer-0',
    'suds-washer-1',
    'suds-washer-spin',
    'suds-washer-3',
    'suds-changer',
    'suds-socks',
  ];

  function award(key: string, amount: number) {
    claimed.add(key);
    ctx.shift.boss += amount;
    ctx.renderShift();
    playMechanical('cash');
  }

  function resetDay() {
    claimed.clear();
  }

  function tick(dt: number) {
    clock += dt;
    for (const s of sprites) {
      if (s.bounce > 0) s.bounce = Math.max(0, s.bounce - dt);
      const hop = s.bounce > 0 ? Math.abs(Math.sin(s.bounce * 18)) * 0.14 : 0;
      const breath = Math.sin(clock * 2.1 + s.spec.x) * 0.015;
      s.sprite.position.y = 0.96 + hop + breath;
    }
    if (washerRunning) rig.washerDrum.rotation.x += dt * 7.5;
    if (vaultSpin > 0) {
      rig.vaultWheel.rotation.x += dt * 4.2;
      vaultSpin = Math.max(0, vaultSpin - dt);
    }
  }

  function keeperOf(id: string) {
    return sprites.find((s) => s.spec.id === id);
  }

  function talkKeeper(id: string, held?: Prop): boolean {
    const k = keeperOf(id);
    if (!k) return false;
    k.bounce = 0.45;
    // Special daily prop exchanges per shopkeeper!
    if (id === 'shopkeeper-loaf' && held?.id === 'bun') {
      ctx.returnProp(held);
      if (!claimed.has('loaf-bun')) {
        award('loaf-bun', ctx.has('up-loaf-contract') ? 12 : 8);
        ctx.dialogue(
          k.spec.name,
          'Suspiciously spherical. Zero artisanal trauma. Here is your disposal fee for taking this bun back to your branch.',
          k.spec.voice,
        );
      } else {
        ctx.dialogue(
          k.spec.name,
          'I already paid you to remove a bun today. Please stop showing me round bread.',
          k.spec.voice,
        );
      }
      return true;
    }
    if (id === 'shopkeeper-bytes' && (held?.id === 'battery' || held?.id === 'eyeball')) {
      ctx.returnProp(held);
      if (!claimed.has('bytes-part')) {
        award('bytes-part', ctx.has('up-bytes-bench') ? 15 : 10);
        ctx.dialogue(
          k.spec.name,
          held.id === 'battery'
            ? 'Clean twelve-volt power for the worm cooler. Here is the consultation fee, and you can keep the battery.'
            : 'Remarkable optical clarity. Fits right on the bait shelf. Here is the specimen inspection fee.',
          k.spec.voice,
        );
      } else {
        ctx.dialogue(
          k.spec.name,
          'I already paid my daily parts stipend. My worm cooler is humming nicely.',
          k.spec.voice,
        );
      }
      return true;
    }
    if (id === 'shopkeeper-suds' && (held?.id === 'soap' || held?.id === 'sponge')) {
      ctx.returnProp(held);
      if (!claimed.has('suds-clean')) {
        award('suds-clean', ctx.has('up-suds-coins') ? 12 : 8);
        ctx.dialogue(
          k.spec.name,
          'Industrial restaurant grade. Exactly what Machine Three needs. Take this fee for letting me copy the label.',
          k.spec.voice,
        );
      } else {
        ctx.dialogue(
          k.spec.name,
          'Thank you, I already copied your detergent formula today.',
          k.spec.voice,
        );
      }
      return true;
    }
    ctx.talk(id);
    return false;
  }

  function use(id: string, held?: Prop): boolean {
    if (shopkeeperById.has(id)) return talkKeeper(id, held);

    if (id === 'loaf-counter') {
      ctx.say('Three loaves of The Verdict. Weight: 9 pounds each. Shelf life: indefinite.');
    } else if (id === 'loaf-oven') {
      ovenTaps++;
      playMechanical('coffee');
      ctx.say(
        ovenTaps % 2
          ? 'Deck oven reads 480 degrees. Smells like sourdough and old grudges.'
          : 'Warm enough to bake bread or settle an argument.',
      );
    } else if (id === 'loaf-vat') {
      playMechanical('clunk');
      const arthur = keeperOf('shopkeeper-loaf')!;
      arthur.bounce = 0.35;
      ctx.dialogue(
        arthur.spec.name,
        'Please do not stir Mother Number Four without written consent. She remembers every spoon.',
        arthur.spec.voice,
      );
    } else if (id === 'loaf-slicer') {
      playMechanical('switch');
      ctx.say('Industrial bread slicer. Set permanently to "Thick and Judgemental".');
    } else if (id === 'bank-counter') {
      return talkKeeper('shopkeeper-bank');
    } else if (id === 'bank-pen') {
      playMechanical('clunk');
      ctx.say('The pen snaps back on its brass chain. Security since the 2004 pen shortage.');
    } else if (id === 'bank-vault') {
      vaultSpin = 1.2;
      playMechanical('vault');
      const milli = keeperOf('shopkeeper-bank')!;
      milli.bounce = 0.35;
      ctx.dialogue(
        milli.spec.name,
        'That wheel controls forty percent of the county gravy reserve. Please remove your hand from fiscal policy.',
        milli.spec.voice,
      );
    } else if (id === 'bank-atm') {
      if (!claimed.has('bank-dividend')) {
        award('bank-dividend', ctx.has('up-bank-gold') ? 15 : 10);
        ctx.say(
          'Gravy Bank ATM: Collected daily $' + (ctx.has('up-bank-gold') ? 15 : 10) + ' Municipal Gravy Dividend. Balance: $' +
            ctx.shift.balance +
            ' · Tax owed: $' +
            Math.ceil(ctx.shift.taxOwed) +
            '.',
        );
      } else {
        playMechanical('switch');
        ctx.say(
          'Gravy Bank ATM: Balance $' +
            ctx.shift.balance +
            ' · Tax owed $' +
            Math.ceil(ctx.shift.taxOwed) +
            '. Daily dividend already collected.',
        );
      }
    } else if (id === 'bytes-counter') {
      return talkKeeper('shopkeeper-bytes', held);
    } else if (id === 'bytes-pc') {
      playMechanical('switch');
      ctx.say('Beige 486 tower. BIOS reports: "Keyboard not found. Press F1 to contemplate."');
    } else if (id === 'bytes-worms') {
      playMechanical('clunk');
      ctx.say('Live worm cooler (4 °C). Label reads: "Do not install into PCI slot."');
    } else if (id === 'bytes-arcade') {
      playMechanical('arcade');
      const score = 1200 + Math.floor(Math.random() * 8800);
      const rival = arcadeNames[Math.floor(Math.random() * arcadeNames.length)];
      if (!claimed.has('bytes-jackpot') && score >= 6200) {
        award('bytes-jackpot', 5);
        ctx.say(`SLOP-MAN HIGH SCORE: ${score.toLocaleString()}! Beat ${rival} and won $5 in warm quarters.`);
      } else {
        ctx.shift.personal += 1;
        ctx.renderShift();
        ctx.say(`SLOP-MAN ($1): Scored ${score.toLocaleString()}. Still behind ${rival}.`);
      }
    } else if (id === 'suds-counter') {
      return talkKeeper('shopkeeper-suds', held);
    } else if (id === 'suds-washer-spin') {
      washerRunning = !washerRunning;
      playMechanical('clunk');
      if (!claimed.has('suds-change')) {
        const change = ctx.has('up-suds-coins') ? 8 : 4;
        award('suds-change', change);
        ctx.say('Nudged Washer #3. It coughed up $' + change + ' in forgotten pocket change.');
      } else {
        ctx.say(washerRunning ? 'Washer #3 resumed its violent spin cycle.' : 'Washer #3 paused. The building stopped shaking.');
      }
    } else if (id.startsWith('suds-washer-')) {
      playMechanical('switch');
      ctx.say('Empty front-load washer. Smells faintly of lavender and someone else’s pickles.');
    } else if (id === 'suds-changer') {
      playMechanical('clunk');
      ctx.say('Quarter change machine. Dispenses exact change for bills you forgot to bring.');
    } else if (id === 'suds-socks') {
      ctx.say(sockBulletins[sockIndex++ % sockBulletins.length]);
    }
    return false;
  }

  function hit(id: string, item: Prop) {
    const k = keeperOf(id);
    if (!k) return;
    // Allow throwing the requested item directly to a shopkeeper too!
    if (
      (id === 'shopkeeper-loaf' && item.id === 'bun') ||
      (id === 'shopkeeper-bytes' && (item.id === 'battery' || item.id === 'eyeball')) ||
      (id === 'shopkeeper-suds' && (item.id === 'soap' || item.id === 'sponge'))
    ) {
      talkKeeper(id, item);
      return;
    }
    k.bounce = 0.55;
    ctx.effect('angry');
    ctx.dialogue(k.spec.name, k.spec.hit, k.spec.voice);
  }

  function accepts(id: string, item: Prop) {
    return (
      (id === 'shopkeeper-loaf' && item.id === 'bun') ||
      (id === 'shopkeeper-bytes' && (item.id === 'battery' || item.id === 'eyeball')) ||
      (id === 'shopkeeper-suds' && (item.id === 'soap' || item.id === 'sponge'))
    );
  }

  function hint(id: string, held?: Prop) {
    const k = shopkeeperById.get(id);
    if (k) {
      if (id === 'shopkeeper-loaf' && held?.id === 'bun') return 'Show bun to Arthur Crumb (+$' + (ctx.has('up-loaf-contract') ? 12 : 8) + ')';
      if (id === 'shopkeeper-bytes' && (held?.id === 'battery' || held?.id === 'eyeball'))
        return 'Inspect ' + held.name + ' with Chipper (+$' + (ctx.has('up-bytes-bench') ? 15 : 10) + ')';
      if (id === 'shopkeeper-suds' && (held?.id === 'soap' || held?.id === 'sponge'))
        return 'Share ' + held.name + ' with Dorothy (+$' + (ctx.has('up-suds-coins') ? 12 : 8) + ')';
      return 'Talk to ' + k.name;
    }
    if (id === 'loaf-oven') return 'Check deck oven';
    if (id === 'loaf-vat') return 'Inspect Mother #4 starter';
    if (id === 'loaf-slicer') return 'Check bread slicer';
    if (id === 'loaf-counter') return 'Inspect dense loaves';
    if (id === 'bank-atm') return claimed.has('bank-dividend') ? 'Check account balance' : 'Collect $' + (ctx.has('up-bank-gold') ? 15 : 10) + ' gravy dividend';
    if (id === 'bank-vault') return 'Spin Gravy Vault wheel';
    if (id === 'bank-pen') return 'Borrow bank pen';
    if (id === 'bank-counter') return 'Talk to Millicent Ledger';
    if (id === 'bytes-arcade') return 'Play Slop-Man ($1)';
    if (id === 'bytes-worms') return 'Check live worm cooler';
    if (id === 'bytes-pc') return 'Inspect vintage PC';
    if (id === 'bytes-counter') return 'Talk to Chipper Hook';
    if (id === 'suds-washer-spin') return washerRunning ? 'Nudge / pause Washer #3' : 'Restart Washer #3';
    if (id.startsWith('suds-washer-')) return 'Check washer';
    if (id === 'suds-changer') return 'Use quarter changer';
    if (id === 'suds-socks') return 'Read Lost Sock Board';
    if (id === 'suds-counter') return 'Talk to Dorothy Lint';
    return '';
  }

  // Expose collider lookup sanity so unused byId warning never fires.
  void byId;

  return {
    ids: shopFixtureIds,
    keeperIds: shopkeepers.map((s) => s.id),
    get washerActive() {
      return washerRunning;
    },
    tick,
    use,
    hit,
    accepts,
    hint,
    resetDay,
  };
}
