// What the one who decides sees: one row per team, what is hard for each one and what to do about it. It is a drawing of
// a board on a wall, on purpose: a made-up screen of your product would be a false picture of it.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { BoardScene, TalkScene } from './types';
import type { SceneProps } from './ctx';
import { back, bell, blink, inn, k, passes, route, talking, type Pos, type Stop } from './motion';
import { Person, REST } from './people';
import { at as put, fit, SvgText, Title, type } from './text';
import { Full } from './cuts';
import { CUT } from './cues.mjs';

const X = 100, W = 1310, Y = 306, HEAD = 88, FLOOR = 962;
const COST = { x: 486, w: 400 }, DO = { x: 916, w: 366 };
const rowH = (n: number) => (n > 2 ? 172 : 230);
const SIT = { x: X + W - 120, y: Y, r: 72 }, TELL = { x: 1480, y: FLOOR + 8, r: 84 };
const BOSS = { x: 1700, y: 556 };
export const enter = () => ({ ...SIT, h: 60 });
const stops = (s: BoardScene, T: SceneProps['T']): Stop[] => {
  const o: Stop[] = [{ a: 0, ...SIT }];
  for (let x = Math.max(T.cut, 0) + CUT + 0.5; x < T.at.first - 0.7; x += 0.92) o.push({ a: x, d: 0.3, ...SIT, h: 34 });
  o.push({ a: T.at.first, d: 0.55, ...TELL, h: 190 });
  for (let x = T.at.first + 1.4; x < T.end + 0.8; x += 0.92) o.push({ a: x, d: 0.3, ...TELL, h: 28 });
  return o;
};
export const where = (s: BoardScene, T: SceneProps['T'], t: number): Pos => route(t, stops(s, T));

