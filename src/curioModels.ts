import * as THREE from 'three';
import { Batch, ball, cyl, lathe, rbox, std } from './props3d';
import { painting } from './rooms';

// Builders for the interactive world objects. Each model's origin is the centre of its footprint at its
// base (or the centre of its back for wall pieces) and +Z is its front. `part` is what moves when used.
export type Model = { group: THREE.Group; part?: THREE.Object3D };

const steel = () => std(0xaab3ba, 0.3, 0.75);
const dark = () => std(0x222a31, 0.5, 0.2);
const gold = () => std(0xd4a62a, 0.28, 0.8);
const paper = () => std(0xf4efe0, 0.85);
const wood = () => std(0x7a4a2e, 0.65);

export function label(lines: string[], w: number, h: number, paperColor = '#1d2b2c', ink = '#ffeda9') {
  return painting(w, h, (c, cw, ch) => {
    c.fillStyle = paperColor;
    c.fillRect(0, 0, cw, ch);
    c.strokeStyle = c.fillStyle = ink;
    c.lineWidth = Math.max(2, ch * 0.025);
    c.strokeRect(c.lineWidth, c.lineWidth, cw - 2 * c.lineWidth, ch - 2 * c.lineWidth);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const row = (ch * 0.84) / lines.length;
    lines.forEach((line, i) => {
      c.font = `${Math.round(row * (i ? 0.6 : 0.78))}px 'Luckiest Guy', Impact`;
      c.fillText(line, cw / 2, ch * 0.08 + row * (i + 0.56), cw * 0.9);
    });
  }, 0.22);
}

function put(group: THREE.Object3D, mesh: THREE.Object3D, x: number, y: number, z: number, rx = 0) {
  mesh.position.set(x, y, z);
  mesh.rotation.x = rx;
  group.add(mesh);
  return mesh;
}

function made(build: (b: Batch) => void) {
  const b = new Batch();
  build(b);
  return b.build(false);
}

export function meter(title: string, price: string, color = 0x364a5c): Model {
  const group = made((b) => {
    b.add(cyl(0.13, 0.16, 0.06), dark(), 0, 0.03, 0);
    b.add(cyl(0.035, 0.045, 0.95), steel(), 0, 0.52, 0);
    b.add(rbox(0.34, 0.44, 0.2, 0.08), std(color, 0.35, 0.3), 0, 1.2, 0);
    b.add(cyl(0.17, 0.17, 0.2, 24), std(color, 0.35, 0.3), 0, 1.42, 0, Math.PI / 2);
    b.add(rbox(0.06, 0.015, 0.02, 0.004), dark(), 0.07, 1.05, 0.105);
    for (const x of [-0.09, -0.04]) b.add(cyl(0.017, 0.017, 0.025), gold(), x, 1.05, 0.105, Math.PI / 2);
  });
  const part = put(group, label([title, price], 0.28, 0.3, '#f4efe0', '#7a1f2c'), 0, 1.28, 0.108);
  return { group, part };
}

export function kiosk(title: string, price: string, color = 0x205446): Model {
  const group = made((b) => {
    b.add(rbox(0.78, 0.1, 0.5, 0.02), dark(), 0, 0.05, 0);
    b.add(rbox(0.72, 1.45, 0.42, 0.06), std(color, 0.4, 0.2), 0, 0.82, 0);
    b.add(rbox(0.8, 0.1, 0.52, 0.03), gold(), 0, 1.59, 0);
    b.add(rbox(0.6, 0.46, 0.03, 0.01), dark(), 0, 1.22, 0.215);
    b.add(rbox(0.42, 0.14, 0.06, 0.012), steel(), 0, 0.82, 0.22);
    b.add(rbox(0.3, 0.02, 0.03, 0.004), dark(), 0, 0.84, 0.255);
    b.add(rbox(0.34, 0.2, 0.05, 0.01), dark(), 0, 0.46, 0.21);
    for (let i = 0; i < 9; i++)
      b.add(rbox(0.055, 0.04, 0.02, 0.006), steel(), -0.16 + (i % 3) * 0.08, 0.72 - Math.floor(i / 3) * 0.055, 0.22);
  });
  const part = put(group, label([title, price], 0.55, 0.4, '#0f2b2a', '#7effc8'), 0, 1.22, 0.235);
  return { group, part };
}

