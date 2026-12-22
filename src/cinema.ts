import * as THREE from 'three';
import { musicFile } from './jukebox';
import { cancelSpeech, speak, speechRate } from './tts';
import { floor, type District } from './district';
import { filmProp } from './filmProps';
import { hideBark, speakerBox } from './dialogue';
import { names, voices, opening, type FilmProp, type Line } from './chapters';

export function button(label: string, run: () => void, className = '') {
  const b = document.createElement('button');
  b.className = className;
  b.textContent = label;
  b.onclick = run;
  return b;
}

export class Cinema {
  readonly camera = new THREE.PerspectiveCamera(42, 1, 0.04, 85);
  readonly panel = document.createElement('dialog');
  private caption = speakerBox();
  private music = new Audio(musicFile('film'));
  private lines: Line[] = [];
  private index = 0;
  private age = 0;
  private duration = 0;
  private finish = () => {};
  private x = 0;
  private z = 0;
  private y = 0;
  private cast: number[] = [];
  private readonly props = new Map<FilmProp, THREE.Group>();
  private prop?: THREE.Group;
  private owner = 0;
  private readonly aim = new THREE.Vector3();
  private readonly eye = new THREE.Vector3();
  private readonly marks = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
  private readonly starts = this.marks.map(() => new THREE.Vector3());
  private readonly still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private reverse = false;
  private inAisle = false;
  private ticker = document.createElement('strong');

