// npm run web -- <slug> [--name v1]   ->  out/<slug>-<name>-web.mp4, about 14 MB at any length
// Small enough for most chat apps (WhatsApp is about 16 MB). Check your own channel's limit.
import { existsSync, mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { KIT, die, duration, ffmpeg, flag, slugArg } from './lib.mjs';

const argv = process.argv.slice(2);
const { slug } = slugArg(argv);
const name = typeof flag(argv, 'name') === 'string' ? flag(argv, 'name') : 'v1';
const input = path.join(KIT, 'out', `${slug}-${name}.mp4`);
if (!existsSync(input)) die(`Render first: out/${slug}-${name}.mp4 does not exist.`);
const output = input.replace(/\.mp4$/, '-web.mp4');
const secs = duration(input);
const vb = Math.min(1500, Math.floor((13.8e6 * 8) / secs / 1000) - 128 - 12);
const pass = path.join(mkdtempSync(path.join(tmpdir(), 'pv-')), 'pass');
const enc = ['-i', input, '-c:v', 'libx264', '-preset', 'slow', '-b:v', `${vb}k`, '-maxrate', '2500k', '-bufsize', '5000k', '-pix_fmt', 'yuv420p', '-passlogfile', pass];
if (!ffmpeg([...enc, '-pass', '1', '-an', '-f', 'mp4', process.platform === 'win32' ? 'NUL' : '/dev/null']).ok) die('First pass failed.');
if (!ffmpeg([...enc, '-pass', '2', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', output]).ok) die('Second pass failed.');
console.log(`${output} (${(statSync(output).size / 1e6).toFixed(1)} MB)`);
