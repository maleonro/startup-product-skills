// The people. (0,0) is the centre of the head. Drawn here, from simple shapes: nothing to license.
import React from 'react';
import type { Look, Mood } from './types';
import type { Palette } from './theme';
import { SvgText } from './text';

/** Five skin tones [skin, shade]. Groups always have five people (or a multiple), one of each: no group is a tone. */
export const TONES: [string, string][] = [['#efc3a4', '#d9a382'], ['#d9a27c', '#bf8460'], ['#b97f5c', '#9c6545'], ['#935f42', '#774a32'], ['#6b4330', '#523123']];
const HAIR = ['#2a1a16', '#1b1412', '#4a2c1d', '#15110f', '#6b3f22'];

export type Pose = { blink: number; lx: number; ly: number; brow: number; mouth: 'smile' | 'flat' | 'wavy'; talk: number; tilt: number; left: [number, number]; right: [number, number]; shrug: number };
export const REST: Pose = { blink: 1, lx: 0, ly: 0.2, brow: 0, mouth: 'smile', talk: 0, tilt: 0, left: [-190, 372], right: [190, 372], shrug: 0 };

/** Each mood is a gesture you can read without sound. `f` 0-1 is how much of it. */
export const mood = (m: Mood, f: number, t: number, n: number): Partial<Pose> & { jump: number } => {
  const s = Math.sin(t * 9 + n * 1.3);
  if (m === 'happy') return { jump: 40 * f * Math.abs(Math.sin(t * 5.2 + n)), ...(n % 3 === 0 ? { left: [-190 - 50 * f, 372 - 350 * f] } : n !== 1 ? { right: [190 + 50 * f, 372 - 350 * f] } : {}), brow: 0.6 + 0.4 * f, mouth: 'smile' };
  if (m === 'shrug') return { jump: 0, shrug: f * (0.7 + 0.3 * s), left: [-190 - 40 * f, 372 - 120 * f], right: [190 + 40 * f, 372 - 120 * f], tilt: 7 * f * (n % 2 ? 1 : -1), mouth: 'flat' };
  if (m === 'no') return { jump: 0, lx: f * s * 1.6, tilt: 5 + 3 * f * s, mouth: 'flat', ly: 0.4 };
  if (m === 'worried') return { jump: 0, brow: f, lx: 0.5 * s * f, left: [-190 + 60 * f, 372 - 300 * f], tilt: -4 * f, mouth: 'wavy', ly: 0.5 };
  return { jump: 6 * f * Math.abs(s), lx: f * Math.sin(t * 3 + n) * 1.2, ly: 0.9, left: [-190 + 60 * f, 372 - 70 * f - 24 * f * s], right: [190 - 60 * f, 372 - 70 * f + 24 * f * s], mouth: 'flat' };
};

export const Arm: React.FC<{ from: [number, number]; elbow: [number, number]; to: [number, number]; sleeve: string; skin: string; w?: number }> = ({ from: a, elbow: e, to: b, sleeve, skin, w = 62 }) => {
  const m: [number, number] = [e[0] * 0.35 + b[0] * 0.65, e[1] * 0.35 + b[1] * 0.65];
  return (
    <g strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d={`M${a} Q${e} ${b}`} stroke={skin} strokeWidth={w * 0.72} />
      <path d={`M${a} Q${(a[0] + e[0]) / 2} ${(a[1] + e[1]) / 2} ${m[0] * 0.55 + e[0] * 0.45} ${m[1] * 0.55 + e[1] * 0.45}`} stroke={sleeve} strokeWidth={w} />
      <circle cx={b[0]} cy={b[1]} r={w * 0.58} fill={skin} />
    </g>
  );
};

