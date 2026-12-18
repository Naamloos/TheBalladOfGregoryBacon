// Collects every NPC line the game can speak, with its speaker, into tools/voices/lines.json.
// It parses the source (no game code runs). Lines the parser cannot see, such as ones built from
// live values, are added to tools/voices/extra-lines.json (see the "[voice] missing" console note in dev).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { parseSync } from 'rolldown/utils';
import { clipId, normalizeLine, sentences } from '../../src/voiceId.ts';

const root = new URL('../../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8').replace(/\r/g, '');
const parse = (file) => ({ ast: parseSync(file, read(file), { lang: 'ts' }).program, src: read(file) });

const unwrap = (n) =>
  n && ['TSAsExpression', 'TSSatisfiesExpression', 'TSNonNullExpression', 'ParenthesizedExpression'].includes(n.type)
    ? unwrap(n.expression)
    : n;
const keyName = (p) => (p.key.type === 'Identifier' ? p.key.name : p.key.value);

// Every possible string value of a literal expression, or null when any part is dynamic.
function strs(node) {
  const n = unwrap(node);
  if (!n) return null;
  if (n.type === 'Literal' && typeof n.value === 'string') return [n.value];
  if (n.type === 'TemplateLiteral' && n.expressions.length === 0) return [n.quasis[0].value.cooked];
  if (n.type === 'ConditionalExpression') {
    const a = strs(n.consequent);
    const b = strs(n.alternate);
    return a && b ? [...a, ...b] : null;
  }
  if (n.type === 'BinaryExpression' && n.operator === '+') {
    const a = strs(n.left);
    const b = strs(n.right);
    return a && b ? a.flatMap((x) => b.map((y) => x + y)) : null;
  }
  return null;
}

function walk(node, visit, parents = []) {
  if (!node || typeof node.type !== 'string') return;
  visit(node, parents);
  parents.push(node);
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (Array.isArray(value)) for (const v of value) walk(v, visit, parents);
    else if (value && typeof value === 'object') walk(value, visit, parents);
  }
  parents.pop();
}

function declared(ast, name) {
  let found;
  walk(ast, (n) => {
    if (n.type === 'VariableDeclarator' && n.id.type === 'Identifier' && n.id.name === name) found = unwrap(n.init);
  });
  return found;
}

const prop = (obj, name) => obj.properties.find((p) => p.type === 'Property' && keyName(p) === name)?.value;

// Pulls a plain object's string/array props into JS.
const text = (n) => strs(n)?.[0];

const lines = new Map();
const unresolved = [];
function add(speaker, line, voice) {
  const t = normalizeLine(line);
  if (!/[A-Za-z]{2}/.test(t)) return;
  if (speaker === undefined) return void unresolved.push('(unknown speaker) ' + t.slice(0, 70));
  const key = speaker + '|' + t;
  if (!lines.has(key)) lines.set(key, { speaker, voice: voice ?? voiceOf.get(speaker) ?? 'male', text: t });
}

// ---- Cast: names, voices, indices into the story's `names` array ----
const voiceOf = new Map();
function members(ast, name) {
  const arr = declared(ast, name);
  return arr.elements.map((o) => {
    const obj = unwrap(o);
    const who = text(prop(obj, 'name'));
    voiceOf.set(who, text(prop(obj, 'voice')));
    return { who, obj };
  });
}
const customersSrc = parse('src/customers.ts');
const visitorsSrc = parse('src/visitors.ts');
const shopsSrc = parse('src/shops.ts');
const peopleList = members(customersSrc.ast, 'people');
const residentList = members(visitorsSrc.ast, 'residents');
const keeperList = members(shopsSrc.ast, 'shopkeepers');
const bossIndex = peopleList.length;
const names = [
  ...peopleList.map((p) => p.who),
  'Gregory Bacon',
  'Beverly Talon',
  'Sal Monella',
  'Francine Fork',
  ...residentList.map((p) => p.who),
  ...keeperList.map((p) => p.who),
];
for (const [who, voice] of [['Gregory Bacon', 'male'], ['Beverly Talon', 'female'], ['Sal Monella', 'male'], ['Francine Fork', 'female'], ['The Payphone', 'female'], ['Dial a Deal', 'female']]) voiceOf.set(who, voice);

