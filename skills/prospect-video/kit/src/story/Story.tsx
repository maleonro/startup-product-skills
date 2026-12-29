// Mode C: puts the scenes one after the other, carries the mascot across the transitions and plays the sound.
import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import type { AskScene, BoardScene, GroupsScene, MoneyScene, PhoneScene, StoryProps, StoryScene, TalkScene } from './types';
import { CUT, cutPasses, storyBeats, storyTimes, TAIL } from './cues.mjs';
import type { SceneProps, Times } from './ctx';
import { blink, inn, k, route, type Pos } from './motion';
import { palette } from './theme';
import { FAMILY, at as put, fit, type, useFont } from './text';
import { Mascot } from './mascot';
import { Full, Transition } from './cuts';
import { Hello, Offset } from './Hello';
import { Probe } from './Probe';
import * as GroupsM from './Groups';
import * as TalkM from './Talk';
import * as PhoneM from './Phone';
import * as BoardM from './Board';
import * as MoneyM from './Money';
import * as AskM from './Ask';

const FPS = 30;
/** Height of the strip with the script in a preview without a voice. */
export const STRIP = 180;
export const storyFrames = (p: StoryProps) => Math.round(((p.assets.hello?.seconds ?? 0) + p.timeline.total + TAIL) * FPS);

type Enter = { x: number; y: number; r: number; h: number; dips?: boolean };
const enterOf = (s: StoryScene, T: Times, p: StoryProps): Enter => (s.type === 'groups' ? GroupsM.enter(s) : s.type === 'talk' ? TalkM.enter(s, T) : s.type === 'phone' ? PhoneM.enter(s, T) : s.type === 'board' ? BoardM.enter() : s.type === 'money' ? MoneyM.enter() : AskM.enter(s, T, p));
const whereOf = (s: StoryScene, T: Times, t: number, p: StoryProps): Pos => (s.type === 'groups' ? GroupsM.where(s, T, t) : s.type === 'talk' ? TalkM.where(s, T, t) : s.type === 'phone' ? PhoneM.where(s, T, t) : s.type === 'board' ? BoardM.where(s, T, t) : s.type === 'money' ? MoneyM.where(s, T, t) : AskM.where(s, T, t, p));
const BG = { groups: 'pale', talk: 'soft', phone: 'soft', board: 'soft', money: 'pale', ask: 'main' } as const;

