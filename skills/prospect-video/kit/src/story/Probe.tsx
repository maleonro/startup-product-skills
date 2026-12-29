// Used only by `npm run check`. On each frame it asks the browser: can every text be seen whole? It reports a text that
// something else covers, one that leaves the picture, and two texts on top of each other.
import React from 'react';

const seen = (el: Element) => {
  let o = 1;
  for (let e: Element | null = el; e; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity);
  return o;
};
export const Probe: React.FC<{ t: number; skip: boolean }> = ({ t, skip }) => {
  React.useLayoutEffect(() => {
    if (skip) return;
    const texts = [...document.querySelectorAll('[data-text]')].filter((e) => e.getAttribute('data-text') && seen(e) > 0.85);
    // The page may be drawn scaled: 1080 px of picture are this many on the page.
    const root = document.querySelector('[data-text]')?.closest('[style*="1080px"]')?.getBoundingClientRect();
    if (!root) return;
    const m0 = root.width / 1920;
    const say = (kind: string, el: Element, by = '') => console.log(`PROBE ${JSON.stringify({ t: Math.round(t * 100) / 100, kind, text: (el.textContent ?? '').slice(0, 60), by })}`);
    const boxes = texts.map((e) => ({ e, r: e.getBoundingClientRect() }));
    // What is on screen now, and how tall its letters are in a 1920 picture.
    for (const { e, r } of boxes) console.log(`SEEN ${JSON.stringify({ t: Math.round(t * 100) / 100, kind: e.getAttribute('data-text'), text: ((e as HTMLElement).innerText ?? e.textContent ?? '').replace(/\s+/g, ' ').trim(), size: Math.round((r.height / m0 / 1.12) / Math.max(1, e.querySelectorAll('tspan').length)) })}`);
    for (const { e, r } of boxes) {
      const m = root.width / 1920;
      if (r.left < root.left - 4 * m || r.top < root.top - 4 * m || r.right > root.right + 4 * m || r.bottom > root.bottom + 4 * m) say('cut off', e);
      let hit = 0, by = '';
      for (let i = 0; i < 12; i++) {
        const x = r.left + (r.width * (i + 0.5)) / 12, y = r.top + r.height * 0.5;
        // Things that cover: the mascot, bubbles, cards, the pencil, the thing that falls, faces.
        const over = [...document.querySelectorAll('[data-solid]')].filter((s) => !s.contains(e) && !e.contains(s) && seen(s) > 0.3 && e.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING);
        const stack = document.elementsFromPoint(x, y);
        const top = over.find((s) => stack.some((q) => s.contains(q)));
        if (top) { hit++; by = (top.querySelector('text,[data-text]')?.textContent ?? top.tagName).slice(0, 30); }
      }
      if (hit) say('covered', e, by);
    }
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.e.contains(b.e) || b.e.contains(a.e)) continue;
      const w = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), h = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
      if (w > 6 && h > Math.min(a.r.height, b.r.height) * 0.3 && !a.e.closest('[data-solid]') === !b.e.closest('[data-solid]')) say('two texts', a.e, (b.e.textContent ?? '').slice(0, 30));
    }
  });
  return null;
};
