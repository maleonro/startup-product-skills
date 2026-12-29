// The object of the trade: the thing on the counter that somebody of that trade recognises at once.
// Each trade has three drawings: Stand (on the counter; `done` 0-1 is "solved"), Piece (what the customer brings)
// and Token (what flies from the piece to the stand). To add a trade, add one entry to TRADES.
import React from 'react';
import { Img, interpolateColors, staticFile } from 'remotion';
import type { Icon, Place, Trade } from './types';
import type { Palette } from './theme';

type P = { c: Palette; done?: number; image?: string | null };
type Kit = { Stand: React.FC<P>; Piece: React.FC<P>; Token: React.FC<P>; /** How high the mascot sits on it. */ top: number; /** The mascot falls inside. */ dips?: boolean };

const mix = (a: string, b: string, u = 0) => interpolateColors(Math.max(0, Math.min(1, u)), [0, 1], [a, b]);

const CHIP = 'M-128 -96 L-60 -132 L22 -112 L84 -136 L132 -70 L112 2 L138 74 L66 126 L-8 104 L-82 130 L-134 60 L-112 -14 Z';
const paint: Kit = {
  top: 236, dips: true,
  Stand: ({ c, done = 0 }) => {
    const col = mix(c.grey, c.accent, done), n = 0.35 + 0.65 * done;
    return (
      <g>
        <path d="M-115 -236 V-14 Q-115 0 -101 0 H101 Q115 0 115 -14 V-236 Z" fill={c.white} />
        <rect x="-115" y="-184" width="230" height="144" fill={c.uniform} />
        <circle cx="0" cy="-112" r="44" fill={c.white} /><circle cx="0" cy="-112" r="34" fill={col} />
        <ellipse cx="0" cy="-236" rx="121" ry="30" fill={c.grey} /><ellipse cx="0" cy="-234" rx="107" ry="22" fill={c.mute} />
        <ellipse cx="0" cy="-231" rx={103 * n} ry={18 * n} fill={col} />
      </g>
    );
  },
  Piece: ({ c }) => <g><path d={CHIP} transform="translate(16 12)" fill={c.mute} stroke={c.mute} strokeWidth="10" strokeLinejoin="round" /><path d={CHIP} fill={c.accent} stroke={c.white} strokeWidth="10" strokeLinejoin="round" /></g>,
  Token: ({ c }) => <path d="M-84 0 Q-24 -42 6 -40 A40 40 0 0 1 6 40 Q-24 42 -84 0 Z" fill={c.accent} stroke={c.white} strokeWidth="8" />,
};

