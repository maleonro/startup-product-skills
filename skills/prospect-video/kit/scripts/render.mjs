// npm run render -- <slug> [--name v2]   ->  out/<slug>-<name>.mp4 (default name: v1)
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { KIT, buildProps, composition, die, flag, remotion, slugArg } from './lib.mjs';

const argv = process.argv.slice(2);
const { slug, dir } = slugArg(argv);
const name = flag(argv, 'name');
const props = buildProps(slug, dir);
const out = path.join('out', `${slug}-${typeof name === 'string' ? name : 'v1'}.mp4`);
mkdirSync(path.join(KIT, 'out'), { recursive: true });
const r = remotion(['render', 'src/index.ts', composition(props), out, `--props=${path.join(dir, 'props.json')}`, '--log=error'], { inherit: true });
if (!r.ok) die('Render failed. Did you run `npm run voice` for this video?');
console.log(`\nRendered ${out}. Next: npm run web -- ${slug} --name ${typeof name === 'string' ? name : 'v1'}   (a light copy to send)`);
