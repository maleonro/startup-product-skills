// Shared helpers for the kit scripts. Node 20+, no dependencies.
import { copyFileSync, cpSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isStory, storyBeats } from '../src/story/cues.mjs';
import { problems } from './story.mjs';
import { makeFx } from './fx.mjs';
import { prepareBye, prepareHello } from './hello.mjs';

export const KIT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const FPS = 30;

/** Reads KIT/.env into process.env. Real environment variables win. */
export function loadEnv() {
  const p = path.join(KIT, '.env');
  if (!existsSync(p)) return;
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^['"]|['"]$/g, '');
  }
}

export function die(msg) {
  console.error(`\n${msg}\n`);
  process.exit(1);
}

export function slugArg(argv) {
  const slug = argv.find((a) => !a.startsWith('--'));
  if (!slug) die('Usage: pass the video folder name, e.g. `npm run voice -- my-video`.');
  const dir = path.join(KIT, 'videos', slug);
  return { slug, dir };
}

export function flag(argv, name) {
  const i = argv.indexOf(`--${name}`);
  return i === -1 ? undefined : (argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : true);
}

/** Runs Remotion's bundled ffmpeg / ffprobe (no system install needed). Returns { ok, out, err }. */
export function remotion(args, opts = {}) {
  const bin = path.join(KIT, 'node_modules', '.bin', 'remotion');
  if (!existsSync(bin)) die('Run `npm install` in the kit folder first.');
  const r = spawnSync(bin, args, { cwd: KIT, encoding: 'utf8', maxBuffer: 1 << 28, stdio: opts.inherit ? 'inherit' : 'pipe' });
  return { ok: r.status === 0, out: r.stdout ?? '', err: r.stderr ?? '' };
}

export const ffmpeg = (args) => remotion(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', ...args]);

export function duration(file) {
  const r = remotion(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]);
  const d = parseFloat(r.out.trim());
  if (!r.ok || Number.isNaN(d)) die(`Could not read the length of ${file}.\n${r.err}`);
  return d;
}

export function readJson(p) {
  if (!existsSync(p)) die(`Missing file: ${p}`);
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch (e) {
    die(`${p} is not valid JSON: ${e.message}`);
  }
}

/** Reads video.json. In mode C (a file with `scenes`) it checks the story first and adds `beats`, one per spoken line. */
export function loadVideo(dir) {
  const video = readJson(path.join(dir, 'video.json'));
  if (!isStory(video)) {
    if (video.mode === 'story') die('video.json says "mode": "story" but has no scenes. Copy them from examples/story-bikes.json.');
    if (!Array.isArray(video.beats)) die('video.json has no scenes (mode C) and no beats (modes A and B).');
    return video;
  }
  const bad = problems(video, dir);
  if (bad.length) die(`video.json needs a fix:\n${bad.map((x) => `  - ${x}`).join('\n')}`);
  return { ...video, beats: storyBeats(video) };
}

const words = (s) => s.split(/\s+/).filter(Boolean);
/** A timeline without a voice: how long each word would take, at the pace measured on ElevenLabs voices. */
export function estimate(video) {
  const gap = video.meta?.gap ?? 0.3;
  let t = 0;
  const beats = video.beats.map((b) => {
    const start = t;
    const starts = words(b.spoken ?? b.say).map((w) => {
      const at = t;
      t += 0.13 + w.replace(/[^\p{L}\p{N}]/gu, '').length * 0.052 + (/[.?!:…]$/.test(w) ? 0.32 : /[,;]$/.test(w) ? 0.16 : 0);
      return at;
    });
    const end = t;
    t += b.pause ?? gap;
    return { id: b.id, start, end, words: starts };
  });
  return { total: beats.at(-1).end, beats };
}

const find = (dir, name, exts) => exts.map((e) => path.join(dir, `${name}.${e}`)).find((p) => existsSync(p));

/**
 * Rebuilds videos/<slug>/props.json from video.json + timeline.json (+ the clips and images in the folder), so a visual
 * edit never needs a new voice run. Dies if a line has no recorded take for its current text: run `npm run voice` then.
 * With `draft` it needs no voice at all: the timing is estimated and nothing is heard.
 */
export function buildProps(slug, dir, { draft = false, quiet = false } = {}) {
  const video = loadVideo(dir);
  const story = isStory(video);
  let timeline;
  if (draft) timeline = estimate(video);
  else {
    const tl = path.join(dir, 'timeline.json');
    if (!existsSync(tl)) die(`No voice yet for ${slug}. Run \`npm run voice -- ${slug}\` first${story ? `, or \`npm run preview -- ${slug}\` to see it without a voice` : ''}.`);
    timeline = readJson(tl);
    const ids = timeline.beats.map((b) => b.id).join();
    if (ids !== video.beats.map((b) => b.id).join()) die(`The lines of video.json changed since the last voice run. Run \`npm run voice -- ${slug}\`.`);
    for (const b of video.beats) {
      const t = path.join(dir, 'takes', `${b.id}.txt`);
      if (!existsSync(t) || readFileSync(t, 'utf8') !== (b.spoken ?? b.say)) die(`The text of ${b.id} changed since it was recorded. Run \`npm run voice -- ${slug}\`.`);
    }
    // A pause changed in video.json: the picture and the recorded file would drift apart.
    for (let i = 1; story && i < timeline.beats.length; i++) if (Math.abs(timeline.beats[i].start - timeline.beats[i - 1].end - video.beats[i - 1].pause) > 0.02) die(`The pause after ${video.beats[i - 1].id} changed. Run \`npm run voice -- ${slug}\` (it costs nothing: no text changed).`);
  }
  const pub = path.join(KIT, 'public', slug);
  mkdirSync(pub, { recursive: true });
  const put = (file, as = path.basename(file)) => {
    copyFileSync(file, path.join(pub, as));
    return `${slug}/${as}`;
  };
  let props;
  if (story) {
    cpSync(path.join(KIT, 'assets', 'fonts'), path.join(KIT, 'public', 'fonts'), { recursive: true });
    const image = (name) => { const f = find(dir, name, ['png', 'svg', 'jpg', 'webp']); return f ? put(f) : null; };
    const font = find(dir, 'font', ['woff2', 'woff', 'ttf', 'otf']);
    const hello = prepareHello({ slug, dir, pub, video, draft, quiet });
    const { beats: _b, ...data } = video;
    let fx = null;
    if (video.meta.sound !== false && !draft) {
      makeFx(video, timeline, path.join(pub, 'fx.wav'));
      fx = `${slug}/fx.wav`;
    }
    props = {
      video: data,
      timeline,
      assets: { voice: draft ? null : `${slug}/voice.wav`, fx, hello, bye: prepareBye({ slug, dir, pub }), logo: video.meta.brand.logo ? put(path.join(dir, video.meta.brand.logo)) : null, font: font ? put(font) : null, mascot: image('mascot'), object: image('object') },
      draft,
    };
  } else {
    let cam = null;
    if (existsSync(path.join(dir, 'cam.mp4'))) cam = put(path.join(dir, 'cam.mp4'));
    props = { video, timeline, assets: { voice: draft ? 'placeholder.wav' : `${slug}/voice.wav`, cam } };
  }
  writeFileSync(path.join(dir, draft ? 'props-preview.json' : 'props.json'), JSON.stringify(props, null, 1));
  return props;
}
/** Which Remotion composition draws this video. */
export const composition = (props) => (isStory(props.video) ? 'Story' : 'Video');
export { find };
