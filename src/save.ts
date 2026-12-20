import type { Prop } from './main';
import type { startService } from './service';
import { people } from './customers';
import { plan } from './layout';
import { goodsById, upgradeIds } from './wares';
import { tutorialSteps } from './tutorial';
import { dishes, ingredients, requests } from './menu';
import { validProgress, type Progress } from './chapters';
import { validStory, type StoryState } from './story';

type Career = StoryState | Progress;

type ServiceState = ReturnType<ReturnType<typeof startService>['snapshot']>;
export function bodyState(item: Prop, flight: number | undefined) {
  const b = item.body!;
  return {
    id: item.id,
    position: { ...b.translation() },
    rotation: { ...b.rotation() },
    velocity: { ...b.linvel() },
    spin: { ...b.angvel() },
    flight: flight ?? -1,
  };
}
export type Save = {
  version: 2;
  game: ServiceState;
  bodies: ReturnType<typeof bodyState>[];
  player: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    pitch: number;
    height: number;
    vertical: number;
    held: string;
  };
};

// Check all keys before copying saved fields into live objects. Variable length
// lists (shuffle bags and ingredient IDs) have separate bounds below.
function matches(value: unknown, example: unknown): boolean {
  if (typeof example === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (Array.isArray(example))
    return (
      Array.isArray(value) &&
      (!example.length || (value.length === example.length && example.every((x, i) => matches(value[i], x))))
    );
  if (example && typeof example === 'object') {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    return (
      Object.keys(value).length === Object.keys(example).length &&
      Object.entries(example).every(
        ([key, v]) => Object.hasOwn(value, key) && matches((value as Record<string, unknown>)[key], v),
      )
    );
  }
  return typeof value === typeof example;
}
function valid(value: Save, initial: Save) {
  if (!matches(value, initial) || value.version !== 2) return false;
  const s = value.game;
  const index = (n: number, size: number) => Number.isInteger(n) && n >= 0 && n < size;
  const person = (n: number) => index(n, people.length);
  const recipe = (n: number) => index(n, requests.length);
  return (
    s.tray.length <= 3 &&
    s.tray.every((id) => typeof id === 'string' && Object.hasOwn(ingredients, id)) &&
    index(s.selected, s.slots.length) &&
    index(s.focus, s.batches.length) &&
    s.slots.every(
      (t, i) =>
        t.lane === initial.game.slots[i].lane &&
        t.slot === initial.game.slots[i].slot &&
        person(t.personIndex) &&
        recipe(t.orderIndex) &&
        ['idle', 'arriving', 'moving', 'waiting', 'leaving'].includes(t.phase),
    ) &&
    s.persons.every(person) &&
    s.recipes.every(recipe) &&
    s.diners.every((d) => person(d.index) && (d.age < 0 || index(d.art, dishes.length))) &&
    s.batches.every(
      (b) =>
        b.remaining >= 0 &&
        b.remaining <= 2.4 &&
        b.parts.length < 4096 &&
        b.parts.every((id) => typeof id === 'string' && Object.hasOwn(ingredients, id)),
    ) &&
    s.deliveries.length <= plan.houses.length &&
    s.deliveries.every(
      (d) =>
        index(d.house, plan.houses.length) &&
        person(d.person) &&
        recipe(d.order) &&
        [0, 1, 2].includes(d.state) &&
        Number.isFinite(d.price) &&
        Object.keys(d).length === 5,
    ) &&
    Number.isInteger(s.tutorial) &&
    s.tutorial >= -1 &&
    s.tutorial <= tutorialSteps &&
    Number.isInteger(s.shift.day) &&
    s.shift.day >= 1 &&
    Number.isFinite(s.shift.minutes) &&
    s.shift.minutes >= 0 &&
    s.shift.bestCombo >= 0 &&
    s.shift.lunchServed >= 0 &&
    s.shift.lunchPay >= 0 &&
    s.shift.dinnerStreaks >= 0 &&
    s.shift.dinnerPay >= 0 &&
    s.owned.every((id) => typeof id === 'string' && goodsById.has(id)) &&
    s.upgrades.every((id) => typeof id === 'string' && upgradeIds.has(id)) &&
    Object.values(s.stock).every((n) => Number.isSafeInteger(n) && n >= 0) &&
    value.bodies.every((body, i) => body.id === initial.bodies[i].id) &&
    (value.player.height === 0.9 || value.player.height === 0.54) &&
    Math.abs(value.player.x) < 120 &&
    Math.abs(value.player.z) < 120 &&
    value.player.y > -20 &&
    value.player.y < 60
  );
}

// Endless keeps the original key. Career has its own slot, which adds the story progress.
export type Kind = 'endless' | 'career';
const keys: Record<Kind, string> = { endless: 'slopperia.shift.v2', career: 'slopperia.career.v1' };
const kinds: Kind[] = ['endless', 'career'];

// Reads and validates both saves at load, but only restores one when the player chooses Continue.
export function localShift(
  snapshot: () => Save,
  restore: (data: Save) => void,
  storyState: () => Career,
) {
  const slots = {} as Record<
    Kind,
    { last: string | null; data: Save | null; story?: Career; enabled: boolean }
  >;
  let active: Kind = 'endless',
    started = false;
  const buttons: Record<Kind, string> = { endless: '.slop-start', career: '.slop-career' };
  const notices: Partial<Record<Kind, HTMLParagraphElement>> = {};
  function warn(kind: Kind, message: string) {
    slots[kind].enabled = false;
    let notice = notices[kind];
    if (!notice) {
      notice = document.createElement('p');
      notices[kind] = notice;
      document.querySelector(buttons[kind])?.after(notice);
    }
    notice.textContent = message;
  }
  for (const kind of kinds) {
    const slot = (slots[kind] = { last: null, data: null, enabled: true } as (typeof slots)[Kind]);
    try {
      slot.last = localStorage.getItem(keys[kind]);
      if (slot.last !== null) {
        const { story, ...parsed } = JSON.parse(slot.last);
        // Backfill daily rush recap counters so saves from before the recap stay valid.
        // Shop goods add dormant bodies and upgrades; reorder older saves onto the current body list.
        if (parsed?.game && !Array.isArray(parsed.game.upgrades)) parsed.game.upgrades = [];
        if (Array.isArray(parsed?.bodies)) {
          const current = snapshot().bodies;
          const saved = new Map<string, unknown>(parsed.bodies.map((b: { id: string }) => [b.id, b]));
          if (current.some((b) => !saved.has(b.id)))
            parsed.bodies = current.map((b) => saved.get(b.id) ?? b);
        }
        if (parsed?.game && parsed.game.tray === undefined) parsed.game.tray = [];
        const savedShift = parsed?.game?.shift;
        if (savedShift && typeof savedShift === 'object') {
          savedShift.earlyClose ??= false;
          savedShift.recordCombo ??= savedShift.bestCombo ?? 0;
          const counts = savedShift.counts;
          savedShift.recordServed ??= counts ? counts.counter + counts.drive + counts.delivery : 0;
          for (const field of ['tricks', 'perfect', 'bestCombo', 'lunchServed', 'lunchPay', 'dinnerStreaks', 'dinnerPay'] as const) {
            if (savedShift[field] === undefined) savedShift[field] = 0;
          }
        }
        if (!valid(parsed, snapshot()) || (kind === 'career' &&
          (story && typeof story === 'object' && 'votes' in story ? !validProgress(story) : !validStory(story))))
          throw new Error('Invalid shift');
        slot.data = parsed;
        slot.story = story;
      }
    } catch {
      warn(
        kind,
        'Saved ' +
          kind +
          ' shift is from an older version or damaged. Starting over replaces it.',
      );
    }
  }
  function save() {
    const slot = slots[active];
    if (!started || !slot.enabled) return;
    try {
      if (localStorage.getItem(keys[active]) !== slot.last) {
        warn(active, 'Another tab changed this shift. Reload to resume its progress.');
        return;
      }
      const state = active === 'career' ? { ...snapshot(), story: storyState() } : snapshot();
      const next = JSON.stringify(state);
      if (next !== slot.last) localStorage.setItem(keys[active], next);
      slot.last = next;
    } catch {
      warn(active, 'Autosave unavailable. This session is in memory only.');
    }
  }
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) save();
  });
  document.addEventListener('close', save, true);
  return {
    endlessDay: slots.endless.data ? slots.endless.data.game.shift.day : null,
    inTutorial: !!slots.endless.data && slots.endless.data.game.tutorial >= 0,
    legacy: !!slots.career.story && !('votes' in slots.career.story),
    careerChapter: slots.career.story ? slots.career.story.chapter : null,
    // Fresh starts keep the untouched world and may overwrite whatever was stored. Returns the
    // saved story when Career resumes.
    begin(kind: Kind, fresh: boolean): Career | undefined {
      active = kind;
      started = true;
      const slot = slots[kind];
      if (slot.data && !fresh) {
        restore(slot.data);
        return slot.story;
      }
      slot.enabled = true;
      notices[kind]?.remove();
      delete notices[kind];
      try {
        slot.last = localStorage.getItem(keys[kind]);
      } catch {
        slot.enabled = false;
      }
    },
    save,
    // Wipes both slots. Nothing is written again before the caller reloads the page.
    clear() {
      for (const kind of kinds) slots[kind].enabled = false;
      try {
        for (const kind of kinds) localStorage.removeItem(keys[kind]);
      } catch {
        // Storage is unavailable, so there is nothing stored to remove.
      }
    },
  };
}
