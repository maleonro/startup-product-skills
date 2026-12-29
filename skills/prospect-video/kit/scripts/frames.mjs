// npm run frames -- <slug> [--n 6] [--draft] [--at <second>, mode C]   ->  frames/<slug>/<id>.png, spread across the video, one per chosen line
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { FPS, KIT, buildProps, composition, die, flag, remotion, slugArg } from './lib.mjs';
import { isStory, order, storyTimes } from '../src/story/cues.mjs';

const argv = process.argv.slice(2);
const { slug, dir } = slugArg(argv);
const n = Math.max(1, Number(flag(argv, 'n')) || 6);
const draft = flag(argv, 'draft') !== undefined;
const props = buildProps(slug, dir, { draft });
const file0 = path.join(dir, draft ? 'props-preview.json' : 'props.json');
if (isStory(props.video)) {
  // Mode C: full-size stills, one shortly after each mark (or only --at <second>).
  const off = props.assets.hello?.seconds ?? 0;
  const outDir = path.join(KIT, 'frames', slug);
  mkdirSync(outDir, { recursive: true });
  const at = Number(flag(argv, 'at'));
  const all = storyTimes(props.video, props.timeline).flatMap((T, i) => order(props.video.scenes[i]).map((m) => [`${i + 1}-${m}`, T.at[m] + 0.9 + off]));
  const step = Math.max(1, all.length / n);
  const list = Number.isFinite(at) ? [[`at-${at}`, at]] : [['0-first', 0], ...all.filter((_, i) => Math.floor(i / step) !== Math.floor((i - 1) / step))];
  for (const [name, s] of list) {
    const file = path.join('frames', slug, `${name}.png`);
    const r = remotion(['still', 'src/index.ts', 'Story', file, `--frame=${Math.round(s * FPS)}`, `--props=${file0}`, '--image-format=png', '--log=error']);
    if (!r.ok) die(`Could not export ${file}.\n${r.err}`);
    console.log(`  ${file}`);
  }
  process.exit(0);
}
const bs = props.timeline.beats;
// Prefer variety: the first line of each scene type, spread evenly; then fill up with the other lines.
const firstOfType = [];
const seen = new Set();
props.video.beats.forEach((b, i) => {
  if (!seen.has(b.scene.type)) {
    seen.add(b.scene.type);
    firstOfType.push(i);
  }
});
const want = Math.min(n, bs.length);
const spread = (arr, k) => (k >= arr.length ? arr : Array.from({ length: k }, (_, i) => arr[Math.round((i * (arr.length - 1)) / Math.max(1, k - 1))]));
const chosen = new Set(spread(firstOfType, want));
for (let i = 0; chosen.size < want && i < bs.length; i++) chosen.add(i);
const pick = [...chosen].sort((a, b) => a - b);
const outDir = path.join(KIT, 'frames', slug);
rmSync(outDir, { recursive: true, force: true }); // no stills of lines that no longer exist
mkdirSync(outDir, { recursive: true });
const still = (file, frame) => {
  const r = remotion(['still', 'src/index.ts', composition(props), file, `--frame=${frame}`, `--props=${file0}`, '--image-format=png', '--log=error']);
  if (!r.ok) die(`Could not export ${file}.\n${r.err}`);
  console.log(`  ${file}`);
};
// Frame 0 is the thumbnail chat apps show: it must already say what the video is.
still(path.join('frames', slug, '00-first.png'), 0);
for (const i of pick) {
  const b = bs[i];
  // 85 % of the way through the line: the animations of that scene have landed.
  const frame = Math.round((b.start + (b.end - b.start) * 0.85) * FPS);
  const file = path.join('frames', slug, `${String(i + 1).padStart(2, '0')}-${b.id}.png`);
  still(file, frame);
  // A count-up must be checked early too: 30 % of the way through the line.
  if (props.video.beats[i].scene.type === 'stat') still(path.join('frames', slug, `${String(i + 1).padStart(2, '0')}-${b.id}-early.png`), Math.round((b.start + (b.end - b.start) * 0.3) * FPS));
}