export function sign(lines: string[], w = 0.7, h = 0.5, bg = '#f4efe0', ink = '#2b2230'): Model {
  const group = made((b) => {
    b.add(rbox(w + 0.07, h + 0.07, 0.04, 0.012), wood(), 0, 0, 0.02);
    for (const x of [-w / 2, w / 2])
      for (const y of [-h / 2, h / 2]) b.add(ball(0.014, 8), gold(), x, y, 0.048);
  });
  put(group, label(lines, w, h, bg, ink), 0, 0, 0.043);
  return { group, part: group };
}

export function post(lines: string[], w = 0.8, h = 0.55): Model {
  const group = made((b) => {
    for (const x of [-w / 2 + 0.05, w / 2 - 0.05]) b.add(cyl(0.025, 0.03, 1.2), dark(), x, 0.6, -0.02);
    b.add(rbox(w + 0.08, h + 0.08, 0.05, 0.015), dark(), 0, 1.2, 0);
  });
  const part = put(group, label(lines, w, h, '#f4efe0', '#2b2230'), 0, 1.2, 0.03);
  return { group, part };
}

// A framed photograph made from one of the existing character cutouts.
export function photo(image: string, caption: string, standing = false, columns = 1, rows = 1, cell = 0): Model {
  const group = made((b) => {
    b.add(rbox(0.5, 0.6, 0.035, 0.012), gold(), 0, standing ? 0.3 : 0, 0.018);
    if (standing) b.add(rbox(0.08, 0.36, 0.02, 0.008), dark(), 0, 0.17, -0.07, -0.42);
  });
  const print = painting(0.43, 0.53, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#a9cfd8');
    sky.addColorStop(1, '#e9d2a4');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff8e6';
    c.fillRect(0, h * 0.82, w, h * 0.18);
    c.fillStyle = '#2b2230';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = `${Math.round(h * 0.085)}px 'Luckiest Guy', Impact`;
    c.fillText(caption, w / 2, h * 0.91, w * 0.92);
  }, 0.2);
  const art = new Image();
  art.onload = () => {
    const map = print.material.map!;
    const canvas = map.image as HTMLCanvasElement;
    const sw = art.naturalWidth / columns, sh = art.naturalHeight / rows;
    const scale = Math.min(canvas.width / sw, (canvas.height * 0.8) / sh);
    canvas.getContext('2d')!.drawImage(art, (cell % columns) * sw, Math.floor(cell / columns) * sh, sw, sh,
      (canvas.width - sw * scale) / 2, canvas.height * 0.82 - sh * scale, sw * scale, sh * scale);
    map.needsUpdate = true;
  };
  art.src = image;
  put(group, print, 0, standing ? 0.3 : 0, 0.04);
  return { group, part: group };
}

// Loose documents lying flat: contracts, bills, letters and newspapers.
export function document(title: string, detail: string, newsprint = false): Model {
  const group = made((b) => {
    b.add(rbox(0.36, 0.012, 0.46, 0.003), wood(), 0, 0.006, 0);
    b.add(rbox(0.3, 0.008, 0.02, 0.002), paper(), 0.03, 0.016, 0.21, 0, 0.3);
  });
  const sheet = put(group, label([title, detail, '— — — —'], 0.32, 0.42, newsprint ? '#aaa592' : '#bdb49a', '#17121c'), 0, 0.022, 0, -Math.PI / 2);
  group.add(made((b) => {
    b.add(rbox(0.12, 0.025, 0.035, 0.008), steel(), 0, 0.035, -0.205);
    b.add(cyl(0.008, 0.008, 0.19, 8), std(0x9c2b2b, 0.4), 0.2, 0.014, 0.04, Math.PI / 2, 0, 0.3);
  }));
  return { group, part: sheet };
}