const chaptersSrc = parse('src/chapters.ts');
const hosts = declared(chaptersSrc.ast, 'hosts').elements.map((e) => (e.type === 'Identifier' ? bossIndex : e.value));

function speakerOfIndex(node) {
  const n = unwrap(node);
  if (n.type === 'Literal' && typeof n.value === 'number') return names[n.value];
  if (n.type === 'Identifier' && n.name === 'boss') return names[bossIndex];
  return undefined;
}

// ---- Customers: personal lines, then phrase pools ----
for (const { who, obj } of peopleList) for (const key of ['line', 'thanks']) for (const s of strs(prop(obj, key)) ?? []) add(who, s);

const poolOf = (src, name) => {
  const out = {};
  for (const p of declared(src.ast, name).properties) {
    out[keyName(p)] = {};
    for (const m of unwrap(p.value).properties) out[keyName(p)][keyName(m)] = m.value.elements.flatMap((e) => strs(e) ?? []);
  }
  return out;
};
const phrasesSrc = parse('src/phrases.ts');
const generic = {};
for (const m of declared(phrasesSrc.ast, 'generic').properties) generic[keyName(m)] = m.value.elements.flatMap((e) => strs(e) ?? []);
const custom = poolOf(phrasesSrc, 'phrases');
const extra = poolOf(parse('src/phrases-more.ts'), 'more');
for (const { who } of peopleList) {
  for (const mood of Object.keys(generic)) {
    for (const s of custom[who]?.[mood] ?? generic[mood]) add(who, s);
    for (const s of extra[who]?.[mood] ?? []) add(who, s);
  }
}

// ---- Order lines are composed at runtime from these pieces (see orderParts in src/tts.ts) ----
{
  const menu = parse('src/menu.ts');
  const labels = [];
  for (const name of ['additions', 'pantry'])
    for (const p of declared(menu.ast, name).properties) if (p.type === 'Property') labels.push(strs(unwrap(p.value).elements[0])[0]);
  const pieces = ['Can I get', 'Where is my', 'please.', 'and', 'two', 'three', ...labels];
  for (const { who } of peopleList) for (const piece of pieces) add(who, piece);
}

// ---- Residents and shopkeepers: ambient talk and hit reactions ----
for (const { who, obj } of [...residentList, ...keeperList]) {
  for (const key of ['talk', 'hit']) {
    const v = unwrap(prop(obj, key));
    if (!v) continue;
    for (const s of v.type === 'ArrayExpression' ? v.elements.flatMap((e) => strs(e) ?? []) : strs(v) ?? []) add(who, s);
  }
}

// ---- Visitors: boss, taxman, inspector, critic ----
const visitorSpeakers = { john: 'Gregory Bacon', irs: 'Beverly Talon', health: 'Sal Monella', criticLines: 'Francine Fork' };
for (const [name, who] of Object.entries(visitorSpeakers)) {
  walk(declared(visitorsSrc.ast, name), (n) => {
    const s = n.type === 'Literal' || n.type === 'TemplateLiteral' || n.type === 'BinaryExpression' ? strs(n) : null;
    for (const line of s ?? []) {
      if (line.split(' ').length < 4) continue;
      for (const piece of sentences(line)) add(who, piece);
    }
  });
}
// Fixed tails appended to a visitor line (visitors.ts say(...) calls).
for (const [who, s] of [['Gregory Bacon', 'Plus fifty dollars.'], ['Sal Monella', 'Plus thirty-five dollars.']]) add(who, s);

