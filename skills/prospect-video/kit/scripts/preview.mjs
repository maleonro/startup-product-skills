// npm run preview -- <slug>   ->  out/<slug>-preview.mp4
// The whole video without a voice and without spending anything: half size, rough timing. In mode C a strip under the
// picture shows what the voice will say. Use it to agree on the story before recording.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { KIT, buildProps, composition, die, remotion, slugArg } from './lib.mjs';

const { slug, dir } = slugArg(process.argv.slice(2));
const props = buildProps(slug, dir, { draft: true });
mkdirSync(path.join(KIT, 'out'), { recursive: true });
const out = path.join('out', `${slug}-preview.mp4`);
const r = remotion(['render', 'src/index.ts', composition(props), out, `--props=${path.join(dir, 'props-preview.json')}`, '--scale=0.5', '--crf=26', '--muted', '--log=error'], { inherit: true });
if (!r.ok) die('The preview failed. The message above says why.');
const chars = props.video.scenes ? props.video.scenes.flatMap((s) => s.lines).reduce((n, l) => n + (l.spoken ?? l.say).replace(/\{\w+\}/g, '').length, 0) : props.video.beats.reduce((n, b) => n + (b.spoken ?? b.say).length, 0);
console.log(`\n${out}: about ${props.timeline.total.toFixed(0)} s, no voice, nothing spent.`);
console.log(`Recording it will use about ${chars} ElevenLabs characters: npm run voice -- ${slug}`);