export function radio(color = 0x8a3a3a): Model {
  const group = made((b) => {
    b.add(rbox(0.52, 0.3, 0.2, 0.06), std(color, 0.4), 0, 0.17, 0);
    for (const x of [-0.18, 0.18]) b.add(cyl(0.015, 0.015, 0.03), dark(), x, 0.015, 0);
    for (let i = 0; i < 7; i++) b.add(rbox(0.2, 0.012, 0.012, 0.004), dark(), -0.1, 0.09 + i * 0.027, 0.105);
    b.add(rbox(0.16, 0.07, 0.012, 0.006), paper(), 0.13, 0.23, 0.103);
    for (const x of [0.09, 0.18]) b.add(cyl(0.032, 0.032, 0.035), gold(), x, 0.11, 0.11, Math.PI / 2);
    b.add(cyl(0.005, 0.005, 0.36, 6), steel(), 0.22, 0.46, -0.05, 0, 0, -0.35);
  });
  return { group, part: group };
}

export function jar(color = 0xd4a62a, text = 'SAVINGS'): Model {
  const group = made((b) => {
    b.add(cyl(0.12, 0.12, 0.26, 20), new THREE.MeshPhysicalMaterial({ color: 0xdff5f5, transparent: true, opacity: 0.35 }), 0, 0.13, 0);
    for (let i = 0; i < 22; i++)
      b.add(cyl(0.028, 0.028, 0.008, 12), std(color, 0.3, 0.7), Math.sin(i * 2.4) * 0.07, 0.012 + i * 0.006, Math.cos(i * 2.4) * 0.07, Math.sin(i) * 0.3);
    b.add(cyl(0.128, 0.128, 0.035, 20), steel(), 0, 0.278, 0);
  });
  put(group, label([text], 0.14, 0.06, '#f4efe0', '#2b2230'), 0, 0.14, 0.123);
  return { group, part: group };
}

export function trophy(text: string): Model {
  const group = made((b) => {
    b.add(rbox(0.24, 0.1, 0.18, 0.012), wood(), 0, 0.05, 0);
    b.add(lathe('cup', [[0.001, 0], [0.07, 0.01], [0.02, 0.05], [0.02, 0.13], [0.11, 0.2], [0.13, 0.34], [0.115, 0.34], [0.09, 0.22], [0.001, 0.2]], 24), gold(), 0, 0.1, 0);
    for (const x of [-0.14, 0.14]) b.add(new THREE.TorusGeometry(0.05, 0.012, 8, 20), gold(), x, 0.36, 0);
  });
  put(group, label([text], 0.2, 0.06, '#d4a62a', '#2b2230'), 0, 0.05, 0.093);
  return { group, part: group };
}

export function safe(): Model {
  const group = made((b) => {
    b.add(rbox(0.6, 0.66, 0.5, 0.05), std(0x39444d, 0.4, 0.65), 0, 0.37, 0);
    for (const x of [-0.23, 0.23]) b.add(rbox(0.09, 0.05, 0.4, 0.012), dark(), x, 0.025, 0);
  });
  const door = new THREE.Group();
  door.add(made((b) => {
    b.add(rbox(0.48, 0.52, 0.04, 0.012), std(0x4d5963, 0.35, 0.7), 0.24, 0, 0);
    b.add(cyl(0.075, 0.075, 0.035, 24), steel(), 0.24, 0.05, 0.035, Math.PI / 2);
    b.add(rbox(0.15, 0.025, 0.025, 0.008), gold(), 0.24, -0.1, 0.035);
    for (const y of [-0.18, 0.18]) b.add(cyl(0.022, 0.022, 0.09), dark(), 0.01, y, 0.01);
  }));
  put(group, door, -0.24, 0.37, 0.265);
  return { group, part: door };
}

