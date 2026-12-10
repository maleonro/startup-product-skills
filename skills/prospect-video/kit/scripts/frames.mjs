// npm run frames -- <slug> [--n 6]   ->  frames/<slug>/<id>.png, spread across the video, one per chosen line
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { FPS, KIT, die, flag, readJson, remotion, slugArg } from './lib.mjs';

const argv = process.argv.slice(2);
const { slug, dir } = slugArg(argv);
const n = Math.max(1, Number(flag(argv, 'n')) || 6);
const props = readJson(path.join(dir, 'props.json'));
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
mkdirSync(outDir, { recursive: true });
for (const i of pick) {
  const b = bs[i];
  // 85 % of the way through the line: the animations of that scene have landed.
  const frame = Math.round((b.start + (b.end - b.start) * 0.85) * FPS);
  const file = path.join('frames', slug, `${String(i + 1).padStart(2, '0')}-${b.id}.png`);
  const r = remotion(['still', 'src/index.ts', 'Video', file, `--frame=${frame}`, `--props=${path.join(dir, 'props.json')}`, '--image-format=png', '--log=error']);
  if (!r.ok) die(`Could not export ${b.id}.\n${r.err}`);
  console.log(`  ${file}`);
}
