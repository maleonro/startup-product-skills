// The close: one question the prospect can answer with a word. The groups of the start come back, so the question is seen
// before it is read. With videos/<slug>/bye.mp4, the person of the greeting appears again next to the call to action.
import React from 'react';
import { AbsoluteFill, interpolateColors } from 'remotion';
import type { AskScene, GroupsScene } from './types';
import { crowd, lookers, roles, type SceneProps } from './ctx';
import { bell, blink, inn, route, talking, type Pos, type Stop } from './motion';
import { mood, Person, REST } from './people';
import { at as put, fit, SvgText, type, width } from './text';
import { Full } from './cuts';
import { Header } from './Header';
import { Circle } from './Hello';
import { CUT } from './cues.mjs';

export const bg = 'main' as const;
const TOP = 472, BOTTOM = 824;
const options = (s: AskScene, p: SceneProps['props']) => s.options ?? (p.video.scenes.find((x) => x.type === 'groups') as GroupsScene | undefined)?.groups.map((g) => ({ label: g.label.replace('|', ' '), mood: g.mood, who: g.who })) ?? [];
const lay = (n: number) => { const w = Math.min(560, (1740 - 30 * (n - 1)) / n), x0 = 960 - (w * n + 30 * (n - 1)) / 2; return { w, x: Array.from({ length: n }, (_, i) => x0 + i * (w + 30)) }; };
export const enter = (s: AskScene, _T: SceneProps['T'], p: SceneProps['props']) => { const L = lay(options(s, p).length); return { x: L.x[0] + L.w / 2, y: TOP, r: 46, h: 60 }; };
const ctaW = (s: AskScene) => fit(s.cta, 1330, 70, { max: 1, weight: 600 });
const stops = (s: AskScene, T: SceneProps['T'], p: SceneProps['props']): Stop[] => {
  const o = options(s, p), L = lay(o.length), t0 = T.cut + CUT, gap = Math.max(0.42, (T.at.cta - 0.2 - t0) / (o.length + 0.6)), f = ctaW(s);
  const x = p.assets.bye ? 1780 : Math.min(1800, 110 + width(s.cta, f.size, 600) + 120);
  const out: Stop[] = [{ a: 0, x: L.x[0] + L.w / 2, y: TOP, r: 46 }];
  for (let i = 1; i < o.length; i++) out.push({ a: t0 + gap * i, d: 0.36, x: L.x[i] + L.w / 2, y: TOP, r: 46, h: 24 });
  // Down the right edge, never across a card's text.
  if (!p.assets.bye) out.push({ a: T.at.cta - 0.05, d: 0.32, x: 1856, y: TOP + 20, r: 50, h: 50 }, { a: T.at.cta + 0.3, d: 0.34, x: 1846, y: 1036, r: 60, h: 4 }, { a: T.at.cta + 0.7, d: 0.5, x, y: 1036, r: 62, roll: true }, { a: T.at.cta + 1.9, d: 0.3, x, y: 1036, r: 62, h: 20 }, { a: T.at.cta + 2.7, d: 0.3, x, y: 1036, r: 62, h: 20 });
  return out;
};
export const where = (s: AskScene, T: SceneProps['T'], t: number, p: SceneProps['props']): Pos => route(t, stops(s, T, p));

