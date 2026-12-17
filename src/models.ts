import * as THREE from 'three';

export function modelSpecial(item: THREE.Mesh, id: string) {
  function part(geometry: THREE.BufferGeometry, color: number, x = 0, y = 0, z = 0) {
    const piece = new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color, roughness: 0.48 }));
    piece.position.set(x, y, z);
    piece.castShadow = true;
    item.add(piece);
    return piece;
  }
  const orb = (r: number, c: number, x = 0, y = 0, z = 0) =>
    part(new THREE.SphereGeometry(r, 20, 14), c, x, y, z);
  const ring = (r: number, t: number, c: number) => part(new THREE.TorusGeometry(r, t, 12, 32), c);
  const bar = (w: number, h: number, d: number, c: number, x: number, y: number, z: number) =>
    part(new THREE.BoxGeometry(w, h, d), c, x, y, z);
  item.geometry.dispose();
  switch (id) {
    case 'tire':
      item.geometry = new THREE.TorusGeometry(0.212, 0.096, 14, 36);
      for (let i = 0; i < 18; i++) {
        const a = (i * Math.PI) / 9;
        bar(0.064, 0.021, 0.15, 0x353544, 0.299 * Math.sin(a), 0.299 * Math.cos(a), 0).rotation.z = -a;
      }
      ring(0.202, 0.012, 0xf5ebca).position.z = 0.096;
      break;
    case 'paste':
      item.geometry = new THREE.CylinderGeometry(0.13, 0.072, 0.46, 24);
      part(new THREE.CylinderGeometry(0.074, 0.074, 0.11, 12), 0x246ca5, 0, -0.26);
      bar(0.273, 0.04, 0.05, 0xf5f2ea, 0, 0.24, 0);
      for (const side of [-1, 1])
        bar(0.16, 0.27, 0.03, side === 1 ? 0x409bd9 : 0xef4944, 0, 0.01, side * 0.091).rotation.z = -0.2;
      break;
    case 'rock':
      item.geometry = new THREE.DodecahedronGeometry(0.245);
      for (let i = 0; i < 7; i++)
        part(
          new THREE.IcosahedronGeometry(0.09),
          i % 2 ? 0xa99f8b : 0x736854,
          0.18 * Math.sin(i),
          -0.11,
          0.16 * Math.cos(i),
        );
      break;
    case 'lava':
      item.geometry = new THREE.CylinderGeometry(0.23, 0.175, 0.46, 16);
      const magma = part(new THREE.CylinderGeometry(0.21, 0.21, 0.03, 24), 0xff7800, 0, 0.23);
      magma.material.emissive.setHex(0xf93e04);
      for (let i = 0; i < 6; i++) orb(0.046, 0xffcb24, 0.14 * Math.sin(i), 0.25, 0.13 * Math.cos(i));
      ring(0.22, 0.017, 0x272531).rotation.x = Math.PI / 2;
      break;
    case 'clock':
      item.geometry = new THREE.CylinderGeometry(0.225, 0.225, 0.21, 32).rotateX(Math.PI / 2);
      for (const side of [-1, 1]) {
        orb(0.092, 0xd64434, 0.135 * side, 0.19).scale.y = 0.8;
        bar(0.04, 0.1, 0.04, 0x333333, 0.12 * side, -0.21, 0).rotation.z = 0.34 * side;
        part(new THREE.CircleGeometry(0.196, 32), 0xffefd5, 0, 0, side * 0.107).rotation.y =
          side < 0 ? Math.PI : 0;
        bar(0.02, 0.16, 0.012, 0x263244, 0, 0.075, side * 0.115);
        bar(0.11, 0.021, 0.012, 0x263244, 0.045, 0.02, side * 0.115).rotation.z = 0.45;
      }
      break;
    case 'snail':
      item.geometry = new THREE.SphereGeometry(0.18, 22, 16);
      orb(0.12, 0xa9b54b, 0.04, -0.127).scale.set(2.4, 0.74, 1);
      for (const side of [-1, 1]) {
        const coil = ring(0.101, 0.021, 0x603825);
        coil.position.z = 0.15 * side;
        bar(0.023, 0.22, 0.022, 0x798036, 0.245, 0.01, 0.054 * side);
        orb(0.05, 0xfef1c7, 0.245, 0.133, 0.054 * side);
        orb(0.024, 0x16131e, 0.28, 0.14, 0.065 * side);
      }
      break;
    case 'cactus':
      item.geometry = new THREE.CapsuleGeometry(0.103, 0.415, 6, 16);
      for (const side of [-1, 1]) {
        bar(0.17, 0.088, 0.09, 0x478445, side * 0.129, -0.042, 0);
        part(new THREE.CapsuleGeometry(0.056, 0.16, 5, 12), 0x529e52, 0.202 * side, 0.047);
        for (let i = -1; i <= 1; i++) orb(0.018, 0xf8d597, 0.047 * side, i * 0.111, 0.093);
      }
      orb(0.063, 0xff5384, 0, 0.308);
      part(new THREE.CylinderGeometry(0.153, 0.12, 0.17, 16), 0xc96036, 0, -0.254);
      break;
    default:
      item.geometry = new THREE.SphereGeometry(0.183, 28, 20);
      for (let i = 0; i < 3; i++) {
        const halo = ring(0.204 + 0.022 * i, 0.009, 0xb780ff);
        halo.material.emissive.setHex(0x8014e4);
        halo.rotation.set(0.55 + i, 0.38 * i, 0.15);
      }
  }
}
