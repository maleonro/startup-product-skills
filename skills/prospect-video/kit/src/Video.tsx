import React from 'react';
import { AbsoluteFill, Audio, Easing, Loop, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { D, DEFAULT_ACCENT, FONT, FPS, MONO } from './theme';
import { SceneBody } from './scenes';
import type { Beat, Meta, Props } from './types';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const TAIL = 1.4; // seconds of calm after the last line

export const totalFrames = (p: Props) => Math.ceil((p.timeline.total + TAIL) * FPS);

/** One scene: fades in with its line, stays until the next line starts. */
const Shell: React.FC<{ beat: Beat; meta: Meta; words: number[]; dur: number; frames: number }> = ({ beat, meta, words, dur, frames }) => {
  const f = useCurrentFrame();
  const accent = meta.accent ?? DEFAULT_ACCENT;
  const a = interpolate(f, [0, 8, frames - 8, frames], [0, 1, 1, 0], clamp);
  return (
    <AbsoluteFill style={{ opacity: a }}>
      {beat.kicker && (
        <div style={{ position: 'absolute', left: 96, top: 64, fontSize: 30, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', color: accent }}>{beat.kicker}</div>
      )}
      <div style={{ position: 'absolute', right: 96, top: 64, textAlign: 'right', maxWidth: 760 }}>
        <div style={{ fontSize: 28, fontWeight: 600, color: D.mute }}>{meta.brand}</div>
        {beat.sample && (
          <div style={{ display: 'inline-block', marginTop: 12, fontSize: 20, letterSpacing: '0.1em', textTransform: 'uppercase', color: D.text, border: `1.5px solid ${D.dim}`, borderRadius: 999, padding: '4px 14px' }}>
            {meta.sampleLabel ?? 'Example'}
          </div>
        )}
        {beat.source && <div style={{ fontFamily: MONO, fontSize: 19, color: D.dim, marginTop: 12 }}>{beat.source}</div>}
      </div>
      <div style={{ position: 'absolute', left: 96, right: 96, top: 170, bottom: 270, display: 'flex', alignItems: 'center' }}>
        <SceneBody scene={beat.scene} accent={accent} locale={meta.locale} words={words} dur={dur} say={beat.say} />
      </div>
    </AbsoluteFill>
  );
};

const CamBox: React.FC<{ src: string; frames: number; accent: string }> = ({ src, frames, accent }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inn = spring({ frame: f, fps, config: { damping: 16, stiffness: 140 } });
  const out = interpolate(f, [frames - 10, frames], [1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
  const s = inn * out;
  return (
    <div style={{ position: 'absolute', left: 64, bottom: 56, width: 352, height: 198, borderRadius: 22, overflow: 'hidden', border: `3px solid ${D.line}`, boxShadow: `0 0 0 2px ${accent}33, 0 18px 50px rgba(0,0,0,0.6)`, transform: `scale(${s})`, transformOrigin: 'bottom left', opacity: s }}>
      <Loop durationInFrames={Math.max(30, 15 * fps)}>
        <OffthreadVideo src={staticFile(src)} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </Loop>
    </div>
  );
};

export const Video: React.FC<Props> = ({ video, timeline, assets }) => {
  const { meta, beats } = video;
  const accent = meta.accent ?? DEFAULT_ACCENT;
  const total = totalFrames({ video, timeline, assets });
  const camSecs = meta.cam?.seconds ?? 8;
  const mode = meta.cam?.show ?? 'opening';
  const camWins: [number, number][] = !assets.cam
    ? []
    : mode === 'always'
      ? [[0, total]]
      : mode === 'opening+closing'
        ? [[0, Math.round(camSecs * FPS)], [total - Math.round(camSecs * FPS), total]]
        : [[0, Math.round(camSecs * FPS)]];
  const showCam = (frame: number) => camWins.some(([a, b]) => frame >= a && frame < b);

  return (
    <AbsoluteFill style={{ background: D.bg, fontFamily: FONT, color: D.text }}>
      {assets.voice !== 'placeholder.wav' && <Audio src={staticFile(assets.voice)} />}
      {beats.map((b, i) => {
        const t = timeline.beats.find((x) => x.id === b.id)!;
        const from = Math.round(t.start * FPS);
        const next = timeline.beats[i + 1];
        const to = next ? Math.round(next.start * FPS) : total;
        const rel = t.words.map((w) => w - t.start);
        return (
          <Sequence key={b.id} from={from} durationInFrames={Math.max(1, to - from)}>
            <Shell beat={b} meta={meta} words={rel} dur={t.end - t.start} frames={to - from} />
            {meta.captions !== false && b.scene.type !== 'statement' && b.scene.type !== 'cta' && (
              <Caption text={b.say} left={assets.cam && showCam(from) ? 464 : 96} />
            )}
          </Sequence>
        );
      })}
      {camWins.map(([a, b], i) => (
        <Sequence key={i} from={a} durationInFrames={Math.max(1, b - a)}>
          <CamBox src={assets.cam!} frames={b - a} accent={accent} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const Caption: React.FC<{ text: string; left: number }> = ({ text, left }) => (
  <div style={{ position: 'absolute', left, right: 96, bottom: 64, fontSize: 36, lineHeight: 1.3, color: D.text, textAlign: 'left', maxHeight: 150, overflow: 'hidden' }}>{text}</div>
);