export const Person: React.FC<Pose & { look: Look; tone: number; c: Palette; tall?: number; seed?: number; small?: boolean }> = ({ look: q, tone, c, tall = 440, seed = 0, small, ...a }) => {
  const [skin, shade] = TONES[(q.skin ?? tone) % 5];
  const ink = c.ink;
  const h = -22 * a.shrug;
  const hairInk = q.hairColor ?? HAIR[(seed + tone) % HAIR.length];
  const hair = q.hair ?? 'short';
  const shirt = q.shirt === 'light' ? c.mainUp : q.shirt === 'white' ? c.white : q.shirt === 'brand' ? c.uniform : q.shirt?.startsWith('#') ? q.shirt : c.dark;
  const sleeve = q.coat ? c.cloth : shirt === c.white ? c.cloth : shirt;
  const hat = q.hat ?? 'none';
  const covered = hat === 'cap' || hat === 'helmet' || hat === 'chef';
  return (
    <g>
      {hair === 'long' && <path d={`M-128 ${150 + h} Q-150 -140 0 -146 Q150 -140 128 ${150 + h} Q90 190 60 150 H-60 Q-90 190 -128 ${150 + h} Z`} fill={hairInk} />}
      {hair === 'curly' && [[-104, -20], [-118, 40], [-96, 92], [104, -20], [118, 40], [96, 92]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="42" fill={hairInk} />)}
      {hair === 'bun' && !covered && <circle cx="0" cy="-160" r="50" fill={hairInk} />}
      <path d={`M-178 ${tall} V${262 + h} Q-178 ${148 + h} -64 ${140 + h} H64 Q178 ${148 + h} 178 ${262 + h} V${tall} Z`} fill={shirt} />
      {q.coat && <path d={`M-178 ${tall} V${262 + h} Q-178 ${148 + h} -64 ${140 + h} L-34 ${tall} Z M178 ${tall} V${262 + h} Q178 ${148 + h} 64 ${140 + h} L34 ${tall} Z`} fill={c.white} />}
      {!q.apron && !q.vest && !q.coat && <path d={`M-58 ${140 + h} L0 ${214 + h} L58 ${140 + h}`} stroke={c.softUp} strokeWidth="16" fill="none" strokeLinejoin="round" />}
      {q.stethoscope && <g fill="none" stroke={ink} strokeWidth="11" strokeLinecap="round"><path d={`M-52 ${146 + h} Q-62 ${236 + h} 0 ${244 + h} Q62 ${236 + h} 52 ${146 + h} M0 ${244 + h} V${290 + h}`} /><circle cx="0" cy={308 + h} r="17" fill={c.mute} /></g>}
      {q.vest && <><path d={`M-150 ${tall} V${190 + h} Q-120 ${146 + h} -66 ${142 + h} L-20 ${tall} Z M150 ${tall} V${190 + h} Q120 ${146 + h} 66 ${142 + h} L20 ${tall} Z`} fill={c.uniform} /><path d={`M-152 ${318 + h} H-34 M152 ${318 + h} H34`} stroke={c.white} strokeWidth="22" /></>}
      {q.apron && (
        <>
          <path d={`M-96 ${tall} V${236 + h} H96 V${tall} Z`} fill={c.uniform} />
          <path d={`M-86 ${240 + h} L-62 ${142 + h} M86 ${240 + h} L62 ${142 + h}`} stroke={c.uniform} strokeWidth="24" />
          {typeof q.apron === 'string' && !small && <SvgText quiet y={322 + h} text={q.apron} w={166} size={50} max={1} color={c.onUniform} />}
        </>
      )}
      <rect x="-38" y="84" width="76" height={84 + h} rx="34" fill={shade} />
      <g transform={`rotate(${a.tilt} 0 120)`}>
        <circle cx="-110" cy="12" r="24" fill={shade} /><circle cx="110" cy="12" r="24" fill={shade} />
        <rect x="-108" y="-112" width="216" height="236" rx="100" fill={skin} />
        {q.beard && <path d="M-108 20 V34 Q-104 126 0 128 Q104 126 108 34 V20 Q86 56 40 54 Q0 46 -40 54 Q-86 56 -108 20 Z" fill={hairInk} />}
        {hair !== 'bald' && <path d="M-110 -8 V-40 Q-108 -128 0 -128 Q108 -128 110 -40 V-8 Q104 -40 84 -48 H-84 Q-104 -40 -110 -8 Z" fill={hairInk} />}
        {!covered && hair !== 'bald' && <path d="M-116 -20 Q-124 -150 6 -150 Q124 -146 116 -20 Q96 -70 30 -84 Q-60 -70 -116 -20 Z" fill={hairInk} />}
        {!covered && hair === 'curly' && [[-86, -92], [-34, -124], [28, -126], [82, -94]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="42" fill={hairInk} />)}
        {hat === 'cap' && <><path d="M-116 -50 Q-116 -152 0 -152 Q116 -152 116 -50 Z" fill={c.uniform} /><path d="M-120 -58 H60 Q60 -34 36 -34 H-150 Q-168 -58 -120 -58 Z" fill={c.uniformUp} /></>}
        {hat === 'helmet' && <><path d="M-118 -46 Q-118 -160 0 -160 Q118 -160 118 -46 Z" fill={c.white} /><rect x="-22" y="-172" width="44" height="126" rx="20" fill={c.grey} /><rect x="-146" y="-58" width="292" height="26" rx="13" fill={c.grey} /></>}
        {hat === 'chef' && <><path d="M-96 -56 V-112 Q-158 -122 -142 -180 Q-122 -226 -70 -206 Q-44 -250 4 -246 Q54 -248 74 -206 Q128 -224 144 -178 Q156 -122 96 -112 V-56 Z" fill={c.white} /><rect x="-102" y="-86" width="204" height="40" rx="14" fill={c.grey} /></>}
        {hat === 'headset' && <><path d="M-116 6 V-30 Q-114 -164 0 -164 Q114 -164 116 -30 V6" stroke={c.uniform} strokeWidth="20" fill="none" /><rect x="-140" y="-18" width="44" height="72" rx="20" fill={c.uniform} /><rect x="96" y="-18" width="44" height="72" rx="20" fill={c.uniform} /><path d="M-118 50 Q-112 108 -44 102" stroke={c.uniform} strokeWidth="11" fill="none" strokeLinecap="round" /></>}
        <g transform={`translate(${a.lx * 12} ${a.ly * 8})`}>
          <ellipse cx="-40" cy="16" rx="9.5" ry={12.5 * a.blink} fill={ink} /><ellipse cx="40" cy="16" rx="9.5" ry={12.5 * a.blink} fill={ink} />
          {q.glasses && <g fill="none" stroke={ink} strokeWidth="8"><circle cx="-42" cy="16" r="32" /><circle cx="42" cy="16" r="32" /><path d="M-10 14 H10 M-74 10 L-104 2 M74 10 L104 2" /></g>}
          <path d={`M-58 ${-14 - 10 * a.brow} Q-40 ${-22 - 14 * a.brow} -22 ${-14 - 4 * a.brow}`} stroke={ink} strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d={`M58 ${-14 - 10 * a.brow} Q40 ${-22 - 14 * a.brow} 22 ${-14 - 4 * a.brow}`} stroke={ink} strokeWidth="8" fill="none" strokeLinecap="round" />
          <path d="M-4 30 Q-14 46 4 48" stroke={ink} opacity="0.35" strokeWidth="7" fill="none" strokeLinecap="round" />
          {q.beard && <ellipse cx="0" cy="80" rx="42" ry="20" fill={skin} />}
          {a.talk > 0.05 ? <ellipse cx="0" cy="78" rx="19" ry={4 + 13 * a.talk} fill={ink} /> : <path d={a.mouth === 'smile' ? 'M-32 68 Q0 98 32 68' : a.mouth === 'flat' ? 'M-24 78 H24' : 'M-24 82 Q-8 70 4 79 T28 76'} stroke={ink} strokeWidth="8" fill="none" strokeLinecap="round" />}
        </g>
      </g>
      <Arm from={[-146, 250 + h]} elbow={[-250, 400]} to={a.left} sleeve={sleeve} skin={skin} />
      <Arm from={[146, 250 + h]} elbow={[260, 400]} to={a.right} sleeve={sleeve} skin={skin} />
    </g>
  );
};
