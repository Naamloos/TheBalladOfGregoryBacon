import { upright } from './upright';
import * as THREE from 'three';
import type { Prop } from './main';
import { Tray } from './tray';
import { serviceFeedback } from './serviceFeedback';
import { oddityBonus, oddityName, ingredients, texture, quadrants, missingParts, pantry, requests } from './menu';
import { TicketStrip } from './tickets';
import { customers, people, Ticket, Orders } from './customers';
import { effect, stopEffects } from './effects';
import { speaking, cancelSpeech, type VoiceGender } from './tts';
import { purchase } from './supplies';
import { plan } from './layout';
import { hosts } from './chapters';
import { closingTarget, trickBonus, Shift, dinnerBonus, dinnerGoal, lunchBonus } from './shift';
import { Grill, place, hide, names, grillTuning } from './grills';
import { jukebox } from './jukebox';
import { phrase } from './phrases';
import { Tutorial } from './tutorial';
import { Story, type StoryState } from './story';
import { openCall, openTalk, talkFor } from './talks';
import { bark } from './dialogue';
import { payphoneSpot } from './world';
import { visitors } from './visitors';
import { openShop, type Junk } from './junk';
import { goodsById, openWares, upgradeIds, type Upgrade } from './wares';
import { pauseAmbience, playMechanical, resumeAmbience, updateAmbience } from './ambience';
import { shopController, shopkeepers } from './shops';
import { fixtureController, iceVendingDrop, waterKioskSpot } from './fixtures';
import type { WorldRig } from './world';

