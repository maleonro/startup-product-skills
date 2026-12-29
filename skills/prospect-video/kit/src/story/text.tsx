// Text that always fits: it is measured with the real font, wrapped, and made smaller only when it has to be.
import React, { useEffect, useState } from 'react';
import { continueRender, delayRender, staticFile } from 'remotion';
import { FONTS } from './theme';
import { back, inn } from './motion';

export const FAMILY = 'StoryFont';
let ready = false;
export const useFont = (name: string | undefined, custom: string | null) => {
  const [ok, set] = useState(ready);
  const [handle] = useState(() => (ready ? null : delayRender('Loading the font')));
  useEffect(() => {
    if (handle === null) return;
    const files = custom ? [{ file: custom, weight: '100 900' }] : (FONTS[name ?? 'Poppins'] ?? FONTS.Poppins).map((f) => ({ ...f, file: `fonts/${f.file}` }));
    Promise.all(files.map((f) => new FontFace(FAMILY, `url(${staticFile(f.file)})`, { weight: f.weight }).load().then((x) => document.fonts.add(x)))).then(() => {
      ready = true;
      set(true);
      continueRender(handle);
    });
  }, [handle, name, custom]);
  return ok;
};

let ctx: CanvasRenderingContext2D | null = null;
const tight = (size: number) => (size > 90 ? -0.035 : -0.02);
export const width = (s: string, size: number, weight = 700) => {
  ctx ??= document.createElement('canvas').getContext('2d')!;
  ctx.font = `${weight} 100px ${FAMILY}`;
  return (ctx.measureText(s).width / 100 + s.length * tight(size)) * size;
};
/** Lines and size for a text. `|` in the text forces a line break. Never more than `max` lines. */
export const fit = (text: string, w: number, size: number, o: { max?: number; weight?: number; min?: number } = {}) => {
  const { max = 2, weight = 700, min = 24 } = o;
  const forced = text.split('|').map((x) => x.trim());
  for (let s = size; ; s -= 2) {
    let lines: string[] = [];
    if (forced.length > 1) lines = forced;
    else {
      // The most even break: no single word alone on the last line when it can be avoided.
      const words = text.split(' ');
      const wrap = (lim: number) => words.reduce<string[]>((a, x) => {
        const y = a.length ? `${a[a.length - 1]} ${x}` : x;
        if (a.length && width(y, s, weight) <= lim) a[a.length - 1] = y;
        else a.push(x);
        return a;
      }, []);
      lines = wrap(w);
      if (lines.length > 1 && lines.length <= max) for (let lim = w; lim > w * 0.4; lim -= 20) {
        const l = wrap(lim);
        if (l.length > lines.length) break;
        lines = l;
      }
    }
    if ((lines.length <= max && lines.every((l) => width(l, s, weight) <= w)) || s <= min) return { lines, size: s };
  }
};
export const widest = (f: { lines: string[]; size: number }, weight = 700) => Math.max(...f.lines.map((l) => width(l, f.size, weight)));

export const type = (size: number, color: string, weight = 700, lh = 1.12): React.CSSProperties => ({ fontSize: size, fontWeight: weight, color, lineHeight: lh, letterSpacing: `${tight(size)}em`, whiteSpace: 'nowrap' });
export const at = (x: number, y: number): React.CSSProperties => ({ position: 'absolute', left: x, top: y });

/** A title of one or two lines: the first in ink, the second in the brand colour. It steps aside at `until`. */
export const Title: React.FC<{ t: number; text: string; from: number; from2?: number; until?: number; x?: number; y: number; w: number; size: number; c1: string; c2: string }> = ({ t, text, from, from2, until = 999, x = 110, y, w, size, c1, c2 }) => {
  const o = 1 - inn(t, until, 0.22);
  if (o <= 0 || t < from) return null;
  const f = fit(text, w, size);
  return (
    <div style={{ ...at(x, y), ...type(f.size, c1), opacity: o }}>
      {f.lines.map((s, i) => {
        const a = inn(t, i ? (from2 ?? from + 0.12) : from, 0.45);
        return <div key={i} data-text="title" style={{ color: i ? c2 : c1, opacity: a, transform: `translateY(${(1 - a) * 28}px)`, width: 'fit-content' }}>{s}</div>;
      })}
    </div>
  );
};

