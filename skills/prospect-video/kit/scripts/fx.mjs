// The sound effects of a story: short, soft knocks and pops, computed here (nothing to license) and placed on the same
// times as the picture. Written as one WAV file.
import { writeFileSync } from 'node:fs';
import { CUT, moneyGrid, storyTimes, TAIL } from '../src/story/cues.mjs';

const SR = 44100;
let seed = 7;
const noise = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff - 1);
/** A tone whose pitch moves: f(t) in Hz, e(t) the volume. */
const tone = (d, f, e) => {
  let p = 0;
  return Float32Array.from({ length: Math.round(d * SR) }, (_, i) => { const t = i / SR; p += (2 * Math.PI * f(t)) / SR; return Math.sin(p) * e(t); });
};
const pop = (f = 420, d = 0.11) => tone(d, (t) => f * (1 + (1.1 * t) / d), (t) => Math.exp(-t * 32) * Math.min(1, t * 400));
const drop = (f) => tone(0.16, (t) => f * (1 + 1.6 * Math.exp(-t * 60) + 2.2 * t), (t) => Math.exp(-t * 26) * Math.min(1, t * 500));
const knock = () => { const x = tone(0.35, (t) => 75 + 90 * Math.exp(-t * 40), (t) => Math.exp(-t * 13)); return x.map((v, i) => v + 0.25 * noise() * Math.exp((-i / SR) * 90)); };
/** Filtered noise between two pitches: a brush, a sweep, something sliding. */
const rub = (d, lo, hi) => {
  const n = Math.round(d * SR), a = 1 - Math.exp((-2 * Math.PI * hi) / SR), b = 1 - Math.exp((-2 * Math.PI * lo) / SR);
  let x = 0, x2 = 0, y = 0;
  return Float32Array.from({ length: n }, (_, i) => { const u = i / n; x += a * (noise() - x); x2 += a * (x - x2); y += b * (x2 - y); return 1.6 * (x2 - y) * Math.sin(Math.PI * u) ** 1.2 * (1 + 0.35 * Math.sin(2 * Math.PI * 9 * u * d)); });
};

export function makeFx(video, timeline, file) {
  seed = 7;
  const o = new Float32Array(Math.ceil((timeline.total + TAIL) * SR));
  const put = (t, x, g) => { if (t === undefined) return; const i = Math.max(0, Math.round(t * SR)); for (let j = 0; j < x.length && i + j < o.length; j++) o[i + j] += g * x[j]; };
  storyTimes(video, timeline).forEach((T, n) => {
    const s = video.scenes[n], a = T.at;
    if (n) put(T.cut, rub(CUT, 350, 1500), 0.24), put(T.cut + 0.9, knock(), 0.1);
    if (s.type === 'groups') {
      const t0 = Math.max(0, T.cut + CUT) + 0.2, heads = s.groups.length === 3 ? 6 : 4;
      for (let i = 0; i < heads && t0 + i * 0.46 + 0.4 < a.g1 - 0.1; i++) put(t0 + i * 0.46 + 0.38, pop(380 + 45 * i, 0.09), 0.11);
      s.groups.forEach((_, g) => { for (let i = 0; i < 5; i++) put(a[`g${g + 1}`] + 0.3 + i * 0.06, pop(420 + 60 * i, 0.08), 0.06); put(a[`g${g + 1}`] + 0.5, knock(), 0.1); });
      if (a.tour) put(a.tour, rub(1.05, 200, 700), 0.07);
      if (a.help) { const h = Math.max(a.help, (a.tour ?? -9) + 1.15); put(h, rub(0.6, 200, 700), 0.07); put(h + 0.95, knock(), 0.14); }
    }
    if (s.type === 'talk' || s.type === 'phone') {
      if (a.show !== undefined) { put(a.show, pop(300, 0.2), 0.16); put(a.show + 0.5, knock(), 0.1); }
      (s.areas ?? []).forEach((_, i) => { put(a[`a${i + 1}`] + 0.1, knock(), 0.09); put(a[`a${i + 1}`] + 0.08, pop(560), 0.1); });
      if (s.areas) put(a.near + 0.85, knock(), 0.14);
      if (s.type === 'talk' && s.request) { put(a.request + 0.45, knock(), 0.16); if (a.match !== undefined) { put(a.match, pop(340, 0.14), 0.1); put(a.match + 0.4, drop(420), 0.3); put(a.match + 0.52, drop(620), 0.15); } }
      (s.chat ?? []).forEach((_, i) => { put(a[`q${i + 1}`], pop(520), 0.16); if (s.type === 'phone') put(a[`q${i + 1}`] - 0.08, tone(0.34, () => 88, (t) => 0.5 * Math.sin((Math.PI * t) / 0.34)), 0.2); put(a[`r${i + 1}`], pop(380), 0.16); });
      if (a.tag) { put(a.tag + 0.05, pop(660), 0.14); put(a.tag + 0.2, rub(0.3, 900, 2600), 0.05); }
      if (a.myth) { put(a.myth + 0.27, knock(), 0.42); put(a.kick - 0.3, rub(0.24, 1500, 4000), 0.14); put(a.kick, knock(), 0.2); put(a.kick + 0.05, rub(0.6, 500, 2000), 0.1); }
      if (a.rule) { put(a.rule + 0.05, pop(700), 0.18); s.rule.items.forEach((_, i) => { put(a.rule + 0.65 + i * 0.3, pop(880 - 100 * i, 0.1), 0.1); put(a.check - 0.2 + i * 0.4, rub(0.22, 1800, 5000), 0.13); }); put(a.check - 0.2 + s.rule.items.length * 0.4, knock(), 0.16); }
    }
    if (s.type === 'board') {
      s.rows.forEach((_, i) => { put(a[`b${i + 1}`] + 0.05, pop(460 + 90 * i), 0.14); put(a.first + 0.2 + i * 0.25, pop(700 + 60 * i, 0.09), 0.09); });
      put(a.first + 0.55, knock(), 0.2);
    }
    if (s.type === 'money') {
      const cols = moneyGrid(s).cols;
      for (let i = 0; i < cols; i++) put(a.count + (i * 0.8) / cols, pop(700 + 20 * i, 0.05), 0.035);
      for (let i = 0; i < 16; i++) put(a.total + 0.08 + i * 0.065, pop(420 + 28 * i, 0.06), 0.05);
      put(a.total + 1.15, knock(), 0.22);
      if (a.split) { put(a.split + 0.34, knock(), 0.34); put(a.split + 0.34, rub(0.7, 300, 1200), 0.14); put(a.half + 0.1, knock(), 0.22); }
      if (a.after) { put(a.after + 0.6, knock(), 0.1); for (let i = 0; i < 6; i++) put(a.doubt + i * 0.06, pop(520 + 50 * i, 0.09), 0.07); }
    }
    if (s.type === 'ask') { put(a.cta + 0.45, knock(), 0.14); put(a.cta + 0.05, pop(620), 0.12); put(a.cta + 0.7, rub(0.5, 200, 700), 0.06); }
  });
  const wav = Buffer.alloc(44 + o.length * 2);
  wav.write('RIFF', 0); wav.writeUInt32LE(36 + o.length * 2, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(SR, 24); wav.writeUInt32LE(SR * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(o.length * 2, 40);
  o.forEach((v, i) => wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v * 0.8)) * 32767), 44 + i * 2));
  writeFileSync(file, wav);
}
