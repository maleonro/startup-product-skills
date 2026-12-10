// Shared helpers for the kit scripts. Node 20+, no dependencies.
import { existsSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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
