// The scene from their work: your product talks to somebody at the counter, finds what nobody saw, and it ends in a rule.
// Every part is optional except the object: areas, request, chat, tag, myth, rule and quote come from video.json.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { TalkScene } from './types';
import type { SceneProps } from './ctx';
import { back, bell, blink, inn, io, k, lin, out, passes, route, talking, type Pos, type Stop } from './motion';
import { Arm, Person, REST, TONES } from './people';
import { MythBox, RuleCard, thud, ticked } from './Props';
import { IconArt, PLACE_OF, Route, TRADES, Wall } from './trades';
import { at as put, Bubble, bubbleBox, fit, SvgText, Title, type } from './text';
import { Full } from './cuts';
import { CUT } from './cues.mjs';

const TOP = 800; // the counter
const FLOOR = TOP + 14;
const PX = [1330, 2150, 2950];
const HOME = 420; // where the mascot stands during the talk
const OX = 170; // the object
const OS = 1.1;
const CARD = { x: 572, w: 580 };
export const bg = 'soft' as const;

/** When each thing leaves, worked out from what comes next. */
const plan = (s: TalkScene, T: SceneProps['T']) => {
  const a = T.at, n = s.chat?.length ?? 0;
  const next = (...m: string[]) => Math.min(...m.map((x) => a[x] ?? 1e6), T.end + 9);
  return {
    pieceOut: next('tag', 'q2', 'myth', 'rule', 'quote') - 0.65,
    qOut: (i: number) => (i === n - 1 && n > 1 ? a[`r${i + 1}`] - 0.15 : (i === 0 ? next('tag', 'q2', 'myth', 'rule') : next(`q${i + 2}`, 'myth', 'rule')) - 0.4),
    aOut: (i: number) => (i === 0 ? next('tag', 'q2', 'myth', 'rule') : next(`q${i + 2}`, 'myth', 'rule')) - 0.35,
  };
};
const camera = (s: TalkScene, T: SceneProps['T'], t: number) => {
  const a = T.at, n = s.chat?.length ?? 0, areas = s.areas?.length ?? 0;
  const shots: [number, number, number, number, number][] = [];
  if (a.match !== undefined) shots.push([a.match - 0.25, 640, 600, 1.25, 0.6]);
  s.chat?.forEach((_, i) => {
    shots.push([a[`q${i + 1}`] - 0.35, 960, 540, 1, 0.6]);
    if (i === n - 1 && n > 1) shots.push([a[`r${i + 1}`] - 0.1, 1058, 500, 1.14, 0.6], [a[`r${i + 1}`] + 0.9, 1085, 494, 1.18, 1.7]);
    else shots.push([a[`r${i + 1}`] - 0.1, 1000, 512, 1.07, 0.9]);
  });
  if (a.tag !== undefined) shots.push([a.tag - 0.2, 1290, 455, 1.36, 0.7]);
  const calm = Math.min(a.myth ?? 1e6, a.rule ?? 1e6, a.quote ?? 1e6);
  if (calm < 1e6) shots.push([calm - 0.25, 960, 540, 1, 0.4]);
  shots.sort((p, q) => p[0] - q[0]);
  let cam = [960, 540, 1];
  shots.forEach(([at, x, y, z, d]) => { const v = k(t, [at, at + d], [0, 1], io); cam = [cam[0] + (x - cam[0]) * v, cam[1] + (y - cam[1]) * v, cam[2] + (z - cam[2]) * v]; });
  const near = areas ? k(t, [a.near, a.near + 1], [0, 1], io) : 1;
  const w = areas > 1 ? k(t, [a.a1 + 0.3, a[`a${areas}`] + 0.2], [0, 1], io) * (areas === 3 ? 1 : 0.45) : 0;
  // Before anybody is named, a slow pull back: the picture is never frozen while a title is read.
  const open = k(t, [Math.max(T.cut, 0) + 0.6, areas ? a.a1 + 0.3 : Math.max(T.cut + 1.6, Math.min(a.request ?? 1e6, a.q1 ?? 1e6, calm) - 0.3)], [1, 0], lin);
  if (!areas) cam = [cam[0] - 80 * open, cam[1] + 30 * open, cam[2] + 0.13 * open];
  const zw = 0.66 + 0.07 * open - 0.09 * w, xw = 1250 + 350 * w;
  const hit = thud(t, a);
  return { near, hit, z: zw + (cam[2] - zw) * near, x: xw + (cam[0] - xw) * near, y: (800 - 290 / zw) * (1 - near) + cam[1] * near + hit * 0.5 };
};
const toScreen = (p: { x: number; y: number; r: number }, v: { x: number; y: number; z: number }) => ({ x: 960 + (p.x - v.x) * v.z, y: 540 + (p.y - v.y) * v.z, r: p.r * v.z });
const perch = (s: TalkScene) => ({ x: OX, y: FLOOR - TRADES[s.trade].top * OS + (TRADES[s.trade].dips ? 6 : 0), r: 62 });
export const enter = (s: TalkScene, T: SceneProps['T']) => ({ ...toScreen(perch(s), camera(s, T, T.cut + CUT)), h: 60, dips: TRADES[s.trade].dips });

