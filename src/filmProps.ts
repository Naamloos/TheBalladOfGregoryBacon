import * as THREE from 'three';
import type { FilmProp } from './chapters';

// Camera-only objects. Keep gameplay colliders and quest inventory untouched.
export function filmProp(kind: FilmProp) {
  const prop = new THREE.Group();
  const cream = 0xffedc4, ink = 0x182737, gold = 0xffb534, red = 0xbc3027;
  function block(color: number, x: number, y: number, z: number, w: number, h: number, d = 0.02) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(x, y, z);
    prop.add(mesh);
    return mesh;
  }
  function disc(color: number, x: number, y: number, z: number, r: number) {
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(r, 32), new THREE.MeshBasicMaterial({ color }));
    mesh.position.set(x, y, z);
    prop.add(mesh);
  }
  if (kind === 'coin' || kind === 'key') {
    const key = kind === 'key';
    const x = key ? -0.21 : 0;
    disc(ink, x, 0, 0, key ? 0.15 : 0.25);
    disc(gold, x, 0, 0.01, key ? 0.13 : 0.23);
    disc(ink, x, 0, 0.02, key ? 0.065 : 0.17);
    if (key) {
      block(gold, 0.1, 0, 0, 0.42, 0.07);
      for (const tooth of [0.16, 0.27]) block(gold, tooth, -0.06, 0, 0.06, 0.12);
    } else {
      disc(gold, 0, 0.01, 0.03, 0.1);
      block(gold, 0, 0.07, 0.04, 0.27, 0.04);
    }
  } else if (kind === 'chair') {
    for (const x of [-0.29, 0.29]) {
      block(ink, x, 0, -0.25, 0.06, 1.12, 0.06);
      block(ink, x, -0.29, 0.25, 0.06, 0.55, 0.06);
    }
    block(red, 0, 0.37, -0.25, 0.65, 0.26, 0.08);
    block(red, 0, -0.04, 0, 0.68, 0.1, 0.62);
  } else if (kind === 'radio') {
    block(ink, 0, 0, 0, 0.76, 0.45, 0.21);
    block(cream, 0.2, 0.1, 0.12, 0.25, 0.08);
    block(red, 0.18, 0.1, 0.14, 0.03, 0.09);
    disc(gold, 0.23, -0.08, 0.12, 0.07);
    for (let j = -3; j <= 3; j++) block(cream, -0.16, j * 0.045, 0.12, 0.29, 0.018);
    block(ink, -0.35, 0.46, 0, 0.025, 0.54).rotation.z = 0.34;
  } else if (kind === 'ballot') {
    block(ink, 0, 0, 0, 0.84, 0.64, 0.53);
    block(red, 0, 0.33, 0, 0.9, 0.08, 0.57);
    block(cream, 0, 0.47, 0, 0.36, 0.22).rotation.z = 0.16;
    disc(gold, 0, 0, 0.28, 0.15);
  } else if (kind === 'film' || kind === 'photo') {
    block(cream, 0, 0, 0, 0.58, 0.73);
    block(ink, 0, 0.04, 0.02, 0.52, 0.59);
    if (kind === 'film') {
      block(0x99ecff, 0, 0.05, 0.04, 0.032, 0.52);
      for (const side of [-1, 1])
        for (let j = 0; j < 5; j++)
          block(0x99ecff, side * 0.1, 0.21 - j * 0.078, 0.04, 0.17, 0.026).rotation.z = -side * 0.35;
      block(gold, 0.14, -0.16, 0.06, 0.055, 0.076);
    } else {
      disc(cream, 0, 0.13, 0.04, 0.125);
      block(cream, 0, -0.135, 0.04, 0.36, 0.18);
    }
  } else {
    const ticket = kind === 'ticket';
    block(ticket ? gold : cream, 0, 0, 0, ticket ? 0.74 : 0.52, ticket ? 0.34 : 0.72);
    for (let j = 0; j < (ticket ? 3 : 6); j++)
      block(j ? ink : red, 0, (ticket ? 0.09 : 0.27) - j * 0.073, 0.02, j ? 0.39 : 0.27, j ? 0.017 : 0.04);
    disc(ticket ? ink : red, ticket ? 0.29 : 0.12, ticket ? 0 : -0.24, 0.03, 0.058);
  }
  return prop;
}