// ---- Story: numeric speaker tuples in chapters, narrative, favors ----
for (const file of ['src/chapters.ts', 'src/narrative.ts', 'src/favors.ts']) {
  const { ast } = parse(file);
  walk(ast, (n) => {
    if (n.type === 'ArrayExpression' && n.elements.length >= 2 && n.elements.length <= 4) {
      const who = speakerOfIndex(n.elements[0]);
      const spoken = who && strs(n.elements[1]);
      if (spoken) for (const s of spoken) add(who, s);
    }
    if (n.type === 'ObjectExpression') {
      const from = prop(n, 'from');
      const unfinished = prop(n, 'unfinished');
      if (from && unfinished && strs(unfinished)) add(names[hosts[from.value]], strs(unfinished)[0]);
    }
  });
}

// ---- Story engine: helpers such as boss('...') and { who, text } objects ----
{
  const { ast } = parse('src/story.ts');
  const helpers = new Map();
  walk(ast, (n) => {
    if (n.type === 'VariableDeclarator' && n.init?.type === 'ArrowFunctionExpression') {
      const body = unwrap(n.init.body);
      const who = body?.type === 'ObjectExpression' && prop(body, 'who');
      if (who && strs(who)) helpers.set(n.id.name, strs(who)[0]);
    }
  });
  walk(ast, (n) => {
    if (n.type === 'CallExpression' && n.callee.type === 'Identifier' && helpers.has(n.callee.name))
      for (const s of strs(n.arguments[0]) ?? []) add(helpers.get(n.callee.name), s);
    if (n.type === 'ObjectExpression' && prop(n, 'who') && prop(n, 'text')) {
      const who = strs(prop(n, 'who'))?.[0];
      for (const s of strs(prop(n, 'text')) ?? []) if (who) add(who, s);
    }
  });
}

// ---- Conversations: same chunking as talks.ts so the text matches what is spoken ----
function chunks(t) {
  const parts = t.match(/[^.!?]+[.!?]+/g) ?? [t];
  const out = [];
  let line = '';
  for (const sentence of parts) {
    line = (line + ' ' + sentence.trim()).trim();
    if (line.length >= 45) {
      out.push(line);
      line = '';
    }
  }
  if (line) out.push(line);
  if (out.length === 1 && parts.length > 1) {
    const half = Math.ceil(parts.length / 2);
    return [parts.slice(0, half).join('').trim(), parts.slice(half).join('').trim()];
  }
  return out;
}
function harvestTalk(call, who) {
  const args = call.arguments;
  for (const s of strs(args[0]) ?? []) for (const c of chunks(s)) add(who, c);
  for (const a of args.slice(1)) {
    const pair = unwrap(a);
    if (pair.type === 'ArrayExpression') for (const s of strs(pair.elements[1]) ?? []) for (const c of chunks(s)) add(who, c);
  }
}
{
  const { ast } = parse('src/talks.ts');
  const speakerNames = {};
  for (const p of declared(ast, 'speakers').properties) speakerNames[keyName(p)] = text(prop(unwrap(p.value), 'name'));
  for (const p of declared(ast, 'trees').properties) {
    const who = speakerNames[keyName(p)];
    for (const el of declared(ast, p.value.name).elements) {
      const call = el.type === 'Identifier' ? declared(ast, el.name) : unwrap(el);
      harvestTalk(call, who);
    }
  }
  for (const p of declared(ast, 'extras').properties) {
    const who = speakerNames[keyName(p)];
    for (const pair of unwrap(p.value).elements) for (const s of strs(unwrap(pair).elements[1]) ?? []) for (const c of chunks(s)) add(who, c);
  }
}
{
  const { ast } = parse('src/roomTalks.ts');
  for (const el of declared(ast, 'rooms').elements) {
    const [idx, call] = unwrap(el).elements;
    harvestTalk(unwrap(call), speakerOfIndex(idx));
  }
}

