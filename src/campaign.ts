import * as THREE from 'three';
import type { Prop } from './main';
import type { startService } from './service';
import {
  boss,
  chapters,
  facesBack,
  hosts,
  names,
  opening,
  places,
  type Stop,
  specialIds,
  voices,
  type Progress,
  type Line,
} from './chapters';
import { exhibits, exhibitText, favors, favorStep, invitation, type Favor } from './favors';
import { briefing, hearing, epilogue, endingTitles } from './narrative';
import { fieldStop, Fieldwork } from './fieldwork';
import { Cinema, button } from './cinema';
import { district, floor, type Box, type District } from './district';
import { speak } from './tts';
import { openChoice } from './talks';
import { effect } from './effects';
import { openPhone } from './phone';
import './roomTalks';
import './campaign.css';

const debtLimit = 3;
const hospital = 6;
const home = 9;
const arena = 5;
type Service = ReturnType<typeof startService>;
type Action = [string, () => void];

export class Campaign {
  readonly movie: Cinema;
  private town: District;
  private field: Fieldwork;
  private panel = document.createElement('dialog');
  private hud = document.querySelector<HTMLElement>('#story')!;
  private cooldown = 0;
  private lastStatus = '';
  private notification = '';
  private noticeUntil = 0;
  // After the decision the shift stays closed until the player walks into the restaurant.
  private awaitingShift = false;
  private doorNoticeAt = 0;
  // House doors are open by day and shut at night, when deliveries use them.
  private doors: Prop[] = [];
  private leaves = new Map<number, THREE.Object3D>();

