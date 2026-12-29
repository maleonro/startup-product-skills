// How one scene becomes the next. The three cross the screen left to right with the same timing, so anything can wait for
// the exact moment its column is uncovered (see `passes`). They have to mean something: a roller for paint, a truck for
// deliveries. When nothing of the trade crosses a screen, use the sweep.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CUT, cutX } from './cues.mjs';
import type { Cut } from './types';
import type { Palette } from './theme';

export const Full: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', overflow: 'visible' }}>{children}</svg>;

const Roller: React.FC<{ x: number; t: number; color: string; shade: string; c: Palette }> = ({ x, t, color, shade, c }) => {
  const hx = x - 80;
  const edge = Array.from({ length: 28 }, (_, i) => `${hx - 26 - 24 * Math.abs(Math.sin(i * 2.3))} ${i * 40}`);
  return (
    <g>
      <path d={`M${hx - 60} -10 L${edge.join(' L')} L${hx - 60} 1090 Z`} fill={color} />
      <path d={`M${hx} -30 H${x + 70} V540 H${x + 190}`} stroke={c.ink} strokeWidth="22" fill="none" strokeLinejoin="round" />
      <rect x={x + 170} y="500" width="420" height="80" rx="40" fill={c.ink} />
      <rect x={x - 170} y="-60" width="170" height="1200" rx="40" fill={shade} />
      {[0, 1, 2, 3, 4].map((i) => { const f = (i / 5 + t * 1.6) % 1; return <rect key={i} x={x - 162 + 154 * f} y="-40" width={5 + 6 * Math.sin(Math.PI * f)} height="1160" rx="4" fill={color} opacity={0.55} />; })}
    </g>
  );
};
const Sweep: React.FC<{ x: number; shade: string; c: Palette }> = ({ x, shade, c }) => (
  <g>
    <path d={`M${x - 230} -20 H${x - 60} Q${x + 60} 540 ${x - 60} 1100 H${x - 230} Q${x - 110} 540 ${x - 230} -20 Z`} fill={c.main} />
    <path d={`M${x - 230} -20 H${x - 172} Q${x - 52} 540 ${x - 172} 1100 H${x - 230} Q${x - 110} 540 ${x - 230} -20 Z`} fill={shade} />
  </g>
);
const Truck: React.FC<{ x: number; t: number; c: Palette }> = ({ x, t, c }) => {
  const y = 4 * Math.sin(t * 40);
  const wheel = (cx: number) => <g transform={`translate(${cx} 985) rotate(${t * 700})`}><circle r="82" fill={c.ink} /><circle r="36" fill={c.grey} />{[0, 60, 120].map((r) => <rect key={r} x="-6" y="-34" width="12" height="68" fill={c.mute} transform={`rotate(${r})`} />)}</g>;
  return (
    <g>
      <g transform={`translate(0 ${y})`}>
        <rect x={x - 300} y="-60" width="370" height="1020" rx="26" fill={c.main} /><rect x={x - 300} y="640" width="370" height="60" fill={c.mainUp} />
        <path d={`M${x + 86} 960 V430 Q${x + 86} 400 ${x + 116} 400 H${x + 290} Q${x + 330} 400 ${x + 346} 440 L${x + 400} 640 Q${x + 470} 660 ${x + 470} 720 V960 Z`} fill={c.uniformUp} />
        <path d={`M${x + 150} 470 H${x + 276} Q${x + 290} 470 ${x + 296} 486 L${x + 336} 640 H${x + 150} Z`} fill={c.white} />
      </g>
      {wheel(x - 120)}{wheel(x + 300)}
    </g>
  );
};

/** Draws the next scene over the previous one. */
export const Transition: React.FC<{ t: number; at: number; kind: Cut; color: string; shade: string; c: Palette; children: React.ReactNode }> = ({ t, at, kind, color, shade, c, children }) => {
  if (t < at) return null;
  const x = cutX(t - at);
  const done = t > at + CUT;
  const hide = Math.max(0, 1920 - (x - (kind === 'sweep' ? 150 : 85)));
  // The sweep's edge is curved: the new scene is clipped with the same curve.
  const clip = done ? undefined : kind === 'sweep' ? `path('M-50 -20 H${x - 200} Q${x - 80} 540 ${x - 200} 1100 H-50 Z')` : `inset(0 ${hide}px 0 0)`;
  return (
    <>
      <AbsoluteFill style={{ clipPath: clip }}>{children}</AbsoluteFill>
      {!done && <Full>{kind === 'truck' ? <Truck x={x} t={t} c={c} /> : kind === 'sweep' ? <Sweep x={x} shade={shade} c={c} /> : <Roller x={x} t={t} color={color} shade={shade} c={c} />}</Full>}
    </>
  );
};
