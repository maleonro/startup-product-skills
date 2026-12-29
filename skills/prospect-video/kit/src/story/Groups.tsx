// "Who is who": a crowd that sorts itself into two or three groups while the voice names them.
import React from 'react';
import { AbsoluteFill, interpolateColors } from 'remotion';
import type { GroupsScene, Mood } from './types';
import { crowd, lookers, roles, type SceneProps } from './ctx';
import { bell, blink, inn, io, k, passes, route, type Pos, type Stop } from './motion';
import { mood, Person, REST } from './people';
import { SvgText, Title } from './text';
import { Header } from './Header';
import { Full } from './cuts';
import { CUT } from './cues.mjs';

const FLOOR = 906;
const calm = (m: Mood, t: number, n: number) => { const { jump, ...pose } = mood(m, 0, t, n); return pose; };
const E = 0.41;
const HOP = 0.46;
const lay = (n: number) => {
  const w = n === 3 ? 560 : 800;
  return { w, x: n === 3 ? [90, 680, 1270] : [110, 1010] };
};
/** Heads of the back row, right to left: the mascot walks on them. */
const heads = (n: number) => (n === 3 ? [6, 5, 4, 3, 2, 1, 0].map((c) => 230 + c * 243) : [4, 3, 2, 1, 0].map((c) => 250 + c * 355));
const CARD = FLOOR - 370;

const stops = (s: GroupsScene, T: SceneProps['T']): Stop[] => {
  const n = s.groups.length, { x, w } = lay(n), cx = x.map((v) => v + w / 2), H = heads(n), t0 = Math.max(0, T.cut + CUT) + 0.2;
  const g = s.groups.map((_, i) => T.at[`g${i + 1}`]);
  const hops = Math.max(0, Math.min(H.length - 1, Math.floor((g[0] - 0.2 - t0) / HOP)));
  // With few seconds before the first group, the mascot starts closer to it.
  const path = H.slice(H.length - 1 - hops);
  const out: Stop[] = path.map((v, i) => ({ a: t0 + (i - 1) * HOP, d: 0.38, x: v, y: 576, r: Math.max(64, 100 - i * 12), h: i < 3 ? 70 : 36 }));
  g.forEach((a, i) => out.push({ a: a - 0.1 + 0.15, d: i ? 0.55 : 0.45, x: cx[i], y: CARD, r: i === n - 1 ? 84 : 58, h: 30, roll: i > 0 && i < n - 1 }));
  if (T.at.tour !== undefined) out.push({ a: T.at.tour, d: 1.1, x: cx[0], y: CARD, r: 58, roll: true });
  if (T.at.help !== undefined) out.push({ a: Math.max(T.at.help, (T.at.tour ?? -9) + 1.15), d: 0.65, x: cx[n - 1], y: CARD, r: 58, roll: true }, { a: Math.max(T.at.help, (T.at.tour ?? -9) + 1.15) + 0.67, d: 0.28, x: cx[n - 1], y: CARD, r: 96, h: 30 });
  return out;
};
export const enter = (s: GroupsScene) => ({ x: heads(s.groups.length)[0], y: 576, r: 100, h: 80 });
export const where = (s: GroupsScene, T: SceneProps['T'], t: number): Pos => route(t, stops(s, T));
export const bg = 'pale' as const;