export const Board: React.FC<SceneProps<BoardScene>> = ({ t, s, T, leave, c, props, bot }) => {
  const a = T.at, n = s.rows.length, H = rowH(n), b = where(s, T, t), people = props.video.people, top = (s.first ?? 1) - 1;
  // The people of the scene before keep their skin and hair here.
  const areas = props.video.scenes.flatMap((x) => (x.type === 'talk' ? (x as TalkScene).areas ?? [] : []));
  const rise = 620 * (1 - inn(t, T.cut < 0 ? -9 : passes(T.cut, BOSS.x) + 0.06, 0.5, back)), drop = T.cut < 0 ? 1 : inn(t, passes(T.cut, 700) - 0.1, 0.5, back);
  const told = inn(t, a.first + 0.5, 0.4);
  // One size per column: no row looks more important because its text is short.
  const one = (texts: string[], w: number, size: number, max: number) => Math.min(...texts.map((x) => fit(x, w, size, { max, weight: 600, min: 30 }).size));
  const costSize = one(s.rows.map((r) => r.cost), COST.w, 50, 2), doSize = one(s.rows.map((r) => r.do), DO.w - 56, 46, 2), nameSize = one(s.rows.map((r) => r.label), 268, 54, 1);
  return (
    <AbsoluteFill style={{ background: c.soft }}>
      <div style={{ ...put(X, Y), width: W, height: HEAD + n * H + 16, borderRadius: 34, background: c.white, transform: `translateY(${(1 - drop) * -60}px)`, boxShadow: '0 18px 44px rgba(13,10,26,.16)' }}>
        {s.heads.map((h, i) => <div key={i} data-text="board" style={{ ...put(i ? DO.x + 28 : COST.x, 26), ...type(one(s.heads, 380, 44, 1), c.ink, 600), opacity: i ? inn(t, a.first, 0.3) : inn(t, a.b1, 0.3) }}>{h}</div>)}
        {s.rows.map((r, i) => {
          const y = HEAD + i * H, e = inn(t, a[`b${i + 1}`], 0.4, back), hot = i === top ? inn(t, a.first, 0.4, back) : 0;
          const go = inn(t, a.first + 0.15 + (i === top ? 0 : 0.35 + 0.22 * (i > top ? i - 1 : i)), 0.4, back);
          const j = areas.findIndex((q) => q.who === r.who), cost = fit(r.cost, COST.w, costSize, { max: 2, weight: 600, min: 30 }), act = fit(r.do, DO.w - 56, doSize, { max: 2, weight: 600, min: 30 });
          const nod = bell((t - a[`b${i + 1}`] - 0.35) / 0.3), wave = i === top ? bell(((t - a.first - 1.2) % 1.8) / 0.4) * (t > a.first + 1 ? 1 : 0) : 0;
          return (
            <div key={i} style={{ ...put(14, y), width: W - 28, height: H - 6, borderRadius: 26, background: hot > 0 ? c.pale : 'transparent', boxShadow: hot > 0 ? `inset 0 0 0 ${8 * Math.min(1, hot)}px ${c.accentOnWhite}` : `inset 0 3px 0 ${c.grey}`, opacity: Math.min(1, e * 2), transform: `translateX(${(1 - e) * -50}px)` }}>
              <svg width="150" height={H - 14} viewBox={`0 0 150 ${H - 14}`} style={{ position: 'absolute', left: 14, top: 0 }}>
                <clipPath id={`row${i}`}><rect x="4" y="14" width="142" height={H - 34} rx="30" /></clipPath><rect x="4" y="14" width="142" height={H - 34} rx="30" fill={c.cardLit} />
                <g clipPath={`url(#row${i})`}><g transform={`translate(75 ${H - 92 - 10 * nod - 12 * wave}) scale(.33)`}><Person look={people[r.who]} tone={[1, 4, 0][j < 0 ? i : j]} seed={(j < 0 ? i : j) + 1} c={c} tall={700} small {...REST} blink={blink(t, i * 0.9)} mouth={told > 0.5 || t < a[`b${i + 1}`] ? 'smile' : 'flat'} tilt={3 * Math.sin(t * 1.6 + i)} /></g></g>
              </svg>
              <div data-text={e > 0.95 ? 'board' : undefined} style={{ ...put(180, 0), height: H - 6, display: 'flex', alignItems: 'center', ...type(nameSize, c.ink, 700) }}><span>{r.label}</span></div>
              <div style={{ ...put(COST.x - 14, 0), height: H - 6, display: 'flex', flexDirection: 'column', justifyContent: 'center', ...type(cost.size, c.ink, 500, 1.12) }}>{cost.lines.map((l, q) => <div key={q} data-text={e > 0.95 ? 'board' : undefined} style={{ width: 'fit-content' }}>{l}</div>)}</div>
              {go > 0 && (
                <div style={{ ...put(DO.x - 14, (H - 6 - 124) / 2), width: DO.w, height: 124, borderRadius: 30, boxSizing: 'border-box', background: i === top ? c.main : c.white, border: i === top ? 'none' : `5px solid ${c.mute}`, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', ...type(act.size, i === top ? c.onMain : c.ink, 600, 1.1), opacity: Math.min(1, go * 2), transform: `scale(${0.6 + 0.4 * go + 0.04 * wave})` }}>{act.lines.map((l, q) => <div key={q} data-text={go > 0.95 ? 'board' : undefined} style={{ width: 'fit-content' }}>{l}</div>)}</div>
              )}
            </div>
          );
        })}
      </div>
      <Full>
        <g transform={`translate(${BOSS.x} ${BOSS.y + rise + 4 * Math.sin(t * 2.2)})`}><Person look={people[s.person]} tone={3} seed={4} c={c} {...REST} tall={900} blink={blink(t, 0.7)} lx={-1} ly={t < a.first ? (t < a.b2 ? -0.5 : 0.1) : 0.5} brow={Math.max(bell((t - a.first - 0.4) / 0.6), 0.5 * inn(t, a.b1, 0.4) * (1 - told))} mouth={told > 0.4 || t < a.b1 ? 'smile' : 'flat'} tilt={-3 + 5 * bell((t - a.first - 0.7) / 0.5) + 2 * Math.sin(t * 1.5)} left={[-190 + 50 * told, 372 - 120 * k(t, [a.first + 0.5, a.first + 0.9], [0, 1])]} /></g>
        <rect x="0" y={FLOOR} width="1920" height="200" fill={c.main} /><rect x="0" y={FLOOR} width="1920" height="20" fill={c.mainUp} />
        {s.name && <SvgText x={BOSS.x} y={1048} text={s.name} w={380} size={56} max={1} color={c.onMain} />}
        {t > T.cut + CUT && t < leave && bot(b, { lx: t < a.first ? -0.6 : 0.9, ly: t < a.first ? 0.8 : -0.6, talk: talking(t, a.first + 0.6, 1.2) })}
      </Full>
      {s.title && <Title t={t} text={s.title} from={T.cut < 0 ? -9 : Math.max(T.cut + 0.45, T.start - 0.1)} from2={T.cut < 0 ? -9 : Math.max(T.cut + 0.8, T.start + 0.4)} y={78} w={1080} size={92} c1={c.ink} c2={c.mainOnSoft} />}
    </AbsoluteFill>
  );
};
