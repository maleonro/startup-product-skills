// The scene for a product that writes to somebody: a big phone that can be read, and the person who reads it and answers.
// Same story as at the counter: it looks like one thing, the second question finds another, and it ends in a rule.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import type { PhoneScene } from './types';
import type { SceneProps } from './ctx';
import { back, bell, blink, inn, io, k, passes, route, talking, type Pos, type Stop } from './motion';
import { Person, REST } from './people';
import { MythBox, RuleCard, thud, ticked } from './Props';
import { Wall } from './trades';
import { at as put, fit, Title, type, widest } from './text';
import { Full } from './cuts';
import { CUT } from './cues.mjs';

export const bg = 'soft' as const;
const TOP = 880, FLOOR = TOP + 14; // the table
const P = { x: 1180, y: 96, w: 610 }; // the phone; its lower part leaves the picture
const HEAD = 132, S = { x: P.x + 20, y: P.y + 20, w: P.w - 40 }; // its screen
const AV = { x: S.x + 82, y: S.y + HEAD / 2 + 44, r: 44 }; // the mascot is the photo of the chat
const ME = { x: 430, y: 500 };
const LINES = { size: 50, lh: 1.16, pad: 24, gap: 24 };

type Msg = { mine: boolean; text: string; at: number; mark?: string; lines: string[]; size: number; w: number; h: number; y: number };
const messages = (s: PhoneScene, T: SceneProps['T']): Msg[] => {
  let y = 34;
  return s.chat.flatMap((q, i) => [{ mine: false, text: q.q, at: T.at[`q${i + 1}`], mark: undefined as string | undefined }, { mine: true, text: q.a, at: T.at[`r${i + 1}`], mark: q.mark }]).map((m) => {
    const f = fit(m.text, S.w - 150, LINES.size, { weight: 600, max: 3 }), w = Math.max(150, widest(f, 600) + 2 * 32), h = f.lines.length * f.size * LINES.lh + 2 * LINES.pad;
    const o = { ...m, ...f, w, h, y };
    y += h + LINES.gap;
    return o;
  });
};
const camera = (s: PhoneScene, T: SceneProps['T'], t: number) => {
  const a = T.at, n = s.chat.length, shots: [number, number, number, number, number][] = [];
  s.chat.forEach((_, i) => {
    shots.push([a[`q${i + 1}`] - 0.3, 985, 530, 1.05, 0.7]);
    if (i === n - 1) shots.push([a[`r${i + 1}`] - 0.1, 955, 522, 1.07, 1.6]);
  });
  if (a.tag !== undefined) shots.push([a.tag - 0.15, 930, 510, 1.06, 0.6]);
  const calm = Math.min(a.myth ?? 1e6, a.rule ?? 1e6, a.quote ?? 1e6);
  if (calm < 1e6) shots.push([calm - 0.3, 960, 540, 1, 0.45]);
  shots.sort((p, q) => p[0] - q[0]);
  let cam = [960, 540, 1];
  shots.forEach(([at, x, y, z, d]) => { const v = k(t, [at, at + d], [0, 1], io); cam = [cam[0] + (x - cam[0]) * v, cam[1] + (y - cam[1]) * v, cam[2] + (z - cam[2]) * v]; });
  return { x: cam[0], y: cam[1] + thud(t, a) * 0.5, z: cam[2] };
};
export const enter = (_s: PhoneScene, _T: SceneProps['T']) => ({ x: AV.x, y: AV.y, r: AV.r, h: 60 });
const stops = (s: PhoneScene, T: SceneProps['T']): Stop[] => {
  const a = T.at, o: Stop[] = [{ a: 0, x: AV.x, y: AV.y, r: AV.r }];
  const hop = (at: number | undefined, h = 16) => at !== undefined && at > o[o.length - 1].a + 0.7 && o.push({ a: at, d: 0.28, x: AV.x, y: AV.y, r: AV.r, h });
  const first = a.q1 ?? 0;
  for (let x = Math.max(T.cut, 0) + CUT + 0.5; x < first - 0.7; x += 0.9) hop(x, 12);
  s.chat.forEach((_, i) => hop(a[`q${i + 1}`]));
  if (a.myth !== undefined) {
    // It jumps out of the phone, kicks the wrong answer away and goes back in.
    o.push({ a: a.myth + 0.15, d: 0.5, x: 1118, y: FLOOR, r: 92, h: 60 }, { a: a.kick - 0.14, d: 0.24, x: 1010, y: FLOOR, r: 92, h: 30 });
    o.push({ a: a.kick + 0.24, d: 0.5, x: AV.x, y: AV.y, r: AV.r, h: 80 });
  }
  hop(a.rule);
  hop(a.check);
  if (s.rule) for (let x = ticked(s.rule, a.check) + 0.35; x < T.end + 0.8; x += 0.92) hop(x);
  o.sort((p, q) => p.a - q.a);
  // Whenever nothing asks it to move for a while, a small hop.
  for (let i = 0; i < o.length; i++) if ((o[i + 1]?.a ?? T.end + 0.8) - o[i].a > 1.7 && o[i].r === AV.r) o.splice(i + 1, 0, { a: o[i].a + 0.9, d: 0.28, x: AV.x, y: AV.y, r: AV.r, h: 14 });
  return o;
};
export const where = (s: PhoneScene, T: SceneProps['T'], t: number): Pos => {
  const b = route(t, stops(s, T)), v = camera(s, T, t);
  return { ...b, x: 960 + (b.x - v.x) * v.z, y: 540 + (b.y - v.y) * v.z, r: b.r * v.z };
};

