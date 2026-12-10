// npm run new -- <slug> [--from segment|prospect]
// Makes videos/<slug>/video.json from an example. Then you edit it.
import { cpSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { KIT, die, flag, slugArg } from './lib.mjs';

const argv = process.argv.slice(2);
const { slug, dir } = slugArg(argv);
const from = flag(argv, 'from') === 'prospect' ? 'prospect-named.json' : 'segment-collections.json';
if (existsSync(dir)) die(`videos/${slug} already exists.`);
mkdirSync(dir, { recursive: true });
cpSync(path.join(KIT, 'examples', from), path.join(dir, 'video.json'));
console.log(`Created videos/${slug}/video.json from examples/${from}.`);
console.log('Next: edit it with your real data, optionally add videos/' + slug + '/cam.mp4, then `npm run voice -- ' + slug + '`.');