  constructor(
    readonly state: Progress,
    scene: THREE.Scene,
    box: Box,
    props: Map<number, Prop>,
    private service: Service,
    private suspend: () => void,
    private warp: (x: number, y: number, z: number, yaw: number) => void,
    private save: () => void,
    private say: (line: string) => void,
  ) {
    this.field = new Fieldwork(scene);
    this.town = district(scene, box, service.portrait, props);
    this.doors = [...props.values()].filter((item) => /^door-\d$/.test(item.id));
    scene.traverse((node) => {
      if (node.userData.houseDoor !== undefined) {
        node.visible = false; // open by day
        this.leaves.set(node.userData.houseDoor, node);
      }
    });
    this.movie = new Cinema(this.town, () => {
      this.suspend();
      this.service.pause();
    });
    this.panel.className = 'handset';
    document.body.append(this.panel);
    document.body.classList.add('campaign');
    service.linkCampaign(this);
    this.refresh();
  }
  get modal() {
    return this.panel.open || this.movie.panel.open;
  }
  get scripted() {
    return this.state.stage !== 2 || this.state.fight || !!this.state.ending || this.awaitingShift;
  }
  private get insideRestaurant() {
    const { x, z } = this.viewer;
    return Math.abs(x) < 11.2 && z > -1.3 && z < 17.3;
  }
  get transporting() {
    return this.field.transporting;
  }
  get speed() {
    return this.state.purchases[2] ? 1.65 : 1;
  }
  get pose() {
    return this.cooldown > 0.15 ? (this.state.lastHand === 1 ? 'jab' : 'cross') : '';
  }
  private get shift() {
    return this.service.shift;
  }
  private get chapter() {
    return chapters[Math.min(this.state.chapter, chapters.length - 1)];
  }
  private get stop() {
    const p = this.state;
    return p.stage === 1 && p.room < 0 ? fieldStop(p) : undefined;
  }
  get fieldHint() {
    if (!this.stop) return '';
    if (this.field.reading > 0) return 'Hold still • ' + Math.floor(this.field.reading * 100) + '%';
    return (
      { use: 'E / USE', jump: 'Jump', crouch: 'Crouch', left: 'Z / L punch', right: 'X or RMB / R punch' }[
        this.stop.action
      ] +
      ' • ' +
      this.stop.name
    );
  }
  get destination() {
    const p = this.state;
    if (p.room >= 0 || p.stage === 2 || p.ending) return;
    const stop = this.stop;
    if (stop?.action === 'jump') return { ...stop, x: this.town.marker.position.x };
    return stop ?? places[p.stage === 0 ? this.chapter.from : this.chapter.to];
  }
  private refresh() {
    const p = this.state;
    this.town.refresh(p);
    this.field.refresh(p, this.stop);
    const dest = this.destination;
    this.town.marker.visible = !!this.stop;
    if (this.stop)
      this.town.marker.position.set(this.stop.x, this.stop.action === 'jump' ? 2.7 : 1.35, this.stop.z);
    this.town.contact.visible = !!dest && !this.stop;
    document.body.classList.toggle('story-time', this.scripted);
    this.service.syncPhase();
    if (dest) {
      // The contact waits inside an open building and replaces its resident there, so nobody is shown twice.
      const room = places.indexOf(dest);
      const spot = this.town.spot(room);
      if (spot) this.town.tenants.get(room)!.visible = false;
      this.town.set(
        this.town.contact,
        p.stage === 0 ? this.chapter.who : hosts[this.chapter.to],
        spot?.x ?? dest.x,
        0,
        spot?.z ?? dest.z,
      );
    }
    this.hud.hidden = !this.scripted && this.shift.balance >= 0 && performance.now() >= this.noticeUntil;
    this.shift.render();
  }
  private commit() {
    if (!this.movie.panel.open) this.refresh();
    this.save();
  }
  private notice(text: string) {
    this.notification = text;
    this.noticeUntil = performance.now() + 5500;
  }
  private remember(i: number, amount: number) {
    this.state.trust[i] = Math.max(-10, Math.min(10, this.state.trust[i] + amount));
  }
  heard(key: string, id: string) {
    if (this.state.seen.includes(key)) return;
    this.state.seen.push(key);
    const n = specialIds.indexOf(id);
    if (n >= 0) this.remember(boss + n, 1);
    this.commit();
  }
  served(i: number) {
    this.remember(i, 1);
    if (this.state.votes[4] && this.shift.served > 3) this.shift.taxes += this.state.votes[4] === 1 ? 1 : 3;
  }
  missed(i: number) {
    this.remember(i, -1);
    this.shift.personal += 2;
  }
  closeDay() {
    const p = this.state;
    if (p.stage !== 2 || p.fight || p.ending) {
      this.say('Finish the marked assignment first. P opens your phone.');
      return false;
    }
    if (p.purchases[5]) this.shift.boss += 8;
    p.debt = this.shift.balance < 0 ? p.debt + 1 : 0;
    if (p.debt >= debtLimit) {
      this.end('homeless');
      return false;
    }
    if (p.purchases[1]) p.hp = 100;
    p.room = -1;
    this.awaitingShift = false;
    p.chapter++;
    p.stage = 0;
    p.stop = 0;
    this.notice(
      (p.debt ? 'Overdrawn ' + p.debt + '/3 • Eviction after three negative closes. ' : '') +
        'Message from ' +
        names[this.chapter.who] +
        ' • P',
    );
    return true;
  }
  morning() {
    // Save only once the kitchen, player and clock all belong to the new day.
    this.commit();
  }
  // Story decisions use the same choice panel as town conversations.
  private ask(title: string, text: string, options: Action[]) {
    this.panel.close();
    this.suspend();
    openChoice(title, text, options);
  }
  private show(title: string, text: string, actions: Action[], required = false) {
    if (!this.panel.open) {
      this.suspend();
      this.panel.showModal();
    }
    this.panel.className = 'handset';
    this.panel.onkeydown = null;
    this.panel.setAttribute('aria-label', title);
    this.panel.oncancel = required ? (e) => e.preventDefault() : null;
    const h = document.createElement('h2'),
      copy = document.createElement('p');
    h.textContent = title;
    copy.textContent = text;
    this.panel.replaceChildren(h, copy);
    if (!required) this.panel.append(button('Close', () => this.panel.close()));
    for (const [label, run] of actions) this.panel.append(button(label, run));
    this.panel.scrollTop = 0;
  }
  private scene(title: string, lines: Line[], done: () => void, inside = false) {
    const d = this.destination ?? places[this.chapter.to];
    this.panel.close();
    this.field.hide();
    this.service.setNpcsVisible(false);
    this.town.opponent.visible = false;
    for (const tenant of this.town.tenants.values()) tenant.visible = false;
    this.movie.play(
      title,
      lines,
      inside ? 0 : d.x,
      inside ? -5.95 : d.z,
      () => {
        this.refresh();
        this.service.setNpcsVisible(true);
        this.service.resume();
        done();
      },
      inside,
      !inside && facesBack(d),
    );
  }
  private decide() {
    const c = this.chapter,
      p = this.state;
    const canClaim = p.votes.filter((v) => v === 2).length >= 6;
    const options = c.options.map<Action>((label, i) => [
      label,
      () => {
        p.votes[p.chapter] = i + 1;
        p.stage = 2;
        this.remember(c.who, c.who === boss ? (i ? 2 : -1) : i ? -1 : 2);
        if (i) this.shift.boss += 12;
        if (p.chapter === 6 && !i) this.shift.personal += 5;
        if (p.chapter === 7 && i) for (const person of [0, 2, 3, 4, 14]) this.remember(person, -2);
        if (p.chapter === 11 && i) p.purchases[5] = true;
        if (p.chapter === chapters.length - 1) {
          p.fight = true;
          this.enter(arena);
          p.hp = Math.max(50, p.hp);
        }
        this.awaitingShift = !p.fight;
        this.commit();
        const response = [0, 2, 1, 3, boss, 0, 4, boss, 16, 1, 4, 0, 2, boss][p.chapter];
        this.scene(
          names[response],
          [[response, c.replies[i]]],
          () => {
            this.refresh();
            if (!p.fight) this.notice('Walk back into the Slopperia to start your shift.');
          },
          p.fight,
        );
      },
    ]);
    const declined = p.chapter === chapters.length - 1 && !canClaim;
    if (declined) options.pop();
    this.ask(c.title, declined ? 'The board declined your application.' : 'Your decision goes on the permanent record.', options);
  }
  private resolveStop(stop: Stop) {
    const p = this.state;
    const finish = (text: string, record?: string) => {
      if (record) p.seen.push(record);
      p.stop++;
      this.panel.close();
      this.notice(text);
      this.commit();
    };
    if (p.chapter === 10 && p.stop === 1) {
      this.show('Emergency transmitter', 'One transmission before the carrier cuts out.', [], true);
      const dial = document.createElement('input');
      dial.type = 'range';
      dial.min = '880';
      dial.max = '1080';
      dial.value = '941';
      dial.setAttribute('aria-label', 'Radio frequency');
      const display = document.createElement('output');
      display.className = 'frequency';
      const tune = () => {
        display.textContent = (Number(dial.value) / 10).toFixed(1) + ' FM';
      };
      dial.oninput = tune;
      tune();
      const adjust = (by: number) => {
        dial.value = String(Number(dial.value) + by);
        tune();
      };
      const controls = document.createElement('div');
      controls.className = 'tuner';
      controls.append(
        button('− 0.1', () => adjust(-1)),
        button('+ 0.1', () => adjust(1)),
      );
      this.panel.append(
        display,
        dial,
        controls,
        button('Transmit', () => {
          const clear = dial.value === '973';
          this.remember(4, clear ? 2 : -1);
          finish(
            clear ? 'All receivers connected.' : 'No reply. The dispatch office patches you through.',
            clear ? 'radio-clear' : 'radio-taxi',
          );
        }),
      );
      return;
    }
    if (p.chapter === 12) {
      const keys = p.votes[3] === 1 ? 9 : 4;
      const postal = p.votes[1] === 1 ? 2 : 1;
      const count = keys + postal;
      this.ask(
        'Seal the register',
        keys +
          ' tenant keys. ' +
          postal +
          ' postal ballots. Three duplicate keys in a separate bag. How many valid votes?',
        [count - 1, count + 3, count].map<Action>((n) => [
          String(n),
          () => {
            this.remember(2, n === count ? 2 : -1);
            finish(
              n === count ? 'Rita signs as witness.' : 'The bank takes over the count.',
              n === count ? 'ballot-public' : 'ballot-bank',
            );
          },
        ]),
      );
      return;
    }
    if (p.chapter === 4 && p.stop === 0) {
      this.ask(
        'Meter 04',
        'Bacon bills William for the street lights outside his flat. Somebody has to pay for the nights.',
        [
          [
            'Put the lights on my account • $6',
            () => {
              this.shift.personal += 6;
              this.remember(3, 3);
              finish('The meter prints a receipt in your name.', 'lights-paid');
            },
          ],
          [
            'Leave the connection in place',
            () => {
              this.remember(3, -1);
              finish('The lights stay on. William gets the bill.', 'lights-billed');
            },
          ],
        ],
      );
      return;
    }
    if (p.chapter === 13) {
      this.ask(
        'Last departure',
        'A single ticket is tucked inside the station ledger. The destination is blank.',
        [
          [
            'Leave it for Randall',
            () => {
              this.remember(0, 2);
              finish('The conductor punches the ticket.', 'fare-randall');
            },
          ],
          ['Keep it in my pocket', () => finish('You fold the ticket into your contract.', 'fare-player')],
        ],
      );
      return;
    }
    finish(stop.clue);
  }
  private meet() {
    const p = this.state,
      c = this.chapter;
    if (p.stage === 0) {
      const then = () => {
        p.stage = 1;
        this.commit();
      };
      const lines = briefing(p);
      this.scene('Day ' + (p.chapter + 1) + '  /  ' + c.title, lines, then);
    } else this.scene(c.title, hearing(p), () => this.decide());
  }
  private end(key: string) {
    const p = this.state;
    p.ending = key;
    p.stop = 0;
    p.fight = false;
    p.chapter = chapters.length;
    this.commit();
    this.credits();
  }
  private credits() {
    const p = this.state;
    this.scene(
      'The Ballad of Gregory Bacon',
      epilogue(p),
      () => {
        this.show(
          'The End  /  ' + endingTitles[p.ending],
          'Balance $' +
            this.shift.balance +
            '    •    Fines $' +
            p.fines +
            '\nFriends ' +
            p.trust.filter((x) => x >= 2).length +
            '    •    Hospital visits ' +
            p.injuries,
          [['Title screen', () => location.reload()]],
          true,
        );
      },
      true,
    );
  }
  private finishFight() {
    const p = this.state;
    const publicVotes = p.votes.filter((v) => v === 1).length;
    const allies = p.trust.filter((n) => n >= 2).length;
    this.end(
      p.votes.at(-1) === 2
        ? 'capitalist'
        : publicVotes === chapters.length && !p.crimes
          ? 'dependent'
          : p.stolen[7] && p.stolen[0] && p.votes[5] === 1
            ? 'ink'
            : publicVotes >= 7 && allies >= 3
              ? 'overthrow'
              : 'caretaker',
    );
  }
  private enter(i: number) {
    this.state.room = i;
    if (i === -1) return;
    this.warp(0, floor, 3, 0);
    this.refresh();
  }
  leave() {
    const p = this.state;
    if (p.room < 0 || p.fight) return;
    const d = places[p.room];
    p.room = -1;
    const back = facesBack(d);
    this.warp(d.x, 0, d.z + (back ? -1.5 : 1.5), back ? 0 : Math.PI);
    this.commit();
  }
  private fine(amount: number) {
    const p = this.state;
    p.crimes++;
    const due = p.purchases[6] ? 0 : p.purchases[4] ? Math.ceil(amount / 2) : amount;
    p.purchases[6] = false;
    p.fines += due;
    this.shift.personal += due;
    return due;
  }
  private resolveFavor(f: Favor) {
    const p = this.state;
    this.scene(f.title, f.dilemma, () => {
      const choices = f.options.map((label, index): Action => [label, () => {
        p.seen.push(f.key + (index ? '-b' : '-a'), f.key + '-day-' + p.chapter);
        this.remember(hosts[f.from], 1);
        this.remember(hosts[f.to], 1);
        this.commit();
        this.scene(f.title, f.replies[index], () => this.notice(f.title + ' • Trust +1 each'), true);
      }]);
      this.ask(f.title, 'This decision is permanent.', choices);
    }, true);
  }
  private inspect() {
    const p = this.state;
    const pending = favors.find((f) => {
      const step = favorStep(p, f);
      return step && !step.offer && step.room === p.room;
    });
    if (pending) return this.resolveFavor(pending);
    this.say(exhibits[p.room][0] + ' — ' + exhibitText(p));
  }
  private deskOffer() {
    const p = this.state;
    return favors.find((f) => {
      const step = favorStep(p, f);
      return step?.offer && step.room === p.room;
    });
  }
  private desk(crouched: boolean) {
    const p = this.state,
      i = p.room;
    if (i === home) {
      if (!this.shift.night) return this.say('Sleep after closing.');
      this.service.sleepAtHome();
      return;
    }
    const host = hosts[i];
    if (crouched) {
      if (p.stolen[i]) return this.say('The drawer is empty.');
      this.shift.boss += 30;
      p.stolen[i] = true;
      this.remember(host, -4);
      this.notice('Theft reported • $' + this.fine(18) + ' fine');
      this.commit();
      return;
    }
    const offer = this.deskOffer();
    if (offer) {
      this.scene(offer.title, invitation(p, offer), () => {
        p.seen.push(offer.key);
        this.commit();
        this.say(places[offer.to].name + ' • ' + offer.object + ' left of desk. See Phone → Tasks.');
      }, true);
      return;
    }
    if (p.visited[host] !== this.shift.day) {
      this.shift.personal += 4;
      this.remember(host, 2);
      p.visited[host] = this.shift.day;
      this.commit();
      this.say('You brought ' + names[host] + ' lunch • $4 • Trust +2');
      return;
    }
    this.say(names[host] + ' • Trust ' + p.trust[host]);
  }
  // Prompt for the campaign's own world objects, matching the E · verb style used elsewhere.
  hint(id: string, touch: boolean, crouched: boolean) {
    const p = this.state;
    const key = touch ? 'USE' : 'E';
    if (id === 'panel-1' && p.room >= 0) return key + ' • Inspect';
    if (id === 'suite-desk' && p.room >= 0) {
      if (p.room === home) return key + ' • ' + (this.shift.night ? 'Sleep' : 'Bed');
      const host = hosts[p.room];
      if (crouched && !p.stolen[p.room]) return key + ' • Take the cash box (theft)';
      const main = this.deskOffer()
        ? 'Hear ' + names[host]
        : p.visited[host] !== this.shift.day
          ? 'Bring lunch $4'
          : 'Chat';
      const steal = p.stolen[p.room] ? '' : (touch ? '  /  CROUCH + USE' : '  /  Crouch + E') + ' • Take cash box';
      return key + ' • ' + main + steal;
    }
    if (id === 'entry-9') return 'Your flat is for sale • Phone → Market';
  }
  contactHint(touch: boolean) {
    const p = this.state;
    const key = touch ? 'USE' : 'E';
    const meeting = p.room >= 0 && !this.stop && this.destination === places[p.room];
    if (meeting) return key + ' • Meet ' + names[p.stage === 0 ? this.chapter.who : hosts[this.chapter.to]];
    return p.room >= 0 ? key + ' • Talk to ' + names[hosts[p.room]] : key + ' • Meet';
  }
  private tenantAligned(camera: THREE.Camera) {
    const tenant = this.town.tenants.get(this.state.room);
    if (!tenant?.visible) return false;
    const delta = tenant.position.clone().sub(camera.position);
    const distance = delta.length();
    return distance < 3.3 && camera.getWorldDirection(new THREE.Vector3()).dot(delta.normalize()) > 0.68;
  }
  // Buildings are open rooms. Which one the player stands in follows their position, with no loading step.
  private walkThrough() {
    const p = this.state;
    const v = this.viewer;
    if (p.fight) return;
    const room = this.town.roomAt(v.x, v.y, v.z);
    if (room !== p.room) {
      p.room = room;
      this.refresh();
      this.commit();
    }
    this.doors.forEach((door, i) => {
      const shut = this.shift.night && p.room !== i;
      if (door.collider.isEnabled() !== shut) door.collider.setEnabled(shut);
      const leaf = this.leaves.get(i);
      if (leaf && leaf.visible !== shut) leaf.visible = shut;
    });
    const flat = places[home];
    if (
      !p.purchases[0] &&
      Math.abs(v.x - flat.x) < 1.4 &&
      Math.abs(v.z - flat.z) < 1.4 &&
      performance.now() > this.doorNoticeAt
    ) {
      this.doorNoticeAt = performance.now() + 4000;
      this.say('Your flat is for sale. Buy the deed in Phone → Market.');
    }
  }
  private phone() {
    if (!this.panel.open) this.suspend();
    openPhone(this.panel, {
      state: this.state,
      shift: this.shift,
      objective: this.objective(),
      target: this.destination,
      position: this.viewer,
      save: () => this.commit(),
      address: (i) => this.address(i),
      gift: (i) => {
        this.shift.personal += 5;
        this.remember(i, 2);
        this.state.visited[i] = this.shift.day;
        this.commit();
      },
    });
  }
  private viewer = new THREE.Vector3();
  private address(i: number) {
    const d = places[i],
      p = this.state;
    // Every building is open to visit. Only the studio needs its deed.
    const access = i !== home || p.purchases[0];
    this.show(
      d.name,
      (i === home ? 'Studio deed' + (access ? ' granted' : ' required') : names[hosts[i]] + ' • Open to visitors') +
        '\nWalk to the entrance and straight in.',
      [['Phone', () => this.phone()]],
    );
  }
  private objective() {
    const p = this.state,
      c = this.chapter;
    if (p.fight)
      return (
        'Round ' +
        (1 + Math.floor((18 - p.enemy) / 6)) +
        '   •   ' +
        p.hp +
        ' HP   /   Bacon ' +
        p.enemy +
        '   •   ' +
        (p.timer < 0.75
          ? 'BACK AWAY'
          : p.enemy > 12
            ? 'Punch at close range'
            : p.enemy > 6
              ? 'Alternate hands'
              : p.guard === 1
                ? 'Left only'
                : 'Right only')
      );
    if (this.stop) return this.fieldHint;
    if (p.room >= 0) return places[p.room].name;
    if (this.awaitingShift) return 'Walk into the Slopperia to start the shift';
    if (p.stage === 2 && this.shift.balance < 0)
      return (
        'Negative close ' +
        (p.debt + 1) +
        '/3 • ' +
        (this.shift.night ? 'Sleep or deliver' : 'Eviction at three')
      );
    if (p.stage === 2)
      return this.shift.night ? 'Deliver or sleep to advance' : 'Service • Sleep after closing';
    return (p.stage === 0 ? 'Meet ' + names[c.who] : c.task) + ' • ' + this.destination?.name;
  }
  private actor(id: string) {
    const i = specialIds.indexOf(id);
    return i >= 0 ? boss + i : this.service.customer(id);
  }
  private punch(hand: number, i?: number) {
    const p = this.state;
    if (this.cooldown > 0) return;
    this.cooldown = 0.42;
    const previous = p.lastHand;
    p.lastHand = hand;
    if (p.fight) {
      if (
        i !== boss ||
        (p.enemy <= 12 && p.enemy > 6 && previous === hand) ||
        (p.enemy <= 6 && p.guard !== hand)
      )
        return;
      effect('boom', true);
      const before = p.enemy;
      p.enemy -= p.purchases[3] ? 2 : 1;
      p.guard = hand === 1 ? 2 : 1;
      if (p.enemy <= 0) return this.finishFight();
      if ((before > 12 && p.enemy <= 12) || (before > 6 && p.enemy <= 6)) {
        p.timer = 2.5;
        this.scene(
          'Article ' + (p.enemy > 6 ? 'II' : 'III'),
          [
            [
              boss,
              p.enemy > 6
                ? 'Repetitive labour is no longer covered. Alternate hands.'
                : 'Your hands are separate departments. Only the one on the schedule may work.',
            ],
          ],
          () => {},
          true,
        );
      }
    } else if (i !== undefined) {
      effect('boom', true);
      this.remember(i, -4);
      p.hp -= i === boss ? 35 : 18;
      const fine = this.fine(i === boss ? 40 : 15);
      this.notice(names[i] + ' retaliated • ' + Math.max(p.hp, 0) + ' HP • $' + fine + ' fine');
      speak('I have a witness.', voices[i], names[i]);
      if (p.hp <= 0) this.admit();
    }
    this.commit();
  }
  private admit() {
    const p = this.state;
    p.injuries++;
    p.hp = 100;
    const charge = p.votes[8] === 1 ? 0 : 35;
    this.shift.personal += charge;
    // Wake up in the hospital's own ward, not in a loading room.
    const bed = this.town.inside(hospital);
    this.state.room = hospital;
    this.warp(bed.x, 0, bed.z, bed.yaw);
    if (p.fight) return this.end('hospital');
    this.scene(
      'Mercy General',
      [
        [
          16,
          'You have regained consciousness. We have billed you ' +
            charge +
            ' dollars for the time you were not using it.',
        ],
      ],
      () => {},
      true,
    );
  }
  private duel(dt: number) {
    const p = this.state,
      foe = this.town.opponent;
    p.timer -= dt;
    const delta = this.viewer.clone().sub(foe.position).setY(0);
    const range = delta.length();
    if (range > 1.3 && p.timer > 0.65)
      foe.position.addScaledVector(delta.normalize(), dt * (p.enemy > 6 ? 1.8 : 2.6));
    p.foeX = foe.position.x;
    p.foeZ = foe.position.z;
    foe.material.color.setHex(p.timer < 0.75 ? 0xff5845 : 0xffffff);
    if (p.timer <= 0) {
      p.timer = p.enemy > 6 ? 2.35 : 1.85;
      if (range < 2.8) {
        effect('shock', true);
        p.hp -= 20;
        if (p.hp <= 0) this.admit();
        this.commit();
      }
    }
  }
  tick(dt: number, camera: THREE.Camera) {
    this.viewer.copy(camera.position);
    if (this.awaitingShift && this.state.room < 0 && this.insideRestaurant) {
      this.awaitingShift = false;
      this.refresh();
      this.notice(this.shift.night ? 'Night service • Deliver or sleep.' : 'Day ' + this.shift.day + ' shift • Doors open.');
    }
    this.cooldown -= dt;
    const p = this.state;
    if (p.fight) this.duel(dt);
    this.walkThrough();
    this.field.tick(dt, camera, this.stop, this.town.marker);
    if (this.town.marker.visible) this.town.marker.rotation.y += dt * 2;
    const text = performance.now() < this.noticeUntil && !p.fight ? this.notification : this.objective();
    this.hud.hidden = !this.scripted && this.shift.balance >= 0 && performance.now() >= this.noticeUntil;
    const status = (p.fight ? 'Z / X or RMB    •    L / R' : 'P   /   Phone     Z X RMB   /   Punch') + '\n' + text;
    if (status !== this.lastStatus) {
      this.lastStatus = status;
      this.hud.textContent = status;
    }
  }
  interact(
    camera: THREE.Camera,
    id: string,
    range: number,
    held: boolean,
    hand: number,
    crouched: boolean,
    rising: boolean,
    phone: boolean,
    use: () => boolean,
  ) {
    const p = this.state;
    this.viewer.copy(camera.position);
    if (p.ending) {
      this.credits();
      return true;
    }
    if (p.intro) {
      this.scene(
        'The Ballad of Gregory Bacon',
        opening,
        () => {
          p.intro = false;
          this.commit();
          this.phone();
        },
        true,
      );
      return true;
    }
    if (phone && !p.fight) {
      this.phone();
      return true;
    }
    this.nearContact = false;
    const marker = this.stop;
    const markerPos = this.town.marker.position;
    if (marker && Math.hypot(markerPos.x - this.viewer.x, markerPos.z - this.viewer.z) < 2.35) {
      this.nearContact = marker.action === 'use';
      const completed =
        marker.action === 'use'
          ? use()
          : marker.action === 'jump'
            ? rising
            : marker.action === 'crouch'
              ? crouched
              : hand === (marker.action === 'left' ? 1 : 2);
      if (completed) {
        if (hand) {
          this.cooldown = 0.42;
          p.lastHand = hand;
        }
        if (marker.action === 'crouch' && !this.field.steady()) return true;
        this.resolveStop(marker);
        return true;
      }
    }
    this.field.resetReading();
    const actor = p.fight ? this.town.opponent : this.town.contact;
    const delta = actor.position.clone().sub(camera.position);
    const distance = delta.length();
    const aligned =
      actor.visible &&
      distance < Math.min(range + 0.3, 3.3) &&
      camera.getWorldDirection(new THREE.Vector3()).dot(delta.normalize()) > 0.68;
    this.nearContact ||= aligned;
    if (hand && !held) {
      let target = range <= 2.8 ? this.actor(id) : undefined;
      if (aligned && distance < 2.65)
        target = p.fight ? boss : p.stage ? hosts[this.chapter.to] : this.chapter.who;
      if (id === 'suite-desk' && p.room >= 0 && p.room !== home) target = hosts[p.room];
      this.punch(hand, target);
      return true;
    }
    if (p.fight) {
      use();
      return true;
    }
    if (!held && p.room >= 0 && p.room !== home && this.tenantAligned(camera)) {
      this.nearContact = true;
      if (use()) {
        this.service.talkTo('host-' + hosts[p.room]);
        return true;
      }
    }
    if (!held && aligned && use()) {
      this.meet();
      return true;
    }
    if (!held && p.room >= 0 && id === 'panel-1' && use()) {
      this.inspect();
      return true;
    }
    if (!held && id === 'suite-desk' && use()) {
      this.desk(crouched);
      return true;
    }
    return false;
  }
  get roomName() {
    return places[this.state.room]?.name;
  }
  nearContact = false;
}
