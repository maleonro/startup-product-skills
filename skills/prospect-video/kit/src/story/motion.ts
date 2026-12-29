// How things move. Everything is a function of the time `t`, in seconds: no state, so any frame can be drawn alone.
import { Easing, interpolate } from 'remotion';
import { cutPasses } from './cues.mjs';

export const out = Easing.bezier(0.22, 1, 0.36, 1);
export const io = Easing.bezier(0.65, 0, 0.35, 1);
export const back = Easing.bezier(0.34, 1.5, 0.64, 1);
export const lin = Easing.linear;
/** `xs` may come out of order when a part of the scene is not in the JSON: each one is pushed after the one before. */
const climbing = (xs: number[]) => xs.reduce<number[]>((a, x, i) => [...a, i ? Math.max(x, a[i - 1] + 0.001) : x], []);
export const k = (t: number, xs: number[], ys: number[], e: (n: number) => number = io) => interpolate(t, climbing(xs), ys, { easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
/** 0 to 1, starting at second `at`. */
export const inn = (t: number, at: number, d = 0.4, e: (n: number) => number = out) => k(t, [at, at + d], [0, 1], e);
export const blink = (t: number, f = 0) => ((t + f + 31) % 3.1 < 0.13 ? 0.12 : 1);
/** A soft bump: 1 at 0, 0 at -1 and 1. */
export const bell = (u: number) => (Math.abs(u) < 1 ? 0.5 + 0.5 * Math.cos(Math.PI * u) : 0);
/** Mouth opening while someone talks. */
export const talking = (t: number, a: number, d: number) => (t > a && t < a + d ? Math.abs(Math.sin((t - a) * 13)) : 0);
export const passes = (cut: number, x: number) => cut + cutPasses(x);

// The mascot travels from stop to stop: it winds up, flies in an arc and squashes when it lands. One in the whole video.
export type Stop = { a: number; d?: number; x: number; y: number; r: number; h?: number; roll?: boolean };
export type Pos = { x: number; y: number; r: number; sq: number; rot: number; air: number };
export const route = (t: number, stops: Stop[]): Pos => {
  let q = stops[0];
  let o: Pos = { x: q.x, y: q.y, r: q.r, sq: 0, rot: 0, air: 0 };
  let turned = 0;
  stops.forEach((s, i) => {
    if (!i) return;
    const d = s.d ?? 0.4;
    const wind = s.roll ? 0 : k(t, [s.a - 0.12, s.a - 0.02, s.a + 0.06], [0, 0.55, 0], lin);
    const spin = s.roll ? (Math.round((s.x - q.x) / ((s.r + q.r) / 2) / 6.283) || Math.sign(s.x - q.x)) * 360 : 0;
    if (t < s.a) o.sq += wind;
    else {
      const v = k(t, [s.a, s.a + d], [0, 1], s.roll ? io : lin);
      const u = t - s.a - d;
      const high = (s.h ?? 60) * 4 * v * (1 - v);
      o = { x: q.x + (s.x - q.x) * v, y: q.y + (s.y - q.y) * v - (s.roll ? 0 : high), r: q.r + (s.r - q.r) * v, sq: wind + (u > 0 && !s.roll ? Math.exp(-u * 8) * Math.cos(u * 20) : 0), rot: turned + spin * v, air: s.roll ? 0 : high };
      turned += v >= 1 ? spin : 0;
    }
    q = s;
  });
  return o;
};
