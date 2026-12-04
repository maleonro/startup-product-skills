# Beyond app screens

The loop does not change: a bar, the evidence, a verdict file, a score, a cap. What changes is the evidence you build and what the judge looks at.

Use [`PROMPT.md`](PROMPT.md) as it is. Set the mode to `DRAFT round N` (an email, a document, a deck) or `RENDER round N` (a video). List the pages, contact sheets and measures under Evidence. Drop the lines about hit areas and breakpoints.

## Email

- Shoot the email at desktop width and at phone width.
- On the phone, measure where the main button lands, and how much of the accent color is a link. In the email that reached 8/10, the button sat above the fold on a 390x844 phone, and every accent pixel was a link: the accent meant "press here" and nothing else.
- Benchmark peer emails of the same kind. Public galleries of product emails show real ones.
- One goal per email.
- Send test copies only to your own address.

## Documents and reports

- The lens: after the first screen, does the reader know what to do? The answer goes first, then 1 to 3 actions, with the proof under each action.
- Ask for visuals in order of value, at most 4. For each one: where it goes, the chart type, the title written as the finding with its number, which single mark takes the accent color, and which table or paragraph it replaces. Each number appears once.
- Ask for exact cuts: quote the old sentence, give the new one.
- Phone check: what breaks when the page is scaled down (font sizes inside an SVG `viewBox`, line breaks).

## Slides and decks

- Tell the judge to search what you already own first: your site's components, illustrations and animations. Reused visuals look like your product. New ones look like a template.
- Under a deadline, ask for a quick take on one slide at a time.

## Video

The judge cannot watch a video. Build evidence it can read.

- **Contact sheets.** Frames at a fixed step (for example one every 0.5 s), strips of every cut, and full-size stills at key frames: frame 0, the first frame of each scene, every transition, the end card. Tell the judge how to pull more frames itself.
- **Measure motion without the camera, as a warning.** A slow camera move changes every frame, so "% of frames that change" can say a shot moves while it looks static. Remove the camera move and count the blocks that still change. List every stretch over 2 s where only the camera moves, and give the list to the judge. Do not fail the cut on it alone: some styles are built on slow camera moves over stills.
- **Add a viewer with no context.** A fresh agent that sees only the contact sheets retells the story. Once it read the wrong person as the author of a line, which the design judge had missed. Run this viewer beside the judge whenever a story must be understood.
- **Find broken frames by comparing two versions frame by frame**, not each frame with its neighbors. When the scene moves, neighbors hide the break.
- **Check the judge's numbers in stills before you render.** Its position fixes once pushed elements out of the frame.
- **Taste calls belong to the owner.** For music, or which opening works best, render 2 or 3 variants and let the owner choose.

Where a video skill gives its own numbers (frame step, motion gate), use the video skill's numbers for that medium. In this repo, if you installed them: [`product-launch-video`](../product-launch-video/references/review-loop.md) and [`explainer-video`](../explainer-video/references/edit.md).
