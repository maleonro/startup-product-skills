import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { D, FONT } from './theme';
import type { Scene } from './types';

const ease = Easing.bezier(0.23, 1, 0.32, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0 to 1 over `dur` seconds from `at` seconds (time relative to the start of the line). */
const ramp = (f: number, fps: number, at: number, dur = 0.45) =>
  interpolate(f, [at * fps, (at + dur) * fps], [0, 1], { ...clamp, easing: ease });
const useIn = (at: number, dur = 0.45) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return ramp(f, fps, at, dur);
};

type Ctx = {
  accent: string;
  locale: string;
  /** Start of each spoken word, in seconds from the start of THIS line. */
  words: number[];
  /** Length of the line in seconds. */
  dur: number;
  say: string;
};

const Title: React.FC<{ text?: string; at?: number }> = ({ text, at = 0.1 }) => {
  const a = useIn(at);
  if (!text) return null;
  return (
    <div style={{ fontSize: 56, fontWeight: 600, color: D.text, letterSpacing: '-0.015em', opacity: a, transform: `translateY(${(1 - a) * 14}px)`, marginBottom: 44 }}>
      {text}
    </div>
  );
};

/** Splits "a ==b c== d" into words with an accent flag. */
const parseMarks = (text: string) => {
  let hl = false;
  return text.split(/\s+/).filter(Boolean).map((tok) => {
    if (tok.startsWith('==')) hl = true;
    const out = { w: tok.replace(/==/g, ''), hl };
    if (tok.endsWith('==')) hl = false;
    return out;
  });
};

export const Statement: React.FC<{ s: Extract<Scene, { type: 'statement' }> } & Ctx> = ({ s, accent, words, dur, say }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toks = parseMarks(s.text ?? say);
  const spoken = say.split(/\s+/).filter(Boolean).length;
  const synced = toks.length === spoken && words.length === spoken;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 26px', fontSize: 104, fontWeight: 600, lineHeight: 1.12, letterSpacing: '-0.025em', maxWidth: 1650 }}>
      {toks.map((t, i) => {
        const at = synced ? words[i] : (i / toks.length) * Math.max(1, dur - 0.8);
        const lit = interpolate(f, [at * fps, at * fps + 6], [0, 1], { ...clamp });
        const color = lit > 0.5 ? (t.hl ? accent : D.text) : D.dim;
        return (
          <span key={i} style={{ color, transition: 'none' }}>
            {t.w}
          </span>
        );
      })}
    </div>
  );
};

