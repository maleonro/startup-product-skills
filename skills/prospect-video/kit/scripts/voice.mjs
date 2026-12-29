// npm run voice -- <slug> [--dry] [--yes]
// One ElevenLabs call per line (with the line before and after as context), cached by text.
// Then it joins the lines, measures when each word starts, and writes everything the renderer needs.
//
// Needs ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID (in the environment or in kit/.env).
// A line whose text did not change is NOT sent again, so re-running after a visual edit costs nothing.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { FPS, KIT, buildProps, die, duration, ffmpeg, flag, loadEnv, loadVideo, slugArg } from './lib.mjs';
import { isStory } from '../src/story/cues.mjs';
import { helloNeedsVoice } from './hello.mjs';

loadEnv();
const argv = process.argv.slice(2);
const { slug, dir } = slugArg(argv);
const dry = flag(argv, 'dry') === true;
const yes = flag(argv, 'yes') === true;

const video = loadVideo(dir);
const story = isStory(video);
const beats = video.beats ?? [];
if (!beats.length) die('video.json has no beats.');
const ids = new Set();
for (const b of beats) {
  if (!b.id || !b.say || (!story && !b.scene?.type)) die(`Every beat needs id, say and scene.type (see ${b.id ?? 'a beat without id'}).`);
  if (ids.has(b.id)) die(`Duplicate beat id: ${b.id}`);
  ids.add(b.id);
}

// Warnings for what voices read badly. They do not stop the run.
for (const b of beats) {
  const t = b.spoken ?? b.say;
  if (/\d/.test(t)) console.warn(`  warn ${b.id}: digits in the spoken text. Write numbers as words ("four thousand two hundred").`);
  const acr = t.match(/\b[A-Z]{2,}\b/g);
  if (acr) console.warn(`  warn ${b.id}: acronym(s) ${acr.join(', ')}. Voices often spell them wrong. Use "spoken" to fix the sound.`);
}

const key = process.env.ELEVENLABS_API_KEY;
const voiceId = process.env.ELEVENLABS_VOICE_ID;
const model = process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2';
const cap = Number(process.env.ELEVENLABS_MAX_CHARS || 4000);
const vc = video.voice ?? {};
const takes = path.join(dir, 'takes');
mkdirSync(takes, { recursive: true });

const textOf = (b) => b.spoken ?? b.say;
// Mode C: the greeting is spoken by the narrator only when the filmed clip has no usable sound.
const extra = story && helloNeedsVoice({ dir, video }) ? [{ id: 'hello', say: video.hello.say }] : [];
const stale = [...extra, ...beats].filter((b) => {
  const t = path.join(takes, `${b.id}.txt`);
  return !(existsSync(t) && readFileSync(t, 'utf8') === textOf(b) && existsSync(path.join(takes, `${b.id}.mp3`)) && existsSync(path.join(takes, `${b.id}.json`)));
});
const chars = stale.reduce((n, b) => n + textOf(b).length, 0);
console.log(`${beats.length + extra.length} lines, ${stale.length} to record, ${chars} characters to send to ElevenLabs.`);
if (dry) process.exit(0);
if (chars > cap && !yes) die(`That is more than ELEVENLABS_MAX_CHARS (${cap}). Check the script, or run again with --yes.`);
if (stale.length && (!key || !voiceId)) die('Set ELEVENLABS_API_KEY and ELEVENLABS_VOICE_ID (environment or kit/.env).');

