// npm run new -- <slug> [--from segment|prospect|story|story-bakery]
// Makes videos/<slug>/video.json from an example. Then you edit it.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { KIT, die, flag, slugArg } from './lib.mjs';

const argv = process.argv.slice(2);
const { slug, dir } = slugArg(argv);
const EXAMPLES = { segment: 'segment-collections.json', prospect: 'prospect-named.json', story: 'story-bikes.json', 'story-bakery': 'story-bakery.json' };
const want = flag(argv, 'from') ?? 'segment';
const from = EXAMPLES[want];
if (!from) die(`--from must be one of: ${Object.keys(EXAMPLES).join(', ')}.`);
const story = String(want).startsWith('story');
if (existsSync(dir)) die(`videos/${slug} already exists.`);
mkdirSync(dir, { recursive: true });
cpSync(path.join(KIT, 'examples', from), path.join(dir, 'video.json'));
writeFileSync(
  path.join(dir, 'research.md'),
  `# Research notes for ${slug}\n\nFormat: "Notes format" in the skill's references/research-brief.md. Every number with its source and the date you read it.\n\nmode: ${story ? 'C' : 'A | B'}\nmarket / work counted: \nsignal: \nweakest point: \nunverified: \n`,
);
console.log(`Created videos/${slug}/video.json from examples/${from}.`);
if (story) console.log(`Next: edit it, then \`npm run preview -- ${slug}\` to see it without a voice (free). Your own filmed hello goes in videos/${slug}/hello.mp4.`);
else console.log('Next: edit it with your real data, optionally add videos/' + slug + '/cam.mp4, then `npm run voice -- ' + slug + '`.');