export function startService(
  scene: THREE.Scene,
  props: Map<number, Prop>,
  say: (line: string) => void,
  pause: () => void,
  speak: (line: string, voice?: VoiceGender, speaker?: string) => void,
  resetPlayer: () => void,
  world: { rig: WorldRig; setLights: (on: boolean) => void; iceCubes: Prop[] },
) {
  // The lesson is part of the save; it ends when the player sleeps after the last step.
  let tutorial: Tutorial | undefined;
  const byId = new Map([...props.values()].map((p) => [p.id, p]));
  const orders = new Orders();
  const lanes = orders.slots;
  const [front, drive] = lanes;
  let active = front,
    clock = 0,
    reaction = 0;
  // Keep all NPC cutouts in a single group hidden on the title screen until play begins.
  const npcs = new THREE.Group();
  npcs.visible = false;
  scene.add(npcs);
  const customersOnShift = new THREE.Group();
  npcs.add(customersOnShift);
  const guests = customers(customersOnShift, byId, lanes);
  orders.seated = guests.seated;
  // Payphone purchases still in the world, and the Gregory Bacon and IRS visits.
  const owned = new Set<string>();
  const upgrades = new Set<string>();
  function applyUpgrades() {
    grillTuning.cookTime = upgrades.has('up-bytes-grills') ? 1 : 1.6;
  }
  const stock = new Map(Object.keys(ingredients).map((id) => [id, 3]));
  const shift = new Shift();
  const tray = new Tray(byId.get('tray')!, stock, byId);
  const feedback = serviceFeedback(customersOnShift, byId, shift);
  let campaign: import('./campaign').Campaign | undefined;
  // Career objectives and story beats. Dormant in Endless and the tutorial.
  const story = new Story({
    reward: (amount) => {
      shift.boss += amount;
      shift.render();
    },
    shift: () => ({
      day: shift.day,
      balance: shift.balance,
      taxOwed: shift.taxOwed,
      unpaidDays: shift.unpaidDays,
      lunchName: shift.lunchName,
    }),
    briefed: () => say(shift.late ? 'Back to work.' : 'Day ' + shift.day + ' begins. Doors open.'),
  });
  // Hidden from enumeration so snapshots of the shift never include the hook.
  const filed = shift.fileTaxes.bind(shift);
  Object.defineProperty(shift, 'fileTaxes', {
    value: (penalty?: number) => {
      story.note('taxes');
      return filed(penalty);
    },
    enumerable: false,
  });
  const criticPool = ['bun', 'cheese', 'pickle-jar', 'beans', 'soda-cup', 'eyeball', 'soap', 'sponge', 'battery', 'mustard', 'ketchup'];
  const callers = visitors(npcs, byId, {
    shift,
    story: (event) => story.note(event),
    dialogue: (name, line, voice) => dialogue(name, line, voice),
    effect: (name) => effect(name, true),
    seize() {
      const id = [...owned][Math.floor(Math.random() * owned.size)];
      if (!id) return '';
      owned.delete(id);
      hide(byId.get(id)!);
      return goodsById.get(id)!.name;
    },
    mealParts(item) {
      const meal = batchOf(item);
      return meal?.ready ? meal.parts.slice() : undefined;
    },
    consumeMeal(item) {
      const meal = batchOf(item);
      if (!meal) return;
      meal.clear();
      ticket();
    },
    returnProp(item) {
      place(item);
    },
    pickCriticIngredient() {
      const available = criticPool.filter((id) => (stock.get(id) ?? 0) > 0);
      const pool = available.length ? available : criticPool;
      return pool[Math.floor(Math.random() * pool.length)];
    },
    boostPatience() {
      for (const t of orders.live) t.patience = t.budget;
      strip.update();
    },
    hurtPatience() {
      for (const t of orders.live) t.patience = Math.max(10, t.patience - 15);
      strip.update();
    },
    renderShift() {
      shift.render();
    },
  });
  const shops = shopController(npcs, byId, world.rig, {
    shift,
    dialogue: (name, line, voice) => dialogue(name, line, voice),
    say,
    effect: (name) => effect(name, true),
    returnProp: (item) => place(item),
    renderShift: () => shift.render(),
    has: (id) => upgrades.has(id),
    talk: (keeper) => talkTo(keeper),
  });
  function notifyRoom(reason: 'lights-off' | 'lights-on' | 'bell' | 'bell-spam') {
    if (reaction > 0) return;
    const seatedDiner = plan.booths
      .map((_, i) => byId.get('diner-' + i))
      .find((d) => d?.collider.isEnabled());
    const speaker = front.accepted
      ? { name: front.person.name, voice: front.person.voice }
      : seatedDiner
        ? { name: seatedDiner.name, voice: dinerVoice(seatedDiner.name) }
        : undefined;
    if (!speaker) return;
    reaction = 3.5;
    const lines = {
      'lights-off': [
        'Excuse me. I can no longer see my pickles. Please restore the ceiling.',
        'Are we saving electricity? I did not authorise dining in the dark.',
      ],
      'lights-on': ['Thank you. My appetite has returned, reluctantly.'],
      bell: ['I heard the bell. I am already standing right in front of you.'],
      'bell-spam': ['Please stop ringing the bell. It is affecting my cholesterol.'],
    }[reason];
    dialogue(speaker.name, lines[Math.floor(Math.random() * lines.length)], speaker.voice);
  }
  const fixtures = fixtureController({
    shift,
    say,
    dialogue: (name, line, voice) => dialogue(name, line, voice),
    effect: (name) => effect(name, true),
    setLights(on) {
      world.setLights(on);
      for (const m of world.rig.ceilingLights) m.color.setHex(on ? 0xfff8d5 : 0x45484f);
    },
    spawnIceCube() {
      const cube = world.iceCubes.find((c) => !c.body?.isEnabled());
      if (!cube?.body) return false;
      cube.body.setEnabled(true);
      cube.body.setTranslation(iceVendingDrop, true);
      cube.body.setLinvel({ x: (Math.random() - 0.5) * 0.7, y: 1.2, z: 1.7 }, true);
      cube.body.setAngvel({ x: 3, y: 2, z: -2 }, true);
      cube.mesh.position.copy(iceVendingDrop);
      cube.mesh.visible = true;
      return true;
    },
    hideProp: (item) => hide(item),
    renderShift: () => shift.render(),
    notifyRoom,
  });
  function buyUpgrade(item: Upgrade) {
    if (upgrades.has(item.id)) return;
    shift.personal += item.price;
    upgrades.add(item.id);
    applyUpgrades();
    shift.render();
    effect('wow', true);
    say(item.name + ' installed.');
  }
  function buyJunk(item: Junk) {
    if (!owned.has(item.id)) {
      shift.personal += item.price;
      owned.add(item.id);
      shift.render();
    }
    place(byId.get(item.id)!);
    effect('wow', true);
    say(item.name + ' delivered behind the restaurant.');
  }
  const music = jukebox();
  function syncPhase() {
    const storyTime = !!campaign?.scripted;
    customersOnShift.visible = !storyTime;
    if (storyTime) {
      doorstep.visible = false;
      for (const prop of byId.values()) {
        if (/^(customer|driver|car|diner)(-\d+)?$/.test(prop.id)) prop.collider.setEnabled(false);
      }
    }
    music.score(campaign?.state.fight ? 'fight' : storyTime ? 'story' : shift.night ? 'night' : 'shift');
  }
  const mealArt = quadrants('meals', 4, 3);
  const maps = [...['cone', 'fish', 'duck'].map(texture), ...quadrants('specials'), ...mealArt, ...mealArt];
  const grills = plan.grills.map((_, i) => new Grill(scene, byId, maps, i));
  let focus = grills[0];
  // Night deliveries: 0 waiting for a meal, 1 packed in the bag, 2 delivered.
  type Delivery = { house: number; person: number; order: number; price: number; state: number };
  let deliveries: Delivery[] = [];
  // The shuffled route and customer are already saved. Reloading keeps the same challenge.
  const special = (d: Delivery) => !tutorial && d === deliveries[0];
  const wantsJump = (d: Delivery) => d.person % 2 === 0;
  const doorstep = new THREE.Sprite(upright(new THREE.SpriteMaterial({ alphaTest: 0.32 })));
  doorstep.visible = false;
  npcs.add(doorstep);
  let greeted: Delivery | undefined;
  let impressed: Delivery | undefined;
  // One physical bag per house; a packed delivery enables its bag on the bagging table.
  const bagOf = (item?: Prop) => (item?.id.startsWith('bag-') ? Number(item.id.slice(4)) : -1);
  const bagFor = (house: number) => byId.get('bag-' + house)!;
  const hideBags = () => plan.houses.forEach((_, i) => hide(bagFor(i)));
  const compass = document.createElement('div');
  compass.id = 'compass';
  document.querySelector('#hud')!.append(compass);
  const viewer = { position: new THREE.Vector3(), forward: new THREE.Vector3() };
  const doorOf = (id: string) => (/^door-(\d+)$/.exec(id) ? Number(id.slice(5)) : -1);
  const itemsOf = (d: Delivery) => requests[d.order];
  function nextTicket() {
    const live = orders.live;
    return live[(live.indexOf(active) + 1) % live.length] ?? front;
  }
  function matching(g: Grill, lane?: Ticket['lane']) {
    return [active, ...orders.live].find((t) => t.accepted && (!lane || t.lane === lane) && g.fits(t.items));
  }
  const grillAt = (id: string) => grills.find((g) => g.id === id);
  const batchOf = (item?: Prop) => grills.find((g) => item === g.meal);
  const canLoad = (g: Grill) => !g.remaining && !g.ready;
  const strip = new TicketStrip(choose);

  const dinerVoice = (name: string): VoiceGender =>
    people.find((x) => x.name === name)?.voice ?? 'male';
  function dialogue(name: string, line: string, voice?: VoiceGender, speaker = name) {
    bark(speaker, line);
    // A receipt line such as a tip is a notice of its own.
    if (name !== speaker) say(name);
    speak(line, voice, speaker);
  }
  function ticket() {
    shift.render();
    if (shift.night) {
      strip.deliveries(
        deliveries.map((d) => ({
          title: (special(d) && d.state < 2 ? '★ ' : '') + plan.houses[d.house].name,
          items: itemsOf(d), state: d.state,
        })),
      );
      feedback.guide([]);
      return;
    }
    const parts = active.items.length === 1 ? [] :
      canLoad(focus) ? [...focus.parts, ...tray.parts] : focus.parts;
    let prep = '';
    if (focus.ready) prep = focus.fits(active.items) ? 'Ready · ' + focus.label : 'Edit · ' + focus.label;
    else if (focus.remaining) prep = 'Cooking · ' + focus.label;
    else if (tray.parts.length) prep = 'Tray ' + tray.parts.length + '/3';
    else if (focus.parts.length) prep = focus.label + (focus.fits(active.items) ? ' · Cook' : ' · Prep');
    strip.render(orders.live, active, parts, shift.lunch, prep);
    feedback.guide(active.accepted ? missingParts(active.items, parts) : []);
  }
  function choose(lane: Ticket) {
    active = lane;
    if (lane.accepted && lane.items.length > 1) {
      const best = grills.find((g) => g.fits(lane.items)) ??
        grills.find((g) => canLoad(g) && g.parts.some((id) => lane.items.includes(id))) ??
        grills.find((g) => canLoad(g) && !g.parts.length);
      if (best) focus = best;
    }
    ticket();
  }
  function switchTicket() {
    choose(nextTicket());
  }
  function order(lane: Ticket) {
    if (!lane.accepted) {
      say(lane.status);
      return;
    }
    choose(lane);
    dialogue(
      lane.person.name,
      'Can I get ' +
        names(lane.items).replaceAll(' + ', ' and ') +
        '? ' +
        phrase(lane.person.name, 'order'),
      lane.person.voice,
    );
  }
  function recall() {
    for (const [id, n] of stock) {
      const item = byId.get(id)!;
      if (n) place(item);
      else hide(item);
    }
    for (const g of grills) if (g.ready) place(g.meal);
  }
  function openForOrders() {
    return !tutorial && !campaign?.scripted && !story.waiting && !shift.late && !shift.night && !shift.earlyClose;
  }
  function schedule(dt: number, invited = false) {
    if (!openForOrders()) return false;
    const left = story.servesLeft;
    if (left !== null && lanes.filter((t) => t.phase !== 'idle').length >= left) return false;
    return orders.schedule(dt, shift.markup, shift.rush, shift.lunch, invited);
  }
  function manage() {
    pause();
    shift.manage(openForOrders() ? () => {
      if (!openForOrders() || shift.served < closingTarget) return;
      shift.earlyClose = true;
      shift.render();
      say('Last call. Finish any remaining tickets.');
    } : undefined);
  }
  // Morning: wake at the sleeping bag with a clean kitchen. Cash, stock and prices carry over.
  function sleep(message: string) {
    // Sleeping after the lesson starts the real game instead of a practice day.
    if (tutorial) {
      if (!tutorial.finished) return tutorial.notYet();
      tutorial.dispose();
      tutorial = undefined;
      tray.restore([]);
      Object.assign(shift, new Shift());
      for (const id of stock.keys()) stock.set(id, 3);
      message = 'Day 1. The training wheels are off.';
    } else {
      if (campaign && !campaign.closeDay()) return;
      shift.nextDay();
    }
    if (tray.parts.length) tray.unload();
    place(byId.get('tray')!);
    callers.plan();
    shops.resetDay();
    fixtures.resetDay();
    for (const c of world.iceCubes) hide(c);
    deliveries = [];
    hideBags();
    resetPlayer();
    clearService();
    reaction = 0;
    focus = grills[0];
    choose(front);
    story.dayStart();
    campaign?.morning();
    if (campaign?.scripted) {
      cancelSpeech();
      say('Day ' + shift.day + ' • Story time');
      return;
    }
    say(story.waiting ? 'Day ' + shift.day + '. Somebody wants a word before the doors open.' : message);
  }
  function useBed() {
    if (!shift.night) {
      say('It is too early to sleep. Gregory can detect naps.');
      return;
    }
    const left = deliveries.filter((d) => d.state < 2).length;
    const cold = left ? left + ' deliveries went cold overnight. ' : '';
    sleep('Day ' + (shift.day + 1) + '. ' + cold + 'Back on the clock.');
  }
  function clearService() {
    for (const lane of lanes) lane.phase = 'idle';
    orders.next = orders.serial = 0;
    guests.clear();
    reply = undefined;
    for (const g of grills) g.clear();
    recall();
  }
  function startNight(count = 2 + shift.day) {
    if (!tutorial) feedback.report();
    clearService();
    const homes = plan.houses.map((_, i) => i).sort(() => Math.random() - 0.5);
    deliveries = homes.slice(0, Math.min(homes.length, count)).map((house) => {
      // Deliveries are always cooked meals, never raw single ingredients.
      const cooked = requests.flatMap((items, i) => (items.length > 1 && !oddityName(i) ? [i] : []));
      const order = cooked[Math.floor(Math.random() * cooked.length)];
      const base = requests[order].reduce((cost, id) => cost + pantry[id][1] + 2, 10);
      return {
        house,
        // The customer is whoever lives at that house.
        person: hosts[house] ?? Math.floor(Math.random() * people.length),
        order,
        price: Math.round(base * (1 + shift.markup / 100)),
        state: 0,
      };
    });
    hideBags();
    focus = grills[0];
    ticket();
    say('Night shift. Cook each delivery, bag it at the red packing bench, then carry it to the address.');
  }
  function reopen(g: Grill) {
    // Restore paid ingredients for editing without touching pantry counts.
    const parts = g.parts.slice();
    g.clear();
    for (const id of parts) g.add(byId.get(id)!);
    focus = g;
    playMechanical('pop');
    ticket();
    return true;
  }
  function pack(g: Grill) {
    const d = deliveries.find((d) => !d.state && g.fits(itemsOf(d)));
    if (!d) {
      say('No matching delivery. Edit the ingredients on ' + g.label + '.');
      return reopen(g);
    }
    d.state = 1;
    g.clear();
    const bag = bagFor(d.house);
    bag.name = 'Delivery bag · ' + plan.houses[d.house].name;
    place(bag);
    effect('wow', true);
    ticket();
    say('Bagged for ' + plan.houses[d.house].name + '. Grab the bag and follow the compass.');
    return true;
  }
  // Hand over the bag you are holding. Returns true when the bag leaves your hands.
  function deliver(house: number, bag: number) {
    const d = deliveries.find((d) => d.house === house && d.state < 2);
    if (!d) {
      say(deliveries.some((d) => d.house === house) ? 'Already delivered.' : 'Nobody here ordered.');
      return false;
    }
    const person = people[d.person];
    if (bag !== house) {
      const line = bag < 0 ? phrase(person.name, 'empty') : 'That bag is not mine. Read the label. The label is crying.';
      dialogue(person.name, line, person.voice);
      return false;
    }
    hide(bagFor(house));
    d.state = 2;
    const tip = impressed === d ? 10 : 0;
    const total = d.price + tip;
    shift.pay('delivery', total);
    campaign?.served(d.person);
    story.note('delivered');
    if (tip) story.note('star');
    effect('wow', true);
    ticket();
    const last = deliveries.every((d) => d.state === 2);
    const line = tip ? (wantsJump(d) ? 'Excellent air mail. Please accept my gratitude, and the tip.' : 'The baby is still asleep. I will remember this for years.')
      : phrase(person.name, 'thanks');
    speak(line, person.voice, person.name);
    bark(person.name, line);
    say(person.name + ' +$' + total + (tip ? ' ($10 tip)' : '') +
      (last ? ' All delivered. Sleep behind the branch.' : ''));
    return true;
  }
  function collectPayment(lane: Ticket, exact: boolean, thrown: boolean) {
    const perfect = exact && lane.patience >= lane.budget / 2;
    if (perfect) shift.perfect++;
    if (thrown) shift.tricks++;
    shift.combo = shift.dinner ? shift.combo + 1 : Math.min(5, shift.combo + 1);
    if (shift.combo > shift.bestCombo) shift.bestCombo = shift.combo;
    const tip = Math.floor((4 * lane.patience) / lane.budget) + Math.min(5, shift.combo) - 1;
    const streak = shift.dinner && shift.combo % dinnerGoal === 0;
    const lunch = lane.items.includes(shift.lunch);
    const extra = (streak ? dinnerBonus : lunch ? lunchBonus : 0) +
      (oddityName(lane.orderIndex) ? oddityBonus : 0) + (thrown ? trickBonus : 0);
    if (streak) {
      shift.dinnerStreaks++;
      shift.dinnerPay += dinnerBonus;
    } else if (lunch) {
      shift.lunchServed++;
      shift.lunchPay += lunchBonus;
    }
    shift.bonus += tip + extra;
    const total = lane.price + tip + extra;
    shift.pay(lane.lane, total);
    campaign?.served(lane.personIndex);
    story.note('served');
    if (lunch) story.note('lunch');
    feedback.sale(lane, total, tip, perfect, thrown);
    return lane.person.name + (extra ? '  +$' + extra + ' bonus' : '');
  }
  function serve(lane: Ticket, g: Grill, thrown = false) {
    if (shift.night) {
      say('Night orders get bagged at the red packing bench.');
      return false;
    }
    lane = matching(g, lane.lane) ?? lane;
    if (!lane.accepted) {
      say('No open orders here.');
      return false;
    }
    const missing = missingParts(lane.items, g.parts);
    if (missing.length) {
      const elsewhere = matching(g);
      if (elsewhere) {
        effect('error');
        choose(elsewhere);
        say('Wrong station. Try ' + active.label + '.');
        return false;
      }
      active = lane;
      say(g.label + ' · Add ' + names(missing) + ' and cook again.');
      return reopen(g);
    }
    const receipt = collectPayment(lane, g.parts.length === lane.items.length, thrown);
    if (g.parts.length > lane.items.length) effect('rizz', true);
    if (lane.lane === 'counter') guests.dine(g.food.material.map!, lane);
    lane.depart();
    g.clear();
    choose(active.accepted ? active : nextTicket());
    dialogue(receipt, phrase(lane.person.name, 'thanks'), lane.person.voice, lane.person.name);
    return true;
  }
  // Single-ingredient orders are handed over raw, no grill involved.
  function rawOrder(item: Prop, type?: Ticket['lane']) {
    return [active, ...orders.live].find(
      (t) => t.accepted && (!type || t.lane === type) && t.items.length === 1 && t.items[0] === item.id,
    );
  }
  function serveRaw(item: Prop, type: Ticket['lane'], thrown = false) {
    const lane = shift.night ? undefined : rawOrder(item, type);
    const person = station(type).person;
    if (!lane) {
      if (station(type).accepted) {
        if (shift.dinner && !rawOrder(item)) {
          shift.combo = 0;
          shift.render();
        }
        reaction = 2;
        effect('shock', true);
        dialogue(person.name, phrase(person.name, 'raw'), person.voice);
      } else say('Nobody here ordered a raw ' + item.name.toLowerCase() + '.');
      return false;
    }
    const n = stock.get(item.id) ?? 0;
    if (n > 1) place(item);
    else hide(item);
    stock.set(item.id, Math.max(0, n - 1));
    const receipt = collectPayment(lane, true, thrown);
    lane.depart();
    choose(active.accepted ? active : nextTicket());
    dialogue(receipt, phrase(lane.person.name, 'thanks'), lane.person.voice, lane.person.name);
    return true;
  }
  function add(g: Grill, item: Prop) {
    const n = stock.get(item.id);
    if (!n || !canLoad(g)) return false;
    playMechanical('pop');
    g.add(item);
    focus = g;
    stock.set(item.id, n - 1);
    if (n > 1) place(item);
    else hide(item);

    ticket();
    return true;
  }
  function station(type: Ticket['lane']) {
    return active.accepted && active.lane === type
      ? active
      : (orders.live.find((t) => t.lane === type) ?? (type === 'counter' ? front : drive));
  }
  function orderPoint(id: string) {
    if (['service-counter', 'cash-register'].includes(id)) return station('counter');
    if (['drive-order', 'drive-order-pane'].includes(id)) return station('drive');
  }
  function pickup(id: string) {
    if (id === 'counter-top') return station('counter');
    if (['window-ledge', 'window-ledge-pane'].includes(id)) return station('drive');
    const match = /^(customer|driver|car)(?:-([23]))?$/.exec(id);
    if (match) return lanes[(Number(match[2] ?? 1) - 1) * 2 + (match[1] === 'customer' ? 0 : 1)];
  }
  // Career only: open the conversation panel for a character. False means the old behaviour.
  // The legacy payphone drives Classic. Campaign keeps the optional town conversations.
  function browseWares(keeper: string) {
    const spec = shopkeepers.find((k) => k.id === keeper)!;
    pause();
    openWares({
      keeper,
      shop: spec.shop,
      name: spec.name,
      day: shift.day,
      balance: shift.balance,
      owned,
      installed: upgrades,
      buyGood: buyJunk,
      buyUpgrade,
      greet: () => speak('Take a look at the counter.', spec.voice, spec.name),
    });
  }
  function talkTo(id: string) {
    const keeper = shopkeepers.some((k) => k.id === id);
    if (!story.waiting && !campaign && !keeper) return false;
    if (id === 'payphone') {
      if (!story.call.length) story.answered();
      else {
        pause();
        openCall(story.call, story.heading, speak, () => story.answered());
      }
      return true;
    }
    const tree = talkFor(id, campaign?.state.chapter ?? story.chapter);
    if (!tree) return false;
    pause();
    const seen = campaign ? new Set(campaign.state.seen) : story.waiting ? story.seen : new Set<string>();
    openTalk(tree, {
      id,
      chapter: Math.min(campaign?.state.chapter ?? story.chapter, 5),
      seen,
      speak,
      extra: keeper ? ['Browse the counter', () => browseWares(id)] : undefined,
      heard: (key) => {
        if (!campaign) return story.waiting ? story.heard(key) : undefined;
        campaign.heard(key, id);
        seen.add(key);
      },
      closed: () => {},
    });
    return true;
  }
  function pausedWork(id: string) {
    return campaign?.scripted && (grillAt(id) || pickup(id) || orderPoint(id) ||
      ['fridge', 'trash-can', 'bagging-table', 'manager', 'shift-desk', 'sleeping-bag'].includes(id));
  }
  function use(target?: Prop, held?: Prop): boolean {
    const id = target?.id ?? '';
    if (pausedWork(id)) {
      say('Restaurant closed until the assignment ends.');
      return false;
    }
    if (campaign && !held && (id.startsWith('town-') || id.startsWith('shopkeeper-')) && talkTo(id)) return false;
    // Classic Career still starts with the payphone.
    if (story.waiting) {
      if (!talkTo(id) && !story.briefed) say('Story first. Follow the compass to the payphone.');
      return false;
    }
    const lane = orderPoint(id),
      destination = pickup(id),
      g = grillAt(id),
      meal = batchOf(held),
      door = doorOf(id);
    if (held?.id === 'tray' && !campaign?.scripted) {
      if (target && ingredients[id]) {
        if (!tray.collect(target)) say('Tray full or out of stock.');
        ticket();
        return false;
      }
      if (g || id === 'trash-can') {
        if (g && !canLoad(g)) say('That grill is busy.');
        else if (!tray.parts.length) say('Use the tray on ingredients first.');
        else {
          tray.unload(g);
          if (g) focus = g;
          place(held);
          ticket();
          return true;
        }
        return false;
      }
    }
    if (id === 'daily-board') {
      say('Employee of the Day · You · ' + shift.award);
      return false;
    }
    if (id === 'pickup-bell' && openForOrders()) {
      playMechanical('ding');
      say(schedule(0, true) ? 'Extra customer on the way!' : 'Finish a ticket before calling more guests.');
      return false;
    }
    if (door >= 0) {
      if (!held || bagOf(held) >= 0) return deliver(door, bagOf(held));
      say('Bring the delivery bag, not that.');
    } else if (id === 'bagging-table') {
      if (meal?.ready && shift.night) return pack(meal);
      say(shift.night ? 'Bring a finished delivery meal here.' : 'Bagging is for night deliveries.');
    } else if (callers.ids.includes(id)) {
      return callers.use(id, held);
    } else if (shops.ids.includes(id)) {
      return shops.use(id, held);
    } else if (fixtures.ids.includes(id)) {
      return fixtures.use(id, held);
    } else if (id === 'payphone') {
      if (held) say('Drop what you are holding first.');
      else {
        pause();
        openShop(shift.balance, owned, buyJunk, (line) => speak(line, 'female', 'Dial a Deal'));
      }
    } else if (id === 'sleeping-bag') useBed();
    else if (id === 'manager' || id === 'shift-desk') manage();
    else if (id.startsWith('diner-') || id.startsWith('table-')) {
      const diner = byId.get('diner-' + id.split('-')[1])!;
      if (diner.collider.isEnabled())
        dialogue(diner.name, phrase(diner.name, 'chat'), dinerVoice(diner.name));
      else say('This table is free.');
    } else if (id === 'jukebox') say('Now playing · ' + music.next());
    else if (id === 'fridge') {
      if (held) {
        say('Drop what you are holding first.');
        return false;
      }
      pause();
      purchase(
        stock,
        shift.balance,
        (cart, cost) => {
          const paid = upgrades.has('up-bank-credit') ? Math.ceil(cost * 0.85) : cost;
          shift.expenses += paid;
          for (const [key, n] of cart) stock.set(key, stock.get(key)! + n);
          recall();
          place(byId.get('tray')!);
          ticket();
          say(cost ? 'Delivery received. ' + paid + ' dollars charged' + (paid < cost ? ' (credit line discount).' : '.') : 'Everything is back on the bench.');
        },
        say,
      );
    } else if (id === 'trash-can') {
      if (held && !meal) {
        say('Put that down before resetting prep.');
        return false;
      }
      const discard = meal ?? focus;
      if (discard.remaining) {
        say('Still cooking.');
        return false;
      }
      discard.clear();
      effect('fart');
      ticket();
      say(discard.label + ' cleared.');
      return !!meal;
    } else if (g) {
      focus = g;
      if (g.remaining) say('Still cooking.');
      else if (g.ready) {
        if (held === g.meal) return reopen(g);
        if (!held) {
          place(g.meal);
          say('Meal returned to ' + g.label + '.');
        } else say('Serve the meal or use the other grill.');
      } else if (held && ingredients[held.id]) return add(g, held);
      else if (held) say('Corporate prohibits furniture in the fryer.');
      else if (!g.parts.length) say('Throw ingredients at the striped grill.');
      else g.cook();
      ticket();
    } else if (lane) {
      if (id === 'cash-register' && !lane.accepted) {
        playMechanical('cash');
        say('Cash register drawer opened. Contains six paperclips and a motivational note from Gregory Bacon.');
      } else order(lane);
    } else if (destination) {
      if (held && ingredients[held.id] && !meal) return serveRaw(held, destination.lane);
      if (meal?.ready) return serve(destination, meal);
      if (destination.accepted) order(destination);
      else say(shift.night ? 'Pack finished deliveries here.' : 'Orders arrive automatically.');
    } else
      say(
        target?.line ??
          (target ? target.name + '. Corporate says this counts as a benefit.' : 'Get a little closer.'),
      );
    return false;
  }
  function hint(id: string, held?: Prop) {
    if (pausedWork(id)) return 'Closed during assignment';
    if (id === 'daily-board') return 'Employee of the Day';
    if (id === 'pickup-bell' && openForOrders()) return 'Ring for an extra customer';
    if (id === 'tray') return 'Prep tray · ' + tray.label;
    if (held?.id === 'tray' && !campaign?.scripted) {
      if (ingredients[id]) return 'Load ' + ingredients[id] + ' · ' + tray.parts.length + '/3';
      if (grillAt(id)) return 'Unload tray · ' + tray.label;
      if (id === 'trash-can') return 'Return tray ingredients to stock';
    }
    if (callers.ids.includes(id)) return callers.hint(id, held);
    if (shops.ids.includes(id)) return shops.hint(id, held);
    if (fixtures.ids.includes(id)) return fixtures.hint(id, held);
    if (id === 'payphone') return 'Dial-a-deal hotline';
    const g = grillAt(id),
      lane = orderPoint(id),
      dest = pickup(id);
    if (g)
      return (
        g.label +
        ' · ' +
        (g.ready
          ? held === g.meal ? 'Edit meal' : 'Recall meal'
          : g.remaining
            ? 'Cooking'
            : held
              ? 'Add ' + held.name
              : g.parts.length
                ? 'Cook · ' + names(g.parts)
                : 'Prep')
      );
    if (lane) return lane.label + ' · ' + (lane.accepted ? 'Hear order' : 'No orders');
    const door = doorOf(id);
    if (door >= 0) {
      const d = deliveries.find((d) => d.house === door && d.state < 2);
      if (!d) return plan.houses[door].name;
      if (bagOf(held) === door) return 'Deliver to ' + people[d.person].name;
      return d.state ? 'Bring their bag' : 'Waiting for food';
    }
    if (id === 'bagging-table') return shift.night && batchOf(held) ? 'Bag delivery' : 'Packing bench';
    if (dest && shift.night) return 'Bag deliveries at the red packing bench';
    if (dest && held && ingredients[held.id]) {
      const raw = rawOrder(held, dest.lane);
      if (raw) return 'Serve ' + raw.person.name;
    }
    if (dest)
      return dest.accepted ? (batchOf(held) ? 'Serve ' : 'Hear order · ') + dest.person.name : dest.status;
    if (id === 'fridge') return 'Buy stock / recall items';
    if (id === 'trash-can') return 'Discard ' + (batchOf(held) ?? focus).label;
    if (id === 'jukebox') return 'Next track';
    if (id === 'sleeping-bag') return shift.night ? 'Sleep until morning' : 'Sleep (night only)';
    if (['manager', 'shift-desk'].includes(id)) return 'Shift report & prices';
    if (id in ingredients) return ingredients[id] + ' ×' + stock.get(id);
    return '';
  }
  function beginTutorial(step = 0) {
    tutorial?.dispose();
    tutorial = new Tutorial(step);
  }
  function scriptTutorial() {
    const want = tutorial!.pendingOrder;
    if (want && front.phase === 'idle') {
      const index = requests.findIndex((r) => r.length === want.length && r.every((id, i) => id === want[i]));
      front.start(++orders.serial, Math.floor(Math.random() * people.length), index);
      tutorial!.pendingOrder = undefined;
    }
    for (const t of orders.live) t.patience = t.budget;
    const visitor = tutorial!.pendingVisitor;
    if (visitor) {
      tutorial!.pendingVisitor = undefined;
      // Make sure there is a tax bill for the agent to collect.
      if (visitor === 'irs-agent') shift.taxOwed = Math.max(shift.taxOwed, 4);
      callers.summon(visitor);
    }
    if (tutorial!.pendingNight) {
      tutorial!.pendingNight = false;
      // A restored save may already be at night with its delivery.
      if (shift.night) return;
      shift.minutes = 21 * 60;
      shift.night = true;
      startNight(1);
    }
  }
  // Compass toward today's story contact, or the house whose bag you carry; hidden otherwise.
  function compassTarget(house: number) {
    if (story.waiting) return { ...payphoneSpot, name: 'Payphone' };
    if (house < 0) return campaign?.destination;
    const h = plan.houses[house];
    return { x: h.x, z: h.z - h.side * 4.05, name: h.name };
  }
  function pointCompass(house: number) {
    const spot = compassTarget(house);
    if (!spot) {
      compass.hidden = true;
      return;
    }
    const tx = spot.x - viewer.position.x,
      tz = spot.z - viewer.position.z;
    const f = viewer.forward;
    const angle = (Math.atan2(f.x * tz - f.z * tx, f.x * tx + f.z * tz) * 180) / Math.PI;
    compass.hidden = false;
    compass.innerHTML =
      '<i style="transform:rotate(' +
      angle.toFixed(0) +
      'deg)">▲</i><b>' +
      spot.name +
      '</b><small>' +
      Math.round(Math.hypot(tx, tz)) +
      ' m</small>';
  }
  function doorstepVisit(house: number, crouching: boolean, rising: boolean) {
    const d = deliveries[0];
    doorstep.visible = false;
    if (!d || !special(d) || d.state !== 1 || house !== d.house) return;
    const h = plan.houses[house];
    const z = h.z - h.side * 4.05;
    const distance = Math.hypot(viewer.position.x - h.x, viewer.position.z - z);
    const jump = wantsJump(d);
    compass.append(impressed === d ? '✓ $10 tip' : (jump ? 'Jump' : 'Crouch') + ' at door +$10');
    if (distance > 10) return;
    doorstep.visible = true;
    doorstep.material.map = guests.portrait(d.person);
    doorstep.material.alphaTest = d.person >= 6 ? 0.91 : 0.32;
    doorstep.scale.set(d.person < 2 ? 1.15 : 1.75, 1.75, 1);
    doorstep.position.set(h.x + 1.35, 0.9, z - h.side * 0.75);
    if (greeted !== d) {
      greeted = d;
      const person = people[d.person];
      dialogue(person.name, jump ? 'I have paid for air mail. Please jump while delivering my dinner. Ten dollars, and I am serious.'
        : 'The baby has just fallen asleep. Crouch with the bag and I will tip you ten dollars. Do not wake the baby.', person.voice);
    }
    if (distance <= 5 && impressed !== d && (jump ? rising : crouching)) {
      impressed = d;
      effect('wow', true);
    }
    if (impressed === d) doorstep.position.y += 0.35 * Math.abs(Math.sin(clock * 5));
  }
  let nextChat = 0;
  let reply: (typeof people)[number] | undefined;
  function tableChat() {
    if (clock < nextChat || speaking() || reaction > 0) return;
    const diners = guests.eating();
    const answering = reply && diners.includes(reply);
    const guest = answering ? reply : diners[0];
    if (diners.length < 2 || !guest) {
      reply = undefined;
      nextChat = clock + 2;
      return;
    }
    dialogue(guest.name, phrase(guest.name, 'chat'), guest.voice);
    reply = answering ? undefined : diners[1];
    nextChat = clock + (answering ? 45 : 6);
  }
  let previousHeld: Prop | undefined;
  function tick(dt: number, camera: THREE.Camera, held: Prop | undefined, onTable: boolean,
    crouching: boolean, rising: boolean) {
    if (campaign?.scripted || document.querySelector('.talk[open]')) {
      shops.tick(dt);
      fixtures.tick(dt);
      viewer.position.copy(camera.position);
      camera.getWorldDirection(viewer.forward);
      pointCompass(-1);
      return;
    }
    feedback.tick(dt, camera, held);
    clock += dt;
    reaction -= dt;
    // The tutorial freezes the clock and scripts its own orders until it finishes.
    const guided = !!tutorial && !tutorial.finished;
    // Classic Career days also hold until the player has talked to that day's contact.
    const frozen = guided || story.waiting;
    if (guided) scriptTutorial();
    callers.tick(dt, camera.position, !shift.night && !frozen, onTable);
    shops.tick(dt);
    fixtures.tick(dt);
    if (!guided && !campaign) story.update(dt);
    // Speed up daytime only. Keep the existing delivery and Classic Career windows.
    const speed = shift.late ? (campaign ? 3 : 1) : campaign ? 4 : story.active ? 1 : 2;
    if (!frozen && shift.tick(Math.min(dt * speed, Math.max(0, 1680 - shift.minutes)))) {
      shift.render();
      const minute = Math.floor(shift.minutes);
      if (minute === 720 || minute === 840) {
        ticket();
        say(shift.lunch ? 'Lunch special! Serve orders requesting ' + ingredients[shift.lunch] +
          ' before 14:00 for $' + lunchBonus + ' extra.' : 'Lunch special ended.');
      }
      if (minute === 1080 && shift.dinner)
        say('Dinner rush! Serve ' + dinnerGoal + ' in a row for $' + dinnerBonus + ' extra. Misses reset the streak.');
      if (minute === 1200 && !shift.night) say('20:00. Doors closed. Finish the open tickets.');
      if (minute === 1260 && !shift.night) for (const lane of orders.live) lane.depart();
      if (minute === 1560 && shift.night) say('It is 02:00. Your sleeping bag misses you.');
      if (minute >= 1680 && shift.night)
        sleep('You passed out in the parking lot. Day ' + (shift.day + 1) + '.');
    }
    // Passing out can start a story morning halfway through this tick.
    if (campaign?.scripted) return;
    // Night begins once closing time has passed and every customer is gone.
    if ((shift.late || shift.earlyClose) && !shift.night && lanes.every((t) => t.phase === 'idle')) {
      shift.minutes = Math.max(1200, shift.minutes);
      shift.earlyClose = false;
      shift.night = true;
      startNight();
    }
    const p = camera.position;
    viewer.position.copy(p);
    camera.getWorldDirection(viewer.forward);
    updateAmbience({
      position: p,
      cookingGrills: grills.filter((g) => g.remaining > 0).map((g) => g.target),
      night: shift.night,
      lightsOn: fixtures.lightsOn,
      washerActive: shops.washerActive,
    });
    const inside = Math.abs(p.x) < 11.2 && p.z > -1.3 && p.z < 17.3;
    music.setEnvironment(inside, Math.hypot(p.x + 2.55, p.z - 16.26), shift.rush, shift.night);
    pointCompass(bagOf(held));
    doorstepVisit(bagOf(held), crouching, rising);
    // Finished goals move the story on at once, as soon as the floor is clear.
    if (!guided && !shift.night && story.ready && lanes.every((t) => t.phase === 'idle')) {
      story.dayStart();
      say('Story time. Somebody wants a word. Follow the compass to the payphone.');
    }
    if (!frozen) schedule(dt);
    for (const lane of lanes) {
      const event = lane.advance(dt, shift.markup);
      if (event === 'order') {
        if (!active.accepted || orders.live.length === 1) choose(lane);
        else ticket();
        dialogue(
          lane.person.name,
          names(lane.items).replaceAll(' + ', ' and ') + ', please. ' + phrase(lane.person.name, 'order'),
          lane.person.voice,
        );
      } else if (event === 'expired') {
        shift.combo = 0;
        shift.expired++;
        campaign?.missed(lane.personIndex);
        effect('angry');
        dialogue(lane.person.name, phrase(lane.person.name, 'expired'), lane.person.voice);
        if (!active.accepted) choose(nextTicket());
        else ticket();
      }
    }
    if (Math.floor(clock * 4) !== Math.floor((clock - dt) * 4)) strip.update();
    guests.tick(p, clock, reaction, dt);
    if (inside && !frozen && !shift.night && !document.querySelector('dialog[open]')) tableChat();
    if (reaction <= 0 && onTable) {
      const index = plan.booths.findIndex((b) => Math.abs(p.x - b.x) < 1.2 && Math.abs(p.z - b.z - 1) < 0.9);
      const diner = byId.get('diner-' + index);
      if (diner?.collider.isEnabled() || front.accepted) {
        reaction = 6;
        effect('shock', true);
        dialogue(
          diner?.collider.isEnabled() ? diner.name : front.person.name,
          phrase(diner?.collider.isEnabled() ? diner.name : front.person.name, 'table'),
          diner?.collider.isEnabled() ? dinerVoice(diner.name) : front.person.voice,
        );
      }
    }
    for (const g of grills)
      if (g.tick(dt, clock)) {
        playMechanical('ding');
        const match = matching(g);
        if (match && !batchOf(held)) choose(match);
        else ticket();
      }
    const meal = batchOf(held);
    if (held !== previousHeld) {
      previousHeld = held;
      const match = meal?.ready ? matching(meal) : held && ingredients[held.id] ? rawOrder(held) : undefined;
      if (match && match !== active) choose(match);
    }
    tutorial?.update(
      {
        inside: p.z > plan.rear,
        ordered: front.accepted,
        holding: !held ? '' : meal ? 'meal' : ingredients[held.id] ? 'ingredient' : 'other',
        grillParts: Math.max(...grills.map((g) => g.parts.length)),
        fits: grills.some((g) => g.parts.length && orders.live.some((t) => g.fits(t.items))),
        cooking: grills.some((g) => g.remaining > 0 || g.ready),
        served: shift.served,
        packed: deliveries.some((d) => d.state === 1),
        bag: bagOf(held) >= 0,
        johnGone: callers.away('john-visit'),
        irsGone: callers.away('irs-agent'),
        delivered: deliveries.some((d) => d.state === 2),
      },
      dt,
    );
    // Holding a finished meal or a raw single item lights up the tickets it satisfies.
    strip.highlight(
      meal?.ready
        ? orders.live.filter((t) => meal.fits(t.items))
        : held && ingredients[held.id]
          ? orders.live.filter((t) => t.items.length === 1 && t.items[0] === held.id)
          : [],
    );
  }
  const targets = [
    ...grills.map((g) => ({
      id: g.id,
      label: g.label,
      center: g.target,
      half: new THREE.Vector3(1.84, 0.74, 1.33),
    })),
    {
      id: 'customer',
      label: 'Counter pickup',
      center: new THREE.Vector3(plan.pickupX, 1.54, plan.counterZ + 0.9),
      half: new THREE.Vector3(2.12, 1, 1.22),
    },
    {
      id: 'bagging-table',
      label: 'Packing bench',
      center: new THREE.Vector3(plan.bagging.x, 1.2, plan.bagging.z),
      half: new THREE.Vector3(0.95, 0.45, 0.5),
    },
    {
      id: 'driver',
      label: 'Drive-thru pickup',
      center: new THREE.Vector3(plan.wall, 1.68, plan.pickupZ),
      half: new THREE.Vector3(1, 0.86, 1.58),
    },
    {
      id: 'water-kiosk',
      label: 'Luxury Water Kiosk',
      center: waterKioskSpot,
      half: new THREE.Vector3(0.95, 1.25, 0.9),
    },
  ];
  function aim(item: Prop, eye: THREE.Vector3, forward: THREE.Vector3) {
    let best = 0.94,
      selected: (typeof targets)[number] | undefined;
    for (const goal of targets) {
      if (campaign?.scripted && goal.id !== 'water-kiosk') continue;
      const g = grillAt(goal.id);
      const usable = g
        ? ingredients[item.id] && canLoad(g)
        : goal.id === 'bagging-table'
          ? shift.night && batchOf(item)
          : goal.id === 'water-kiosk'
            ? fixtures.isIceCube(item)
            : !shift.night && (batchOf(item) || rawOrder(item));
      if (!usable) continue;
      const delta = goal.center.clone().sub(eye);
      if (delta.length() > 18) continue;
      const dot = delta.normalize().dot(forward);
      if (dot > best) {
        best = dot;
        selected = goal;
      }
    }
    return selected;
  }
  function catchThrow(item: Prop, flightTime: number) {
    // A point-blank release inside the catch area is a normal handoff.
    const trick = flightTime >= 0.1;
    const pos = item.body!.translation();
    for (const { id, center, half } of targets) {
      if (campaign?.scripted && id !== 'water-kiosk') continue;
      if (
        Math.abs(pos.x - center.x) > half.x ||
        Math.abs(pos.y - center.y) > half.y ||
        Math.abs(pos.z - center.z) > half.z
      )
        continue;
      const g = grillAt(id);
      if (g) {
        if (add(g, item)) return true;
      } else if (id === 'bagging-table') {
        const meal = batchOf(item);
        if (!meal?.ready || !shift.night) continue;
        if (!pack(meal)) place(item);
        return true;
      } else if (id === 'water-kiosk') {
        if (!fixtures.isIceCube(item)) continue;
        return fixtures.buybackIce(item);
      } else {
        const meal = batchOf(item);
        const type = id === 'customer' ? 'counter' : 'drive';
        if (ingredients[item.id] && !meal) {
          serveRaw(item, type, trick);
          return true;
        }
        if (!meal?.ready) continue;
        if (!serve(station(type), meal, trick)) place(item);
        return true;
      }
    }
    return false;
  }
  function snapshot() {
    return {
      tray: tray.parts.slice(),
      shift: { ...shift },
      stock: Object.fromEntries(stock),
      slots: lanes.map((t) => ({ ...t })),
      serial: orders.serial,
      next: orders.next,
      persons: orders.persons.slice(),
      recipes: orders.recipes.slice(),
      selected: lanes.indexOf(active),
      focus: grills.indexOf(focus),
      batches: grills.map((g) => ({ parts: g.parts.slice(), remaining: g.remaining, ready: g.ready })),
      diners: guests.snapshot(maps),
      deliveries: deliveries.map((d) => ({ ...d })),
      owned: [...owned],
      upgrades: [...upgrades],
      tutorial: tutorial ? tutorial.step : -1,
    };
  }
  function restore(data: ReturnType<typeof snapshot>) {
    Object.assign(shift, data.shift);
    for (const id of stock.keys()) stock.set(id, data.stock[id]);
    lanes.forEach((t, i) => Object.assign(t, data.slots[i]));
    orders.serial = data.serial;
    orders.next = data.next;
    orders.persons = data.persons;
    orders.recipes = data.recipes;
    tray.restore(data.tray);
    active = lanes[data.selected] ?? front;
    focus = grills[data.focus] ?? grills[0];
    recall();
    grills.forEach((g, i) => {
      const batch = data.batches[i];
      g.clear();
      for (const id of batch.parts) g.add(byId.get(id)!);
      if (batch.ready) g.finish();
      else if (batch.remaining) {
        g.cook();
        g.remaining = batch.remaining;
      }
    });
    guests.restore(data.diners, maps);
    deliveries = data.deliveries.map((d) => ({ ...d }));
    upgrades.clear();
    for (const id of data.upgrades) if (upgradeIds.has(id)) upgrades.add(id);
    applyUpgrades();
    if (data.tutorial >= 0) beginTutorial(data.tutorial);
    owned.clear();
    for (const id of data.owned) {
      owned.add(id);
      place(byId.get(id)!);
    }
    callers.plan();
    hideBags();
    for (const d of deliveries) if (d.state === 1) place(bagFor(d.house));
    ticket();
  }
  ticket();
  return {
    snapshot,
    restore,
    syncPhase,
    talkTo,
    sleepAtHome: useBed,
    shift, portrait: guests.portrait,
    linkCampaign(value: typeof campaign) { campaign = value; },
    customer(id: string) {
      const match = /^(customer|driver|diner)(?:-(\d+))?$/.exec(id);
      if (!match) return;
      if (match[1] === 'diner') return guests.snapshot(maps)[Number(match[2])]?.index;
      return lanes.find(t => t.slot === Number(match[2] ?? 1) - 1 &&
        t.lane === (match[1] === 'driver' ? 'drive' : 'counter'))?.personIndex;
    },
    // Career: start a new story, or resume one from a save.
    beginCareer: (state?: StoryState) => story.start(state),
    storyState: () => story.snapshot(),
    canPunch: callers.canPunch,
    get punchTime() { return callers.punchTime; },
    punch: callers.punch,
    sync(camera: THREE.Camera) {
      guests.tick(camera.position, clock, 0, 0);
      for (const g of grills) g.tick(0, clock);
    },
    get minutes() {
      return shift.minutes;
    },
    staged(origin: THREE.Vector3, direction: THREE.Vector3, limit: number) {
      const ray = new THREE.Ray(origin, direction);
      const point = new THREE.Vector3();
      let best = 0.29;
      let selected: { g: Grill; index: number; piece: THREE.Object3D } | undefined;
      for (const g of grills) {
        if (!canLoad(g)) continue;
        for (const [index, piece] of g.staged.children.entries()) {
          point.copy(piece.position).add(g.target);
          const distance = ray.distanceToPoint(point);
          if (distance < best && origin.distanceTo(point) < limit + 0.18) {
            best = distance;
            selected = { g, index, piece };
          }
        }
      }
      if (!selected) return;
      const { g, index, piece } = selected;
      const item = byId.get(g.parts[index])!;
      return {
        piece,
        item,
        cook() {
          use(byId.get(g.id));
        },
        grab() {
          const pos = piece.position.clone().add(g.target);
          g.remove(index);
          focus = g;
          stock.set(item.id, stock.get(item.id)! + 1);
          place(item);
          item.body!.setTranslation(pos, true);
          item.mesh.position.copy(pos);
          ticket();
          return item;
        },
      };
    },
    use,
    hint,
    tick,
    aim,
    catchThrow,
    switchTicket,
    manage,
    acceptsDrop(id: string, item: Prop) {
      if (pausedWork(id)) return false;
      if (item.id === 'tray' && !campaign?.scripted && (ingredients[id] || grillAt(id) || id === 'trash-can'))
        return true;
      if (doorOf(id) >= 0) return bagOf(item) >= 0;
      if (id === 'bagging-table') return !!batchOf(item);
      if (callers.accepts(id, item) || shops.accepts(id, item) || fixtures.accepts(id, item)) return true;
      return !!(grillAt(id) && (ingredients[item.id] || grillAt(id)?.meal === item)) || !!(pickup(id) && (batchOf(item) || rawOrder(item)));
    },
    get speedMultiplier() {
      return fixtures.speedMultiplier;
    },
    setNpcsVisible(visible: boolean) {
      npcs.visible = visible;
    },
    noteMeta() {
      const guided = !!tutorial && !tutorial.finished;
      return {
        day: shift.day,
        mode: guided ? 'tutorial' : campaign || story.active ? 'career' : 'endless',
        phase: guided
          ? 'tutorial'
          : campaign?.scripted || story.waiting
            ? 'story'
            : shift.night
              ? 'night'
              : shift.late || shift.earlyClose
                ? 'closing'
                : shift.rush
                  ? 'rush'
                  : 'day',
      };
    },
    beginTutorial,
    hitVisitor(id: string, item: Prop) {
      if (shops.keeperIds.includes(id)) {
        shops.hit(id, item);
        return;
      }
      callers.hit(id, item);
    },
    hitByProp(item: Prop) {
      if (reaction > 0) return;
      reaction = 3;
      effect('angry');
      const mood = ingredients[item.id] ? 'raw' : 'hit';
      dialogue(front.person.name, phrase(front.person.name, mood), front.person.voice);
    },
    pause() {
      music.pause();
      pauseAmbience();
      stopEffects();
      cancelSpeech();
    },
    resume() {
      syncPhase();
      resumeAmbience();
      music.play();
    },
  };
}
