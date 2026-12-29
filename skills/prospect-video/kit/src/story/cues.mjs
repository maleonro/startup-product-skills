// Mode C ("story"): when things happen. Shared by the renderer (React) and the scripts (Node), so the picture, the
// sound effects and the checks always use the same times. Plain JavaScript on purpose: both sides can import it.
//
// A mark like {g1} inside `say` means "this happens when the voice reaches the next word". The marks never reach the
// voice. A mark at the very end of a line fires in the silence after it (give that line a `pause`).

export const CUT = 0.95; // seconds a transition takes to cross the screen
export const TAIL = 1.2; // seconds of picture after the last word
export const GAP = 0.25; // silence after a line inside a scene
export const SCENE_GAP = 0.65; // silence after the last line of a scene: the transition needs it

const MARK = /\{([a-z][a-z0-9]*)\}/g;
/** The text without marks: what the voice says. */
export const plain = (s) => s.replace(MARK, '').replace(/\s+/g, ' ').trim();
/** { mark: index of the word it stands before }. An index equal to the word count means "after the line". */
export const marks = (s) => {
  const out = {};
  for (const m of s.matchAll(MARK)) out[m[1]] = plain(s.slice(0, m.index)).split(' ').filter(Boolean).length;
  return out;
};

/** Seconds a person needs to read a text on screen. */
export const readTime = (text = '') => Math.max(1.1, 0.45 + text.replace('|', ' ').length / 19);

export const isStory = (video) => Array.isArray(video.scenes);

/** The customer's piece finds its place only if the voice says when. With no {match}, it is something that does not fit. */
const fits = (s) => (s.lines ?? []).some((l) => /\{match\}/.test(`${l.say} ${l.spoken ?? ''}`));

/** The marks each scene understands, in the order they happen. Marks of parts that are not in the JSON are left out. */
export function order(s) {
  const has = (x) => x !== undefined && x !== null && x !== false;
  if (s.type === 'groups') return [...(s.titles.length > 1 ? ['t2'] : []), ...s.groups.map((_, i) => `g${i + 1}`), ...(s.titles.length > 2 ? ['t3'] : [])];
  if (s.type === 'talk' || s.type === 'phone') {
    const chat = (s.chat ?? []).flatMap((_, i) => [`q${i + 1}`, `r${i + 1}`]);
    if (has(s.tag) && chat.length) chat.splice(2, 0, 'tag');
    return [...(s.areas ? s.areas.map((_, i) => `a${i + 1}`) : []), ...(s.type === 'talk' && has(s.request) ? ['request', ...(fits(s) ? ['match'] : [])] : []), ...chat, ...(has(s.myth) ? ['myth', 'kick'] : []), ...(has(s.rule) ? ['rule'] : []), ...(has(s.quote) ? ['quote'] : []), ...(has(s.rule) ? ['check'] : [])];
  }
  if (s.type === 'board') return [...s.rows.map((_, i) => `b${i + 1}`), 'first'];
  if (s.type === 'money') return ['count', 'total', ...(has(s.split) ? ['split', 'half'] : []), ...(has(s.after) ? ['after'] : [])];
  return ['cta'];
}
/** Marks that switch an extra on. Without the mark, the extra does not happen. */
export const EXTRA = { groups: ['tour', 'help'], talk: ['show', 'near'], phone: [], board: [], money: ['doubt'], ask: [] };

/** beats of the voice (one per line) out of the scenes. */
export const storyBeats = (video) =>
  video.scenes.flatMap((s, scene) =>
    s.lines.map((l, i) => {
      const sent = l.spoken ?? l.say;
      return { id: l.id, say: plain(l.say), spoken: l.spoken ? plain(l.spoken) : undefined, marks: Object.keys(marks(sent)).length ? marks(sent) : marks(l.say), scene, pause: l.pause ?? (i === s.lines.length - 1 ? SCENE_GAP : GAP) };
    }),
  );

/**
 * All the times of the story, in seconds from the first word of the narration (the greeting, if any, is before 0).
 * Returns [{ start, end, cut, at: { mark: seconds }, guessed: [marks] }], one per scene. `cut` is when the transition
 * INTO the scene starts.
 */
