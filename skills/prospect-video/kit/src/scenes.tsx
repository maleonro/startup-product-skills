import React from 'react';
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { D } from './theme';
import type { Scene } from './types';

const ease = Easing.bezier(0.23, 1, 0.32, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0 to 1 over `dur` seconds from `at` seconds (time relative to the start of the line). */
const ramp = (f: number, fps: number, at: number, dur = 0.45) =>
  interpolate(f, [at * fps, (at + dur) * fps], [0, 1], { ...clamp, easing: ease });

export type Ctx = {
  accent: string;
  locale: string;
  /** Start of each spoken word, in seconds from the start of THIS line. */
  words: number[];
  /** Length of the line in seconds. */
  dur: number;
  say: string;
  /** True for the very first line: everything is lit from frame 0. */
  first: boolean;
};

/** The second at which spoken word `i` starts, or `fallback` when there is no such word. */
const wordAt = (words: number[], i: number | undefined, fallback: number) =>
  i !== undefined && words[i] !== undefined ? words[i] : fallback;

const Title: React.FC<{ text?: string; f: number; fps: number }> = ({ text, f, fps }) => {
  if (!text) return null;
  const a = ramp(f, fps, 0.05);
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

export const Statement: React.FC<{ s: Extract<Scene, { type: 'statement' }> } & Ctx> = ({ s, accent, words, dur, say, first }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const toks = parseMarks(s.text ?? say);
  const sayN = say.split(/\s+/).filter(Boolean).length;
  const synced = !s.strike && s.atWord === undefined && toks.length === sayN && words.length === sayN && !first;
  const litAt = first ? 0 : wordAt(words, s.atWord, words[0] ?? 0);
  const size = toks.length <= 7 ? 132 : toks.length <= 14 ? 104 : 88;
  const cross = ramp(f, fps, wordAt(words, s.strikeAtWord, litAt), 0.2);
  return (
    <div style={{ maxWidth: 1650 }}>
      {s.strike && (
        <div style={{ position: 'relative', display: 'inline-block', fontSize: 72, fontWeight: 600, letterSpacing: '-0.02em', color: cross > 0.5 ? D.dim : D.mute, marginBottom: 20 }}>
          {s.strike}
          <div style={{ position: 'absolute', left: 0, top: '56%', height: 6, width: `${cross * 100}%`, background: accent, borderRadius: 3 }} />
        </div>
      )}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0 28px', fontSize: size, fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.025em' }}>
        {toks.map((t, i) => {
          const at = synced ? words[i] : litAt;
          const lit = first ? 1 : interpolate(f, [at * fps, at * fps + 6], [0, 1], { ...clamp });
          const color = lit > 0.5 ? (t.hl ? accent : D.text) : D.dim;
          return (
            <span key={i} style={{ color }}>
              {t.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Stat: React.FC<{ s: Extract<Scene, { type: 'stat' }> } & Ctx> = ({ s, accent, locale, words }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = wordAt(words, s.atWord, 0.4);
  const top = ramp(f, fps, Math.min(0.3, start)); // the inputs (or the label), while the voice says them
  const num = ramp(f, fps, Math.max(0, start - 0.1), 0.25); // the number, when the voice says it
  const v = Math.round(interpolate(f, [start * fps, (start + 1.1) * fps], [0, s.value], { ...clamp, easing: ease }));
  const number = (
    <div style={{ fontSize: 300, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.04em', color: accent, fontVariantNumeric: 'tabular-nums', opacity: num }}>
      {s.prefix ?? ''}
      {v.toLocaleString(locale)}
      {s.suffix ?? ''}
    </div>
  );
  if (s.sub) {
    // Inputs first and large, then the number, then its unit.
    return (
      <div>
        <div style={{ fontSize: 60, fontWeight: 600, color: D.text, marginBottom: 12, opacity: top, transform: `translateY(${(1 - top) * 14}px)` }}>{s.sub}</div>
        {number}
        <div style={{ fontSize: 44, color: D.mute, marginTop: 8, opacity: num }}>{s.label}</div>
      </div>
    );
  }
  return (
    <div>
      <div style={{ fontSize: 64, fontWeight: 600, color: D.text, marginBottom: 8, opacity: top, transform: `translateY(${(1 - top) * 14}px)` }}>{s.label}</div>
      {number}
    </div>
  );
};

export const Table: React.FC<{ s: Extract<Scene, { type: 'table' }> } & Ctx> = ({ s, accent, words, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = s.rows.length;
  const step = Math.min(0.9, Math.max(0.15, (dur - 1.6) / Math.max(1, n)));
  const hlAt = wordAt(words, s.hlAtWord, dur * 0.6);
  const hlA = ramp(f, fps, hlAt, 0.5);
  const cols = s.rows[0]?.length ?? 1;
  const grid = (s.widths ?? Array(cols).fill(1)).map((w) => `${w}fr`).join(' ');
  const header = ramp(f, fps, 0.2);
  return (
    <div style={{ width: '100%' }}>
      <Title text={s.title} f={f} fps={fps} />
      {s.head && (
        <div style={{ display: 'grid', gridTemplateColumns: grid, gap: 24, padding: '0 28px 14px', fontSize: 24, letterSpacing: '0.08em', textTransform: 'uppercase', color: D.mute, opacity: header }}>
          {s.head.map((h, i) => (
            <div key={i}>{h}</div>
          ))}
        </div>
      )}
      {s.rows.map((r, i) => {
        const a = ramp(f, fps, wordAt(words, s.rowsAtWords?.[i], 0.5 + i * step));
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
              height: 96,
              marginBottom: 12,
              fontSize: 40,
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

export const People: React.FC<{ s: Extract<Scene, { type: 'people' }> } & Ctx> = ({ s, words, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.min(1, Math.max(0.2, (dur - 1.4) / Math.max(1, s.people.length)));
  return (
    <div style={{ width: '100%' }}>
      <Title text={s.title} f={f} fps={fps} />
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${s.people.length}, 1fr)`, gap: 32 }}>
        {s.people.map((p, i) => {
          const a = ramp(f, fps, wordAt(words, p.atWord, 0.5 + i * step));
          const ini = p.name.split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase();
          return (
            <div key={i} style={{ background: D.card, border: `2px solid ${D.line}`, borderRadius: 20, padding: '36px 36px 40px', opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
              <div style={{ width: 92, height: 92, borderRadius: 46, border: `3px solid ${D.mute}`, color: D.mute, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 38, fontWeight: 700, marginBottom: 28 }}>{ini}</div>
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

export const Messages: React.FC<{ s: Extract<Scene, { type: 'messages' }> } & Ctx> = ({ s, accent, words, dur, locale }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.min(1, Math.max(0.25, (dur - 1.6) / Math.max(1, s.messages.length)));
  const one = s.messages.length === 1;
  return (
    <div style={{ width: '100%', maxWidth: one ? 1300 : undefined }}>
      <Title text={s.title} f={f} fps={fps} />
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${s.messages.length}, 1fr)`, gap: 28 }}>
        {s.messages.map((m, i) => {
          const a = ramp(f, fps, wordAt(words, m.atWord, 0.5 + i * step));
          const hlOn = ramp(f, fps, wordAt(words, m.hlAtWord, 0.5 + i * step + 0.6), 0.3) > 0.5;
          const at = m.hl ? m.text.indexOf(m.hl) : -1;
          const parts = at >= 0 ? [m.text.slice(0, at), m.hl!, m.text.slice(at + m.hl!.length)] : [m.text, '', ''];
          const showLang = m.lang && m.lang.toLowerCase() !== locale.slice(0, 2).toLowerCase();
          return (
            <div key={i} style={{ background: D.card, border: `2px solid ${D.line}`, borderRadius: 20, padding: '30px 32px 34px', opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
              <div style={{ fontSize: 24, letterSpacing: '0.06em', textTransform: 'uppercase', color: D.mute, marginBottom: 18 }}>
                {m.to}
                {showLang ? ` · ${m.lang}` : ''}
              </div>
              <div style={{ fontSize: one ? 44 : s.messages.length > 2 ? 28 : 38, lineHeight: 1.35, color: D.text }}>
                {parts[0]}
                <span style={{ color: hlOn ? accent : D.text }}>{parts[1]}</span>
                {parts[2]}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Bars: React.FC<{ s: Extract<Scene, { type: 'bars' }> } & Ctx> = ({ s, accent, words, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const percent = s.bars.every((b) => /%\s*$/.test(b.display));
  const max = percent ? 100 : Math.max(...s.bars.map((b) => b.value), 1);
  const step = Math.min(1, Math.max(0.2, (dur - 1.8) / Math.max(1, s.bars.length)));
  const last = s.bars.length - 1;
  return (
    <div style={{ width: '100%' }}>
      <Title text={s.title} f={f} fps={fps} />
      {s.bars.map((b, i) => {
        const a = ramp(f, fps, wordAt(words, b.atWord, 0.5 + i * step), 0.9);
        const top = i === last; // the last bar is the one the voice ends on
        return (
          <div key={i} style={{ marginBottom: 34 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 40, color: D.text, marginBottom: 12 }}>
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

export const Proof: React.FC<{ s: Extract<Scene, { type: 'proof' }> } & Ctx> = ({ s, words, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = Math.min(1, Math.max(0.2, (dur - 1.4) / Math.max(1, s.items.length)));
  return (
    <div style={{ width: '100%' }}>
      <Title text={s.title} f={f} fps={fps} />
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${s.items.length}, 1fr)`, gap: 32 }}>
        {s.items.map((it, i) => {
          const a = ramp(f, fps, wordAt(words, it.atWord, 0.5 + i * step));
          return (
            <div key={i} style={{ opacity: a, transform: `translateY(${(1 - a) * 18}px)` }}>
              <div style={{ fontSize: 150, fontWeight: 700, letterSpacing: '-0.03em', color: D.text, lineHeight: 1 }}>{it.value}</div>
              <div style={{ fontSize: 36, color: D.mute, marginTop: 14 }}>{it.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Cta: React.FC<{ s: Extract<Scene, { type: 'cta' }> } & Ctx> = ({ s, accent, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = ramp(f, fps, 0.1);
  const line = ramp(f, fps, 0.8, Math.max(1, dur - 1.6)); // the underline draws across the whole line
  const sub = ramp(f, fps, 0.9);
  return (
    <div style={{ textAlign: 'center', width: '100%' }}>
      <div style={{ fontSize: 112, fontWeight: 600, lineHeight: 1.1, letterSpacing: '-0.025em', color: D.text, opacity: a, transform: `translateY(${(1 - a) * 18}px)` }}>{s.headline}</div>
      {s.link && (
        <div style={{ display: 'inline-block', marginTop: 48, fontSize: 40, color: D.text, opacity: sub }}>
          {s.link}
          <div style={{ height: 5, width: `${line * 100}%`, background: accent, borderRadius: 3, marginTop: 8 }} />
        </div>
      )}
      {s.sub && <div style={{ fontSize: 36, color: D.mute, marginTop: 40, opacity: sub }}>{s.sub}</div>}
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
    case 'proof': return <Proof s={scene} {...c} />;
    case 'cta': return <Cta s={scene} {...c} />;
  }
};