export const Stat: React.FC<{ s: Extract<Scene, { type: 'stat' }> } & Ctx> = ({ s, accent, locale, words }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = s.atWord !== undefined && words[s.atWord] !== undefined ? words[s.atWord] : 0.3;
  const v = Math.round(interpolate(f, [start * fps, (start + 1.1) * fps], [0, s.value], { ...clamp, easing: ease }));
  const lab = useIn(start + 0.9);
  return (
    <div>
      <div style={{ fontSize: 300, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.04em', color: accent, fontVariantNumeric: 'tabular-nums' }}>
        {s.prefix ?? ''}
        {v.toLocaleString(locale)}
        {s.suffix ?? ''}
      </div>
      <div style={{ fontSize: 64, fontWeight: 600, color: D.text, marginTop: 28, opacity: lab, transform: `translateY(${(1 - lab) * 14}px)` }}>{s.label}</div>
      {s.sub && <div style={{ fontSize: 36, color: D.mute, marginTop: 16, opacity: lab }}>{s.sub}</div>}
    </div>
  );
};

export const Table: React.FC<{ s: Extract<Scene, { type: 'table' }> } & Ctx> = ({ s, accent, words, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = s.rows.length;
  const step = Math.min(0.5, Math.max(0.15, (dur - 1.6) / Math.max(1, n)));
  const hlAt = s.hlAtWord !== undefined && words[s.hlAtWord] !== undefined ? words[s.hlAtWord] : dur * 0.6;
  const hlA = useIn(hlAt, 0.5);
  const cols = s.rows[0]?.length ?? 1;
  const grid = (s.widths ?? Array(cols).fill(1)).map((w) => `${w}fr`).join(' ');
  const header = useIn(0.2);
  return (
    <div style={{ width: '100%' }}>
      <Title text={s.title} />
      {s.head && (
        <div style={{ display: 'grid', gridTemplateColumns: grid, gap: 24, padding: '0 28px 14px', fontSize: 24, letterSpacing: '0.08em', textTransform: 'uppercase', color: D.mute, opacity: header }}>
          {s.head.map((h, i) => (
            <div key={i}>{h}</div>
          ))}
        </div>
      )}
      {s.rows.map((r, i) => {
        const a = ramp(f, fps, 0.5 + i * step);
        const hl = (s.hl ?? []).includes(i);
        return (
          <div
            key={i}
            style={{
              display: 'grid',
              gridTemplateColumns: grid,
              gap: 24,
              alignItems: 'center',
              padding: '0 28px',
              height: 84,
              marginBottom: 10,
              fontSize: 34,
              color: D.text,
              background: hl ? `rgba(255,255,255,${0.02 + hlA * 0.05})` : D.card,
              border: `2px solid ${hl && hlA > 0.5 ? accent : D.line}`,
              borderRadius: 14,
              opacity: a,
              transform: `translateY(${(1 - a) * 16}px)`,
            }}
          >
            {r.map((c, j) => (
              <div key={j} style={{ fontWeight: j === 0 ? 600 : 400, color: j === 0 ? D.text : D.mute, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {c}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
};

export const People: React.FC<{ s: Extract<Scene, { type: 'people' }> } & Ctx> = ({ s, accent, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.min(0.6, Math.max(0.2, (dur - 1.4) / Math.max(1, s.people.length)));
  return (
    <div style={{ width: '100%' }}>
      <Title text={s.title} />
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${s.people.length}, 1fr)`, gap: 32 }}>
        {s.people.map((p, i) => {
          const a = ramp(f, fps, 0.5 + i * step);
          const ini = p.name.split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
          return (
            <div key={i} style={{ background: D.card, border: `2px solid ${D.line}`, borderRadius: 20, padding: '36px 36px 40px', opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
              <div style={{ width: 92, height: 92, borderRadius: 46, border: `3px solid ${accent}`, color: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 700, marginBottom: 28 }}>{ini}</div>
              <div style={{ fontSize: 44, fontWeight: 600, color: D.text, lineHeight: 1.1 }}>{p.name}</div>
              <div style={{ fontSize: 30, color: D.mute, marginTop: 12, lineHeight: 1.25 }}>{p.title}</div>
              {p.company && <div style={{ fontSize: 30, color: D.text, marginTop: 8 }}>{p.company}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Messages: React.FC<{ s: Extract<Scene, { type: 'messages' }> } & Ctx> = ({ s, accent, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.min(0.8, Math.max(0.25, (dur - 1.6) / Math.max(1, s.messages.length)));
  return (
    <div style={{ width: '100%' }}>
      <Title text={s.title} />
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${s.messages.length}, 1fr)`, gap: 28 }}>
        {s.messages.map((m, i) => {
          const a = ramp(f, fps, 0.5 + i * step);
          return (
            <div key={i} style={{ background: D.card, border: `2px solid ${D.line}`, borderRadius: 20, padding: '30px 32px 34px', opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
              <div style={{ fontSize: 22, letterSpacing: '0.08em', textTransform: 'uppercase', color: accent, marginBottom: 18 }}>
                {m.to}
                {m.lang ? ` · ${m.lang}` : ''}
              </div>
              <div style={{ fontSize: s.messages.length > 2 ? 26 : 38, lineHeight: 1.4, color: D.text }}>{m.text}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Bars: React.FC<{ s: Extract<Scene, { type: 'bars' }> } & Ctx> = ({ s, accent, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const max = Math.max(...s.bars.map((b) => b.value), 1);
  const step = Math.min(0.5, Math.max(0.2, (dur - 1.8) / Math.max(1, s.bars.length)));
  return (
    <div style={{ width: '100%' }}>
      <Title text={s.title} />
      {s.bars.map((b, i) => {
        const a = ramp(f, fps, 0.5 + i * step, 0.9);
        const top = i === 0;
        return (
          <div key={i} style={{ marginBottom: 34 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 38, color: D.text, marginBottom: 12 }}>
              <span>{b.label}</span>
              <span style={{ fontWeight: 700, color: top ? accent : D.text, opacity: a }}>{b.display}</span>
            </div>
            <div style={{ height: 34, background: D.card, borderRadius: 17, border: `2px solid ${D.line}`, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${(b.value / max) * 100 * a}%`, background: top ? accent : D.mute, borderRadius: 17 }} />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Cta: React.FC<{ s: Extract<Scene, { type: 'cta' }> } & Ctx> = ({ s, accent }) => {
  const a = useIn(0.2);
  const b = useIn(0.9);
  return (
    <div style={{ textAlign: 'center', width: '100%' }}>
      <div style={{ fontSize: 96, fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.025em', color: D.text, opacity: a, transform: `translateY(${(1 - a) * 18}px)` }}>{s.headline}</div>
      <div style={{ display: 'inline-block', marginTop: 56, padding: '26px 56px', borderRadius: 999, background: accent, color: '#FFFFFF', fontSize: 46, fontWeight: 600, opacity: b, transform: `scale(${0.92 + 0.08 * b})` }}>{s.button}</div>
      {s.sub && <div style={{ fontSize: 34, color: D.mute, marginTop: 36, opacity: b }}>{s.sub}</div>}
    </div>
  );
};

export const SceneBody: React.FC<{ scene: Scene } & Ctx> = ({ scene, ...c }) => {
  switch (scene.type) {
    case 'statement': return <Statement s={scene} {...c} />;
    case 'stat': return <Stat s={scene} {...c} />;
    case 'table': return <Table s={scene} {...c} />;
    case 'people': return <People s={scene} {...c} />;
    case 'messages': return <Messages s={scene} {...c} />;
    case 'bars': return <Bars s={scene} {...c} />;
    case 'cta': return <Cta s={scene} {...c} />;
  }
};

export const fontFamily = FONT;