export const Ask: React.FC<SceneProps<AskScene>> = ({ t, s, T, c, props, bot }) => {
  const o = options(s, props), n = o.length, L = lay(n), b = where(s, T, t, props), cta = T.at.cta;
  const people = React.useMemo(() => {
    const own = lookers(props, options(s, props)), all = roles(props), base = crowd(3, all);
    return options(s, props).flatMap((_, g) => base.filter((x) => x.g === g % 3).map((x) => ({ ...x, g, look: own[g] ? own[g]![x.n % own[g]!.length] : x.look })));
  }, [s, props]);
  const a = inn(t, T.cut + 0.55, 0.45), ll = inn(t, cta, 0.45), bye = props.assets.bye;
  const turn = t < cta + 0.4 ? -1 : Math.floor((t - cta - 0.4) / 0.85) % n;
  const q = fit(s.question, bye ? 1400 : 1700, 96, { max: 2 }), f = ctaW(s);
  const three = L.w > 500, pillW = Math.min(460, L.w - 40);
  // Every option in the same size: the longest decides, so none looks like the answer we want.
  const pill = Math.min(...o.map((x) => fit(x.label, pillW - 50, 60, { max: 1, min: 26 }).size));
  return (
    <AbsoluteFill style={{ background: c.main }}>
      <div style={{ opacity: a }}><Header props={props} color={c.onMain} dot={c.dotOnMain} plate /></div>
      <div style={{ ...put(110, q.lines.length > 1 ? 138 : 190), ...type(q.size, c.onMain, 700, 1.1), opacity: a, transform: `translateY(${(1 - a) * 36}px)` }}>{q.lines.map((l, i) => <div key={i} data-text="question" style={{ width: 'fit-content' }}>{l}</div>)}</div>
      <Full>
        {o.map((opt, g) => {
          const e = inn(t, T.cut + 0.5 + g * 0.14, 0.5), cx = L.x[g] + L.w / 2;
          const l = t < cta ? bell((b.x - cx) / 420) : turn === g ? bell((((t - cta - 0.4) % 0.85) - 0.42) / 0.5) : 0;
          const show = three ? [0, 1, 2] : [0, 1], step = three ? 170 : 150, id = `a${g}`;
          return (
            <g key={g} opacity={e} transform={`translate(0 ${70 * (1 - e)})`}>
              <rect x={L.x[g]} y={TOP} width={L.w} height={BOTTOM - TOP} rx="40" fill={interpolateColors(l, [0, 1], [c.mainCard, c.mainCardLit])} />
              <clipPath id={id}><rect x={L.x[g]} y={TOP - 60} width={L.w} height={BOTTOM - TOP + 60} rx="40" /></clipPath>
              <g clipPath={`url(#${id})`}>
                {people.filter((x) => x.g === g && show.includes(x.n)).sort((p, r) => (p.n === 1 ? 1 : 0) - (r.n === 1 ? 1 : 0)).map((x) => {
                  const { jump, ...pose } = mood(opt.mood, l, t, x.n);
                  return <g key={x.n} transform={`translate(${cx + (x.n - (show.length - 1) / 2) * step} ${BOTTOM - 212 + (x.n === 1 ? 14 : 0) - jump + 2.5 * Math.sin(t * 2.3 + x.seed)}) scale(.53)`}><Person look={x.look} tone={[0, 2, 4][(x.n + g) % 3]} seed={x.seed} c={c} tall={600} {...REST} {...pose} blink={blink(t, x.seed * 0.73)} /></g>;
                })}
              </g>
              <g transform={`translate(${cx} ${BOTTOM - 6 - 8 * l})`}><rect x={-pillW / 2} y="-50" width={pillW} height="104" rx="52" fill={c.white} /><SvgText y={22} text={opt.label} w={pillW} size={pill} max={1} color={c.ink} /></g>
            </g>
          );
        })}
        {t > T.cut + CUT && !(bye && t > cta + 0.1) && bot(b, { ring: true, lx: t > cta ? -0.8 : 0, ly: t > cta ? 0 : 0.9, talk: talking(t, cta + 0.6, 1.4) })}
      </Full>
      {bye && t > cta && <Circle src={bye} at={cta} t={t} x={1700} y={262} size={290} ring={c.white} muted loop />}
      <div data-text="cta" style={{ ...put(110, 926), ...type(f.size, c.onMain, 600), opacity: ll, transform: `translateY(${(1 - ll) * 20}px)` }}>{s.cta}</div>
    </AbsoluteFill>
  );
};
