// Mode C: reads video.json before anything is spent, and says in plain words what has to change.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { EXTRA, marks, moneyGrid, order, plain, readTime, storyBeats, storyTimes } from '../src/story/cues.mjs';

const TYPES = ['groups', 'talk', 'phone', 'board', 'money', 'ask'];
const PLACES = ['shop', 'warehouse', 'office', 'clinic', 'home', 'route', 'none'];
const HATS = ['cap', 'helmet', 'chef', 'headset', 'none'], HAIRS = ['short', 'long', 'bun', 'curly', 'bald'], SHIRTS = ['brand', 'light', 'dark', 'white'];
const ICONS = ['object', 'tool', 'doc', 'chat', 'cart', 'box', 'phone'];
const MOODS = ['happy', 'shrug', 'no', 'worried', 'busy'];
const TRADES = ['paint', 'parts', 'bakery', 'parcel', 'document', 'agenda', 'screen', 'image'];
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Things that make the video impossible or false. */
export function problems(v, dir) {
  const bad = [];
  const say = (x) => bad.push(x);
  if (!HEX.test(v.meta?.brand?.color ?? '')) say('meta.brand.color must be a colour like "#1f6f5c".');
  if (!v.meta?.brand?.name) say('meta.brand.name is missing: your product or company.');
  if (!v.meta?.locale) say('meta.locale is missing, for example "es-MX".');
  else try { new Intl.NumberFormat(v.meta.locale); } catch { say(`meta.locale "${v.meta.locale}" is not a language code. Write it like "es-MX".`); }
  for (const [k, x] of [['meta.brand.accent', v.meta?.brand?.accent], ['uniform', v.uniform], ['mascot.color', v.mascot?.color]]) if (x !== undefined && !HEX.test(x)) say(`${k} must be a colour like "#1f6f5c".`);
  if (v.meta?.brand?.logo && !existsSync(path.join(dir, v.meta.brand.logo))) say(`The logo ${v.meta.brand.logo} is not in the folder of the video.`);
  if (!v.people || !Object.keys(v.people).length) say('people is missing: at least one look.');
  for (const [name, q] of Object.entries(v.people ?? {})) for (const [k, list] of [['hat', HATS], ['hair', HAIRS]]) if (q[k] !== undefined && !list.includes(q[k])) say(`people.${name}: ${k} must be one of ${list.join(', ')}.`);
  for (const [name, q] of Object.entries(v.people ?? {})) if (q.shirt !== undefined && !SHIRTS.includes(q.shirt) && !HEX.test(q.shirt)) say(`people.${name}: shirt must be ${SHIRTS.join(', ')} or a colour like "#1f6f5c".`);
  for (const [name, q] of Object.entries(v.people ?? {})) if (q.skin !== undefined && ![0, 1, 2, 3, 4].includes(q.skin)) say(`people.${name}: skin must be a number from 0 (light) to 4 (dark).`);
  if (v.crowd !== undefined && v.crowd !== 'all' && !Array.isArray(v.crowd)) say('crowd must be a list of roles, or "all" when the groups are the prospect\'s own team.');
  for (const r of Array.isArray(v.crowd) ? v.crowd : []) if (!v.people?.[r]) say(`crowd: "${r}" is not in people.`);
  if (v.mascot && !['block', 'ball', 'spark', 'badge', 'image'].includes(v.mascot.shape)) say('mascot.shape must be one of block, ball, spark, badge, image. To have no mascot, remove "mascot" whole: your initial takes its place.');
  if (v.mascot?.shape === 'image' && !['png', 'svg', 'jpg', 'webp'].some((e) => existsSync(path.join(dir, `mascot.${e}`)))) say('mascot.shape is "image": put mascot.png (or .svg, no background) in the folder of the video.');
  if (v.hello && !(v.hello.title && v.hello.name && v.hello.role)) say('hello needs title ("Hola, Marina"), name and role.');
  if (!v.scenes.length) say('scenes is empty.');
  /** Every field that is there must be complete: says which one is missing, and in which scene. */
  const need = (at, o, fields, where = '') => { for (const f of fields) if (o?.[f] === undefined || o[f] === null || o[f] === '') say(`${at}: ${where}${f} is missing.`); };
  const ids = new Set();
  v.scenes.forEach((s, i) => {
    const at = `scene ${i + 1} (${s.type})`;
    if (!TYPES.includes(s.type)) return say(`${at}: type must be one of ${TYPES.join(', ')}.`);
    if (!s.lines?.length) return say(`${at}: it has no lines.`);
    for (const l of s.lines) {
      if (!l.id || !l.say) say(`${at}: every line needs id and say.`);
      else if (!/^[a-z0-9-]+$/i.test(l.id) || l.id === 'hello') say(`${at}: the id "${l.id}" can only have letters, numbers and dashes, and not be "hello".`);
      if (ids.has(l.id)) say(`${at}: the id ${l.id} is used twice.`);
      ids.add(l.id);
      if (/[{}]/.test(plain(l.say ?? ''))) say(`${at}, line ${l.id}: a mark is not closed. Write {g1}, in lower case.`);
      const n = (x) => plain(x).split(' ').length;
      if (l.spoken && !Object.keys(marks(l.spoken)).length && Object.keys(marks(l.say)).length && n(l.spoken) !== n(l.say)) say(`${at}, line ${l.id}: "spoken" has a different number of words than "say". Put the {marks} in "spoken" too.`);
    }
    if (s.cut !== undefined && !['roller', 'sweep', 'truck'].includes(s.cut)) say(`${at}: cut must be one of roller, sweep, truck.`);
    if (s.type === 'talk' || s.type === 'phone') {
      (s.chat ?? []).forEach((q, n) => need(at, q, ['q', 'a'], `question ${n + 1} of chat: `));
      if (s.place !== undefined && !PLACES.includes(s.place)) say(`${at}: place must be one of ${PLACES.join(', ')}.`);
      if (s.rule) need(at, s.rule, ['title', 'items'], 'rule.'), (s.rule.items ?? []).forEach((x, n) => need(at, x, ['text', 'ok'], `item ${n + 1} of rule: `));
      if (s.quote) need(at, s.quote, ['from', 'text'], 'quote.');
      if (s.tag && !s.chat?.length) say(`${at}: tag needs a chat. It is what the first answer looks like.`);
      if ((s.chat?.length ?? 0) > 3) say(`${at}: 3 questions at most. Two tell it better.`);
      if (s.rule && !(s.rule.items?.length >= 1 && s.rule.items.length <= 3)) say(`${at}: rule.items must be 1 to 3.`);
      if (s.rule && s.quote && s.rule.items?.length > 2) say(`${at}: with a quote on screen the rule has room for 2 items.`);
      for (const q of s.chat ?? []) if (q.mark && q.a && !q.a.toLowerCase().includes(q.mark.toLowerCase())) say(`${at}: "${q.mark}" is not in the answer "${q.a}".`);
    }
    if (s.type === 'phone') {
      if (!s.chat?.length) say(`${at}: chat is missing. It is what the phone shows: 1 to 3 questions, each with q and a.`);
      if (!s.person) say(`${at}: person is missing: which role of people reads the phone.`);
      else if (!v.people?.[s.person]) say(`${at}: "${s.person}" is not in people.`);
      for (const f of ['request', 'areas', 'trade']) if (s[f] !== undefined) say(`${at}: ${f} is only for talk scenes. Remove it.`);
    }
    if (s.type === 'groups') {
      (s.groups ?? []).forEach((g, n) => need(at, g, ['label'], `group ${n + 1}: `));
      if (![2, 3].includes(s.groups?.length)) return say(`${at}: groups must be 2 or 3.`);
      if (!s.titles?.length) return say(`${at}: titles is missing.`);
      if (s.titles.length > 3) say(`${at}: 3 titles at most.`);
    }
    for (const g of [...(s.groups ?? []), ...(s.type === 'ask' ? s.options ?? [] : [])]) for (const r of [g.who ?? []].flat()) if (!v.people?.[r]) say(`${at}: "${r}", in the who of "${g.label}", is not in people.`);
    for (const g of [...(s.groups ?? []), ...(s.type === 'ask' ? s.options ?? [] : [])]) if (!g.label) s.type === 'ask' && say(`${at}: an option has no label.`);
    else if (!MOODS.includes(g.mood)) say(`${at}: the mood of "${g.label}" must be one of ${MOODS.join(', ')}.`);
    if (s.type === 'talk') {
      if (!TRADES.includes(s.trade)) say(`${at}: trade must be one of ${TRADES.join(', ')}. For any other trade use "image" and put object.png in the folder.`);
      if (s.trade === 'image' && !['png', 'svg', 'jpg', 'webp'].some((e) => existsSync(path.join(dir, `object.${e}`)))) say(`${at}: trade is "image": put object.png (or .svg, no background) in the folder of the video.`);
      if (s.areas && (s.areas.length < 2 || s.areas.length > 3)) say(`${at}: areas must be 2 or 3, or leave it out.`);
      for (const w of [...(s.areas ?? []).map((a) => a.who).filter(Boolean), ...(s.person ? [s.person] : [])]) if (!v.people?.[w]) say(`${at}: "${w}" is not in people.`);
      (s.areas ?? []).forEach((x, n) => { need(at, x, ['who', 'label'], `area ${n + 1}: `); if (x.icon !== undefined && !ICONS.includes(x.icon)) say(`${at}: the icon of "${x.label}" must be one of ${ICONS.join(', ')}.`); });
      if (!s.areas?.length && !s.person && Object.keys(v.people ?? {}).length > 1) say(`${at}: person is missing: which role of people stands behind the counter (one of ${Object.keys(v.people).join(', ')}).`);
      if (s.areas?.length && s.person && s.person !== s.areas[0].who) say(`${at}: the one who talks stands in the first area, so "${s.person}" would appear under the label "${s.areas[0].label}". Put the area of "${s.person}" first, or remove "person".`);
    }
    if (s.type === 'board') {
      if (!s.person) say(`${at}: person is missing: which role of people looks at the board (the one who decides).`);
      else if (!v.people?.[s.person]) say(`${at}: "${s.person}" is not in people.`);
      if (s.heads?.length !== 2) say(`${at}: heads must be 2 texts, the names of the columns: "What is hard" and "What to do".`);
      if (![2, 3].includes(s.rows?.length)) return say(`${at}: rows must be 2 or 3, one per team.`);
      s.rows.forEach((x, n) => { need(at, x, ['who', 'label', 'cost', 'do'], `row ${n + 1}: `); if (x.who && !v.people?.[x.who]) say(`${at}: "${x.who}" is not in people.`); });
      if (s.first !== undefined && !(Number.isInteger(s.first) && s.first >= 1 && s.first <= s.rows.length)) say(`${at}: first is the number of the row that goes first, from 1 to ${s.rows.length}.`);
    }
    if (s.type === 'money') {
      if (s.unit !== undefined && !['people', 'clock', ...ICONS].includes(s.unit)) say(`${at}: unit must be one of people, clock, ${ICONS.join(', ')}.`);
      if (s.unit === 'object' && !v.scenes.some((x) => x.type === 'talk')) say(`${at}: unit "object" draws the object of the talk scene, and there is none.`);
      if (![s.count, s.each].every((x) => typeof x === 'number' && x > 0)) return say(`${at}: count and each must be numbers. The kit does the sum.`);
      need(at, s, ['what', 'currency', 'per']);
      if (!s.label) say(`${at}: label is missing: what the big number is, for example "in lost sales".`);
      if (s.times && s.times !== 1 && !s.timesUnit) say(`${at}: timesUnit is missing: what the ${s.times} is, for example "months". Every step of the sum is shown on screen.`);
      if (s.split && !s.split.label) say(`${at}: split.label is missing: the "if", for example "If one in four comes back".`);
      if (!s.source?.length) say(`${at}: source is missing. Say on screen where the price comes from, and the day you read it.`);
      if (s.split && !(s.split.share > 0 && s.split.share < 100)) return say(`${at}: split.share is a percentage between 1 and 99.`);
      if (!moneyGrid(s)) say(`${at}: ${s.count} people${s.split ? ` split at ${s.split.share} %` : ''} cannot be drawn as an exact block. Use a count like 20, 40, 60, 80 or 100 (over 100: 200, 500, 1000...) and a share like 10, 20, 25 or 50.`);
    }
    if (s.type === 'ask') {
      if (!s.question || !s.cta) say(`${at}: question and cta are needed.`);
      const n = s.options?.length ?? v.scenes.find((x) => x.type === 'groups')?.groups?.length ?? 0;
      if (n < 2 || n > 4) say(`${at}: 2 to 4 options, or a groups scene to take them from.`);
    }
  });
  return bad;
}

