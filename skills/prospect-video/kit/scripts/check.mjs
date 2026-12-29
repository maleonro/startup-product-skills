// npm run check -- <slug> [--draft]
// Mode C. Watches the whole video for you, before the long render: texts that something covers or that leave the picture,
// moments where nothing moves, and what usually goes wrong in the script. Works without a voice with --draft.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { CUT, isStory, readTime, storyTimes } from '../src/story/cues.mjs';
import { FPS, KIT, buildProps, die, flag, slugArg } from './lib.mjs';
import { advice } from './story.mjs';
import { change, film, moved, sheet } from './engine.mjs';

const argv = process.argv.slice(2);
const { slug, dir } = slugArg(argv);
const draft = flag(argv, 'draft') !== undefined || !existsSync(path.join(dir, 'timeline.json'));
const props = buildProps(slug, dir, { draft });
if (!isStory(props.video)) die('`npm run check` is for mode C (a video.json with scenes). For modes A and B use `npm run frames`.');
if (draft) console.log('No voice yet: checking with rough timing. Run it again after `npm run voice`.');
const off = props.assets.hello?.seconds ?? 0;

const tips = advice(props.video, props.timeline, props.assets.hello);
const seen = new Map();
const read = new Map();
const EVERY = 6;
console.log('Drawing the video, small, to look at it (1 to 3 minutes)...');
const shots = await film({ ...props, draft: false, probe: true }, 'Story', {
  every: EVERY,
  onLog: (text) => {
    if (text.startsWith('SEEN ')) {
      const p = JSON.parse(text.slice(5));
      const r = read.get(p.text) ?? { ...p, ts: new Set() };
      r.ts.add(p.t);
      r.size = Math.max(r.size, p.size);
      read.set(p.text, r);
      return;
    }
    if (!text.startsWith('PROBE ')) return;
    const p = JSON.parse(text.slice(6));
    const key = `${p.kind}|${p.text}|${p.by}`;
    const s = seen.get(key) ?? { ...p, ts: new Set() };
    s.ts.add(p.t);
    seen.set(key, s);
  },
});
// One stray frame while something passes by is not a problem. Two or more in a row is.
const hidden = [...seen.values()].map((s) => ({ ...s, ts: [...s.ts].sort((a, b) => a - b) })).filter((s) => s.ts.length > 1);

const secs = EVERY / FPS;
// Trembling is not movement: something has to change place.
const moves = shots.slice(1).map((s, i) => (moved(shots[i].px, s.px) > 2 ? change(shots[i].px, s.px) : 0));
const still = [];
for (let i = 0, from = null; i <= moves.length; i++) {
  const quiet = i < moves.length && moves[i] < 0.8 && i * secs >= off; // the greeting is a real person: it moves by itself
  if (quiet && from === null) from = i;
  if (!quiet && from !== null) {
    if ((i - from) * secs > 1.01) still.push([from * secs, i * secs]);
    from = null;
  }
}
// Texts that go away before they can be read, and letters too small for a phone. During a transition nothing is
// measured, so a text next to one gets the benefit of the doubt.
const swaps = storyTimes(props.video, props.timeline).slice(1).map((T) => T.cut);
const quick = [], tiny = [];
for (const r of read.values()) {
  if (r.size < 40) tiny.push(r);
  if (['label', 'header', 'source', 'steps'].includes(r.kind) && !/[a-z]{3}/i.test(r.text)) continue;
  const ts = [...r.ts].sort((a, b) => a - b);
  let best = 0, from = ts[0], at = ts[0];
  ts.forEach((x, i) => {
    if (i && x - ts[i - 1] > EVERY / FPS + 0.02 && !swaps.some((c) => c > ts[i - 1] - 0.2 && c < x + 0.2)) from = x;
    if (x - from + 0.2 > best) [best, at] = [x - from + 0.2, from];
  });
  const need = readTime(r.text) - (r.kind === 'money' ? 0.7 : 0.35); // a sum is already read while it climbs
  if (best < need && !swaps.some((c) => Math.abs(c - ts.at(-1)) < 0.35 || Math.abs(c + CUT - ts[0]) < 0.35)) quick.push({ ...r, best, need, at });
}
const out = path.join(KIT, 'frames', slug);
const label = (f) => (f / FPS).toFixed(1);
sheet(shots.filter((_, i) => i % 5 === 0).map((s) => ({ ...s, label: label(s.frame) })), path.join(out, 'video.png'), 6);
const cuts = storyTimes(props.video, props.timeline).slice(1).map((T) => T.cut + off);
if (off) cuts.unshift(off - 0.6);
const near = cuts.flatMap((c) => shots.filter((s) => s.frame / FPS >= c - 0.15 && s.frame / FPS <= c + CUT + 0.2));
sheet(near.map((s) => ({ ...s, label: label(s.frame) })), path.join(out, 'transitions.png'), 6);

console.log(`\n${slug}: ${(shots.length * secs).toFixed(1)} s`);
console.log(hidden.length ? `\nTexts that cannot be read whole (${hidden.length}). Fix these:` : '\nTexts: every one can be read whole.');
for (const h of hidden) console.log(`  - ${h.kind === 'two texts' ? `"${h.text}" and "${h.by}" are on top of each other` : `"${h.text}" is ${h.kind}${h.by ? ` by "${h.by}"` : ''}`}, second ${(h.ts[0] + off).toFixed(1)}${h.ts.length > 1 ? ` to ${(h.ts.at(-1) + off).toFixed(1)}` : ''}`);
if (quick.length) console.log(`\nTexts that go away too soon to be read (${quick.length}):\n${quick.map((q) => `  - "${q.text}", second ${(q.at + off).toFixed(1)}: on screen ${q.best.toFixed(1)} s, needs ${q.need.toFixed(1)} s. Shorten it, or give that line more "pause".`).join('\n')}`);
if (tiny.length) console.log(`\nLetters too small for a phone (${tiny.length}). Shorten these texts and they grow:\n${tiny.map((q) => `  - "${q.text}"`).join('\n')}`);
console.log(still.length ? `\nMoments where almost nothing moves for more than 1 s (${still.length}):\n${still.map(([a, b]) => `  - second ${a.toFixed(1)} to ${b.toFixed(1)}`).join('\n')}` : '\nMovement: nothing stays still for more than 1 s.');
console.log(tips.length ? `\nAdvice about the story (${tips.length}):\n${tips.map((x) => `  - ${x}`).join('\n')}` : '\nStory: nothing to say.');
console.log(`\nNow LOOK at the two sheets, the check does not see everything:\n  frames/${slug}/video.png (one frame per second)\n  frames/${slug}/transitions.png (each change of scene, frame by frame)`);
process.exit(0);
