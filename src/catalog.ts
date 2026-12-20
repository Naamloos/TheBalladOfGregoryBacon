import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const names = [
  'chair',
  'cars/sedan',
  'cars/van',
  'cars/taxi',
  'cars/garbage-truck',
  'cars/hatchback-sports',
  'bathroomSink',
  'toilet',
  'bedDouble',
  'bedSingle',
  'bench',
  'benchCushion',
  'bookcaseOpen',
  'bookcaseClosedWide',
  'books',
  'cardboardBoxClosed',
  'chairDesk',
  'computerScreen',
  'desk',
  'dryer',
  'kitchenBar',
  'kitchenCabinet',
  'kitchenSink',
  'kitchenStove',
  'lampRoundFloor',
  'lampRoundTable',
  'lampSquareCeiling',
  'loungeChair',
  'loungeSofa',
  'pottedPlant',
  'radio',
  'rugRectangle',
  'stoolBar',
  'kitchenFridgeLarge',
  'trashcan',
  'hoodLarge',
  'computerKeyboard',
  'computerMouse',
  'chairCushion',
  'chairRounded',
  'loungeDesignSofa',
  'loungeSofaLong',
  'loungeChairRelax',
  'bookcaseOpenLow',
  'kitchenMicrowave',
  'kitchenStoveElectric',
  'lampWall',
  'ceilingFan',
  'kitchenFridgeSmall',
  'kitchenCabinetDrawer',
  'tableCoffee',
  'sideTableDrawers',
  'bathroomMirror',
  'bread',
  'bag-flat',
  'shaker-pepper',
  'cup',
  'mug',
  'carton-small',
  'cooking-spatula',
  'frying-pan',
  'bowl',
  'table',
  'tableRound',
  'televisionVintage',
  'washer',
  'washerDryerStacked',
  'kitchenCoffeeMachine',
  'shower',
  'coatRackStanding',
  'laptop',
  'loaf',
  'loaf-baguette',
  'loaf-round',
  'rollingPin',
  'fish',
  'croissant',
  'bottle-ketchup',
  'bottle-musterd',
  'shaker-salt',
  'cheese',
  'can',
  'cup-coffee',
  'donut-sprinkles',
  'plate',
  'bag',
  'tree_oak',
  'tree_pineDefaultA',
  'rock_smallA',
  'cactus_short',
] as const;
export type Model = typeof names[number];
const models = new Map<Model, THREE.Group>();

export async function loadCatalog() {
  const loader = new GLTFLoader();
  await Promise.all(names.map(async name => {
    const { scene } = await loader.loadAsync('/models/' + name + '.glb');
    const bounds = new THREE.Box3().setFromObject(scene);
    const size = bounds.getSize(new THREE.Vector3());
    scene.position.sub(bounds.getCenter(new THREE.Vector3()));
    scene.traverse(node => {
      if (node instanceof THREE.Mesh) {
        node.castShadow = node.receiveShadow = true;
        node.userData.catalog = true;
      }
    });
    const unit = new THREE.Group();
    unit.add(scene);
    unit.scale.set(1 / size.x, 1 / size.y, 1 / size.z);
    models.set(name, unit);
  }));
}

// Match existing collider extents, including quarter-turn placements.
export function model(name: Model, w: number, h: number, d: number, turns = 0) {
  const copy = models.get(name)!.clone();
  copy.scale.multiply(new THREE.Vector3(turns % 2 ? d : w, h, turns % 2 ? w : d));
  copy.rotation.y = turns * Math.PI / 2;
  return copy;
}

export const replacements: Partial<Record<string, Model>> = {
  'ware-dryer-ottoman': 'dryer', 'ware-flour-sack': 'bag-flat', 'ware-bread-stool': 'stoolBar',
  beans: 'can', bun: 'bread', 'soda-cup': 'cup',
  rock: 'rock_smallA', cactus: 'cactus_short', ketchup: 'bottle-ketchup',
  mustard: 'bottle-musterd', 'salt-shaker': 'shaker-salt', cheese: 'cheese',
  'junk-toilet': 'toilet', 'ware-masonry-loaf': 'loaf', 'ware-baguette': 'loaf-baguette',
  'ware-rolling-pin': 'rollingPin', 'ware-armchair': 'loungeChair', 'ware-crt': 'televisionVintage',
  'ware-worm-tin': 'can', 'ware-desk': 'desk', 'ware-trophy-fish': 'fish',
};