export function cage(occupant = 0xd8a05a): Model {
  const group = made((b) => {
    b.add(rbox(0.66, 0.1, 0.4, 0.03), std(0x287a78, 0.4), 0, 0.05, 0);
    for (let x = -0.3; x <= 0.31; x += 0.075)
      for (const z of [-0.18, 0.18]) b.add(cyl(0.005, 0.005, 0.34, 6), steel(), x, 0.27, z);
    for (let z = -0.12; z <= 0.13; z += 0.08)
      for (const x of [-0.3, 0.3]) b.add(cyl(0.005, 0.005, 0.34, 6), steel(), x, 0.27, z);
    b.add(rbox(0.66, 0.025, 0.4, 0.008), steel(), 0, 0.45, 0);
    b.add(ball(0.075), std(occupant, 0.9), 0.14, 0.17, 0, 0, 0, 0, 1.3, 1, 1);
    b.add(ball(0.048), std(occupant, 0.9), 0.24, 0.2, 0);
    for (const z of [-0.025, 0.025]) b.add(ball(0.008, 8), dark(), 0.283, 0.215, z);
  });
  const wheel = new THREE.Group();
  wheel.add(made((b) => {
    b.add(new THREE.TorusGeometry(0.11, 0.009, 8, 28), gold());
    for (let i = 0; i < 4; i++) b.add(cyl(0.004, 0.004, 0.22, 6), gold(), 0, 0, 0, 0, 0, (i * Math.PI) / 4);
  }));
  put(group, wheel, -0.14, 0.23, 0);
  return { group, part: wheel };
}

export function tank(): Model {
  const group = made((b) => {
    b.add(rbox(0.82, 0.08, 0.38, 0.015), dark(), 0, 0.04, 0);
    b.add(rbox(0.76, 0.34, 0.32, 0.01), new THREE.MeshPhysicalMaterial({ color: 0x4fd0dc, transparent: true, opacity: 0.3 }), 0, 0.25, 0);
    b.add(rbox(0.82, 0.05, 0.38, 0.012), dark(), 0, 0.45, 0);
    b.add(rbox(0.75, 0.035, 0.31, 0.006), std(0xc9b184, 0.9), 0, 0.097, 0);
    for (let i = 0; i < 5; i++) b.add(new THREE.ConeGeometry(0.018, 0.19, 5), std(0x3f8a48), -0.3 + i * 0.035, 0.2, -0.08);
    for (let i = 0; i < 6; i++) b.add(ball(0.009, 8), steel(), 0.28, 0.16 + i * 0.045, -0.05);
  });
  const fish = new THREE.Group();
  fish.add(made((b) => {
    b.add(ball(0.06), std(0xf08a30, 0.35), 0, 0, 0, 0, 0, 0, 1.4, 0.8, 0.5);
    b.add(new THREE.ConeGeometry(0.045, 0.07, 4), std(0xf08a30, 0.35), -0.105, 0, 0, 0, 0, -Math.PI / 2);
    b.add(ball(0.009, 8), dark(), 0.055, 0.012, 0.028);
  }));
  put(group, fish, 0.05, 0.26, 0.02);
  return { group, part: fish };
}

export function plush(color: number): Model {
  const fur = std(color, 0.95);
  const group = made((b) => {
    b.add(ball(0.13), fur, 0, 0.14, 0, 0, 0, 0, 1, 1.1, 0.9);
    b.add(ball(0.095), fur, 0, 0.34, 0);
    for (const s of [-1, 1]) {
      b.add(ball(0.035, 10), fur, s * 0.07, 0.43, 0);
      b.add(ball(0.055, 10), fur, s * 0.12, 0.06, 0.07);
      b.add(ball(0.04, 10), fur, s * 0.14, 0.2, 0.02);
      b.add(ball(0.014, 8), dark(), s * 0.035, 0.36, 0.083);
    }
    b.add(ball(0.035, 10), paper(), 0, 0.31, 0.08);
    b.add(rbox(0.16, 0.035, 0.03, 0.01), std(0xc93632), 0, 0.255, 0.09);
  });
  return { group, part: group };
}