export const Phone: React.FC<SceneProps<PhoneScene>> = ({ t, s, T, leave, c, props, bot }) => {
  const a = T.at, v = camera(s, T, t), b = route(t, stops(s, T)), n = s.chat.length, NEVER = 1e6, on = (m: string) => a[m] ?? NEVER;
  const me = props.video.people[s.person], ms = React.useMemo(() => messages(s, T), [s, T]);
  const last = on(`r${n}`), done = Math.min(on('myth'), on('rule'), on('quote'));
  const doubt = n > 1 ? inn(t, last - 0.1, 0.4, back) * (1 - inn(t, done, 0.4)) : 0;
  const glad = t > Math.min(on('rule'), on('quote')) + 0.3 || t < last - 0.1;
  const live = 7 * Math.sin(t * 2.4), T0 = T.cut < 0 ? -9 : T.cut;
  const rise = (x: number, h: number) => h * (1 - inn(t, T.cut < 0 ? -9 : passes(T.cut, x) + 0.06, 0.5, back));
  const says = Math.max(...s.chat.map((_, i) => bell((t - on(`r${i + 1}`)) / 0.5)));
  const buzz = Math.max(...s.chat.map((_, i) => (t > on(`q${i + 1}`) - 0.1 && t < on(`q${i + 1}`) + 0.35 ? 1 : 0))) * Math.sin(t * 90) * 4;
  // The chat scrolls only when it no longer fits.
  const room = 1080 - (S.y + HEAD) - 70;
  const scroll = ms.reduce((y, m) => { const need = Math.max(0, m.y + m.h - room); return need > 0 ? y + (need - y) * inn(t, m.at - 0.15, 0.4, io) : y; }, 0);
  const typing = (m: Msg, i: number) => { const from = i ? Math.max(ms[i - 1].at + 0.75, m.at - 1.5) : Math.max(T.cut, 0) + CUT; return t > from && t < m.at; };
  const tag = inn(t, on('tag'), 0.45, back) * (1 - inn(t, done - 0.1, 0.25)), wrong = inn(t, last + 0.5, 0.35, back);
  const shake = t > last + 0.5 ? Math.exp(-(t - last - 0.5) * 5) * Math.sin((t - last - 0.5) * 36) * 5 : 0;
  const tf = s.tag ? fit(s.tag, 560, 76, { max: 2, min: 40 }) : null;
  const quote = inn(t, on('quote'), 0.5), chef = me.hat === 'chef', qf = s.quote && fit(s.quote.text, 1020, 76, { max: 2, min: 40 });
  const inPhone = !(a.myth !== undefined && t > a.myth + 0.1 && t < a.kick + 0.76);
  const mascot = t > T0 + CUT && t < leave && bot(b, { lx: inPhone ? 0.2 : -0.8, ly: 0.2, talk: Math.max(...s.chat.map((q, i) => talking(t, on(`q${i + 1}`) + 0.05, Math.min(1.3, q.q.length / 26)))), tilt: a.kick ? -8 * bell((t - a.kick) / 0.3) : 0 });
  return (
    <AbsoluteFill style={{ background: c.soft }}>
      <AbsoluteFill style={{ transformOrigin: '0 0', transform: `translate(${960 - v.x * v.z}px, ${540 - v.y * v.z}px) scale(${v.z})` }}>
        <Full>
          <g transform="translate(905 640) scale(1.3)"><Wall place={s.place ?? 'home'} c={c} /></g>
          <g transform={`translate(${ME.x} ${ME.y + rise(ME.x, 620) + live})`}>
            <Person look={me} tone={1} seed={1} c={c} {...REST} tall={1200} blink={blink(t, 0.4)} lx={!inPhone ? 0.9 : t > on('tag') && t < on('q2') - 0.3 ? 0.2 : 1} ly={t > on('tag') && t < on('q2') - 0.3 ? -0.8 : 0.1}
              brow={Math.max(doubt, ...s.chat.map((_, i) => bell((t - on(`q${i + 1}`) - 0.6) / 0.9)))} mouth={glad ? 'smile' : 'wavy'} talk={0} tilt={3 + 7 * doubt + 2.6 * Math.sin(t * 1.6)} shrug={doubt}
              left={[-190 - 40 * doubt, 372 - 130 * doubt - live]} right={[214, 268 - 14 * says + 12 * doubt]} />
            {/* Their phone: the big one is this one. */}
            <g transform={`translate(${222 + buzz * 0.6} ${206 - 14 * says + 12 * doubt}) rotate(${10 + buzz})`}><rect x="-42" y="-78" width="84" height="150" rx="18" fill={c.ink} /><rect x="-32" y="-66" width="64" height="126" rx="9" fill={c.white} /><rect x="-32" y="-66" width="64" height="26" rx="8" fill={c.main} /><rect x="-24" y="-28" width="40" height="16" rx="7" fill={c.grey} /><rect x="-12" y="-4" width="36" height="16" rx="7" fill={c.cardLit} /></g>
          </g>
          <rect x="-600" y={TOP} width="3400" height="700" fill={c.main} /><rect x="-600" y={TOP} width="3400" height="30" fill={c.mainUp} />
        </Full>
        {s.tag && tf && tag > 0 && (
          <div data-solid="" style={{ ...put(110, 96), display: 'flex', alignItems: 'center', gap: 30, padding: '28px 46px 28px 32px', background: c.white, borderRadius: 40, opacity: Math.min(1, tag * 2), transform: `rotate(${-2 + shake}deg) scale(${0.5 + 0.5 * tag})`, transformOrigin: '0 50%', boxShadow: '0 18px 44px rgba(13,10,26,.18)' }}>
            <svg width="104" height="104" viewBox="0 0 104 104" style={{ flex: 'none', overflow: 'visible' }}>
              <circle cx="52" cy="52" r={50 + 5 * bell((t - last - 0.6) / 0.3)} fill={wrong > 0.4 ? c.ink : c.mainOnWhite} />
              {wrong > 0.4 ? <path d="M52 26 V58 M52 77 V78" stroke={c.white} strokeWidth="13" strokeLinecap="round" /> : <path d="M28 54 L45 71 L77 36" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - inn(t, on('tag') + 0.25, 0.3)} stroke={c.white} strokeWidth="12" fill="none" strokeLinecap="round" strokeLinejoin="round" />}
            </svg>
            <div style={type(tf.size, c.ink, 700, 1.06)}>{tf.lines.map((l, i) => <div key={i} data-text="tag" style={{ width: 'fit-content' }}>{l}</div>)}</div>
          </div>
        )}
        <div style={{ ...put(P.x, P.y), width: P.w, height: 1300, borderRadius: 84, background: c.ink, transform: `translate(${buzz}px, ${rise(P.x + P.w / 2, 1100)}px)`, boxShadow: '0 30px 80px rgba(13,10,26,.3)' }}>
          <div style={{ position: 'absolute', left: 20, top: 20, width: S.w, height: 1260, borderRadius: 66, overflow: 'hidden', background: c.pale }}>
            {ms.map((m, i) => {
              const z = inn(t, m.at, 0.38, back), under = m.mark ? inn(t, m.at + 0.7, 0.7) : 0, y = HEAD + m.y - scroll;
              return (
                <React.Fragment key={i}>
                  {typing(m, i) && (
                    <div style={{ position: 'absolute', top: y, ...(m.mine ? { right: 30 } : { left: 30 }), width: 170, height: 92, borderRadius: 40, background: m.mine ? c.cardLit : c.white, display: 'flex', gap: 16, alignItems: 'center', justifyContent: 'center' }}>{[0, 1, 2].map((d) => <div key={d} style={{ width: 22, height: 22, borderRadius: 22, background: c.mute, transform: `translateY(${-14 * Math.max(0, Math.sin(t * 7 - d * 0.9))}px)` }} />)}</div>
                  )}
                  {t >= m.at && (
                    <div style={{ position: 'absolute', top: y, ...(m.mine ? { right: 30 } : { left: 30 }), width: m.w, padding: `${LINES.pad}px 32px`, borderRadius: m.mine ? '40px 40px 12px 40px' : '40px 40px 40px 12px', background: m.mine ? c.cardLit : c.white, ...type(m.size, c.ink, 600, LINES.lh), opacity: Math.min(1, z * 2), transform: `scale(${0.6 + 0.4 * z})`, transformOrigin: m.mine ? '100% 100%' : '0% 100%' }}>
                      {m.lines.map((l, j) => {
                        const p = m.mark ? l.toLowerCase().indexOf(m.mark.toLowerCase()) : -1, all = m.mark && p < 0 && m.mark.toLowerCase().includes(l.toLowerCase());
                        const pen = { background: `linear-gradient(${c.softDown},${c.softDown}) no-repeat 0 92% / ${under * 100}% 38%` };
                        return <div key={j} data-text={y > HEAD - 4 ? 'chat' : undefined} style={{ width: 'fit-content' }}>{all ? <span style={pen}>{l}</span> : p < 0 ? l : <>{l.slice(0, p)}<span style={pen}>{l.slice(p, p + m.mark!.length)}</span>{l.slice(p + m.mark!.length)}</>}</div>;
                      })}
                    </div>
                  )}
                </React.Fragment>
              );
            })}
            <div style={{ position: 'absolute', left: 0, top: 0, right: 0, height: HEAD, background: c.main, display: 'flex', alignItems: 'center', paddingLeft: 156 }}>
              <div style={{ position: 'absolute', left: 30, top: HEAD / 2 - 52, width: 104, height: 104, borderRadius: 60, background: c.white, opacity: 0.9 }} />
              <div data-text="contact" style={type(fit(s.contact ?? props.video.meta.brand.name, S.w - 200, 60, { max: 1 }).size, c.onMain)}>{s.contact ?? props.video.meta.brand.name}</div>
            </div>
          </div>
        </div>
        <RuleCard t={t} rule={s.rule} at={a} x={606} w={544} floor={FLOOR} c={c} from={[120, 640]} />
        <Full>
          <MythBox t={t} text={s.myth} as={s.mythAs} at={a} x={840} floor={FLOOR} c={c} hit={thud(t, a)} dir={-1} />
          {mascot}
        </Full>
        {s.quote && qf && (
          <>
            <div data-text="quote" style={{ ...put(110, 40), ...type(fit(s.quote.from, 1020, 50, { max: 1, weight: 500 }).size, c.ink, 500), opacity: quote }}>{s.quote.from}</div>
            <div style={{ ...put(110, 104), ...type(qf.size, c.mainOnSoft, 700, 1.05), opacity: quote, transform: `translateY(${(1 - quote) * 24}px)` }}>{qf.lines.map((l, i) => <div key={i} data-text="quote" style={{ width: 'fit-content' }}>{l}</div>)}</div>
          </>
        )}
      </AbsoluteFill>
      {s.title && <Title t={t} text={s.title} from={T.cut < 0 ? -9 : Math.max(T.cut + 0.5, T.start - 0.1)} from2={T.cut < 0 ? -9 : Math.max(T.cut + 0.9, T.start + 0.6)} until={on('q1') - 0.35} y={chef ? 60 : 80} w={1020} size={88} c1={c.ink} c2={c.mainOnSoft} />}
    </AbsoluteFill>
  );
};
