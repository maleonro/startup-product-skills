// The sum: as many people (or boxes, or clocks: `unit`) on screen as units in the sum, so it can be counted. The number and the people move together,
// and when the sum splits, the people split too. The kit does the arithmetic (cues.mjs), never the JSON.
import React from 'react';
import { AbsoluteFill, interpolateColors } from 'remotion';
import type { MoneyScene, TalkScene } from './types';
import { roles, type SceneProps } from './ctx';
import { back, bell, blink, inn, io, k, out, passes, route, talking, type Pos, type Stop } from './motion';
import { mood, Person, REST } from './people';
import { IconArt } from './trades';
import { FAMILY, at as put, fit, Title, type, width } from './text';
import { Full } from './cuts';
import { CUT, moneyGrid, moneySum } from './cues.mjs';

const money0 = (s: MoneyScene, n: number, locale: string) => `${s.currency}${n.toLocaleString(locale, { useGrouping: 'always' } as unknown as Intl.NumberFormatOptions)}`;
export const bg = 'pale' as const;
const X0 = 80, X1 = 1840, Y0 = 392, AREA = 510, GAP = 152;
const SPOT = { x: 1690, y: 346, r: 98 };
export const enter = () => ({ ...SPOT, h: 70 });
const stops = (s: MoneyScene, T: SceneProps['T']): Stop[] => {
  const o: Stop[] = [{ a: 0, ...SPOT }];
  // Between one step and the next it keeps hopping: a crowd that only breathes looks frozen.
  const wait = (from: number, to: number, p: { x: number; y: number; r: number }) => { for (let x = from; x < to - 0.7; x += 0.92) o.push({ a: x, d: 0.3, ...p, h: 34 }); };
  wait(Math.max(T.cut, 0) + CUT + 0.4, T.at.split ?? T.at.after ?? T.end + 1.5, SPOT);
  if (s.split) o.push({ a: T.at.split - 0.08, d: 0.42, x: splitX(s) - GAP / 2, y: 906, r: 62, h: 40 }), wait(T.at.split + 1.1, T.at.after ?? T.end + 1.5, { x: splitX(s) - GAP / 2, y: 906, r: 62 });
  if (s.after) o.push({ a: T.at.after, d: 0.6, ...SPOT, h: 30 }), wait(T.at.after + 1.4, T.end + 1.5, SPOT);
  return o;
};
export const where = (s: MoneyScene, T: SceneProps['T'], t: number): Pos => route(t, stops(s, T));
/** Where the right-hand block starts once the crowd has split. */
const splitX = (s: MoneyScene) => {
  const g = moneyGrid(s)!;
  return X0 + ((X1 - X0 - GAP) / g.cols) * (g.cols - g.right) + GAP;
};

const Badge: React.FC<{ kind: MoneyScene['badge'] }> = ({ kind = 'spark' }) =>
  kind === 'clock' ? <path d="M0 -26 V0 L18 12" stroke="#fff" strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    : kind === 'coin' ? <path d="M15 -16 Q0 -28 -14 -17 Q-22 -4 0 0 Q24 6 14 18 Q0 28 -16 16 M0 -34 V34" stroke="#fff" strokeWidth="9" fill="none" strokeLinecap="round" />
      : <path d="M0 -30 L9 -9 L30 0 L9 9 L0 30 L-9 9 L-30 0 L-9 -9 Z" fill="#fff" />;