/** Text inside a drawing. */
export const SvgText: React.FC<{ x?: number; y: number; text: string; w: number; size: number; color: string; weight?: number; max?: number; lh?: number; mid?: boolean; quiet?: boolean }> = ({ x = 0, y, text, w, size, color, weight = 700, max = 2, lh = 1.05, mid, quiet }) => {
  const f = fit(text, w, size, { max, weight, min: 14 });
  const y0 = mid ? y - ((f.lines.length - 1) * f.size * lh) / 2 : y;
  return (
    <text data-text={quiet ? undefined : 'label'} x={x} y={y0} textAnchor="middle" fontFamily={FAMILY} fontWeight={weight} fontSize={f.size} letterSpacing={tight(f.size) * f.size} fill={color}>
      {f.lines.map((l, i) => <tspan key={i} x={x} dy={i ? f.size * lh : 0}>{l}</tspan>)}
    </text>
  );
};

export const BUBBLE = { padX: 46, padY: 28, lh: 1.18 };
export const bubbleBox = (text: string, w: number, size: number) => {
  const f = fit(text, w, size, { weight: 600, max: 2 });
  return { ...f, w: widest(f, 600) + BUBBLE.padX * 2, h: f.lines.length * f.size * BUBBLE.lh + BUBBLE.padY * 2 };
};
/** Speech bubble. `tail` 'down' points at `tailX`; 'right' points at the person. `mark` underlines a phrase. */
export const Bubble: React.FC<{ t: number; from: number; until: number; x?: number; right?: number; y: number; text: string; w: number; size?: number; bg: string; ink: string; tail: 'down' | 'right'; tailX?: number; mark?: { text: string; color: string; from: number } }> = ({ t, from, until, x, right, y, text, w, size = 66, bg, ink, tail, tailX = 150, mark }) => {
  if (t < from || t > until + 0.25) return null;
  const b = bubbleBox(text, w, size);
  const s = inn(t, from, 0.42, back);
  const o = 1 - inn(t, until, 0.2);
  const left = x ?? right! - b.w;
  const tx = Math.min(tailX, b.w - 80);
  const under = mark ? inn(t, mark.from, 0.7) : 0;
  return (
    <div data-solid="" style={{ ...at(left, y), ...type(b.size, ink, 600, BUBBLE.lh), padding: `${BUBBLE.padY}px ${BUBBLE.padX}px`, borderRadius: 44, background: bg, opacity: Math.min(1, s * 2) * o, transform: `translateY(${(1 - o) * -20}px) scale(${0.6 + 0.4 * s})`, transformOrigin: tail === 'down' ? `${tx}px 100%` : '100% 70%', boxShadow: '0 16px 40px rgba(13,10,26,.14)' }}>
      {b.lines.map((l, i) => {
        const p = mark ? l.toLowerCase().indexOf(mark.text.toLowerCase()) : -1;
        return (
          <div key={i} data-text="bubble" style={{ width: 'fit-content' }}>
            {p < 0 ? l : <>{l.slice(0, p)}<span style={{ background: `linear-gradient(${mark!.color},${mark!.color}) no-repeat 0 92% / ${under * 100}% 38%` }}>{l.slice(p, p + mark!.text.length)}</span>{l.slice(p + mark!.text.length)}</>}
          </div>
        );
      })}
      <svg width="70" height="60" style={{ position: 'absolute', overflow: 'visible', ...(tail === 'down' ? { left: tx - 35, top: 'calc(100% - 3px)' } : { left: 'calc(100% - 3px)', top: '46%' }) }}>
        <path d={tail === 'down' ? 'M4 0 H62 Q42 18 20 52 Q16 24 4 0 Z' : 'M0 2 Q22 14 54 14 Q30 30 0 52 Z'} fill={bg} />
      </svg>
    </div>
  );
};