async function speak(b, i) {
  const body = {
    text: textOf(b),
    model_id: model,
    voice_settings: { stability: vc.stability ?? 0.4, similarity_boost: vc.similarity ?? 0.85, style: vc.style ?? 0.3, use_speaker_boost: true },
  };
  if (i > 0) body.previous_text = textOf(beats[i - 1]);
  if (i >= 0 && i < beats.length - 1) body.next_text = textOf(beats[i + 1]);
  if (vc.seed !== undefined) body.seed = vc.seed;
  if (vc.language) body.language_code = vc.language;
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`;
  const post = (bd) => fetch(url, { method: 'POST', headers: { 'xi-api-key': key, 'Content-Type': 'application/json' }, body: JSON.stringify(bd) });
  let r = await post(body);
  if (!r.ok && (body.previous_text || body.next_text)) {
    delete body.previous_text;
    delete body.next_text;
    r = await post(body);
  }
  if (!r.ok) die(`ElevenLabs answered ${r.status} for ${b.id}: ${(await r.text()).slice(0, 300)}`);
  const j = await r.json();
  writeFileSync(path.join(takes, `${b.id}.mp3`), Buffer.from(j.audio_base64, 'base64'));
  writeFileSync(path.join(takes, `${b.id}.json`), JSON.stringify(j.alignment));
  writeFileSync(path.join(takes, `${b.id}.txt`), textOf(b));
}

for (const b of stale) {
  process.stdout.write(`  recording ${b.id} (${textOf(b).length} chars)... `);
  await speak(b, beats.indexOf(b));
  console.log('ok');
}

// Join: each take to wav, a pause after each, one file.
const gap = video.meta?.gap ?? 0.3;
const tmp = path.join(dir, 'tmp');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });
const inputs = [];
const filters = [];
const timeline = { total: 0, beats: [] };
let t0 = 0;
beats.forEach((b, i) => {
  const wav = path.join(tmp, `${b.id}.wav`);
  if (!ffmpeg(['-i', path.join(takes, `${b.id}.mp3`), '-ac', '1', '-ar', '44100', wav]).ok) die(`ffmpeg could not read the take of ${b.id}.`);
  const d = duration(wav);
  inputs.push('-i', wav);
  const rest = b.pause ?? gap; // mode C sets its own pauses: something is read on screen in the silence
  filters.push(`[${i}:a]apad=pad_dur=${rest}[a${i}]`);
  // Word starts: group the aligned characters by spaces.
  const al = JSON.parse(readFileSync(path.join(takes, `${b.id}.json`), 'utf8'));
  const starts = [];
  let inWord = false;
  al.characters.forEach((c, k) => {
    const space = /\s/.test(c);
    if (!space && !inWord) starts.push(t0 + al.character_start_times_seconds[k]);
    inWord = !space;
  });
  timeline.beats.push({ id: b.id, start: round(t0), end: round(t0 + d), words: starts.map(round) });
  t0 += d + rest;
});
timeline.total = round(timeline.beats.at(-1).end);
function round(x) {
  return Math.round(x * 1000) / 1000;
}

const joined = path.join(tmp, 'joined.wav');
const chain = `${filters.join(';')};${beats.map((_, i) => `[a${i}]`).join('')}concat=n=${beats.length}:v=0:a=1`;
if (!ffmpeg([...inputs, '-filter_complex', `${chain}[j]`, '-map', '[j]', joined]).ok) die('ffmpeg could not join the lines.');

// Level the voice. If this filter is missing in your ffmpeg, the plain join is used.
const pub = path.join(KIT, 'public', slug);
mkdirSync(pub, { recursive: true });
const voiceOut = path.join(pub, 'voice.wav');
if (!ffmpeg(['-i', joined, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '44100', voiceOut]).ok) copyFileSync(joined, voiceOut);
rmSync(tmp, { recursive: true, force: true });

writeFileSync(path.join(dir, 'timeline.json'), JSON.stringify(timeline, null, 1));
buildProps(slug, dir);

const total = timeline.total;
console.log(`\nVoice ready: ${total.toFixed(1)} s (${Math.round((total + 1.4) * FPS)} frames). Props: videos/${slug}/props.json`);
if (story && total > 62) console.warn(`  warn: ${total.toFixed(0)} s is long for a story. 45 to 60 s.`);
if (!story && total > 95) console.warn(`  warn: ${total.toFixed(0)} s is long. One prospect: 60-95 s. One area: 35-50 s.`);
if (!story) for (const b of timeline.beats) if (b.end - b.start > 9 && video.beats.find((x) => x.id === b.id).scene.type !== 'statement' && video.beats.find((x) => x.id === b.id).scene.type !== 'cta') console.warn(`  warn ${b.id}: a data scene of ${(b.end - b.start).toFixed(1)} s. Split it in two lines, or make sure something new appears every 4 s.`);
console.log(story ? `Next: npm run check -- ${slug}   (looks for covered texts and still moments), then npm run render -- ${slug}` : `Next: npm run frames -- ${slug}   (look at the stills), then npm run render -- ${slug}`);
