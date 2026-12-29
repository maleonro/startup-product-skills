// The greeting: a real person, filmed with a phone, says the prospect's name before the story starts.
import React from 'react';
import { AbsoluteFill, Loop, OffthreadVideo, Sequence, staticFile } from 'remotion';
import type { StoryProps } from './types';
import type { Palette } from './theme';
import { back, inn, io, k, type Pos } from './motion';
import { at as put, fit, type } from './text';
import { Header } from './Header';

/** Story times are seconds from the first word; the video starts `offset` seconds before that. */
export const Offset = React.createContext(0);

export const Circle: React.FC<{ src: string; at: number; t: number; x: number; y: number; size: number; ring: string; muted?: boolean; loop?: boolean; pop?: number }> = ({ src, at, t, x, y, size, ring, muted, loop, pop }) => {
  const off = React.useContext(Offset);
  const s = pop ?? inn(t, at, 0.45, back);
  const v = <OffthreadVideo src={staticFile(src)} muted={muted} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />;
  return (
    <div data-solid="" style={{ ...put(x - size / 2, y - size / 2), width: size, height: size, borderRadius: size, overflow: 'hidden', boxShadow: `0 0 0 ${Math.round(size * 0.022)}px ${ring}, 0 24px 60px rgba(13,10,26,.22)`, transform: `scale(${s})` }}>
      <Sequence from={Math.round((at + off) * 30)} layout="none">{loop ? <Loop durationInFrames={90} layout="none">{v}</Loop> : v}</Sequence>
    </div>
  );
};

export const SPOT = { x: 1390, y: 540, size: 640 };
/** Where the mascot is while it takes over from the circle. */
export const shrink = 0.5;

export const Hello: React.FC<{ t: number; props: StoryProps; c: Palette; to: Pos }> = ({ t, props, c, to }) => {
  const h = props.assets.hello!, H = props.video.hello!;
  const go = k(t, [-shrink, 0], [0, 1], io), size = SPOT.size + (to.r * 2 - SPOT.size) * go;
  const title = fit(H.title, 860, 150, { max: 2 }), out = 1 - inn(t, -shrink - 0.1, 0.25), below = 400 + title.lines.length * title.size * 1.05;
  const start = -h.seconds;
  if (t >= 0) return null;
  const a = (n: number) => (n === 0 ? 1 : inn(t, start + n * 0.25, 0.45)); // the name is there from the very first frame: it is the thumbnail
  return (
    <AbsoluteFill style={{ background: c.pale, opacity: 1 - k(t, [-0.28, 0], [0, 1]) }}>
      <Header props={props} color={c.ink} dot={c.mainOnPale} />
      <div style={{ ...put(110, 360), ...type(title.size, c.ink, 700, 1.05), opacity: out }}>{title.lines.map((l, i) => <div key={i} data-text="hello" style={{ width: 'fit-content', color: i ? c.mainOnPale : c.ink, opacity: a(i) }}>{l}</div>)}</div>
      <div data-text="hello" style={{ ...put(110, below), ...type(fit(H.name, 860, 60, { max: 1, weight: 600 }).size, c.ink, 600), opacity: out * a(1.4) }}>{H.name}</div>
      <div data-text="hello" style={{ ...put(110, below + 76), ...type(fit(H.role, 860, 46, { max: 1, weight: 500 }).size, c.mainOnPale, 500), opacity: out * a(1.8) }}>{H.role}</div>
      <Circle src={h.src} at={start} t={t} x={SPOT.x + (to.x - SPOT.x) * go} y={SPOT.y + (to.y - to.r - SPOT.y) * go} size={size} ring={c.main} pop={1} muted={!!h.voice} />
    </AbsoluteFill>
  );
};
