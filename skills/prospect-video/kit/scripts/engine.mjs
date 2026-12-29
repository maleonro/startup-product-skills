// Draws frames without the command line, with one bundle for all of them, and puts them together in sheets.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { bundle } from '@remotion/bundler';
import { renderFrames, selectComposition } from '@remotion/renderer';
import { KIT } from './lib.mjs';

const W = 480, H = 270;
// A tiny 3x5 font for the times under each frame: no image library needed.
const GLYPH = { 0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 7, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 1, 1], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7], '.': [0, 0, 0, 0, 2], '-': [0, 0, 7, 0, 0] };

/** Reads a PNG as the browser writes it (8 bits, RGB or RGBA) into RGB pixels, keeping the top `H` rows. */
const { crc32, deflateSync, inflateSync } = zlib;
function readPng(file) {
  const b = readFileSync(file);
  const w = b.readUInt32BE(16), ch = b[25] === 6 ? 4 : 3, stride = w * ch, parts = [];
  for (let i = 8; i < b.length; ) { const n = b.readUInt32BE(i); if (b.toString('latin1', i + 4, i + 8) === 'IDAT') parts.push(b.subarray(i + 8, i + 8 + n)); i += n + 12; }
  const z = inflateSync(Buffer.concat(parts)), out = Buffer.alloc(w * H * 3);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < H; y++) {
    const at = y * (stride + 1), f = z[at], row = Buffer.from(z.subarray(at + 1, at + 1 + stride));
    for (let x = 0; x < stride && f; x++) {
      const a = x >= ch ? row[x - ch] : 0, u = prev[x], c = x >= ch ? prev[x - ch] : 0;
      if (f === 1) row[x] += a;
      else if (f === 2) row[x] += u;
      else if (f === 3) row[x] += (a + u) >> 1;
      else { const p = a + u - c, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - c); row[x] += pa <= pb && pa <= pc ? a : pb <= pc ? u : c; }
    }
    for (let x = 0; x < w; x++) row.copy(out, (y * w + x) * 3, x * ch, x * ch + 3);
    prev = row;
  }
  return out;
}
const sum = crc32 ?? ((buf) => { let c = ~0; for (const x of buf) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)); } return ~c >>> 0; }); // Node 20 has no crc32
function writePng(file, px, w, h) {
  const rows = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) px.copy(rows, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  const chunk = (name, data) => { const b = Buffer.alloc(12 + data.length); b.writeUInt32BE(data.length, 0); b.write(name, 4, 'latin1'); data.copy(b, 8); b.writeUInt32BE(sum(b.subarray(4, 8 + data.length)), 8 + data.length); return b; };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = 2;
  writeFileSync(file, Buffer.concat([Buffer.from('89504e470d0a1a0a', 'hex'), chunk('IHDR', head), chunk('IDAT', deflateSync(rows)), chunk('IEND', Buffer.alloc(0))]));
}

let served = null;
/** Every `every`-th frame of the video, small, as raw pixels. Also what the page reported (see src/story/Probe.tsx). */
export async function film(props, id, { every, range, onLog }) {
  served ??= await bundle({ entryPoint: path.join(KIT, 'src', 'index.ts'), publicDir: path.join(KIT, 'public') });
  const composition = await selectComposition({ serveUrl: served, id, inputProps: props, logLevel: 'error' });
  const dir = path.join(KIT, 'frames', '.tmp');
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const last = composition.durationInFrames - 1;
  const frameRange = range ? [Math.max(0, range[0]), Math.min(last, range[1])] : [0, last];
  await renderFrames({ serveUrl: served, composition, inputProps: props, outputDir: dir, imageFormat: 'png', scale: 0.25, everyNthFrame: every, frameRange, logLevel: 'error', onBrowserLog: (l) => onLog?.(l.text), onStart: () => {}, onFrameUpdate: () => {}, muted: true });
  const names = readdirSync(dir).filter((f) => f.endsWith('.png')).sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  const shots = names.map((f, i) => ({ frame: frameRange[0] + i * every, px: readPng(path.join(dir, f)) }));
  rmSync(dir, { recursive: true, force: true });
  return shots;
}

/** Share of the picture that changes between two frames, in %. */
export function change(a, b) {
  let n = 0;
  for (let i = 0; i < a.length; i += 3) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 14) n++;
  return (n / (a.length / 3)) * 100;
}

/** How many blocks of the picture (of 1296) really change: a crowd that only trembles gives almost none. */
export function moved(a, b) {
  const B = 10;
  let n = 0;
  for (let y = 0; y < H; y += B) for (let x = 0; x < W; x += B) {
    let d = 0;
    for (let j = 0; j < B; j++) for (let i = ((y + j) * W + x) * 3, e = i + B * 3; i < e; i++) d += a[i] - b[i];
    if (Math.abs(d) / (3 * B * B) > 8) n++;
  }
  return n;
}

/** A sheet of frames with the second under each one. */
export function sheet(shots, file, cols = 5) {
  const cw = W + 8, ch = H + 34, rows = Math.ceil(shots.length / cols), w = cols * cw, h = rows * ch;
  const out = Buffer.alloc(w * h * 3, 150);
  shots.forEach(({ px, label }, i) => {
    const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
    for (let r = 0; r < H; r++) px.copy(out, ((y + r) * w + x) * 3, r * W * 3, (r + 1) * W * 3);
    [...String(label)].forEach((c, n) => (GLYPH[c] ?? [0, 0, 0, 0, 0]).forEach((bits, gy) => { for (let gx = 0; gx < 3; gx++) if (bits & (4 >> gx)) for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) out.fill(0, ((y + H + 8 + gy * 4 + a) * w + x + 6 + n * 16 + gx * 4 + b) * 3, ((y + H + 8 + gy * 4 + a) * w + x + 6 + n * 16 + gx * 4 + b) * 3 + 3); }));
  });
  mkdirSync(path.dirname(file), { recursive: true });
  writePng(file, out, w, h);
}