export function bust(material = gold()): Model {
  const group = made((b) => {
    b.add(rbox(0.42, 0.08, 0.34, 0.015), dark(), 0, 0.04, 0);
    b.add(rbox(0.3, 0.14, 0.24, 0.015), std(0xe8e0d0, 0.3), 0, 0.15, 0);
    b.add(ball(0.17), material, 0, 0.34, 0, 0, 0, 0, 1.2, 0.8, 0.85);
    b.add(ball(0.13), material, 0, 0.54, 0.01);
    b.add(cyl(0.06, 0.068, 0.07, 18), material, 0, 0.515, 0.135, Math.PI / 2);
    for (const s of [-1, 1]) {
      b.add(new THREE.ConeGeometry(0.05, 0.1, 8), material, s * 0.1, 0.66, 0, 0, 0, -s * 0.55);
      b.add(ball(0.013, 8), dark(), s * 0.05, 0.57, 0.12);
      b.add(ball(0.012, 8), dark(), s * 0.022, 0.515, 0.175);
    }
    b.add(new THREE.TorusGeometry(0.032, 0.006, 8, 20), steel(), 0.052, 0.57, 0.135);
  });
  return { group, part: group };
}

export function dispenser(text: string, color = 0xc93632): Model {
  const group = made((b) => {
    b.add(rbox(0.3, 0.4, 0.16, 0.05), std(color, 0.35), 0, 0, 0.08);
    b.add(rbox(0.18, 0.02, 0.02, 0.004), dark(), 0, -0.13, 0.165);
    b.add(cyl(0.022, 0.022, 0.03), steel(), 0.09, 0.14, 0.17, Math.PI / 2);
  });
  const part = put(group, label([text], 0.23, 0.1), 0, 0.04, 0.163);
  put(group, label(['$'], 0.11, 0.11, '#f4efe0', '#7a1f2c'), 0, -0.07, 0.163);
  return { group, part };
}

export function slot(): Model {
  const group = made((b) => {
    b.add(rbox(0.2, 0.28, 0.08, 0.025), steel(), 0, 0, 0.04);
    b.add(rbox(0.012, 0.09, 0.012, 0.003), dark(), 0, 0.04, 0.085);
    b.add(rbox(0.11, 0.05, 0.02, 0.008), dark(), 0, -0.08, 0.082);
  });
  return { group, part: group };
}

export function fountain(): Model {
  const group = made((b) => {
    b.add(lathe('cash-basin', [[0.001, 0], [0.55, 0], [0.62, 0.3], [0.7, 0.34], [0.66, 0.4], [0.5, 0.26], [0.001, 0.24]], 32), std(0xe8e0d0, 0.25));
    b.add(cyl(0.06, 0.11, 0.7), gold(), 0, 0.58, 0);
    b.add(lathe('cash-dish', [[0.001, 0], [0.3, 0.09], [0.28, 0.13], [0.001, 0.07]], 28), gold(), 0, 0.88, 0);
    for (let i = 0; i < 70; i++) {
      const a = i * 2.4, r = 0.1 + (i % 7) * 0.055;
      b.add(rbox(0.13, 0.006, 0.065, 0.002), std(i % 3 ? 0x7aa56a : 0x9cc48a, 0.8), Math.sin(a) * r, 0.27 + (i % 5) * 0.012, Math.cos(a) * r, (i % 3) * 0.2, a);
    }
  });
  const jet = new THREE.Group();
  jet.add(made((b) => {
    for (let i = 0; i < 18; i++) {
      const a = i * 2.4, r = 0.08 + (i % 4) * 0.08;
      b.add(rbox(0.11, 0.006, 0.055, 0.002), std(0x8ab878, 0.8), Math.sin(a) * r, (i % 6) * 0.07, Math.cos(a) * r, i, a, i * 0.6);
    }
  }));
  put(group, jet, 0, 1.02, 0);
  return { group, part: jet };
}