export function storyTimes(video, timeline) {
  const beats = storyBeats(video);
  const lines = beats.map((b) => {
    const t = timeline.beats.find((x) => x.id === b.id);
    return { ...b, ...t, marks: b.marks };
  });
  const out = [];
  video.scenes.forEach((s, i) => {
    const mine = lines.filter((l) => l.scene === i);
    const start = mine[0].start;
    const end = mine[mine.length - 1].end;
    const prev = i ? out[i - 1] : null;
    const cut = prev ? Math.max(prev.end - 0.1, start - 0.75) : -99;
    const at = {};
    for (const l of mine) for (const [m, w] of Object.entries(l.marks)) at[m] = w < l.words.length ? l.words[w] - 0.12 : l.end + 0.2;
    const guessed = [];
    const seq = order(s);
    const last = end + (mine[mine.length - 1].pause > 1 ? mine[mine.length - 1].pause - 0.4 : 0);
    // An answer waits until its question can be read. A kick waits for the thing to land. A tick waits for the card.
    seq.forEach((m, n) => {
      if (at[m] !== undefined) return;
      guessed.push(m);
      const before = n ? at[seq[n - 1]] : Math.max(start + 0.4, cut + CUT * 0.8);
      const r = m.match(/^r(\d)$/);
      if (r) {
        // The time until the next thing is shared: the question gets its part of a longer pause, not only the answer.
        const { q, a } = s.chat[r[1] - 1], need = readTime(q), then = n + 1 < seq.length ? at[seq[n + 1]] : last;
        const room = then === undefined ? 0 : then - before - 0.35;
        return void (at[m] = before + Math.max(need, (room * need) / (need + readTime(a))));
      }
      if (m === 'kick') return void (at[m] = before + 1);
      if (m === 'match') return void (at[m] = before + 1.9);
      if (m === 'half') return void (at[m] = before + 1.25);
      let k = n + 1;
      while (k < seq.length && at[seq[k]] === undefined) k++;
      const next = k < seq.length ? at[seq[k]] : last - 0.4;
      at[m] = n ? before + Math.max(0.5, (next - before) / (k - n + 1)) : before;
    });
    // What falls has to be read before it is kicked away, and the rule comes when it is gone.
    if (at.myth !== undefined) {
      at.kick = Math.max(at.kick, at.myth + 0.35 + readTime(s.myth));
      if (at.rule !== undefined) at.rule = Math.max(at.rule, at.kick + 0.3);
    }
    if (at.check !== undefined) at.check = Math.max(at.check, at.rule + 1.3);
    if (s.type === 'talk') {
      if (at.show === undefined) at.show = Math.max(start + 0.35, cut + CUT);
      const la = s.areas ? at[`a${s.areas.length}`] : null;
      const line = s.areas ? mine.find((l) => l.end > la) : null;
      if (at.near === undefined) at.near = s.areas ? Math.max(la + 0.7, line ? line.end + 0.05 : la + 0.7) : -99;
    }
    if (s.type === 'money' && s.after && at.doubt === undefined) at.doubt = at.after + 0.6;
    out.push({ start, end, cut, at, guessed, unknown: Object.keys(at).filter((m) => !seq.includes(m) && !EXTRA[s.type].includes(m) && m !== 'doubt') });
  });
  return out;
}

/** Column `x` of the screen is covered by the transition this many seconds after it starts. */
const ease = (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const cutX = (u) => -40 + 2260 * ease(Math.max(0, Math.min(1, u / CUT)));
export const cutPasses = (x) => {
  for (let i = 0; i <= 95; i++) if (cutX(i / 100) - 170 > x) return i / 100;
  return CUT;
};

/** The sum on screen. The kit does it, so the numbers on screen always agree with each other. */
export function moneySum(s) {
  const total = s.count * s.each * (s.times ?? 1);
  const share = s.split ? s.split.share / 100 : 0;
  return { total, part: total * share, rest: total * (1 - share) };
}
/** A grid of people that can be counted: every person on screen is one unit, or `per` units when there are over 100. */
export function moneyGrid(s) {
  const per = s.count > 100 ? s.count / 100 : 1;
  const n = s.count / per;
  const share = s.split ? s.split.share / 100 : 0;
  let best = null;
  for (let rows = 2; rows <= 5; rows++) {
    const cols = n / rows;
    const right = cols * share;
    if (!Number.isInteger(cols) || cols > 20 || cols < 4 || Math.abs(right - Math.round(right)) > 1e-6) continue;
    const score = Math.abs(Math.log(cols / rows / 4));
    if (!best || score < best.score) best = { score, n, rows, cols, right: Math.round(right), per };
  }
  return best;
}
