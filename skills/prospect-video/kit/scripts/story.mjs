// Mode C: reads video.json before anything is spent, and says in plain words what has to change.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { EXTRA, marks, moneyGrid, order, plain, readTime, storyBeats, storyTimes } from '../src/story/cues.mjs';

const TYPES = ['groups', 'talk', 'money', 'ask'];
const MOODS = ['happy', 'shrug', 'no', 'worried', 'busy'];
const TRADES = ['paint', 'parts', 'bakery', 'parcel', 'document', 'image'];
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

/** Things that make the video impossible or false. */
export function problems(v, dir) {
  const bad = [];
  const say = (x) => bad.push(x);
  if (!HEX.test(v.meta?.brand?.color ?? '')) say('meta.brand.color must be a colour like "#1f6f5c".');
  if (!v.meta?.brand?.name) say('meta.brand.name is missing: your product or company.');
  if (!v.meta?.locale) say('meta.locale is missing, for example "es-MX".');
  for (const [k, x] of [['meta.brand.accent', v.meta?.brand?.accent], ['uniform', v.uniform], ['mascot.color', v.mascot?.color]]) if (x !== undefined && !HEX.test(x)) say(`${k} must be a colour like "#1f6f5c".`);
  if (v.meta?.brand?.logo && !existsSync(path.join(dir, v.meta.brand.logo))) say(`The logo ${v.meta.brand.logo} is not in the folder of the video.`);
  if (!v.people || !Object.keys(v.people).length) say('people is missing: at least one look.');
  if (v.mascot?.shape === 'image' && !existsSync(path.join(dir, 'mascot.png')) && !existsSync(path.join(dir, 'mascot.svg'))) say('mascot.shape is "image": put mascot.png in the folder of the video.');
  if (v.hello && !(v.hello.title && v.hello.name && v.hello.role)) say('hello needs title ("Hola, Marina"), name and role.');
  if (!v.scenes.length) say('scenes is empty.');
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
    if (s.type === 'groups') {
      if (![2, 3].includes(s.groups?.length)) return say(`${at}: groups must be 2 or 3.`);
      if (!s.titles?.length) return say(`${at}: titles is missing.`);
      if (s.titles.length > 3) say(`${at}: 3 titles at most.`);
    }
    for (const g of [...(s.groups ?? []), ...(s.type === 'ask' ? s.options ?? [] : [])]) if (!MOODS.includes(g.mood)) say(`${at}: the mood of "${g.label}" must be one of ${MOODS.join(', ')}.`);
    if (s.type === 'talk') {
      if (!TRADES.includes(s.trade)) say(`${at}: trade must be one of ${TRADES.join(', ')}. For any other trade use "image" and put object.png in the folder.`);
      if (s.trade === 'image' && !['png', 'svg', 'jpg', 'webp'].some((e) => existsSync(path.join(dir, `object.${e}`)))) say(`${at}: trade is "image": put object.png (no background) in the folder of the video.`);
      if (s.areas && (s.areas.length < 2 || s.areas.length > 3)) say(`${at}: areas must be 2 or 3, or leave it out.`);
      for (const w of [...(s.areas ?? []).map((a) => a.who), ...(s.person ? [s.person] : [])]) if (!v.people?.[w]) say(`${at}: "${w}" is not in people.`);
      if ((s.chat?.length ?? 0) > 3) say(`${at}: 3 questions at most. Two tell it better.`);
      if (s.rule && !(s.rule.items?.length >= 1 && s.rule.items.length <= 3)) say(`${at}: rule.items must be 1 to 3.`);
      if (s.rule && s.quote && s.rule.items?.length > 2) say(`${at}: with a quote on screen the rule has room for 2 items.`);
      for (const q of s.chat ?? []) if (q.mark && !q.a.toLowerCase().includes(q.mark.toLowerCase())) say(`${at}: "${q.mark}" is not in the answer "${q.a}".`);
    }
    if (s.type === 'money') {
      if (![s.count, s.each].every((x) => typeof x === 'number' && x > 0)) return say(`${at}: count and each must be numbers. The kit does the sum.`);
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
    if (s.type === 'talk') {
      const next = (m) => Math.min(...order(s).filter((q) => x.at[q] > x.at[m] + 0.01).map((q) => x.at[q]), T[i + 1]?.cut ?? timeline.total + 1);
      (s.chat ?? []).forEach((q, n) => {
        for (const [m, text] of [[`q${n + 1}`, q.q], [`r${n + 1}`, q.a]]) {
          const has = next(m) - x.at[m], needs = readTime(text) - 0.25;
          if (has < needs) tips.push(`${name}: "${text}" is alone on screen for ${has.toFixed(1)} s and takes ${needs.toFixed(1)} s to read. Give more "pause" to the line before, or shorten it.`);
        }
      });
      if (s.request && x.at.match - x.at.request < readTime(s.request) + 0.1) tips.push(`${name}: "${s.request}" is on screen for ${(x.at.match - x.at.request - 0.35).toFixed(1)} s, too short to read. Move {request} earlier or {match} later.`);
      if (s.myth && next('myth') - x.at.myth < 0.6) tips.push(`${name}: "${s.myth}" is kicked away before it can be read. Move {kick} later.`);
      if (s.rule && x.at.check - x.at.rule < 1.2) tips.push(`${name}: the rule is ticked before it can be read. Move {check} later.`);
      if (!s.quote) tips.push(`${name}: no quote. A public phrase of the prospect, with where it comes from, is what proves the video was made for them.`);
    }
    if (s.type === 'groups' && s.groups.some((_, g) => g && x.at[`g${g + 1}`] - x.at[`g${g}`] < 0.9)) tips.push(`${name}: two groups are named less than 0.9 s apart. The people have no time to walk.`);
  });
  const lang = FIRST[v.meta.locale.slice(0, 2)];
  if (greeting && lang) for (const b of beats) if (lang.test(b.say)) tips.push(`line ${b.id}: "${b.say.slice(0, 50)}..." is in the first person. The one who says "I" must be the one who greets: keep the first person only if both are the same voice.`);
  const ask = v.scenes.find((s) => s.type === 'ask');
  if (ask?.options?.length === 4) for (const o of ask.options) if (o.label.length > 13) tips.push(`the option "${o.label}" is long: with 4 options, 13 letters at most, or every option gets small.`);
  if (!ask) tips.push('the video has no question at the end. Without one, there is nothing to answer.');
  const total = timeline.total + (greeting ? 5 : 0);
  if (timeline.total > 62) tips.push(`it lasts ${total.toFixed(0)} s. Aim for 45 to 60.`);
  const talk = v.scenes.findIndex((s) => s.type === 'talk');
  if (talk > 0 && T[talk].start + (greeting?.seconds ?? 0) > 20) tips.push(`what your product does starts at second ${(T[talk].start + (greeting?.seconds ?? 0)).toFixed(0)}. Both answers ("what can it do for me" and "what does it do") have to be in the first 20 s.`);
  for (const b of beats) {
    const t = b.spoken ?? b.say;
    if (/\d/.test(t)) tips.push(`line ${b.id}: write the numbers as words, the voice reads them better.`);
  }
  return tips;
}