// `const arthur = keeperOf('shopkeeper-loaf')` then `arthur.spec.name`.
function keeperFromVariable(ast, arg) {
  let root = unwrap(arg);
  while (root?.type === 'MemberExpression') root = root.object;
  if (root?.type !== 'Identifier') return undefined;
  const init = declared(ast, root.name);
  return init?.type === 'CallExpression' && init.callee.name === 'keeperOf' ? keeperByShopId.get(strs(init.arguments[0])?.[0]) : undefined;
}
// Every shopkeeper greets with the same line when you walk up to the counter.
for (const { who } of keeperList) add(who, 'Take a look at the counter.');

// ---- Direct calls: dialogue(name, line) and speak(line, voice, speaker) with literal arguments ----
const keeperByShopId = new Map(keeperList.map(({ who, obj }) => [text(prop(obj, 'id')), who]));
for (const file of ['src/service.ts', 'src/shops.ts', 'src/campaign.ts', 'src/junk.ts', 'src/visitors.ts']) {
  const { ast, src } = parse(file);
  walk(ast, (n, parents) => {
    if (n.type !== 'CallExpression') return;
    const callee = n.callee.type === 'MemberExpression' ? n.callee.property.name : n.callee.name;
    let who;
    let line;
    if (callee === 'dialogue') {
      line = strs(n.arguments[1]);
      who = strs(n.arguments[0])?.[0] ?? keeperFromVariable(ast, n.arguments[0]);
      if (!who && line && /(person|diner)\.name$/.test(src.slice(n.arguments[0].start, n.arguments[0].end))) {
        for (const s of line) for (const { who: customer } of peopleList) add(customer, s);
        return;
      }
      if (!who && line) {
        // Shopkeeper replies: the nearest enclosing `id === 'shopkeeper-…'` check names the keeper.
        for (let i = parents.length - 1; i >= 0 && !who; i--) {
          if (parents[i].type !== 'IfStatement') continue;
          const id = /shopkeeper-[a-z]+/.exec(src.slice(parents[i].test.start, parents[i].test.end))?.[0];
          who = keeperByShopId.get(id);
        }
      }
    } else if (callee === 'speak' && n.arguments.length === 3) {
      line = strs(n.arguments[0]);
      who = strs(n.arguments[2])?.[0];
    }
    if (!line) return;
    if (who) for (const s of line) add(who, s);
    else unresolved.push(`${file}: ${line[0].slice(0, 70)}`);
  });
}

// ---- Lines added by hand, or recorded in dev as missing ----
const extraFile = new URL('tools/voices/extra-lines.json', root);
if (existsSync(extraFile))
  for (const e of JSON.parse(readFileSync(extraFile, 'utf8'))) {
    // "*customers" voices the line for every customer.
    for (const who of e.speaker === '*customers' ? peopleList.map((p) => p.who) : [e.speaker ?? '']) add(who, e.text, e.voice);
  }

const out = [...lines.values()]
  .sort((a, b) => a.speaker.localeCompare(b.speaker) || a.text.localeCompare(b.text))
  .map((l) => ({ id: clipId(l.speaker, l.text), ...l }));
const ids = new Set(out.map((l) => l.id));
if (ids.size !== out.length) throw new Error('Clip id collision');
const linesFile = new URL('tools/voices/lines.json', root);
const json = JSON.stringify(out, null, 1) + '\n';
// Leave the file alone when nothing changed; a running generate.py may have it open.
if (!existsSync(linesFile) || readFileSync(linesFile, 'utf8').replace(/\r/g, '') !== json) writeFileSync(linesFile, json);

const bySpeaker = new Map();
for (const l of out) bySpeaker.set(l.speaker, (bySpeaker.get(l.speaker) ?? 0) + 1);
console.log(`${out.length} lines from ${bySpeaker.size} speakers -> tools/voices/lines.json`);
const unvoiced = [...bySpeaker.keys()].filter((s) => s && !JSON.parse(read('tools/voices/voices.json')).voices[s]);
if (unvoiced.length) console.warn('No voice hint for:', unvoiced.join(', '));
if (unresolved.length) console.warn(`${unresolved.length} spoken literals had no resolvable speaker:\n  ` + [...new Set(unresolved)].join('\n  '));
