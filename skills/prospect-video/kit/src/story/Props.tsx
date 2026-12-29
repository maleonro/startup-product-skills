// Things that happen the same way at the counter and on the phone: the wrong answer that falls and is kicked away, and
// the rule that is ticked with a pencil.
import React from 'react';
import type { TalkScene } from './types';
import type { Palette } from './theme';
import { back, inn, io, k, lin, out } from './motion';
import { at as put, fit, SvgText, type } from './text';
import { Full } from './cuts';

const STEP = 0.4;
const never = (x: number | undefined) => x ?? 1e6;
/** When the last item is ticked. */
export const ticked = (rule: TalkScene['rule'], check: number | undefined) => never(check) - 0.2 + (rule?.items.length ?? 0) * STEP;

export const RuleCard: React.FC<{ t: number; rule?: TalkScene['rule']; at: Record<string, number>; x: number; w: number; floor: number; c: Palette; from?: [number, number] }> = ({ t, rule, at: a, x, w, floor, c, from = [-760, -247] }) => {
  const card = rule ? inn(t, never(a.rule), 0.5, back) : 0;
  if (!rule || card <= 0) return null;
  const items = rule.items, mark = never(a.check) - 0.2, end = ticked(rule, a.check), on = (m: string) => never(a[m]);
  const H = 156 + items.length * 118 + (rule.foot ? 118 : 24), top = floor - H;
  const tick = (i: number) => k(t, [mark + i * STEP, mark + i * STEP + 0.26], [0, 1]);
  const foot = inn(t, end - 0.05, 0.3), pencil = inn(t, mark - 0.35, 0.35), pencilOut = inn(t, end + 0.06, 0.3, io);
  const now = Math.max(0, Math.min(items.length - 1, Math.floor((t - mark) / STEP + 0.12))), tv = tick(now), ok = items[now]?.ok;
  // All the items in one size: the longest one decides.
  const itemSize = Math.min(56, ...items.map((it) => { const f = fit(it.text, w - 174, 56, { max: 2, weight: 600, min: 30 }); return f.lines.length > 1 && f.size > 44 ? Math.max(44, fit(it.text, w - 174, 56, { max: 1, weight: 600, min: 30 }).size) : f.size; }));
  const box = { x: x + 44, y: top + 60 + (now + 1) * 118 - 6 };
  const tip: [number, number] = ok ? [box.x + k(tv, [0, 0.35, 1], [21, 32, 52], lin), box.y + k(tv, [0, 0.35, 1], [37, 48, 26], lin)] : [box.x + k(tv, [0, 0.45, 0.55, 1], [25, 47, 47, 25], lin), box.y + k(tv, [0, 0.45, 0.55, 1], [25, 47, 25, 47], lin)];
  const away = 1 - pencil + pencilOut;
  return (
    <>
      <div data-solid="" style={{ ...put(x, top), width: w, height: H, borderRadius: 30, background: c.white, transformOrigin: '50% 100%', transform: `translateY(${(1 - card) * -240}px) scale(${0.6 + 0.4 * card})`, opacity: Math.min(1, card * 3), boxShadow: '0 18px 44px rgba(13,10,26,.2)' }}>
        <div data-text="rule" style={{ ...put(44, 36), ...type(fit(rule.title, w - 88, 80, { max: 1 }).size, c.mainOnWhite) }}>{rule.title}</div>
        {items.map((it, i) => {
          const q = inn(t, on('rule') + 0.65 + i * 0.3, 0.35, back), g = tick(i), ring = k(t, [on('quote') + i * 0.35, on('quote') + 0.7 + i * 0.35], [0, 1], out);
          const small = fit(it.text, w - 174, itemSize, { max: 2, weight: 600, min: 30 });
          return (
            <div key={i} style={{ ...put(44, 60 + (i + 1) * 118 - 6), height: 72, ...type(small.size, c.ink, 600, 1.08), display: 'flex', alignItems: 'center', gap: 24, opacity: Math.min(1, q * 2), transform: `translateX(${(1 - q) * -20}px)` }}>
              <svg width="72" height="72" viewBox="0 0 72 72" style={{ overflow: 'visible', flex: 'none' }}>
                {ring > 0 && ring < 1 && <circle cx="36" cy="36" r={34 + 30 * ring} fill="none" stroke={c.main} strokeWidth={10 * (1 - ring)} />}
                <circle cx="36" cy="36" r="33" fill={g > 0 ? (it.ok ? c.mainOnWhite : c.ink) : c.white} stroke={g > 0 ? 'none' : c.mute} strokeWidth="6" strokeDasharray="13 10" transform={`rotate(${t * 40} 36 36)`} />
                <path d={it.ok ? 'M21 37 L32 48 L52 26' : 'M25 25 L47 47 M47 25 L25 47'} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - g} opacity={g > 0 ? 1 : 0} stroke={c.white} strokeWidth="8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>{small.lines.map((l, j) => <div key={j} data-text="rule" style={{ width: 'fit-content' }}>{l}</div>)}</div>
            </div>
          );
        })}
        {rule.foot && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 112, background: c.main, display: 'grid', placeItems: 'center', ...type(fit(rule.foot, w - 60, 60, { max: 1 }).size, c.onMain), borderRadius: '0 0 30px 30px', clipPath: `inset(${(1 - foot) * 100}% 0 0 0)` }}><span data-text={foot > 0.95 ? 'rule' : undefined}>{rule.foot}</span></div>}
      </div>
      {pencil > 0 && pencilOut < 1 && (
        <Full><g data-solid="" transform={`translate(${tip[0] + from[0] * away} ${tip[1] + from[1] * away}) rotate(108) scale(.7)`}><path d="M0 0 L-24 58 V330 Q-24 346 -8 346 H8 Q24 346 24 330 V58 Z" fill={c.uniformUp} stroke={c.white} strokeWidth="8" strokeLinejoin="round" /><path d="M0 0 L-24 58 H24 Z" fill="#ffe9d6" stroke={c.white} strokeWidth="6" strokeLinejoin="round" /><path d="M0 0 L-9 24 H9 Z" fill={c.ink} /><rect x="-24" y="292" width="48" height="54" rx="14" fill={c.ink} /></g></Full>
      )}
    </>
  );
};