/** When the voice reaches a mark, before the kit moves anything. */
const T0 = (timeline, b, m) => { const l = timeline.beats.find((x) => x.id === b.id), w = b.marks[m]; return w < l.words.length ? l.words[w] - 0.12 : l.end + 0.2; };
const FIRST = { es: /(^|[^\p{L}])(yo|te (hice|grabé|armé|preparé)|mi nombre|soy)(?=[^\p{L}]|$)/iu, en: /\b(I|I'm|my name)\b/, pt: /(^|[^\p{L}])(eu|meu nome|te mandei|sou)(?=[^\p{L}]|$)/iu };
/** Advice about the story itself: what made people stop watching, or not believe it. */
export function advice(v, timeline, greeting) {
  const tips = [];
  const T = storyTimes(v, timeline);
  const beats = storyBeats(v);
  T.forEach((x, i) => {
    const s = v.scenes[i], name = `scene ${i + 1} (${s.type})`;
    if (x.unknown.length) tips.push(`${name}: the mark ${x.unknown.map((m) => `{${m}}`).join(', ')} does nothing here. Its marks are ${[...order(s), ...EXTRA[s.type]].map((m) => `{${m}}`).join(' ')}.`);
    const missing = x.guessed.filter((m) => !/^r\d$|^kick$|^match$|^half$/.test(m));
    if (missing.length) tips.push(`${name}: no mark for ${missing.map((m) => `{${m}}`).join(', ')}, so the kit guessed when. Put the mark before the word it goes with.`);
    const seq = order(s).filter((m) => x.at[m] !== undefined);
    for (let n = 1; n < seq.length; n++) if (x.at[seq[n]] < x.at[seq[n - 1]] - 0.01) tips.push(`${name}: {${seq[n]}} comes before {${seq[n - 1]}}. The picture tells them in the other order.`);
    if (s.type === 'talk' || s.type === 'phone') {
      const next = (m) => Math.min(...order(s).filter((q) => x.at[q] > x.at[m] + 0.01).map((q) => x.at[q]), T[i + 1]?.cut ?? timeline.total + 1);
      (s.chat ?? []).forEach((q, n) => {
        for (const [m, text] of [[`q${n + 1}`, q.q], [`r${n + 1}`, q.a]]) {
          const has = next(m) - x.at[m], needs = readTime(text) - 0.25;
          if (has < needs) tips.push(`${name}: "${text}" is alone on screen for ${has.toFixed(1)} s and takes ${needs.toFixed(1)} s to read. Give more "pause" to the line before, or shorten it.`);
        }
      });
      if (s.type === 'talk' && s.request && x.at.match !== undefined && x.at.match - x.at.request < readTime(s.request) + 0.1) tips.push(`${name}: "${s.request}" is on screen for ${(x.at.match - x.at.request - 0.35).toFixed(1)} s, too short to read. Move {request} earlier or {match} later.`);
      if (s.myth) {
        const line = beats.find((b) => b.scene === i && b.marks.kick !== undefined), said = line && T0(timeline, line, 'kick');
        if (said && x.at.kick - said > 0.7) tips.push(`${name}: the voice says {kick} ${(x.at.kick - said).toFixed(1)} s before the picture can do it, because "${s.myth}" has to be read first. Put more words between {myth} and {kick}, or a full stop.`);
      }
      if (s.rule && x.at.check - x.at.rule < 1.2) tips.push(`${name}: the rule is ticked before it can be read. Move {check} later.`);
      if (x.at.check !== undefined && x.at.check + 0.5 > x.end + 0.6) tips.push(`${name}: the rule is ticked when the scene is already leaving. Move {check} earlier, or give the last line a "pause" of 1.5.`);
    }
    if (s.type === 'groups' && s.groups.some((_, g) => g && x.at[`g${g + 1}`] - x.at[`g${g}`] < 0.9)) tips.push(`${name}: two groups are named less than 0.9 s apart. The people have no time to walk.`);
  });
  const used = v.scenes.flatMap((s) => [s.person, ...(s.areas ?? []).map((a) => a.who)]).filter(Boolean);
  if (!v.crowd && used.length && v.scenes.some((s) => s.type === 'groups' && s.groups.some((g) => !g.who))) tips.push(`the groups use everybody in people, also ${[...new Set(used)].join(', ')}. If the groups are customers, dress some customers in people and list them in "crowd", so staff and customers do not mix. If the groups are the prospect's own team, write "crowd": "all".`);
  for (const [i, s] of v.scenes.entries()) for (const r of s.type === 'talk' ? [s.person, ...(s.areas ?? []).map((a) => a.who)] : []) if (r && Array.isArray(v.crowd) && v.crowd.includes(r)) tips.push(`scene ${i + 1} (talk): "${r}" works there and is also in "crowd", among the customers. Take one of the two out, or write "crowd": "all" if the groups are their own team.`);
  const lang = FIRST[v.meta.locale.slice(0, 2)];
  if (greeting && lang) for (const b of beats) if (lang.test(b.say)) tips.push(`line ${b.id}: "${b.say.slice(0, 50)}..." is in the first person. The one who says "I" must be the one who greets: keep the first person only if both are the same voice.`);
  const ask = v.scenes.find((s) => s.type === 'ask');
  if (ask?.options?.length === 4) for (const o of ask.options) if (o.label.length > 13) tips.push(`the option "${o.label}" is long: with 4 options, 13 letters at most, or every option gets small.`);
  if (v.scenes.some((s) => s.type === 'talk' || s.type === 'phone') && !v.scenes.some((s) => s.quote)) tips.push('no quote. A public phrase of the prospect, with where it comes from, is what proves the video was made for them.');
  if (!ask) tips.push('the video has no question at the end. Without one, there is nothing to answer.');
  const total = timeline.total + (greeting ? 5 : 0);
  if (timeline.total > 62) tips.push(`it lasts ${total.toFixed(0)} s. Aim for 45 to 60.`);
  const talk = v.scenes.findIndex((s) => s.type === 'talk' || s.type === 'phone');
  if (talk > 0 && T[talk].start + (greeting?.seconds ?? 0) > 20) tips.push(`what your product does starts at second ${(T[talk].start + (greeting?.seconds ?? 0)).toFixed(0)}. Both answers ("what can it do for me" and "what does it do") have to be in the first 20 s.`);
  for (const b of beats) {
    const t = b.spoken ?? b.say;
    if (/\d/.test(t)) tips.push(`line ${b.id}: write the numbers as words, the voice reads them better.`);
  }
  return tips;
}
