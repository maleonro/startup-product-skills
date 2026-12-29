// The filmed greeting (mode C): any phone clip in, a square, levelled, trimmed clip out. If its sound cannot be used, the
// narrator says the greeting instead, over the same picture.
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { KIT, die, duration, ffmpeg, find } from './lib.mjs';

const VIDEO = ['mp4', 'mov', 'm4v', 'webm', 'MP4', 'MOV', 'M4V'];
const QUIET = -45; // dB. Below this nobody would understand it on a phone

/** Loudness of the clip in slices of 50 ms, and where the talking starts and ends. null: the clip has no sound. */
function listen(file) {
  const tmp = mkdtempSync(path.join(tmpdir(), 'pv-'));
  const wav = path.join(tmp, 'a.wav');
  const ok = ffmpeg(['-i', file, '-vn', '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', wav]).ok && existsSync(wav);
  if (!ok) return rmSync(tmp, { recursive: true, force: true }), null;
  const buf = readFileSync(wav);
  rmSync(tmp, { recursive: true, force: true });
  const from = buf.indexOf('data') + 8;
  const n = 800;
  const db = [];
  for (let i = from; i + n * 2 <= buf.length; i += n * 2) {
    let s = 0;
    for (let j = 0; j < n; j++) s += (buf.readInt16LE(i + j * 2) / 32768) ** 2;
    db.push(10 * Math.log10(s / n + 1e-10));
  }
  if (!db.length) return null;
  const sorted = [...db].sort((a, b) => a - b);
  const loud = sorted[Math.floor(sorted.length * 0.9)];
  const noise = sorted[Math.floor(sorted.length * 0.1)];
  const talk = db.map((x) => x > Math.max(loud - 22, noise + 6));
  return { loud, noise, first: Math.max(0, talk.indexOf(true)) * 0.05, last: (talk.lastIndexOf(true) + 1) * 0.05 };
}

const plan = (dir, video) => {
  const src = find(dir, 'hello', VIDEO);
  if (!src || !video.hello) return null;
  const heard = listen(src);
  const want = video.hello.audio ?? 'auto';
  const bad = !heard || heard.loud < QUIET;
  return { src, heard, bad, byVoice: want === 'voice' || (want === 'auto' && bad) };
};
export const helloNeedsVoice = ({ dir, video }) => {
  const p = plan(dir, video);
  if (!p?.byVoice) return false;
  if (!video.hello.say) die('The greeting clip has no sound that can be used. Film it again, or add "say" to "hello" in video.json (the words the narrator says instead).');
  return true;
};

export function prepareHello({ slug, dir, pub, video, draft, quiet }) {
  const p = plan(dir, video);
  if (!p) {
    if (find(dir, 'hello', VIDEO) && !video.hello) die('There is a hello clip, but video.json has no "hello" block (title, name, role).');
    return null;
  }
  const h = video.hello;
  const whole = duration(p.src);
  // Without from/to, keep what is said plus a little air.
  const from = h.from ?? (p.byVoice || !p.heard ? 0 : Math.max(0, p.heard.first - 0.35));
  let to = Math.min(whole, h.to ?? (p.byVoice || !p.heard ? whole : p.heard.last + 0.9));
  let voice = null;
  if (p.byVoice) {
    const take = path.join(dir, 'takes', 'hello.mp3');
    const text = path.join(dir, 'takes', 'hello.txt');
    if (existsSync(take) && readFileSync(text, 'utf8') === h.say) {
      copyFileSync(take, path.join(pub, 'hello-voice.mp3'));
      voice = `${slug}/hello-voice.mp3`;
      to = from + duration(take) + 0.9;
    } else if (!draft) helloNeedsVoice({ dir, video }), die(`The greeting clip has no sound that can be used, so the narrator has to say it. Run \`npm run voice -- ${slug}\`.`);
    else to = from + Math.min(5, Math.max(2.5, whole));
    if (!quiet) console.log('  greeting: the sound of the clip cannot be used. The narrator says it, over the picture.');
  }
  const secs = Math.round((to - from) * 30) / 30;
  if (!quiet && secs > 7) console.warn(`  warn: the greeting lasts ${secs.toFixed(1)} s. Keep it under 6: say only the name and why you filmed this.`);
  if (!quiet && p.heard && !p.bad && p.heard.loud - p.heard.noise < 15) console.warn('  warn: there is a lot of noise behind the voice in the greeting. Listen to it before you send the video.');
  const out = path.join(pub, 'hello.mp4');
  convert(p.src, out, { from, secs, sound: !p.byVoice, loop: to > whole + 0.01 });
  return { src: `${slug}/hello.mp4`, seconds: secs, voice };
}
export function prepareBye({ slug, dir, pub }) {
  const src = find(dir, 'bye', VIDEO);
  if (!src) return null;
  convert(src, path.join(pub, 'bye.mp4'), { from: 0, secs: 3, sound: false, loop: true });
  return `${slug}/bye.mp4`;
}

/** Square, 30 fps, H.264. A vertical clip keeps the top, where the face is. */
function convert(src, out, o) {
  const key = JSON.stringify({ ...o, at: statSync(src).mtimeMs });
  const mark = `${out}.key`;
  if (existsSync(out) && existsSync(mark) && readFileSync(mark, 'utf8') === key) return;
  const crop = "crop=w='min(iw,ih)':h='min(iw,ih)':x='(iw-ow)/2':y='(ih-oh)*0.3',scale=720:720";
  const args = [...(o.loop ? ['-stream_loop', '5'] : []), '-ss', String(o.from), '-i', src, '-t', String(o.secs), '-vf', crop, '-r', '30', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p'];
  const r = ffmpeg([...args, ...(o.sound ? ['-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '160k'] : ['-an']), out]);
  if (!r.ok) die(`Could not read ${path.relative(KIT, src)}. Export it again from the phone as MP4.\n${r.err}`);
  writeFileSync(mark, key);
}