export const Story: React.FC<StoryProps> = (props) => {
  const { video, timeline, assets, draft, probe } = props;
  const { meta, scenes } = video;
  const off = assets.hello?.seconds ?? 0;
  const t = useCurrentFrame() / FPS - off;
  const c = React.useMemo(() => palette(meta.brand, video.uniform, video.mascot?.color), [meta.brand, video.uniform, video.mascot?.color]);
  const times = React.useMemo(() => storyTimes(video, timeline) as Times[], [video, timeline]);
  const ready = useFont(meta.brand.font, assets.font);
  if (!ready) return null;
  const kind = { shape: video.mascot?.shape ?? 'badge', image: assets.mascot, initial: meta.brand.name[0].toUpperCase() } as const;
  const botAt = (id: string): SceneProps['bot'] => (pos, f = {}) => <Mascot id={id} pos={pos} c={c} kind={kind} blink={blink(t, 2)} {...f} />;
  const draw = (s: StoryScene, i: number) => {
    const base = { t, T: times[i], leave: times[i + 1]?.cut ?? 999, c, props, bot: botAt(`bot${i}`) };
    if (s.type === 'groups') return <GroupsM.Groups {...base} s={s as GroupsScene} />;
    if (s.type === 'talk') return <TalkM.Talk {...base} s={s as TalkScene} />;
    if (s.type === 'phone') return <PhoneM.Phone {...base} s={s as PhoneScene} />;
    if (s.type === 'board') return <BoardM.Board {...base} s={s as BoardScene} />;
    if (s.type === 'money') return <MoneyM.Money {...base} s={s as MoneyScene} />;
    return <AskM.Ask {...base} s={s as AskScene} />;
  };
  const cross = scenes.map((s, i) => {
    const at = times[i].cut;
    if (!i || t < at || t > at + CUT) return null;
    const from = whereOf(scenes[i - 1], times[i - 1], at, props), e = enterOf(s, times[i], props);
    const b = route(t, [{ a: -999, x: from.x, y: from.y, r: from.r }, { a: at + 0.12, d: e.dips ? 0.72 : CUT - 0.17, x: e.x, y: e.y, r: e.r, h: e.h }]);
    const sink = e.dips ? k(t, [at + 0.8, at + 0.93], [0, 150], (n) => n * n) : 0;
    return <Full key={i}><clipPath id="cross"><rect x="-200" y="-400" width="2400" height={e.dips && t > at + 0.7 ? 400 + e.y + 6 : 2000} /></clipPath><g clipPath="url(#cross)">{botAt('botx')({ ...b, y: b.y + sink, sq: e.dips ? 0 : b.sq }, { lx: e.dips ? -0.7 : 0.6, ly: 0.4, ring: s.type === 'ask' })}</g></Full>;
  });
  const askAt = scenes.reduce((m, s, i) => (s.type === 'ask' ? times[i].cut : m), 1e6);
  const label = meta.label ?? '';
  const moving = scenes.some((_, i) => i > 0 && t >= times[i].cut - 0.05 && t <= times[i].cut + CUT + 0.05) || (t > -0.6 && t < 0 && off > 0);
  const line = draft ? storyBeats(video).map((b: { id: string; say: string }) => ({ b, l: timeline.beats.find((x) => x.id === b.id)! })).filter(({ l }: { l: { start: number } }) => l.start <= t + 0.05).pop() : undefined;
  return (
    <Offset.Provider value={off}>
      <AbsoluteFill style={{ fontFamily: FAMILY, background: c.pale, height: 1080, overflow: 'hidden' }}>
        {assets.voice && <Sequence from={Math.round(off * FPS)} layout="none"><Audio src={staticFile(assets.voice)} /></Sequence>}
        {assets.fx && <Sequence from={Math.round(off * FPS)} layout="none"><Audio src={staticFile(assets.fx)} /></Sequence>}
        {assets.hello?.voice && <Audio src={staticFile(assets.hello.voice)} />}
        {scenes.map((s, i) => {
          if (t > (times[i + 1]?.cut ?? 999) + CUT || t < -0.35) return null;
          if (!i) return <React.Fragment key={i}>{draw(s, i)}</React.Fragment>;
          const b = BG[s.type];
          return <Transition key={i} t={t} at={times[i].cut} kind={s.cut ?? 'sweep'} color={c[b]} shade={b === 'main' ? c.mainUp : b === 'soft' ? c.softDown : c.cardLit} c={c}>{draw(s, i)}</Transition>;
        })}
        {cross}
        {off > 0 && t < 0 && <Hello t={t} props={props} c={c} to={{ ...enterOf(scenes[0], times[0], props), sq: 0, rot: 0, air: 0 }} />}
        {label && <div data-text="label" style={{ position: 'absolute', right: 60, top: 16, ...type(fit(label, 520, 44, { max: 1, weight: 500 }).size, t > askAt + cutPasses(1500) ? c.onMain : c.ink, 500) }}>{label}</div>}
      </AbsoluteFill>
      {draft && (
        <div style={{ position: 'absolute', left: 0, top: 1080, width: 1920, height: STRIP, background: '#111', color: '#fff', fontFamily: FAMILY }}>
          <div style={{ ...put(40, 16), fontSize: 24, color: '#ffd166' }}>{meta.locale.startsWith('es') ? 'Vista previa sin voz: tiempos aproximados. Lo que dirá la voz:' : meta.locale.startsWith('pt') ? 'Prévia sem voz: tempos aproximados. O que a voz vai dizer:' : 'Preview without a voice: rough timing. What the voice will say:'}</div>
          {line && t < line.l.end + 0.3 && <div style={{ ...put(40, 60), width: 1840, ...type(fit(line.b.say, 1840, 42, { max: 2, weight: 600 }).size, '#fff', 600, 1.2), opacity: inn(t, line.l.start - 0.05, 0.15) }}>{fit(line.b.say, 1840, 42, { max: 2, weight: 600 }).lines.map((x, i) => <div key={i}>{x}</div>)}</div>}
        </div>
      )}
      {probe && <Probe t={t} skip={moving} />}
    </Offset.Provider>
  );
};
