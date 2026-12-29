// The mascot: your product, as somebody. One in the whole video. (0,0) is the point where it touches the floor.
// Shapes: block, ball, spark (all with a face), badge (your initial, no face) or image (videos/<slug>/mascot.png).
import React from 'react';
import { Img, staticFile } from 'remotion';
import type { StoryData } from './types';
import type { Palette } from './theme';
import type { Pos } from './motion';
import { FAMILY } from './text';

export type Face = { lx?: number; ly?: number; talk?: number; blink?: number };
type Kind = { shape: NonNullable<StoryData['mascot']>['shape']; image: string | null; initial: string };
const SPARK = 'M0 -56 Q10 -58 15 -44 L22 -24 L44 -28 Q60 -28 55 -13 L38 6 L52 27 Q58 42 42 43 L20 38 L9 52 Q0 60 -9 52 L-20 38 L-42 43 Q-58 42 -52 27 L-38 6 L-55 -13 Q-60 -28 -44 -28 L-22 -24 L-15 -44 Q-10 -58 0 -56 Z';

export const Mascot: React.FC<{ pos: Pos; c: Palette; kind: Kind; ring?: boolean; tilt?: number; id: string } & Face> = ({ pos: b, c, kind, ring, tilt = 0, id, lx = 0, ly = 0, talk = 0, blink = 1 }) => {
  const { shape } = kind;
  const eye = shape === 'spark' ? 11 : 15;
  const face = shape !== 'badge' && shape !== 'image' && (
    <g transform={`translate(${lx * 9} ${ly * 6 + (shape === 'spark' ? 4 : 0)})`}>
      <ellipse cx={-eye} cy="-5" rx="5" ry={7 * blink} fill={c.botInk} /><ellipse cx={eye} cy="-5" rx="5" ry={7 * blink} fill={c.botInk} />
      {talk > 0.05 ? <ellipse cx="0" cy="13" rx="8" ry={2 + 7 * talk} fill={c.botInk} /> : <path d={`M${-eye + 3} 9 Q0 20 ${eye - 3} 9`} stroke={c.botInk} strokeWidth="4.4" fill="none" strokeLinecap="round" />}
    </g>
  );
  return (
    <g data-solid="" transform={`translate(${b.x} ${b.y}) scale(${1 + 0.15 * b.sq} ${1 - 0.17 * b.sq}) translate(0 ${-b.r}) rotate(${b.rot + tilt}) scale(${b.r / 50})`}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0.35" y2="1"><stop offset="0" stopColor={c.botUp} /><stop offset=".5" stopColor={c.bot} /><stop offset="1" stopColor={c.botDown} /></linearGradient></defs>
      {shape === 'block' && (
        <>
          <path d={`M0 -48 Q${-3 * tilt - 4} -58 ${-6 - 3 * b.sq} -68`} stroke={c.botDown} strokeWidth="6" fill="none" strokeLinecap="round" /><circle cx={-6 - 3 * b.sq} cy="-72" r="9" fill={c.botUp} stroke={ring ? c.white : 'none'} strokeWidth="5" />
          <rect x="-50" y="-50" width="100" height="100" rx="27" fill={`url(#${id})`} stroke={ring ? c.white : 'none'} strokeWidth="7" />
          <rect x="-37" y="-32" width="74" height="60" rx="20" fill={c.white} opacity=".32" />
        </>
      )}
      {shape === 'ball' && <circle r="50" fill={`url(#${id})`} stroke={ring ? c.white : 'none'} strokeWidth="7" />}
      {shape === 'spark' && <path d={SPARK} fill={`url(#${id})`} stroke={ring ? c.white : 'none'} strokeWidth="7" strokeLinejoin="round" />}
      {shape === 'badge' && <><rect x="-50" y="-50" width="100" height="100" rx="30" fill={c.bot} stroke={c.white} strokeWidth={ring ? 7 : 5} /><text y="21" textAnchor="middle" fontFamily={FAMILY} fontWeight="700" fontSize="60" fill={c.botInk}>{kind.initial}</text></>}
      {shape === 'image' && kind.image && <foreignObject x="-50" y="-50" width="100" height="100"><Img src={staticFile(kind.image)} style={{ width: 100, height: 100, objectFit: 'contain' }} /></foreignObject>}
      {face}
    </g>
  );
};