/** Drawn inside an <svg>. `dir` 1: it leaves to the right, -1: to the left and low, so it does not cross a face. */
export const MythBox: React.FC<{ t: number; text?: string; as?: 'box' | 'book'; at: Record<string, number>; x: number; floor: number; c: Palette; hit: number; dir?: 1 | -1 }> = ({ t, text, as, at: a, x, floor, c, hit, dir = 1 }) => {
  const fall = k(t, [never(a.myth), never(a.myth) + 0.3], [0, 1], (u) => u * u), away = k(t, [never(a.kick), never(a.kick) + 0.72], [0, 1], lin), strike = inn(t, never(a.kick) - 0.3, 0.24);
  if (!text || fall <= 0 || away >= 1) return null;
  const book = as === 'book', arc = dir > 0 ? 330 : 90;
  return (
    <g data-solid="" transform={`translate(${x + dir * 330 * away} ${floor - 1000 * (1 - fall) - arc * Math.sin(Math.PI * Math.min(1, away * 1.25)) + 860 * away * away}) rotate(${hit * 0.4 + dir * 55 * away}) scale(${1 + 0.4 * away})`}>
      {book ? <><rect x="-190" y="-330" width="380" height="330" rx="18" fill={c.ink} /><rect x="-160" y="-330" width="26" height="330" fill={c.mainUp} /><path d="M190 -306 h26 v284 h-26 Z" fill={c.white} /></> : <><rect x="-204" y="-300" width="408" height="300" rx="18" fill={c.ink} /><rect x="-222" y="-330" width="444" height="74" rx="16" fill={c.dark} /><rect x="-222" y="-262" width="444" height="8" fill={c.mainUp} /></>}
      <SvgText quiet={away > 0 || fall < 1 || strike > 0} x={book ? 26 : 0} y={book ? -160 : -116} mid text={text} w={book ? 280 : 360} max={fit(text, book ? 280 : 360, 80, { max: 1 }).size >= 50 ? 1 : 2} size={80} color={c.white} />
      {strike > 0 && <path d={book ? 'M-118 -164 Q20 -218 172 -214' : 'M-168 -92 Q0 -150 168 -154'} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - strike} stroke={c.accentOnWhite} strokeWidth="20" fill="none" strokeLinecap="round" />}
    </g>
  );
};
/** How much the picture shakes when it lands. */
export const thud = (t: number, a: Record<string, number>) => (a.myth !== undefined && t > a.myth + 0.3 ? Math.exp(-(t - a.myth - 0.3) * 7) * Math.sin((t - a.myth - 0.3) * 50) * 9 : 0);