/** A hex bolt lying at an angle. `a`: metal, `b`: its shade. */
const Bolt: React.FC<{ a: string; b: string; line?: string }> = ({ a, b, line }) => (
  <g stroke={line} strokeWidth={line ? 9 : 0} strokeLinejoin="round">
    <rect x="-26" y="-50" width="52" height="150" rx="10" fill={a} />
    {[-22, 6, 34, 62].map((y) => <path key={y} d={`M-26 ${y + 14} L26 ${y}`} stroke={b} strokeWidth="9" />)}
    <path d="M-66 -92 L-48 -112 H48 L66 -92 V-52 L48 -36 H-48 L-66 -52 Z" fill={a} /><path d="M-22 -112 V-36 M24 -112 V-36" stroke={b} strokeWidth="8" />
  </g>
);
const parts: Kit = {
  top: 236,
  Stand: ({ c, done = 0 }) => (
    <g>
      <rect x="-128" y="-236" width="256" height="236" rx="18" fill={c.white} />
      {[0, 1, 2, 3].map((i) => {
        const x = -112 + (i % 2) * 116, y = -220 + Math.floor(i / 2) * 106, me = i === 3, o = me ? done : 0;
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${1 + 0.06 * o})`}>
            <rect width="108" height="98" rx="12" fill={mix(c.uniform, c.accent, me ? done : 0)} /><rect x="10" y="66" width="88" height="22" rx="8" fill={c.white} opacity=".85" />
            {me ? <g transform="translate(54 34) rotate(60) scale(.34)" opacity={0.25 + 0.75 * done}><Bolt a={c.white} b={c.grey} /></g>
              : i === 0 ? <circle cx="54" cy="34" r="20" fill="none" stroke={c.white} strokeWidth="11" />
                : i === 1 ? <path d="M54 10 L75 22 V46 L54 58 L33 46 V22 Z M54 26 a8 8 0 1 0 .1 0" fill={c.white} fillRule="evenodd" /> : <path d="M26 34 H82" stroke={c.white} strokeWidth="14" strokeLinecap="round" />}
          </g>
        );
      })}
    </g>
  ),
  Piece: ({ c }) => <g transform="rotate(34) scale(1.12)"><g transform="translate(12 12)" opacity=".5"><Bolt a={c.mute} b={c.mute} /></g><Bolt a={c.accent} b={c.ink} line={c.white} /><Bolt a={c.accent} b={c.ink} /></g>,
  Token: ({ c }) => <g transform="rotate(-90) scale(.46)"><Bolt a={c.accent} b={c.ink} line={c.white} /><Bolt a={c.accent} b={c.ink} /></g>,
};

const Cake: React.FC<{ c: Palette; done: number }> = ({ c, done }) => {
  const cream = mix(c.grey, c.accent, done);
  return (
    <g>
      <rect x="-66" y="-196" width="132" height="70" rx="14" fill={c.white} /><rect x="-104" y="-130" width="208" height="92" rx="16" fill={c.white} />
      <path d="M-66 -180 Q-66 -200 -46 -200 H46 Q66 -200 66 -180 V-166 Q54 -148 42 -166 Q30 -182 18 -164 Q4 -144 -10 -164 Q-24 -180 -38 -162 Q-54 -146 -66 -166 Z" fill={cream} />
      <path d="M-104 -114 Q-104 -134 -84 -134 H84 Q104 -134 104 -114 V-98 Q90 -78 76 -98 Q60 -116 44 -94 Q28 -72 10 -96 Q-8 -114 -24 -94 Q-42 -74 -58 -98 Q-76 -112 -104 -94 Z" fill={cream} />
      <g transform={`translate(0 -204) scale(${done})`}><circle cy="-20" r="22" fill={c.accentOnWhite} /><path d="M2 -38 Q8 -62 30 -66" stroke={c.ink} strokeWidth="7" fill="none" strokeLinecap="round" /></g>
    </g>
  );
};
const bakery: Kit = {
  top: 206,
  Stand: ({ c, done = 0 }) => <g><Cake c={c} done={done} /><path d="M-134 -42 H134 Q134 -22 108 -22 H26 V-10 H62 V0 H-62 V-10 H-26 V-22 H-108 Q-134 -22 -134 -42 Z" fill={c.uniform} /></g>,
  Piece: ({ c }) => <g><rect x="-126" y="-132" width="264" height="282" rx="16" fill={c.mute} /><rect x="-136" y="-142" width="264" height="282" rx="16" fill={c.white} /><rect x="-114" y="-120" width="220" height="204" rx="8" fill={c.softUp} /><g transform="translate(-4 78) scale(.78)"><Cake c={c} done={1} /></g><rect x="-80" y="102" width="152" height="14" rx="7" fill={c.grey} /></g>,
  Token: ({ c }) => <g><circle r="38" fill={c.accentOnWhite} stroke={c.white} strokeWidth="8" /><path d="M-30 -14 Q-60 -20 -76 2" stroke={c.ink} strokeWidth="9" fill="none" strokeLinecap="round" /></g>,
};

const Tag: React.FC<{ c: Palette }> = ({ c }) => (
  <g><rect x="-60" y="-40" width="120" height="80" rx="10" fill={c.white} />{[-44, -30, -20, -6, 6, 16, 30, 40].map((x, i) => <rect key={x} x={x} y="-26" width={i % 3 ? 5 : 9} height="34" fill={c.ink} />)}<rect x="-44" y="16" width="62" height="10" rx="5" fill={c.accent} /></g>
);
const parcel: Kit = {
  top: 214,
  Stand: ({ c, done = 0 }) => <g><rect x="-126" y="-214" width="252" height="214" rx="14" fill={c.uniform} /><path d="M-126 -160 V-200 Q-126 -214 -112 -214 H112 Q126 -214 126 -200 V-160 Z" fill={c.uniformUp} /><rect x="-24" y="-214" width="48" height="92" fill={c.white} opacity=".75" /><g transform={`translate(10 -62) scale(${1.15 * done}) rotate(-4)`}><Tag c={c} /></g></g>,
  Piece: ({ c }) => <g><g transform="translate(12 12) scale(2.2)" opacity=".5"><rect x="-60" y="-40" width="120" height="80" rx="10" fill={c.mute} /></g><g transform="scale(2.2)"><Tag c={c} /></g></g>,
  Token: ({ c }) => <g><rect x="-68" y="-48" width="136" height="96" rx="14" fill={c.accent} /><Tag c={c} /></g>,
};

const Sheet: React.FC<{ c: Palette }> = ({ c }) => <g><rect x="-94" y="-124" width="188" height="248" rx="14" fill={c.white} /><rect x="-66" y="-94" width="84" height="20" rx="10" fill={c.accent} />{[-46, -14, 18, 50].map((y, i) => <rect key={y} x="-66" y={y} width={[132, 132, 108, 70][i]} height="13" rx="6" fill={c.grey} />)}</g>;
const Check: React.FC<{ c: Palette }> = ({ c }) => <g><circle r="46" fill={c.accentOnWhite} stroke={c.white} strokeWidth="8" /><path d="M-20 2 L-5 18 L22 -14" stroke={c.white} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
const paper: Pick<Kit, 'Piece' | 'Token'> = {
  Piece: ({ c }) => <g><rect x="-82" y="-112" width="188" height="248" rx="14" fill={c.mute} /><Sheet c={c} /></g>,
  Token: ({ c }) => <Check c={c} />,
};
const document: Kit = {
  top: 206, ...paper,
  Stand: ({ c, done = 0 }) => <g><g transform="translate(6 -130) scale(.86)"><Sheet c={c} /></g><path d="M-134 0 Q-146 0 -144 -14 L-132 -132 Q-131 -144 -118 -144 H-46 L-24 -120 H120 Q134 -120 133 -106 L126 -14 Q125 0 112 0 Z" fill={c.uniform} /><g transform={`translate(86 -34) scale(${done})`}><Check c={c} /></g></g>,
};
const image: Kit = {
  top: 236, ...paper,
  Stand: ({ c, done = 0, image: src }) => <g>{src && <foreignObject x="-140" y="-260" width="280" height="260"><Img src={staticFile(src)} style={{ width: 280, height: 260, objectFit: 'contain', objectPosition: '50% 100%' }} /></foreignObject>}<g transform={`translate(104 -40) scale(${done})`}><Check c={c} /></g></g>,
};
/** The day's agenda on a stand: who comes, and if they are ready. The one in the middle gets solved. */
const Day: React.FC<{ c: Palette; day: string; tick?: number }> = ({ c, day, tick = 0 }) => (
  <g>
    <rect x="-140" y="-250" width="280" height="250" rx="22" fill={c.white} /><path d="M-140 -194 V-228 Q-140 -250 -118 -250 H118 Q140 -250 140 -228 V-194 Z" fill={c.uniform} />
    {[-72, 72].map((x) => <rect key={x} x={x - 9} y="-272" width="18" height="46" rx="9" fill={c.ink} />)}
    {[0, 1, 2].map((r) => {
      const y = -158 + r * 58, mine = r === 1;
      return (
        <g key={r}>
          {mine && <rect x="-130" y={y - 28} width="260" height="56" rx="16" fill={c.pale} />}
          <circle cx="-100" cy={y - 7} r="11" fill={mine ? c.ink : c.mute} /><path d={`M-120 ${y + 20} Q-120 ${y + 5} -100 ${y + 5} Q-80 ${y + 5} -80 ${y + 20} Z`} fill={mine ? c.ink : c.mute} />
          <rect x="-62" y={y - 8} width={[112, 128, 92][r]} height="16" rx="8" fill={c.grey} />
          <circle cx="102" cy={y} r="21" fill={mine ? day : c.mainOnWhite} />
          {mine && <g opacity={1 - tick} fill={c.white}><rect x="98" y={y - 13} width="8" height="16" rx="4" /><circle cx="102" cy={y + 10} r="4.5" /></g>}
          <path d={`M93 ${y} L100 ${y + 7} L112 ${y - 7}`} pathLength="1" strokeDasharray="1" strokeDashoffset={mine ? 1 - tick : 0} opacity={mine && tick === 0 ? 0 : 1} stroke={c.white} strokeWidth="7" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      );
    })}
  </g>
);
const agenda: Kit = {
  top: 233,
  Stand: ({ c, done = 0 }) => <g transform="scale(.93)"><Day c={c} day={mix(c.mute, c.accentOnWhite, done)} tick={Math.max(0, Math.min(1, done))} /></g>,
  Piece: ({ c }) => <g><rect x="-138" y="-92" width="296" height="204" rx="20" fill={c.mute} /><rect x="-148" y="-102" width="296" height="204" rx="20" fill={c.white} /><rect x="-122" y="-74" width="92" height="92" rx="16" fill={c.accentOnWhite} /><path d="M-76 -52 V-26 L-58 -16" stroke={c.white} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" />{[[-6, -66, 128], [-6, -30, 90], [-122, 42, 244], [-122, 70, 150]].map(([x, y, w]) => <rect key={y} x={x} y={y} width={w} height="16" rx="8" fill={c.grey} />)}</g>,
  Token: ({ c }) => <g><rect x="-50" y="-40" width="100" height="80" rx="18" fill={c.accentOnWhite} stroke={c.white} strokeWidth="8" /><path d="M-18 2 L-4 15 L20 -12" stroke={c.white} strokeWidth="11" fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>,
};
/** A computer on a desk: the office, and almost anything sold as software. */
const screen: Kit = {
  top: 236, ...paper,
  Stand: ({ c, done = 0 }) => (
    <g>
      <path d="M-26 -60 H26 L36 -8 H-36 Z" fill={c.mute} /><rect x="-76" y="-16" width="152" height="16" rx="8" fill={c.ink} /><rect x="-146" y="-236" width="292" height="188" rx="18" fill={c.ink} /><rect x="-130" y="-220" width="260" height="156" rx="8" fill={c.white} />
      <rect x="-130" y="-220" width="62" height="156" rx="8" fill={c.uniform} />{[-200, -174, -148].map((y) => <rect key={y} x="-116" y={y} width="34" height="11" rx="5" fill={c.white} opacity=".7" />)}
      {[0, 1, 2].map((i) => <g key={i}><rect x="-50" y={-202 + i * 44} width="28" height="28" rx="8" fill={i === 1 ? mix(c.mute, c.accentOnWhite, done) : c.grey} /><rect x="-10" y={-195 + i * 44} width={[118, 96, 108][i]} height="14" rx="7" fill={c.grey} /></g>)}
      <g transform={`translate(112 -66) scale(${done})`}><Check c={c} /></g>
    </g>
  ),
};
export const TRADES: Record<Trade, Kit> = { paint, parts, bakery, parcel, document, agenda, screen, image };

/** The street in front of the customer's door: the truck that brings it, and the door. */
export const Route: React.FC<{ c: Palette }> = ({ c }) => {
  const a = c.softUp, b = c.softDown;
  return (
    <g>
      <path d="M1540 300 L1735 196 L1930 300 Z" fill={b} /><rect x="1564" y="296" width="342" height="520" fill={a} />
      <rect x="1650" y="430" width="180" height="390" rx="14" fill={b} /><circle cx="1800" cy="640" r="11" fill={a} /><rect x="1682" y="466" width="116" height="104" rx="10" fill={a} />
      <rect x="500" y="430" width="400" height="330" rx="22" fill={a} /><rect x="500" y="650" width="400" height="26" fill={b} />
      <path d="M916 760 V530 Q916 512 934 512 H1010 Q1030 512 1038 530 L1066 620 Q1106 630 1106 664 V760 Z" fill={a} /><path d="M944 546 H1004 L1026 620 H944 Z" fill={b} />
      {[610, 1000].map((x) => <g key={x}><circle cx={x} cy="762" r="50" fill={b} /><circle cx={x} cy="762" r="20" fill={a} /></g>)}
    </g>
  );
};

/** The wall of each kind of place, quiet on purpose. 270 wide, up to 190 high; (0,0) is the middle of its bottom edge. */
export const PLACE_OF: Record<Trade, Place> = { paint: 'shop', parts: 'shop', bakery: 'shop', parcel: 'warehouse', document: 'office', agenda: 'office', screen: 'office', image: 'none' };
export const Wall: React.FC<{ place: Place; c: Palette }> = ({ place, c }) => {
  const a = c.softUp, b = c.softDown;
  if (place === 'shop' || place === 'warehouse') return (
    <g>
      <rect x="-135" y="-20" width="270" height="20" rx="10" fill={a} />
      {place === 'shop' ? [-85, 0, 85].map((x, i) => <g key={x}><rect x={x - 36} y="-112" width="72" height="92" rx="8" fill={a} /><rect x={x - 36} y="-91" width="72" height="46" fill={i === 1 ? a : b} /></g>)
        : [[-78, 104, 84], [18, 74, 60], [92, 58, 96]].map(([x, w, h]) => <g key={x}><rect x={x - w / 2} y={-20 - h} width={w} height={h} rx="8" fill={a} /><rect x={x - 9} y={-20 - h} width="18" height={h * 0.45} fill={b} /></g>)}
    </g>
  );
  if (place === 'clinic') return (
    <g>
      <rect x="-135" y="-150" width="126" height="126" rx="30" fill={a} /><path d="M-72 -124 V-50 M-109 -87 H-35" stroke={b} strokeWidth="26" strokeLinecap="round" />
      <rect x="18" y="-176" width="117" height="176" rx="14" fill={a} /><path d="M34 -132 H54 L64 -154 L80 -108 L90 -132 H119" stroke={b} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />{[-82, -58, -34].map((y, i) => <rect key={y} x="36" y={y} width={[80, 80, 48][i]} height="11" rx="5" fill={b} />)}
    </g>
  );
  if (place === 'office') return (
    <g>
      <rect x="-135" y="-180" width="176" height="180" rx="14" fill={a} />{[-154, -124, -94, -64, -34].map((y) => <rect key={y} x="-117" y={y} width="140" height="13" rx="6" fill={b} opacity=".55" />)}
      <circle cx="98" cy="-134" r="37" fill={a} /><path d="M98 -156 V-134 L113 -125" stroke={b} strokeWidth="9" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  if (place === 'home') return (
    <g>
      <rect x="-135" y="-180" width="160" height="180" rx="14" fill={a} /><path d="M-55 -168 V-12 M-123 -92 H13" stroke={b} strokeWidth="10" />
      <path d="M92 -58 Q40 -92 56 -146 Q92 -128 92 -58 Q96 -138 136 -142 Q144 -90 92 -58" fill={b} /><path d="M58 -62 H126 L116 0 H68 Z" fill={a} />
    </g>
  );
  return null;
};

export const IconArt: React.FC<{ icon: Icon | 'clock'; trade: Trade; c: Palette; t: number; image: string | null }> = ({ icon, trade, c, t, image: src }) => {
  const m = c.mainOnWhite;
  if (icon === 'object') { const S = TRADES[trade].Stand; return <g transform="translate(0 62) scale(.54)"><S c={c} done={1} image={src} /></g>; }
  if (icon === 'tool') return <g transform={`rotate(${t * 60})`}>{[0, 45, 90, 135].map((r) => <rect key={r} x="-15" y="-66" width="30" height="132" rx="8" fill={m} transform={`rotate(${r})`} />)}<circle r="48" fill={m} /><circle r="22" fill={c.white} /></g>;
  if (icon === 'doc') return <g><rect x="-48" y="-62" width="96" height="124" rx="12" fill={m} />{[-34, -8, 18].map((y, i) => <rect key={y} x="-30" y={y} width={[60, 60, 36][i]} height="12" rx="6" fill={c.white} />)}</g>;
  if (icon === 'chat') return <g><path d="M-66 -52 H66 Q78 -52 78 -40 V22 Q78 34 66 34 H-8 L-38 62 V34 H-66 Q-78 34 -78 22 V-40 Q-78 -52 -66 -52 Z" fill={m} />{[-34, 0, 34].map((x, i) => <circle key={x} cx={x} cy={-9 - 6 * Math.max(0, Math.sin(t * 6 - i))} r="10" fill={c.white} />)}</g>;
  if (icon === 'clock') return <g><circle r="64" fill={m} /><path d={`M0 -38 V0`} stroke={c.white} strokeWidth="13" strokeLinecap="round" transform={`rotate(${t * 90})`} /><path d="M0 0 L24 14" stroke={c.white} strokeWidth="13" strokeLinecap="round" /></g>;
  if (icon === 'cart') return <g><path d="M-78 -52 H-54 L-34 24 H46 L64 -28 H-46" stroke={m} strokeWidth="17" fill="none" strokeLinecap="round" strokeLinejoin="round" /><circle cx="-24" cy="50" r="13" fill={m} /><circle cx="38" cy="50" r="13" fill={m} /></g>;
  if (icon === 'phone') return <g transform={`rotate(${4 * Math.sin(t * 9)})`}><rect x="-38" y="-66" width="76" height="132" rx="16" fill={m} /><rect x="-26" y="-46" width="52" height="82" rx="4" fill={c.white} /><circle cy="50" r="7" fill={c.white} /></g>;
  return <g><rect x="-62" y="-46" width="124" height="104" rx="10" fill={m} /><rect x="-62" y="-46" width="124" height="30" rx="10" fill={c.mainUp} /><rect x="-13" y="-46" width="26" height="48" fill={c.white} /></g>;
};
