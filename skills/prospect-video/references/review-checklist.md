# Review checklist

Run it yourself on the stills and the script before the owner sees anything. Then the owner
watches the full MP4 with sound. Fix every note in one batch and render as `--name v2`.

## Round 1: you, with the stills and the script

**Data**
- [ ] Every number, company, name and quote has a source and a date in your research notes.
- [ ] Every start month, location and title was checked with `linkedin_fetch`, not read from a search row.
- [ ] The market count's filters are saved, and a person could repeat the search.
- [ ] Each task count (N of M posts) comes from post text saved in `research.md`, not from job titles.
- [ ] The calculator number matches a screenshot of the real calculator with the same inputs (`calculator.png`). It was never computed by hand.
- [ ] Scenes with mock data carry `sample: true` and are not going to a prospect. Scenes with real data do not.
- [ ] No row is a vendor, an agency or a staffing firm unless the video says so.
- [ ] Nothing says or implies you contacted anyone. Nothing claims work you did not do.

**Angle**
- [ ] One angle. The same idea is in the spoken line, on screen, in the messages and in the bubbles.
- [ ] The weakest point is written down and is either fixed or the smallest part of the story.
- [ ] The example messages offer something made for that person. None offers a demo.
- [ ] The messages in the send list are 40 to 59 words, one real reason, one yes/no question, no link, and promise instead of claiming ("I can put together...", never "I put together..."). The bubbles that go with the video are one short line each.
- [ ] Mode B only: the video talks about the viewer's work. It has no market size of their peers, no "who decides" and no example messages.

**Mode C only**
- [ ] By second 20 the viewer knows what the product can do for them, and what it does.
- [ ] One scene, with a detail that only this trade has. There is a twist: it looks like X, the product finds Y.
- [ ] The quote is copied from a public page, with the link and the date in `research.md`. On screen it says where it is from.
- [ ] The sum can be redone with the numbers on screen. The price is public and was read this week. The sentence says "if". No saving from the product without a real case.
- [ ] The figure is big enough to matter to a company of that size, and still true.
- [ ] The last question is answered with one word, and sounds natural in the viewer's country.
- [ ] `npm run check -- <slug>` has no text to fix and no still moment, and you looked at both sheets.
- [ ] A new agent with no context answered the "muted viewer" questions right ([story-mode.md](story-mode.md#the-muted-viewer)).
- [ ] The face and the voice belong to someone who said yes. `meta.label` is gone only if everything is real.

**Language**
- [ ] Voseo only for Argentina and Uruguay, "tú" elsewhere, in the lines AND the bubbles.
- [ ] No acronyms or foreign terms in `say`; pronunciation fixes are in `spoken`.
- [ ] Numbers are words in `say` and digits on screen.
- [ ] The market line goes on after the number.

**Picture** (look at the 6 stills, then at 2 or 3 more if a scene changed)
- [ ] Nothing is cut off, overlapped or too small to read on a phone. Names fit their columns.
- [ ] The webcam box does not cover text. The caption does not collide with the box.
- [ ] Counts landed (a count-up caught mid-animation is not a bug: check one second later).
- [ ] `00-first.png` (frame 0) is full: the hook text is lit and the camera box is there. Chat apps use it as the thumbnail.
- [ ] Something new appears at least every 4 seconds (a word lit, a row, a number, a strike). The webcam box counts. A 3-word headline may hold for 4 s with the slow push-in; a data scene frozen for 5 s may not.
- [ ] No scene shows more than 7 words as a headline. The voice says the rest.
- [ ] One orange per scene, on what the voice is saying. Bars use a true scale (percentages out of 100).
- [ ] The example pill is on the whole video if any scene is a mock-up. A video with a pill never goes to a prospect.

## Round 2: the owner, with sound

Ask for one batch of notes, and give a short list of what to listen for (see `voice.md`).
- [ ] The voice sounds like them. No wrong word, no odd breath, an even volume.
- [ ] The length is right: 35 to 50 s for an area, 60 to 95 s for one prospect, 45 to 60 s for a story (plus the hello). Nothing drags.
- [ ] They would be comfortable if the prospect checked any claim.
- [ ] Text and channel approved: the owner picked the channel and will press send.

## Before you hand over

- [ ] You watched the final MP4 (frames at several times) and the final render has audio.
- [ ] The file the owner gets is the file you checked: the right version, not an older render.
- [ ] 2 or 3 bubbles are written in the sender's voice. No "as promised", no "hope you don't mind".
- [ ] You said plainly: nothing has been sent.

## If a prospect replies

They often ask "how much?" or "do you have references?" Have the price line (read that day from
your pricing page) and one or two references you are allowed to name ready before you send the
first video.