export const Groups: React.FC<SceneProps<GroupsScene>> = ({ t, s, T, leave, c, props, bot }) => {
  const n = s.groups.length, L = lay(n), cx = L.x.map((v) => v + L.w / 2), H = heads(n);
  const people = React.useMemo(() => crowd(n, roles(props), lookers(props, s.groups)), [n, props, s.groups]);
  const at = s.groups.map((_, i) => T.at[`g${i + 1}`]);
  const b = where(s, T, t);
  const t0 = Math.max(0, T.cut + CUT) + 0.2;
  const help = T.at.help !== undefined ? Math.max(T.at.help, (T.at.tour ?? -9) + 1.15) : 1e6;
  const go = k(t, [help, help + 0.65], [0, 1], io);
  const front = n === 3 ? 8 : 5;
  const colF = n === 3 ? 243 : 425, colB = n === 3 ? 243 : 355, xB = n === 3 ? 230 : 250;
  const figs = people.map((q, i) => {
    const rear = q.n > 2, late = q.n * 0.05;
    const m = k(t, [at[q.g] + late, at[q.g] + 0.55 + late], [0, 1], io);
    const isBack = i >= front, x0 = isBack ? xB + (i - front) * colB : 110 + i * colF, y0 = isBack ? 636 : 760;
    const pad = (L.w - 560) / 2, gx = L.x[q.g] + pad + 134 + (rear ? 72 + (q.n - 3) * 146 : q.n * 146), gy = FLOOR - 400 * E - (rear ? 96 : 0);
    const trip = q.g === 0 && q.n === 2 ? go : 0; // somebody from the first group goes to help the last one
    const lasts = q.g < n - 1 ? Math.max(1.1, at[q.g + 1] - at[q.g] - 0.5) : 1.5;
    const f = inn(t, at[q.g] + 0.5 + q.n * 0.06, 0.35) * (1 - inn(t, at[q.g] + 0.5 + lasts, 0.35));
    const { jump, ...g } = mood(s.groups[q.g].mood, f, t, q.n);
    const x = x0 + (gx - x0) * m + (L.x[n - 1] + pad + 134 + 3 * 146 - 20 - gx) * trip;
    // The head that receives the mascot sinks a little.
    const dip = isBack && b.air === 0 && Math.abs(b.x - x0) < 20 && t < at[0] ? 9 * Math.max(0, b.sq) : 0;
    const y = y0 + (gy - y0) * m - 90 * Math.sin(Math.PI * m) - 150 * Math.sin(Math.PI * trip) - jump * m + dip + 2.5 * Math.sin(t * 2.4 + i * 1.7);
    const ground = FLOOR - 90 * Math.sin(Math.PI * m);
    const layer = trip > 0.1 && trip < 0.88 ? -1 : trip > 0 ? 2 : m > 0.5 ? (rear ? 0 : 1) : isBack ? 0 : 1;
    const loose = m < 0.6, look = Math.max(-1, Math.min(1, (b.x - x) / 260));
    const up = t > t0 - 1 || T.cut < 0;
    const base = loose ? { lx: up ? look : 0, ly: -1, tilt: 6 * look, brow: bell((b.x - x) / 330), mouth: (i % 4 === 1 && b.x > x ? 'flat' : 'smile') as 'flat' | 'smile' } : { ...calm(s.groups[q.g].mood, t, q.n), tilt: Math.sin(t * 1.5 + i) * 2 };
    return { i, x, y, ground, layer, el: <Person look={q.look} tone={q.tone} seed={q.seed} c={c} tall={1000} {...REST} {...base} {...(f > 0 ? g : {})} blink={blink(t, i * 0.73)} /> };
  }).sort((p, q) => p.layer - q.layer || p.y - q.y);
  const until = (i: number) => (i + 1 < s.titles.length ? T.at[`t${i + 2}`] - 0.2 : 999);
  return (
    <AbsoluteFill style={{ background: c.pale }}>
      <Full>
        {s.groups.map((_, g) => {
          const a = inn(t, at[g] - 0.1, 0.45), l = t > at[g] ? bell((b.x - cx[g]) / 330) : 0;
          return <rect key={g} x={L.x[g]} y={FLOOR - 370 * a} width={L.w + (g === n - 1 && n === 3 ? 40 * go : 0)} height={400 * a + 16} rx="36" fill={interpolateColors(l, [0, 1], [c.card, c.cardLit])} opacity={a} />;
        })}
        <rect x="0" y={FLOOR} width="1920" height="300" fill={c.main} />
        {figs.map(({ i, x, y, ground, el }) => <g key={i} transform={`translate(${x} ${y}) scale(${E})`}><clipPath id={`g${T.start}-${i}`}><rect x="-400" y="-400" width="800" height={400 + (ground - y) / E} /></clipPath><g clipPath={`url(#g${T.start}-${i})`}>{el}</g></g>)}
        <rect x="0" y={FLOOR} width="1920" height="16" fill={c.mainUp} />
        {(T.cut < 0 || t > T.cut + CUT) && t < leave && bot(b, { lx: t < at[0] ? -0.7 : 0, ly: 0.8 })}
        {s.groups.map((G, g) => { const a = inn(t, at[g] + 0.05, 0.4); return <g key={g} opacity={a} transform={`translate(0 ${20 * (1 - a)})`}><SvgText x={cx[g]} y={984} text={G.label} w={L.w - 40} size={64} color={c.onMain} /></g>; })}
      </Full>
      <Header props={props} color={c.ink} dot={c.mainOnPale} />
      {s.titles.map((x, i) => <Title key={i} t={t} text={x} from={i ? T.at[`t${i + 1}`] : T.cut < 0 ? -9 : passes(T.cut, 400)} from2={i === s.titles.length - 1 && i > 0 && T.at.help !== undefined ? T.at.help - 0.15 : i ? T.at[`t${i + 1}`] + 0.3 : undefined} until={until(i)} y={146} w={1400} size={100} c1={c.ink} c2={c.mainOnPale} />)}
    </AbsoluteFill>
  );
};