const stops = (s: TalkScene, T: SceneProps['T']): Stop[] => {
  const a = T.at, r = 118, o: Stop[] = [{ a: 0, ...perch(s) }];
  const areas = s.areas?.length ?? 0;
  if (areas) {
    o.push({ a: a.show, d: 0.5, x: 1000, y: FLOOR, r, h: 210 });
    for (let i = 1; i < areas; i++) o.push({ a: a[`a${i + 1}`] - 0.4, d: 0.5, x: PX[i] - 390, y: FLOOR, r, h: 300 });
    o.push({ a: a.near, d: 0.85, x: HOME, y: FLOOR, r, h: 420 });
  } else o.push({ a: a.show, d: 0.5, x: HOME, y: FLOOR, r, h: 210 });
  const hop = (at: number | undefined, h = 34) => at !== undefined && at > o[o.length - 1].a + 0.9 && o.push({ a: at, d: 0.3, x: HOME, y: FLOOR, r, h });
  if (a.request !== undefined) for (let x = a.request + 1; x < Math.min(a.match ?? 1e6, a.q1 ?? 1e6, a.myth ?? 1e6, a.rule ?? 1e6, T.end) - 0.4; x += 0.92) hop(x, 24);
  if (a.match !== undefined) for (let x = a.match + 1.2; x < Math.min(a.q1 ?? 1e6, a.myth ?? 1e6, a.rule ?? 1e6, a.quote ?? 1e6, T.end) - 0.6; x += 0.92) hop(x, 24);
  s.chat?.forEach((_, i) => hop(a[`q${i + 1}`]));
  // Nothing asks it to move: it waits with small hops.
  if (!areas) for (let x = a.show + 1.3; x < Math.min(a.request ?? 1e6, a.q1 ?? 1e6, a.kick ?? 1e6, a.rule ?? 1e6, a.quote ?? 1e6, T.end) - 0.6; x += 0.92) hop(x, 24);
  if (a.kick !== undefined) o.push({ a: a.kick - 0.12, d: 0.24, x: HOME + 170, y: FLOOR, r, h: 30 }, { a: a.kick + 0.2, d: 0.3, x: HOME, y: FLOOR, r, h: 26 });
  hop(a.rule, 40);
  if (s.rule) for (let x = a.rule + 1; x < a.check - 0.9; x += 0.92) hop(x, 22);
  hop(a.check, 30);
  // After the last tick it keeps bouncing softly until the scene ends.
  if (s.rule) for (let x = ticked(s.rule, a.check) + 0.35; x < T.end + 0.8; x += 0.92) hop(x, 26);
  return o.sort((p, q) => p.a - q.a);
};
const world = (s: TalkScene, T: SceneProps['T'], t: number) => route(t, stops(s, T));
export const where = (s: TalkScene, T: SceneProps['T'], t: number): Pos => {
  const b = world(s, T, t);
  return { ...b, ...toScreen(b, camera(s, T, t)) };
};