export function bench(): Model {
  const group = made((b) => {
    for (const x of [-0.75, 0.75]) b.add(rbox(0.09, 0.46, 0.5, 0.02), dark(), x, 0.23, 0);
    for (let i = 0; i < 4; i++) b.add(rbox(1.7, 0.05, 0.1, 0.015), wood(), 0, 0.48, -0.17 + i * 0.12);
    for (let i = 0; i < 3; i++) b.add(rbox(1.7, 0.09, 0.04, 0.012), wood(), 0, 0.68 + i * 0.14, -0.26, -0.16);
    b.add(rbox(0.18, 0.24, 0.12, 0.03), steel(), 0.93, 0.62, 0);
    b.add(cyl(0.018, 0.018, 0.5), steel(), 0.93, 0.25, 0);
  });
  const spikes = new THREE.Group();
  spikes.add(made((b) => {
    for (let i = 0; i < 30; i++)
      b.add(new THREE.ConeGeometry(0.025, 0.1, 8), steel(), -0.68 + (i % 10) * 0.15, 0, -0.14 + Math.floor(i / 10) * 0.14);
  }));
  put(group, spikes, 0, 0.555, 0);
  return { group, part: spikes };
}

export function pump(text: string, price: string): Model {
  const group = made((b) => {
    b.add(rbox(0.46, 0.08, 0.36, 0.02), dark(), 0, 0.04, 0);
    b.add(rbox(0.38, 1.1, 0.26, 0.09), std(0x2f6f9a, 0.35, 0.2), 0, 0.63, 0);
    b.add(cyl(0.16, 0.16, 0.08, 24), steel(), 0, 1.36, 0, Math.PI / 2);
    b.add(new THREE.TorusGeometry(0.19, 0.022, 8, 32), dark(), 0.23, 0.72, 0, 0, Math.PI / 2);
    b.add(rbox(0.05, 0.12, 0.05, 0.012), gold(), 0.23, 0.5, 0);
  });
  const part = put(group, label([text, price], 0.3, 0.34), 0, 0.84, 0.138);
  return { group, part };
}

export function mailbox(text: string): Model {
  const group = made((b) => {
    b.add(cyl(0.035, 0.04, 0.9), dark(), 0, 0.45, 0);
    b.add(rbox(0.36, 0.22, 0.46, 0.02), std(0x2f4f7a, 0.35, 0.3), 0, 0.98, 0);
    b.add(cyl(0.18, 0.18, 0.46, 24), std(0x2f4f7a, 0.35, 0.3), 0, 1.09, 0, Math.PI / 2);
    b.add(rbox(0.022, 0.2, 0.05, 0.006), std(0xc93632), 0.195, 1.14, -0.08);
  });
  const part = put(group, label([text], 0.28, 0.13, '#f4efe0', '#2b2230'), 0, 1.04, 0.233);
  return { group, part };
}

export function dumbbells(): Model {
  const group = made((b) => {
    for (const [z, r] of [[-0.14, 0.11], [0.14, 0.08]]) {
      b.add(cyl(0.025, 0.025, 0.52), steel(), 0, r, z, 0, 0, Math.PI / 2);
      for (const s of [-1, 1])
        for (let k = 0; k < 2; k++) b.add(cyl(r - k * 0.018, r - k * 0.018, 0.05, 20), dark(), s * (0.17 + k * 0.055), r, z, 0, 0, Math.PI / 2);
    }
  });
  return { group, part: group };
}

export function easel(): Model {
  const group = made((b) => {
    for (const s of [-1, 1]) b.beam([s * 0.32, 0, 0.12], [0, 1.55, -0.04], 0.04, wood());
    b.beam([0, 0, -0.42], [0, 1.5, -0.05], 0.04, wood());
    b.add(rbox(0.62, 0.035, 0.08, 0.008), wood(), 0, 0.7, 0.085);
    b.add(rbox(0.66, 0.56, 0.035, 0.008), paper(), 0, 1.02, 0.07, -0.11);
    for (const [x, y, r, color] of [[-0.12, 1.1, 0.1, 0xf08a70], [0.1, 0.98, 0.13, 0xf08a70], [0.13, 1.12, 0.035, 0x222222], [-0.17, 0.9, 0.06, 0x4a7ab0]] as const)
      b.add(ball(r), std(color, 0.7), x, y, 0.09 - (y - 1) * 0.11, 0, 0, 0, 1, 1, 0.08);
  });
  return { group, part: group };
}

