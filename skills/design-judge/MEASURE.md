# Measure the live build

A check that cannot fail proves nothing. Every rule below comes from one loop. In it, three versions of a "the button is above the fold" test were green on broken code.

Shoot the sizes, languages and states in [`SKILL.md`](SKILL.md) ("Draw the hard states up front"). This file is about the numbers.

## Measure the row, not the text

Measure the whole row: the `<label>`, the box of the button. Do not measure the text span inside it. In one test the text span ended about 68 px above its row, so the test said the row fit when it did not.

## Two claims: on screen, and nothing on top

- `y + height <= viewport height` cannot fail on a `sticky` element. A pinned row meets it at any height.
- Playwright's `toBeInViewport()` with no `ratio` passes with any overlap. A row that hung 94 px off the edge passed. Always use `toBeInViewport({ ratio: 1 })`.
- `ratio: 1` only says the element is inside the window. Another element can still be drawn on top of it. Add a hit-test. Take 5 points inside the element's box: the center, and 4 points about a quarter of the way in from each corner (rounded corners do not count as the element). At each point, ask `document.elementFromPoint(x, y)` what is on top. It must be the element, something inside it, or one of its ancestors. An ancestor passes because a disabled button lets the pointer through to its parent (`pointer-events: none`). Anything else (a sibling, a portal, a fixed bar) is an overlay, and the check fails. Print the tag on top, so you can see what covers it.

Make both claims, on the row and on the action, at every size and in every language.

## Prove each check by breaking the code

Break the code on purpose: put the sticky bar back, empty the function. Then confirm that the check turns red. In the test's comment, write what was wrong with each earlier version. If you do not, the next person writes the same weak check again.

## Before you pin, widen

A sticky action bar once covered part of a consent option: 51 px in English, 91 px in Spanish, 115 px on a phone. An option nobody can see is not really offered. The block was tall because a narrow column (448 px) wrapped every line in two. Widening the column took the block from 216 px to 134 px, and nothing had to be pinned. Try a wider column before you pin anything.

## Give the judge the script

Write a small script that prints the boxes of the elements that matter, at each size and in each language. Put its path in the prompt. The judge runs it and argues with numbers. Once, the script also showed that a check the judge proposed could never match.

A start, with Playwright (`node measure.mjs`; set `URL`, the selectors and the saved login). Make the saved login once: `npx playwright codegen --save-storage=auth.json <URL>`, log in, close the window. Keep `auth.json` out of the repo.

```js
// measure.mjs: print the box, the fold and the hit-test for each element, per size.
import { chromium } from 'playwright';

const URL = 'http://localhost:5173/settings/billing';
const SELECTORS = ['main h1', 'form button[type=submit]', '[data-test=invoice-list]'];
const SIZES = [[1440, 900], [1440, 720], [1366, 768], [390, 844], [320, 640]]; // add your sidebar-collapse width

const browser = await chromium.launch();
for (const [width, height] of SIZES) {
  const page = await browser.newPage({ viewport: { width, height }, storageState: 'auth.json' });
  await page.goto(URL, { waitUntil: 'load' });
  await page.locator(SELECTORS[0]).first().waitFor();
  for (const sel of SELECTORS) {
    const r = await page.locator(sel).first().evaluate((el) => {
      const b = el.getBoundingClientRect();
      const points = [[0.5, 0.5], [0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]];
      const onTop = points
        .map(([fx, fy]) => document.elementFromPoint(b.x + b.width * fx, b.y + b.height * fy))
        .filter((top) => !top || !(el === top || el.contains(top) || top.contains(el)))
        .map((top) => (top ? top.tagName.toLowerCase() : 'outside'));
      return { x: b.x, y: b.y, w: b.width, h: b.height, bottom: b.bottom, onTop };
    });
    const fits = r.y >= 0 && r.bottom <= height && r.x >= 0 && r.x + r.w <= width;
    console.log(`${width}x${height}  ${sel}  x=${r.x} y=${r.y} w=${r.w} h=${r.h}  fits=${fits}  covered=${r.onTop.length}/5 ${r.onTop.join(',')}`);
  }
  await page.close();
}
await browser.close();
```

Run it once per language (switch the locale in the URL or in the saved session). `covered` must be 0 and `fits` must be true for every element that must be visible without scrolling or sideways overflow. A point outside the window prints `outside`, so an element below the fold shows `fits=false` and `outside` together. Read `fits` first.

## What a screenshot cannot show

- **Native tooltips** (the `title` attribute) do not appear in headless screenshots or with a browser tool's hover. Check the DOM instead (`el.closest('[title]')`). To see a tooltip for real, the real mouse has to move over the page: ask the owner first, because they may be using it.
- **Keyboard shortcuts, focus and timing** do not show in a still. They are spec rules: test them in the live round.
- Say plainly what you did not test: a real phone (not a simulated one), a screen reader, a real email client.