export const Talk: React.FC<SceneProps<TalkScene>> = ({ t, s, T, leave, c, props, bot }) => {
  const a = T.at, P = plan(s, T), v = camera(s, T, t), b = world(s, T, t), trade = TRADES[s.trade], areas = s.areas ?? [], n = s.chat?.length ?? 0;
  const image = props.assets.object, looks = props.video.people;
  const NEVER = 1e6, on = (m: string) => a[m] ?? NEVER;
  const lookOf = (who?: string) => looks[who ?? ''] ?? Object.values(looks)[0];
  const me = lookOf(s.person ?? areas[0]?.who);
  // Each person comes up from behind the counter once the transition has passed over their place.
  const rise = (x: number) => 560 * (1 - inn(t, passes(T.cut, 960 + (x - v.x) * v.z) + 0.06, 0.5, back));
  const live = (i: number) => 3 * Math.sin(t * 2.2 + i * 2);
  const see = (x: number) => Math.max(-1, Math.min(1, (b.x - x) / 400));
  const hears = (from: number, to: number) => (t > from && t < to ? 1 : 0);
  // The request: the customer's piece comes up, and the object on the counter gets solved.
  const up = inn(t, on('request'), 0.6) * (1 - inn(t, P.pieceOut, 0.5, io));
  const lets = inn(t, on('request') + 0.75, 0.5, io) * (t < P.pieceOut - 0.3 ? 1 : 0);
  const cx = 760, cy = 672 + 760 * (1 - up), fly = k(t, [on('match'), on('match') + 0.42], [0, 1], lin);
  // The object on the counter is solved when the request reaches it. With no request, when the rule is ticked, or at the first answer.
  const solved = (a.match ?? (s.rule ? a.check : a.r1) ?? NEVER) + 0.4;
  const full = inn(t, solved, 0.5, back), wave = k(t, [solved, solved + 0.65], [0, 1], out);
  const bounce = t > solved ? Math.exp(-(t - solved) * 7) * Math.cos((t - solved) * 22) : 0;
  const land = T.cut > 0 && t > T.cut + CUT * 0.9 ? Math.exp(-(t - T.cut - CUT * 0.9) * 9) : 0;
  const doubtAt = n ? a[`r${n}`] : NEVER;
  const doubt = n > 1 ? inn(t, doubtAt - 0.1, 0.4, back) * (1 - inn(t, Math.min(on('myth'), on('rule')), 0.4)) : 0;
  const glad = t > Math.min(on('rule'), on('quote')) + 0.3 || t < on('r1');
  const quote = inn(t, on('quote'), 0.5);
  const te = t - on('tag'), sway = te > 0 ? 24 * Math.exp(-2.6 * te) * Math.cos(7 * te) + 1.6 * Math.sin(t * 2) : 0, drop = Math.max(0, t - Math.min(on('rule'), on('quote'), NEVER) - 0.1);
  const botTalks = Math.max(talking(t, a.show + 0.62, 0.65), ...(s.chat ?? []).map((q, i) => talking(t, a[`q${i + 1}`] + 0.05, Math.min(1.4, q.q.length / 26))));
  const says = Math.max(areas.length ? talking(t, a.a1 - 0.1, 0.8) : 0, ...(s.chat ?? []).map((q, i) => talking(t, a[`r${i + 1}`] + 0.05, Math.min(1.6, q.a.length / 24))));
  const watching = t > on('request') && t < Math.min(on('match'), on('q1')) ? -0.8 : t > on('tag') + 0.15 && t < on('q2') - 0.2 ? 1 : t > on('rule') && t < on('check') + 0.6 ? -0.9 : see(PX[0]);
  const chef = me.hat === 'chef', qf = s.quote && fit(s.quote.text, chef ? 1030 : 1480, 82, { max: chef ? 2 : 1, min: 40 });
  const place = s.place ?? PLACE_OF[s.trade];
  const hidden = trade.dips && t < a.show;
  return (
    <AbsoluteFill style={{ background: c.soft }}>
      <AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(${960 - v.x * v.z}px, ${540 - v.y * v.z}px) scale(${v.z})` }}>
        <Full>
          <g transform={`${place === 'shop' || place === 'warehouse' ? 'translate(1775 246)' : s.tag ? 'translate(1775 246) scale(.86)' : 'translate(1728 420) scale(1.3)'}`}><Wall place={place} c={c} /></g>
          {place === 'route' && <Route c={c} />}
          {te > 0 && drop < 1.2 && s.tag && (
            <g transform={`translate(1700 ${240 + 1500 * drop * drop}) rotate(${sway + 50 * drop})`} opacity={Math.min(1, te * 8)}>
              <path d={`M0 ${place === 'shop' || place === 'warehouse' ? 0 : place === 'route' ? -24 : -130} V104`} stroke={c.ink} strokeWidth="7" />{place !== 'shop' && place !== 'warehouse' && <circle cy={place === 'route' ? -24 : -130} r="13" fill={c.ink} />}<rect x="-198" y="84" width="396" height="196" rx="34" fill={c.white} /><circle cx="0" cy="106" r="11" fill={c.soft} />
              <SvgText quiet={drop > 0} y={214} mid text={s.tag} w={350} size={58} color={c.ink} lh={1.1} />
            </g>
          )}
          {v.near < 1 && areas.slice(1).map((q, i) => (
            <g key={i} transform={`translate(${PX[i + 1]} ${400 + (T.cut < 0 ? 0 : rise(PX[i + 1])) + live(i + 1)})`}>
              <Person look={lookOf(q.who)} tone={[1, 4, 0][i + 1]} seed={i + 2} c={c} {...REST} tall={1200} blink={blink(t, 1.7 - i * 0.8)} lx={see(PX[i + 1])} ly={0.6} tilt={5 * see(PX[i + 1]) * hears(a.show, a.near)} brow={0.8 * hears(a[`a${i + 2}`], a[`a${i + 3}`] ?? a.near)} talk={talking(t, a[`a${i + 2}`] + 0.35, 0.8)} />
            </g>
          ))}
          <g transform={`translate(${PX[0]} ${400 + (T.cut < 0 ? 0 : rise(PX[0])) + live(0) + 14 * bell((t - on('check') - 0.5) / 0.25)})`}>
            <Person look={me} tone={1} seed={1} c={c} {...REST} tall={1200} blink={blink(t, 0.4)} lx={t < a.show ? 0 : watching} ly={t < a.show ? 0 : t > on('tag') + 0.15 && t < on('q2') - 0.2 ? -0.4 : 0.7}
              brow={Math.max(doubt, areas.length ? hears(a.a1, a.a2 ?? a.near) * 0.8 : 0, k(t, [on('match') + 0.4, on('match') + 0.6, Math.min(on('q1'), NEVER) + 1, Math.min(on('q1'), NEVER) + 1.3], [0, 1, 1, 0]))} mouth={glad ? 'smile' : doubt > 0.2 ? 'wavy' : 'flat'} talk={says}
              tilt={6 * doubt - 4 * bell((t - on('q1') - 0.7) / 0.7) + 5 * bell((t - on('tag') - 0.8) / 0.7) + 1.5 * Math.sin(t * 1.4)} shrug={doubt} left={[-190 - 40 * doubt, 372 - 130 * doubt - live(0)]} right={[190 + 40 * doubt, 372 - 130 * doubt - live(0)]} />
          </g>
          {areas.map((q, i) => {
            const z = inn(t, a[`a${i + 1}`] + 0.05, 0.35, back) * (1 - inn(t, a.near, 0.2));
            return z > 0 && <g key={i} transform={`translate(${PX[i]} ${lookOf(q.who).hat === 'chef' ? 146 : 214}) scale(${z})`}><path d="M-20 -14 L0 24 L20 -14 Z" fill={c.white} /><rect x="-116" y="-190" width="232" height="180" rx="44" fill={c.white} /><g transform="translate(0 -100)"><IconArt icon={q.icon ?? 'object'} trade={s.trade} c={c} t={t} image={image} /></g></g>;
          })}
          <rect x="-600" y={TOP} width="4400" height="900" fill={c.main} /><rect x="-600" y={TOP} width="4400" height="34" fill={c.mainUp} />
          {areas.map((q, i) => <g key={i} opacity={inn(t, i ? a[`a${i + 1}`] - 0.05 : Math.max(T.cut + 0.75, 0), 0.4) * (1 - k(v.near, [0, 0.5], [0, 1]))}><SvgText x={PX[i]} y={TOP + 176} text={q.label} w={740} size={128} max={1} color={c.onMain} /></g>)}
          <g transform={`translate(${OX} ${TOP + 12}) scale(${OS + 0.08 * bounce + 0.05 * land} ${OS - 0.1 * bounce - 0.08 * land})`}><trade.Stand c={c} done={full} image={image} /></g>
          {!hidden && t > T.cut + CUT && t < leave && (
            <>
              {t > a.show && <ellipse cx={b.x} cy={TOP + 18} rx={96 * Math.max(0.2, 1 - b.air / 500)} ry="12" fill={c.ink} opacity={0.25 * k(t, [a.show + 0.3, a.show + 0.5], [0, 1], lin)} />}
              {bot(b, { tilt: 8 * bell((t - on('kick')) / 0.3), lx: t > on('match') && t < on('q1') - 0.2 ? -0.9 : 0.9, ly: -0.35, talk: botTalks })}
            </>
          )}
          {up > 0 && (
            <>
              <ellipse cx={cx} cy={TOP + 14} rx="140" ry="13" fill={c.ink} opacity={0.18 * k(up, [0.9, 1], [0, 1])} />
              <g transform={`translate(${cx} ${cy}) rotate(${-3 - 8 * (1 - up)}) scale(${1 + 0.07 * bell((t - on('match')) / 0.25)})`}><trade.Piece c={c} image={image} /></g>
              {lets < 1 && (() => {
                const hx = cx - 40, hy = cy + 120 + 560 * lets, skin = TONES[3][0];
                return <g><Arm from={[330, 1600]} elbow={[480, 1160]} to={[hx, hy]} sleeve={c.ink} skin={skin} w={104} /><rect x={hx - 24} y={hy - 96} width="50" height="112" rx="25" fill={skin} transform={`rotate(14 ${hx} ${hy})`} /></g>;
              })()}
            </>
          )}
          {fly > 0 && fly < 1 && <g transform={`translate(${700 - 530 * fly} ${610 - 60 * fly - 1000 * fly * (1 - fly)}) rotate(${(Math.atan2(-60 - 1000 * (1 - 2 * fly), -530) * 180) / Math.PI})`}><trade.Token c={c} image={image} /></g>}
          {wave > 0 && wave < 1 && (s.request ? [[OX, 680], [cx, cy]] : [[OX, 680]]).map(([x, y]) => <circle key={x} cx={x} cy={y} r={120 + 90 * wave} fill="none" stroke={c.white} strokeWidth={16 * (1 - wave)} opacity={1 - wave} />)}
        </Full>
        <RuleCard t={t} rule={s.rule} at={a} x={CARD.x} w={CARD.w} floor={FLOOR} c={c} />
        {s.request && <Bubble x={150} y={84} t={t} from={on('request') + 0.1} until={Math.min(on('match'), on('q1') - 0.1, on('myth'), on('rule'), on('quote')) - 0.25} bg={c.white} ink={c.ink} tail="down" tailX={560} size={92} w={900} text={s.request} />}
        {s.chat?.map((q, i) => {
          const qb = bubbleBox(q.q, 940, 66), y = Math.max(310, 102 + qb.h + 44), from = a[`r${i + 1}`];
          return (
            <React.Fragment key={i}>
              <Bubble x={190} y={102} t={t} from={a[`q${i + 1}`]} until={P.qOut(i)} bg={c.main} ink={c.onMain} tail="down" tailX={230} w={940} text={q.q} />
              {/* A long question leaves the other person thinking: three dots, like in a chat. */}
              {t > a[`q${i + 1}`] + 0.9 && t < from && from - a[`q${i + 1}`] > 1.7 && <div data-solid="" style={{ ...put(958, y), width: 192, height: 112, borderRadius: 56, background: c.white, display: 'flex', gap: 18, alignItems: 'center', justifyContent: 'center', transform: `scale(${inn(t, a[`q${i + 1}`] + 0.9, 0.35, back)})`, transformOrigin: '100% 70%', boxShadow: '0 16px 40px rgba(13,10,26,.14)' }}>{[0, 1, 2].map((d) => <div key={d} style={{ width: 24, height: 24, borderRadius: 24, background: c.mute, transform: `translateY(${-16 * Math.max(0, Math.sin(t * 6 - d * 0.9))}px)` }} />)}</div>}
              <Bubble right={1150} y={y} t={t} from={from} until={P.aOut(i)} bg={c.white} ink={c.ink} tail="right" w={800} text={q.a} mark={q.mark ? { text: q.mark, color: c.cardLit, from: from + 0.7 } : undefined} />
            </React.Fragment>
          );
        })}
        <Full>
          <MythBox t={t} text={s.myth} as={s.mythAs} at={a} x={840} floor={FLOOR} c={c} hit={v.hit} />
        </Full>
        {s.quote && qf && (
          <>
            <div data-text="quote" style={{ ...put(110, 48), ...type(fit(s.quote.from, 1400, 54, { max: 1, weight: 500 }).size, c.ink, 500), opacity: quote }}>{s.quote.from}</div>
            <div style={{ ...put(110, 118), ...type(qf.size, c.mainOnSoft, 700, 1.05), opacity: quote, transform: `translateY(${(1 - quote) * 24}px)` }}>{qf.lines.map((l, i) => <div key={i} data-text="quote" style={{ width: 'fit-content' }}>{l}</div>)}</div>
          </>
        )}
      </AbsoluteFill>
      {s.title && <Title t={t} text={s.title} from={T.cut < 0 ? -9 : Math.max(T.cut + 0.5, T.start - 0.1)} from2={T.cut < 0 ? -9 : Math.max(T.cut + 0.9, T.start + 0.6)} until={areas.length ? a.near : Math.min(on('request'), on('q1'), on('myth'), on('rule') + 1.2, on('quote')) - 0.3} y={86} w={areas.length ? 1480 : 1130} size={88} c1={c.ink} c2={c.mainOnSoft} />}
    </AbsoluteFill>
  );
};
