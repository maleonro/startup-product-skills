import React from 'react';
import { AbsoluteFill, Audio, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { D, DEFAULT_ACCENT, FONT, FPS } from './theme';
import { SceneBody } from './scenes';
import type { Beat, Meta, Props } from './types';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const TAIL = 1.4; // seconds of calm after the last line
const FADE = 8; // frames of cross-fade between two lines. The new scene covers the old one: no flash of black.

export const totalFrames = (p: Props) => Math.ceil((p.timeline.total + TAIL) * FPS);

/** "1 · Who you sell to" -> "01 — WHO YOU SELL TO": number in the accent, name in grey. */
const Kicker: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const m = text.match(/^(\d+)\s*[·—-]\s*(.*)$/);
  return (
    <div style={{ position: 'absolute', left: 96, top: 64, fontSize: 26, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: D.mute }}>
      {m ? (
        <>
          <span style={{ color: accent }}>{m[1].padStart(2, '0')}</span> — {m[2]}
        </>
      ) : (
        text
      )}
    </div>
  );
};

/** Short captions: 5 words at a time, the chunk being spoken now. */
const Caption: React.FC<{ say: string; words: number[]; breakAt?: number }> = ({ say, words, breakAt }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toks = say.split(/\s+/).filter(Boolean);
  const now = f / fps;
  let i = 0;
  words.forEach((w, k) => {
    if (w <= now) i = k;
  });
  // On a stat, a chunk never runs past the word where the number lands, so the caption does not say it first.
  const b = breakAt ?? Infinity;
  const c = i < b ? Math.floor(i / 5) * 5 : b + Math.floor((i - b) / 5) * 5;
  const text = toks.slice(c, i < b ? Math.min(c + 5, b) : c + 5).join(' ');
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom: 64, display: 'flex', justifyContent: 'center' }}>
      <div style={{ maxWidth: 1000, background: D.card, border: `2px solid ${D.line}`, borderRadius: 18, padding: '14px 32px', fontSize: 44, fontWeight: 600, color: D.text, textAlign: 'center', lineHeight: 1.2 }}>{text}</div>
    </div>
  );
};

/** One scene. It fades IN over the previous one (opaque background, so the old one is covered) and never fades out. */
const Shell: React.FC<{ beat: Beat; meta: Meta; words: number[]; dur: number; frames: number; first: boolean }> = ({ beat, meta, words, dur, frames, first }) => {
  const f = useCurrentFrame();
  const accent = meta.accent ?? DEFAULT_ACCENT;
  // The opaque background covers the old scene in frames 0-3; the new content fades in over frames 3-8,
  // so two texts are never on screen together.
  const bg = first ? 1 : interpolate(f, [0, 3], [0, 1], clamp);
  const body = first ? 1 : interpolate(f, [3, FADE], [0, 1], clamp);
  const push = interpolate(f, [0, frames], [1, 1.03], clamp); // a slow push-in: nothing sits perfectly still
  const t = beat.scene.type;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: D.bg, opacity: bg }} />
      <AbsoluteFill style={{ opacity: body }}>
      {beat.kicker && <Kicker text={beat.kicker} accent={accent} />}
      {beat.source && !beat.sample && <div style={{ position: 'absolute', left: 96, top: 108, fontSize: 24, color: D.mute }}>{beat.source}</div>}
      <div style={{ position: 'absolute', left: 96, right: 96, top: 170, bottom: 270, display: 'flex', alignItems: 'center', transform: `scale(${push})` }}>
        <SceneBody scene={beat.scene} accent={accent} locale={meta.locale} words={words} dur={dur} say={beat.say} first={first} />
      </div>
      {meta.captions !== false && t !== 'statement' && t !== 'cta' && <Caption say={beat.say} words={words} breakAt={beat.scene.type === 'stat' ? beat.scene.atWord : undefined} />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const CamBox: React.FC<{ src: string; frames: number; instant: boolean }> = ({ src, frames, instant }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = instant ? 1 : spring({ frame: f, fps, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(f, [frames - 10, frames], [1, 0], clamp);
  const s = inn * out;
  return (
    <div style={{ position: 'absolute', left: 64, bottom: 56, width: 352, height: 198, borderRadius: 22, overflow: 'hidden', border: `3px solid ${D.line}`, boxShadow: '0 18px 50px rgba(0,0,0,0.6)', transform: `scale(${s})`, transformOrigin: 'bottom left', opacity: s }}>
      <Loop durationInFrames={Math.max(30, 15 * fps)}>
        <OffthreadVideo src={staticFile(src)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </Loop>
    </div>
  );
};

export const Video: React.FC<Props> = ({ video, timeline, assets }) => {
  const { meta, beats } = video;
  const total = totalFrames({ video, timeline, assets });
  const camSecs = meta.cam?.seconds ?? 8;
  const mode = meta.cam?.show ?? 'opening';
  const tb = timeline.beats;
  const hasSample = beats.some((b) => b.sample);

  // Camera windows follow the lines: the box leaves at the END of the line that contains `seconds`, never mid-word.
  const openEnd = Math.round((tb.find((b) => b.end >= camSecs) ?? tb[tb.length - 1]).end * FPS);
  const closeStart = Math.round((tb.find((b) => b.end >= timeline.total - camSecs) ?? tb[0]).start * FPS);
  let camWins: [number, number][] = [];
  if (assets.cam) {
    if (mode === 'always' || (mode === 'opening+closing' && closeStart <= openEnd)) camWins = [[0, total]];
    else if (mode === 'opening+closing') camWins = [[0, openEnd], [closeStart, total]];
    else camWins = [[0, openEnd]];
  }

  return (
    <AbsoluteFill style={{ background: D.bg, fontFamily: FONT, color: D.text }}>
      {assets.voice !== 'placeholder.wav' && <Audio src={staticFile(assets.voice)} />}
      {beats.map((b, i) => {
        const t = tb.find((x) => x.id === b.id)!;
        const from = Math.round(t.start * FPS);
        const next = tb[i + 1];
        const to = next ? Math.round(next.start * FPS) : total;
        // The old scene stays FADE frames under the next one while it fades in.
        const len = Math.max(1, to - from + (next ? FADE : 0));
        return (
          <Sequence key={b.id} from={from} durationInFrames={len}>
            <Shell beat={b} meta={meta} words={t.words.map((w) => w - t.start)} dur={t.end - t.start} frames={len} first={i === 0} />
          </Sequence>
        );
      })}
      <div style={{ position: 'absolute', right: 96, top: 64, textAlign: 'right' }}>
        <div style={{ fontSize: 28, fontWeight: 600, color: D.mute }}>{meta.brand}</div>
        {hasSample && (
          <div style={{ display: 'inline-block', marginTop: 12, fontSize: 22, fontWeight: 600, letterSpacing: '0.04em', color: D.text, background: D.card, border: `2px solid ${D.line}`, borderRadius: 999, padding: '6px 18px' }}>
            {meta.samplePill ?? 'Example data'}
          </div>
        )}
      </div>
      {camWins.map(([a, b], i) => (
        <Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)}>
          <CamBox src={assets.cam!} frames={b - a} instant={a === 0} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