  constructor(
    private town: District,
    private suspend: () => void,
  ) {
    this.panel.className = 'movie';
    this.panel.oncancel = (e) => e.preventDefault();
    document.body.append(this.panel);
    this.music.loop = true;
    town.cast.forEach((s) => (s.visible = false));
  }
  play(title: string, lines: Line[], x: number, z: number, done: () => void, inside = false, reverse = z > 40, inAisle = false) {
    this.inAisle = inAisle;
    this.suspend();
    hideBark();
    this.lines = lines;
    this.x = x;
    this.z = inside && lines !== opening ? -3.55 : z;
    this.cast = [...new Set(lines.map(([who]) => who))].slice(0, 3);
    this.owner = 0;
    this.marks.forEach((mark, i) => mark.set(this.cast.length === 1 ? 0 : [-1, 1, 0][i], 0, i === 2 ? -0.62 : 0));
    this.reverse = reverse;
    this.y = inside ? floor : 0;
    this.index = 0;
    this.ticker.textContent = title;
    this.town.contact.visible = false;
    this.music.volume = (0.65 * Number(document.querySelector<HTMLInputElement>('#music')!.value)) / 100;
    void this.music.play().catch(() => {});
    this.finish = () => {
      this.music.pause();
      cancelSpeech();
      for (const sprite of this.town.cast) {
        sprite.visible = false;
        sprite.material.rotation = 0;
      }
      this.prop?.removeFromParent();
      this.prop = undefined;
      this.town.desk.position.x = 0;
      this.town.desk.rotation.z = 0;
      this.town.desk.position.y = floor + 0.55;
      this.panel.close();
      done();
    };
    this.panel.replaceChildren(
      this.ticker,
      this.caption.root,
      button('Skip scene', this.finish, 'skip'),
      button('Next', () => this.next(), 'next'),
    );
    this.panel.showModal();
    this.shot();
  }
  private next() {
    if (++this.index >= this.lines.length) this.finish();
    else this.shot();
  }
  private shot() {
    const [who, line, cue, item] = this.lines[this.index];
    const previous = this.lines[this.index - 1];
    
    // Keep recurring actors on the same side of the frame. Only recast between cuts.
    if (!this.cast.includes(who)) {
      const slot = this.cast.findIndex(id => id !== previous?.[0] && !this.lines.slice(this.index).some(l => l[0] === id));
      const replace = slot >= 0 ? slot : this.cast.findIndex(id => id !== previous?.[0]);
      this.cast[replace] = who;
      this.marks[replace].set([-1, 1, 0][replace], 0, replace === 2 ? -0.62 : 0);
    }
    const lead = this.cast.indexOf(who);
    if (previous?.[2] === 'pass') this.owner = lead;
    this.town.cast.forEach((sprite, i) => {
      sprite.visible = i < this.cast.length;
      if (!sprite.visible) return;
      this.town.set(sprite, this.cast[i], this.x, this.y, this.z);
      this.starts[i].copy(this.marks[i]);
    });
    const side = lead === 0 ? -1 : 1;
    const mark = this.marks[lead];
    if (cue === 'arrive') {
      this.starts[lead].x = side * 3.25;
      mark.x = this.cast.length === 1 ? 0 : side;
    } else if (cue === 'leave') {
      mark.x = side * 4;
    } else if (cue === 'advance') {
      mark.z = 0.68;
      mark.x *= 0.74;
    } else if (cue === 'recoil') {
      mark.z = -0.46;
      mark.x += side * 0.32;
    }
    if (item) {
      this.prop?.removeFromParent();
      if (!this.props.has(item)) this.props.set(item, filmProp(item));
      this.prop = this.props.get(item)!;
      this.town.cast[0].parent!.add(this.prop);
      this.owner = lead;
    }
    this.caption.show(names[who], line);
    this.duration = Math.max(3, line.length * 0.067 / speechRate(names[who]) + 1.65);
    if (cue === 'pause' || cue === 'lift' || cue === 'leave') this.duration += 1.1;
    this.age = 0;
    cancelSpeech();
    speak(line, voices[who], names[who]);
  }
  frame(dt: number, aspect: number) {
    if (!this.panel.open) return;
    if (!document.hidden) this.age += dt;
    if (this.age >= this.duration) {
      this.next();
      if (!this.panel.open) return;
    }
    const [who, , cue] = this.lines[this.index];
    const lead = this.cast.indexOf(who);
    const next = this.cast.indexOf(this.lines[this.index + 1]?.[0]);
    const listener = next >= 0 && next !== lead ? next : lead === 0 ? 1 : 0;
    const dir = this.reverse ? -1 : 1;
    const progress = this.age / this.duration;
    const t = this.still ? 0.5 : THREE.MathUtils.smoothstep(progress, 0, 1);
    const move = this.still ? 1 : THREE.MathUtils.smoothstep(progress, cue === 'leave' ? 0.48 : 0, cue === 'leave' ? 1 : 0.58);
    const cast = this.town.cast;
    for (let i = 0; i < this.cast.length; i++) {
      const sprite = cast[i];
      const start = this.starts[i], end = this.marks[i];
      const distance = start.distanceTo(end);
      const step = Math.sin(move * Math.PI * Math.ceil(distance * 2));
      const lean = this.still ? 0 : Math.sin(t * Math.PI);
      const reaction = i === lead ? 0 : lean * (cue === 'lift' || cue === 'recoil' ? 0.24 : 0.045);
      sprite.position.set(
        this.x + dir * THREE.MathUtils.lerp(start.x, end.x, move),
        this.y + 1.1 + (this.still ? 0 : Math.abs(step) * 0.065) + (i === lead ? lean * 0.03 : 0),
        this.z + dir * (THREE.MathUtils.lerp(start.z, end.z, move) - reaction),
      );
      if (this.inAisle) {
        sprite.position.x = this.x + THREE.MathUtils.clamp((sprite.position.x - this.x) * .78, -.98, .98);
        sprite.position.z = this.z + (sprite.position.z - this.z) * .46;
      }
      sprite.material.rotation = (i === 0 ? -1 : 1) * (reaction * 0.5 + (i === lead ? lean * 0.036 : 0));
    }
    const actor = cast[lead].position;
    const side = lead === 0 ? -1 : 1;
    const inOpening = this.lines === opening;
    if (inOpening) {
      const lift = this.index > 3 ? 1 : cue === 'lift' ? move : 0;
      const desk = this.town.desk;
      desk.position.set(-1.65 * lift, floor + 0.55 + lift * 3, -4.8);
      desk.rotation.z = lift * 0.12;
    }
    if (this.prop) {
      const source = cast[this.owner]?.position ?? actor;
      const target = cue === 'pass' && next >= 0 ? cast[next].position : source;
      const travel = this.still ? 1 : THREE.MathUtils.smoothstep(progress, 0.22, 0.85);
      const arc = source === target || this.still ? 0 : Math.sin(Math.PI * travel);
      this.prop.position.lerpVectors(source, target, travel);
      this.prop.position.x += this.cast.length === 1 ? dir * 0.51 : (this.x - this.prop.position.x) * 0.55;
      this.prop.position.y = this.y + 0.95 + arc * 0.36 + (cue === 'inspect' || cue === 'reveal' ? 0.35 * move : 0);
      this.prop.position.z += dir * 0.52;
      this.prop.rotation.set(0, this.reverse ? Math.PI : 0, 0.09 - 0.18 * travel + arc * 0.28);
    }
    const c = this.camera;
    const eye = this.eye, aim = this.aim;
    const portrait = aspect < 1;
    const wide = cue === 'arrive' || cue === 'leave' || (!this.index && this.cast.length > 1);
    const reaction = !this.still && cue === 'pause' && progress > 0.72 && this.cast.length > 1;
    const insert = this.prop && (cue === 'inspect' || cue === 'reveal') && (this.still || progress > 0.48);
    c.aspect = aspect;
    c.fov = 42;
    aim.copy(actor);
    aim.y = this.y + 1.46;
    if (inOpening && this.index === 0) {
      eye.set(13 - 19 * t, 15 - 6 * t, 35 - 7 * t);
      aim.set(0, 4, 16);
    } else if (cue === 'lift') {
      eye.set(1.7 - 2 * t, this.y + 0.75, this.z + 6.4);
      aim.set(-0.45, this.y + 1.3 + 0.83 * move, this.z + 0.55);
      c.fov = 52;
    } else if (insert && this.prop) {
      aim.copy(this.prop.position);
      eye.copy(aim);
      eye.x += dir * (0.32 - 0.53 * t);
      eye.y += 0.28;
      eye.z += dir * (portrait ? 2.85 : 1.85);
    } else if (cue === 'pass' && this.prop) {
      aim.copy(this.prop.position);
      eye.set(this.x, this.y + 2.95, this.z + dir * (portrait ? 5 : 3.4));
      eye.x += (aim.x - this.x) * 0.6;
    } else if (wide) {
      const track = cue === 'arrive' || cue === 'leave';
      aim.set(track ? actor.x * 0.72 + this.x * 0.28 : this.x, this.y + 1.13, this.z);
      eye.set(aim.x + dir * (1.35 - 2.7 * t), this.y + (track ? 1.38 : 3.4 - 1.6 * t), this.z + dir * (portrait ? 6.9 : 5.3 - t));
      c.fov = portrait ? 61 : 46;
    } else {
      const focus = reaction ? cast[listener].position : actor;
      aim.x = focus.x;
      aim.z = focus.z;
      const angle = reaction ? -side : side;
      const low = cue === 'advance' || cue === 'recoil';
      const shoulder = !portrait && !low && !reaction && this.cast.length === 2 && this.index % 2 === 1;
      eye.set(focus.x - dir * angle * (shoulder ? 2.35 : 0.57 - 0.32 * t),
        this.y + (low ? 0.68 : reaction ? 1.66 : shoulder ? 1.75 : 1.94 - 0.4 * t),
        focus.z + dir * (portrait ? 3.55 : shoulder ? 2.25 : 2.85 - 0.64 * t));
      c.fov = reaction ? 33 : portrait ? 53 : 39;
    }
    if (this.inAisle) {
      eye.x = THREE.MathUtils.clamp(eye.x, this.x - .51, this.x + .51);
      eye.z = this.z + dir * (insert ? 1.89 : 2.48);
      eye.y = Math.min(eye.y, 1.99);
      c.fov = insert ? 49 : wide ? (portrait ? 94 : 66) : 55;
    }
    c.position.copy(eye);
    c.lookAt(aim);
    c.updateProjectionMatrix();
    return c;
  }
}