export function records(): Model {
  const group = made((b) => {
    b.add(rbox(0.5, 0.11, 0.38, 0.025), wood(), 0, 0.055, 0);
    b.add(cyl(0.006, 0.006, 0.19, 8), steel(), 0.19, 0.15, 0, Math.PI / 2, 0, 0.3);
  });
  const disc = new THREE.Group();
  disc.add(made((b) => {
    b.add(cyl(0.16, 0.16, 0.012, 32), std(0x15151f, 0.25));
    b.add(cyl(0.055, 0.055, 0.015, 24), std(0xc93632, 0.5));
    b.add(rbox(0.03, 0.004, 0.012, 0.001), paper(), 0.03, 0.01, 0);
  }));
  put(group, disc, -0.04, 0.122, 0);
  return { group, part: disc };
}

export function espresso(): Model {
  const group = made((b) => {
    b.add(rbox(0.46, 0.06, 0.34, 0.015), dark(), 0, 0.03, 0);
    b.add(rbox(0.46, 0.34, 0.16, 0.04), steel(), 0, 0.23, -0.09);
    b.add(rbox(0.46, 0.12, 0.34, 0.04), std(0xc93632, 0.3, 0.3), 0, 0.42, 0);
    for (const x of [-0.11, 0.11]) {
      b.add(cyl(0.04, 0.04, 0.05), steel(), x, 0.335, 0.08);
      b.add(rbox(0.025, 0.025, 0.14, 0.008), dark(), x, 0.31, 0.16);
      b.add(cyl(0.035, 0.028, 0.07), paper(), x, 0.095, 0.08);
    }
  });
  return { group, part: group };
}