export const Money: React.FC<SceneProps<MoneyScene>> = ({ t, s, T, leave, c, props, bot }) => {
  const a = T.at, G = moneyGrid(s)!, sum = moneySum(s), b = where(s, T, t), looks = roles(props), locale = props.video.meta.locale;
  const NEVER = 1e6, won = s.split?.side === 'won';
  // The whole sum, step by step: what, how much each, how many times.
  const steps = [s.what, money0(s, s.each, locale), ...(s.times && s.times !== 1 ? [`${s.times.toLocaleString(locale)} ${s.timesUnit}`] : [])];
  const money = (n: number) => money0(s, Math.round(n), locale);
  const count = k(t, [a.count, a.count + 0.8], [0, 1]), climb = k(t, [a.total, a.total + 1.15], [0, 1]);
  const cut = (a.split ?? NEVER) + 0.32, half = a.half ?? NEVER, after = a.after ?? NEVER, doubt = a.doubt ?? NEVER;
  const gone = 1 - inn(t, after - 0.2, 0.22), go = k(t, [cut, cut + 0.75], [0, 1], io), fade = inn(t, cut + 0.55, 0.5, io);
  const cw = (X1 - X0) / G.cols, cw2 = (X1 - X0 - GAP) / G.cols, ch = AREA / G.rows;
  const E = s.unit && s.unit !== 'people' ? Math.min(cw / 440, ch / 420, 0.42) : Math.min(cw / 430, ch / 480, 0.42);
  const left = G.cols - G.right, rx = splitX(s);
  // Who moves: spread evenly over the crowd, so the split does not take "the ones on the right".
  const cells = React.useMemo(() => {
    const share = G.right / G.cols;
    const n = [0, 0];
    return Array.from({ length: G.n }, (_, i) => {
      const row = Math.floor(i / G.cols), col = i % G.cols, u = (col + row * 0.5 * (1 / Math.max(share, 0.01))) % G.cols;
      const mine = Math.floor((u + 1) * share + 1e-9) > Math.floor(u * share + 1e-9);
      return { i, row, col, mine };
    }).map((q, _, all) => {
      // Make the number exact row by row, then give each side its own places and the same skin tones.
      const rowMine = all.filter((x) => x.row === q.row && x.mine);
      const extra = rowMine.length - G.right;
      let mine = q.mine;
      if (extra > 0 && mine) mine = rowMine.indexOf(q) >= extra;
      if (extra < 0 && !mine) mine = all.filter((x) => x.row === q.row && !x.mine).indexOf(q) < -extra;
      return { ...q, mine };
    }).map((q, _, all) => {
      const place = all.filter((x) => x.row === q.row && x.mine === q.mine && x.col < q.col).length, rank = n[q.mine ? 1 : 0]++;
      return { ...q, place, tone: (rank * 2 + q.row) % 5, look: looks[rank % looks.length] };
    });
  }, [G.n, G.cols, G.right, looks]);
  const unit = s.unit && s.unit !== 'people' ? s.unit : null, trade = (props.video.scenes.find((x) => x.type === 'talk') as TalkScene | undefined)?.trade ?? 'image';
  const person = (q: (typeof cells)[number]) => {
    const { i, row, col, mine, place } = q;
    const on = k(count * G.cols - col, [0, 1.5], [0, 1], out), late = (Math.abs(col - (G.cols - 1) / 2) / G.cols) * 0.35;
    const m = s.split ? k(t, [cut + late, cut + 0.55 + late], [0, 1], io) : 0;
    const xa = X0 + cw * (col + 0.5), xb = (mine ? rx : X0) + cw2 * (place + 0.5), x = xa + (xb - xa) * m, ground = Y0 + ch * (row + 1) + 4;
    const born = inn(t, T.cut < 0 ? -9 : passes(T.cut, xa) + 0.04 + row * 0.03, 0.4, back);
    const g = mine ? m : 0, glad = mine && won ? inn(t, half, 0.4) : 0;
    const jump = 14 * bell(count * (G.cols + 3) - col - 1.5) + 30 * bell((climb * (G.cols + 4) - col - 2) / 2) + 18 * Math.sin(Math.PI * m) + (mine ? 24 * bell(((t - half) * 16 - place) / 2.5) + (t > half + 0.9 ? 26 * bell((((t - half - 0.9) % 1.7) * 12 - place - row) / 2) : 0) : 0);
    const { jump: hop, ...pose } = mood('happy', glad * 0.9, t, place + row);
    const ask = mine && !won && (place + row) % 2 === 0 ? inn(t, doubt - 0.1 + place * 0.055 + row * 0.03, 0.35, back) : 0;
    return (
      <g key={i} transform={`translate(${x} ${ground - 400 * E - jump - hop * E * glad + 50 * (1 - born) + 2 * Math.sin(t * 2.3 + i * 1.9)}) scale(${E * (0.85 + 0.15 * born)})`} opacity={Math.min(1, born * 2)}>
        <clipPath id={`m${i}`}><rect x="-400" y="-400" width="800" height="800" /></clipPath>
        {unit ? <g><g transform="translate(0 236) scale(2.7)"><IconArt icon={unit} trade={trade} c={c} t={0} image={props.assets.object} /></g></g> : <g clipPath={`url(#m${i})`}><Person look={{ ...q.look, apron: q.look.apron ? true : undefined }} small tone={q.tone} seed={i} c={c} {...REST} {...(glad ? pose : {})} blink={blink(t, i * 0.37)} mouth={g > 0.6 && !won ? 'flat' : 'smile'} ly={0.1 + (won ? 0 : 0.8 * g)} tilt={g * 5 * Math.sin(t * 1.6 + i)} /></g>}
        {s.badge !== 'none' && !(unit && !s.badge) && <g opacity={on * (1 - inn(t, doubt + place * 0.05, 0.2))} transform={`translate(118 300) scale(${0.6 + 0.4 * on})`}><rect x="-52" y="-52" width="104" height="104" rx="26" fill={interpolateColors(won ? 0 : g, [0, 1], [c.accentOnWhite, c.mute])} stroke={c.white} strokeWidth="12" /><Badge kind={s.badge} /></g>}
        {ask > 0 && <g transform={`translate(110 ${-196 + 6 * Math.sin(t * 3 + i)}) scale(${0.5 + 0.9 * ask})`} opacity={Math.min(1, ask * 2)}><circle r="92" fill={c.main} /><path d="M-60 60 L-92 130 L-10 88 Z" fill={c.main} /><text y="44" textAnchor="middle" fontFamily={FAMILY} fontWeight="700" fontSize="130" fill={c.onMain}>?</text></g>}
      </g>
    );
  };
  const two = s.split ? inn(t, cut, 0.25) : 0;
  const sizeBig = Math.min(176, (1390 / (width(money(sum.total), 176) + 26 + Math.max(width(s.label, 62), width(s.per, 62)))) * 176);
  // The number that matters is big and over its own people; the rest is small and fades.
  const tag = (size: number) => Math.max(46, size * 0.4); // the name next to a number, never smaller than a phone can show
  const wide = (n: number, size: number, l?: string) => width(money(n), size) + size * 0.14 + Math.max(width(s.per, tag(size)), l ? width(l, tag(size)) : 0);
  const big = Math.min(128, (980 / wide(sum.part, 128, s.split?.part)) * 128), partX = Math.min(rx, 1860 - wide(sum.part, big, s.split?.part));
  /** A number with its name next to it: what it is, and per how long. Never a number alone. */
  const named = (n: number, size: number, l: string | undefined, f: number) => <>{money(n)}<span style={{ display: 'inline-block', verticalAlign: 'baseline', marginLeft: size * 0.14, fontSize: size * f, lineHeight: 1.08, letterSpacing: '-0.02em', color: c.ink }}>{l && <>{l}<br /></>}{s.per}</span></>;
  const figure = (x: number, y: number, size: number, n: number, l: string | undefined, color: string, o: number, z = 0) => <div style={{ ...put(x, y), ...type(size, color, 700, 1.1), opacity: o, transform: `scale(${1 + 0.05 * z})`, transformOrigin: '100% 100%' }}><span data-text={o > 0.9 ? 'money' : undefined}>{named(n, size, l, tag(size) / size)}</span></div>;
  // The rest goes in two lines, the number and what it is: next to a long number there is no room for both.
  const room = partX - 180, restText = `${s.split?.rest ?? ''} ${s.per}`.trim(), restSize = Math.min(46, (room / width(restText, 46)) * 46);
  const small = Math.min(84, (room / width(money(sum.rest), 84)) * 84), restShown = small >= 46 && restSize >= 38;
  const sf = Math.min(66, (1390 / width(steps.join('  ×  '), 66, 600)) * 66);
  const figureIn = s.what.match(/^\D*?([\d.,]+)/)?.[1];
  const shown = figureIn && count < 1 ? s.what.replace(figureIn, Math.max(2, Math.round(s.count * count)).toLocaleString(locale)) : s.what;
  return (
    <AbsoluteFill style={{ background: c.pale }}>
      <Full>
        {s.split && <rect x={rx - 24 + 60 * (1 - go)} y={Y0 - 16} width={X1 - rx + 48 - 60 * (1 - go)} height={AREA + 40} rx="40" fill={c.cardLit} opacity={fade} />}
        {cells.filter((q) => !q.mine).map(person)}
        {s.split && <rect x="40" y={Y0 - 40} width={rx - GAP + 6} height={AREA + 80} fill={c.pale} opacity={0.72 * fade} />}
        {cells.filter((q) => q.mine).map(person)}
        {t > T.cut + CUT && t < leave && bot(b, { lx: t < (a.split ?? NEVER) ? -0.7 : t < after ? 0.9 : -0.6, ly: t < (a.split ?? NEVER) ? 0.4 : t < after ? -0.5 : 0.9, talk: talking(t, after + 0.4, 0.9) })}
      </Full>
      <div style={{ opacity: gone }}>
        <div style={{ ...put(110, 78), ...type(sf, c.ink, 600), fontVariantNumeric: 'tabular-nums', opacity: 1 - inn(t, a.split ?? NEVER, 0.2) }}>
          {steps.map((x, i) => { const v = inn(t, i ? Math.max(a.count + 0.5, a.total - 0.75) + (i - 1) * 0.35 : a.count, 0.35, back); return <span key={i} data-text={v > 0.98 && (i || shown === s.what) && t < (a.split ?? NEVER) ? 'steps' : undefined} style={{ display: 'inline-block', opacity: Math.min(1, v), transform: `translateY(${(1 - v) * 20}px)`, whiteSpace: 'pre' }}>{i ? '  ×  ' : ''}{i ? x : shown}</span>; })}
        </div>
        {s.split && <div data-text="money" style={{ ...put(110, 74), ...type(fit(s.split.label, 1500, 70, { max: 1, weight: 600 }).size, c.ink, 600), opacity: inn(t, a.split + 0.2, 0.3) }}>{s.split.label}</div>}
        <div style={{ ...put(110, 158), ...type(sizeBig, c.mainOnPale, 700, 1.1), fontVariantNumeric: 'tabular-nums', opacity: inn(t, a.total, 0.2) * (1 - inn(t, cut - 0.08, 0.16)) }}><span data-text={climb === 1 ? 'money' : undefined}>{named(sum.total * climb, sizeBig, s.label, 0.35)}</span></div>
        {two > 0 && (
          <>
            {restShown && <div style={{ ...put(110, 308 - small), ...type(small, c.mute, 700, 1), opacity: two }}><span data-text={two > 0.9 ? 'money' : undefined}>{money(sum.rest)}</span><div data-text={two > 0.9 ? 'money' : undefined} style={{ ...type(restSize, c.ink, 600, 1.2), width: 'fit-content', marginTop: 4 }}>{restText}</div></div>}
            {figure(partX - 110 * (1 - go), 232, big, sum.part, s.split?.part, c.mainOnPale, inn(t, cut + 0.2, 0.25), inn(t, half, 0.4, back))}
          </>
        )}
      </div>
      {s.after && <Title t={t} text={s.after} from={after} from2={after + 0.25} y={80} w={1380} size={108} c1={c.ink} c2={c.mainOnPale} />}
      <div style={{ ...put(110, 922), opacity: inn(t, a.count, 0.4) }}>{s.source.map((l, i) => <div key={i} data-text="source" style={{ ...type(fit(l, 1700, 58, { max: 1, weight: 600 }).size, c.ink, 600, 1.2), width: 'fit-content' }}>{l}</div>)}</div>
    </AbsoluteFill>
  );
};