export function windowView(): Model {
  const group = made((b) => {
    b.add(rbox(1.24, 0.94, 0.05, 0.012), std(0xf4ead2, 0.5), 0, 0, 0.025);
    b.add(rbox(1.34, 0.07, 0.13, 0.015), std(0xf4ead2, 0.5), 0, -0.49, 0.07);
  });
  put(group, painting(1.12, 0.82, (c, w, h) => {
    const sky = c.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#79c3ee');
    sky.addColorStop(1, '#ffe2b0');
    c.fillStyle = sky;
    c.fillRect(0, 0, w, h);
    for (const [x, r, color] of [[0.2, 0.34, '#4f9a58'], [0.75, 0.42, '#3f7a47']] as const) {
      c.fillStyle = color;
      c.beginPath();
      c.arc(w * x, h * 1.1, w * r, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#ffffffb0';
    c.font = `${Math.round(h * 0.07)}px 'Luckiest Guy', Impact`;
    c.fillText('SAMPLE VIEW', w * 0.06, h * 0.1);
  }, 0.5), 0, 0, 0.054);
  group.add(made((b) => {
    b.add(rbox(0.035, 0.82, 0.02, 0.006), std(0xf4ead2, 0.5), 0, 0, 0.066);
    b.add(rbox(1.12, 0.035, 0.02, 0.006), std(0xf4ead2, 0.5), 0, 0, 0.066);
  }));
  return { group, part: group };
}

export function rug(color: number, border: number, w: number, d: number): Model {
  const group = made((b) => {
    b.add(rbox(w, 0.014, d, 0.006), std(border, 0.98), 0, 0.01, 0);
    b.add(rbox(w - 0.24, 0.012, d - 0.24, 0.005), std(color, 0.98), 0, 0.018, 0);
    for (const x of [-0.45, 0, 0.45]) b.add(rbox(0.22, 0.01, 0.22, 0.003), std(border, 0.98), x, 0.023, 0, 0, Math.PI / 4);
    for (let i = 0; i < 18; i++)
      for (const s of [-1, 1]) b.add(rbox(0.09, 0.006, 0.02, 0.002), paper(), s * (w / 2 + 0.04), 0.006, -d / 2 + 0.06 + i * ((d - 0.12) / 17));
  });
  return { group };
}

export function bicycle(): Model {
  const group = made((b) => {
    const red = std(0xc04934, 0.35, 0.5);
    for (const x of [-0.55, 0.55]) {
      b.add(new THREE.TorusGeometry(0.34, 0.035, 10, 32), dark(), x, 0.37, 0);
      b.add(new THREE.TorusGeometry(0.29, 0.012, 8, 32), steel(), x, 0.37, 0);
      for (let i = 0; i < 6; i++) b.add(cyl(0.003, 0.003, 0.58, 5), steel(), x, 0.37, 0, 0, 0, (i * Math.PI) / 6);
    }
    for (const [a, c] of [[[-0.55, 0.37], [-0.2, 0.82]], [[-0.55, 0.37], [-0.05, 0.37]], [[-0.05, 0.37], [-0.24, 0.9]],
      [[-0.2, 0.82], [0.37, 0.82]], [[-0.05, 0.37], [0.37, 0.82]], [[0.55, 0.37], [0.33, 0.96]]] as const)
      b.beam([a[0], a[1], 0], [c[0], c[1], 0], 0.045, red, true);
    b.add(rbox(0.22, 0.05, 0.1, 0.02), dark(), -0.25, 0.92, 0);
    b.add(rbox(0.03, 0.03, 0.4, 0.01), dark(), 0.33, 0.98, 0);
    b.add(rbox(0.3, 0.16, 0.12, 0.03), std(0x8bea63, 0.4, 0, 0x4bb030, 0.5), 0.06, 0.56, 0);
  });
  return { group, part: group };
}

export function rack(): Model {
  const group = made((b) => {
    for (const x of [-0.36, 0.36]) {
      b.add(cyl(0.018, 0.018, 1.6), gold(), x, 0.8, 0);
      b.add(rbox(0.05, 0.03, 0.4, 0.01), gold(), x, 0.015, 0);
    }
    b.add(cyl(0.016, 0.016, 0.76), gold(), 0, 1.6, 0, 0, 0, Math.PI / 2);
    b.add(rbox(0.46, 0.66, 0.13, 0.07), std(0x2b2a4a, 0.85), 0, 1.16, 0);
    for (const s of [-1, 1]) b.add(rbox(0.11, 0.56, 0.11, 0.045), std(0x2b2a4a, 0.85), s * 0.28, 1.14, 0, 0, 0, s * 0.13);
    b.add(rbox(0.13, 0.4, 0.02, 0.006), paper(), 0, 1.24, 0.066);
    b.add(rbox(0.05, 0.34, 0.02, 0.006), std(0xc93632), 0, 1.22, 0.08);
  });
  return { group, part: group };
}

export function mattress(): Model {
  const group = made((b) => {
    b.add(rbox(1.9, 0.22, 2.5, 0.1), std(0xf4f0e6, 0.9), 0, 0.11, 0);
    b.add(rbox(1.94, 0.09, 1.5, 0.04), std(0x7a3a5a, 0.95), 0, 0.245, 0.48);
    for (const x of [-0.48, 0.48]) b.add(rbox(0.72, 0.17, 0.44, 0.08), std(0xfffaf0, 0.95), x, 0.3, -0.92);
  });
  return { group };
}

export function coin(): Model {
  const group = new THREE.Group();
  group.add(made((b) => {
    const glint = std(0xffd45a, 0.22, 0.85, 0x9a6500, 0.7);
    b.add(cyl(0.075, 0.075, 0.018, 24), glint, 0, 0, 0, Math.PI / 2);
    b.add(new THREE.TorusGeometry(0.075, 0.01, 8, 28), glint);
    for (const s of [-1, 1]) b.add(ball(0.011, 8), std(0xff2a1a, 0.3, 0, 0xff1000, 2), s * 0.025, 0.012, 0.014);
    b.add(cyl(0.022, 0.022, 0.01, 16), glint, 0, -0.022, 0.013, Math.PI / 2);
  }));
  return { group, part: group };
}
