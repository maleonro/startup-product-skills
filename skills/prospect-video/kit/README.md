# Prospect video kit

A small [Remotion](https://www.remotion.dev) project. You write one JSON file (the lines and what
shows on screen for each), the kit records the voice with ElevenLabs, and renders a 1080p MP4
with word-synced scenes, captions and an optional webcam box.

Remotion's license is free for individuals and companies of up to 3 people. Larger companies need
a license: read [its license page](https://www.remotion.dev/docs/license).

## Install

Needs Node 20 or newer.

**Copy this folder out of the skill folder first** and work in the copy: updating or reinstalling
the skill can overwrite the folder it lives in, and your voice takes and scripts live next to the kit.

```bash
cp -r skills/prospect-video/kit ~/prospect-videos    # or the installed skill's kit/ folder
cd ~/prospect-videos
npm install
cp .env.example .env                # then fill in the two values yourself, never in the chat
```

`.env`:

| Variable | What |
|---|---|
| `ELEVENLABS_API_KEY` | Your ElevenLabs API key |
| `ELEVENLABS_VOICE_ID` | The id of your cloned voice (how to clone one: [`../references/voice.md`](../references/voice.md)) |
| `ELEVENLABS_MODEL` | Optional. Default `eleven_multilingual_v2` |
| `ELEVENLABS_MAX_CHARS` | Optional. The most characters one voice run may send. Default 4000 |

You can set them in your shell instead of the file. Never commit `.env`. Rendering uses
Remotion's own ffmpeg: nothing else to install.

## Make a video

```bash
npm run new -- my-video                 # videos/my-video/video.json, from an example
npm run new -- my-video --from prospect # same, from the named-prospect example
npm run new -- my-video --from story    # mode C: a story with characters (also: story-bakery)
# edit videos/my-video/video.json
# optional: put a 10-20 s webcam clip at videos/my-video/cam.mp4
npm run preview -- my-video             # out/my-video-preview.mp4: no key, no voice, nothing spent
npm run voice -- my-video               # records changed lines, joins them, times every word
npm run frames -- my-video              # frame 0 (00-first.png, the chat thumbnail) + 6 stills (--n 8 for more)
npm run render -- my-video              # out/my-video-v1.mp4  (a few minutes)
npm run web -- my-video                 # out/my-video-v1-web.mp4, about 14 MB
```

- `npm run voices` lists the voices of your account with their ids. `npm run voices -- --library es --accent mexican`
  lists native voices of the public library, each with a link to hear it.
- `npm run voice -- my-video --dry` shows the character count without calling ElevenLabs.
- `render` and `frames` rebuild `props.json` from `video.json` themselves, so a visual edit needs no
  voice run. If you changed the **text** of a line, they stop and tell you to run `npm run voice`
  (unchanged lines cost nothing).
- Keep your research in `videos/my-video/research.md` (`npm run new` creates it).
- A second version: `npm run render -- my-video --name v2`.
- Live preview: `npm run studio -- --props=videos/my-video/props.json`.
- `npm run frames -- my-video --at 24` draws the picture at one second. Add `--draft` when there is no voice yet.
- `videos/`, `out/`, `frames/`, `public/` and `.env` are git-ignored.

## video.json (modes A and B)

```
meta   brand, locale ("es-AR", "en-US", "pt-BR"), samplePill, accent (hex), captions, gap, cam
voice  stability, similarity, style, seed, language   (all optional)
beats  [{ id, say, spoken?, kicker?, sample?, source?, scene }]
```

`say` is what the voice says; captions show it 5 words at a time. `spoken` replaces it for the voice
only (pronunciation). `kicker` ("1 · Cuántos son") is drawn "01 — CUÁNTOS SON" top left.
`sample: true` on any beat puts ONE fixed pill (`meta.samplePill`) on the whole video from frame 0.
`source` is the small line under the kicker where the data came from (hidden on sample scenes).
Every `atWord` / `rowsAtWords` / `hlAtWord` counts spoken words **from 0**: in "Para un equipo de
ocho gestores", "ocho" is word 4.

Scene types (`scene.type`):

| Type | Fields | Use for |
|---|---|---|
| `statement` | `text?` with `==accent==`, `strike?`, `atWord?`, `strikeAtWord?` | Hook, the turn, who we are. 3-7 words. Same words as `say`: lights with the voice. Different: lights together at `atWord`. First line: lit from frame 0. `strike` shows a grey line an orange line crosses out at `strikeAtWord` (default: when the text lights) |
| `stat` | `value`, `label`, `sub?`, `prefix?`, `suffix?`, `atWord?` | One number. With `sub` (the inputs): the inputs show first, the number lands on `atWord`, `label` is the unit below. Without `sub`: the label shows first |
| `table` | `rows`, `head?`, `title?`, `hl?`, `widths?`, `rowsAtWords?`, `hlAtWord?` | The signal, or the tasks in the posts. Rows appear on their words |
| `people` | `people: [{name, title, company?, atWord?}]`, `title?` | Network and deciders |
| `messages` | `messages: [{to, lang?, text, hl?, hlAtWord?, atWord?}]`, `title?` | One example message, 35 words or fewer, with the real reason (`hl`) coloured |
| `bars` | `bars: [{label, value, display, atWord?}]`, `title?` | A measured comparison. Percentages use a 0-100 scale |
| `proof` | `items: [{value, label, atWord?}]`, `title?` | Results or logos-as-text you can show. Optional |
| `cta` | `headline`, `link?`, `sub?` | The ask. A question that can be answered in chat. `link` is underlined text, not a button |

Two full examples of these modes are in `examples/`: a 6-beat Spanish buyer-area video (about 35 s) and an English named-prospect video.
Both use invented companies and people.

## Mode C: the story

`npm run new -- my-video --from story`, then edit `videos/my-video/video.json`. How to write it well:
[`../references/story-mode.md`](../references/story-mode.md). A video with `scenes` is mode C.

```bash
npm run preview -- my-video         # the whole story, with the words written under the picture
npm run check -- my-video --draft   # covered or cut texts, still moments, story advice
npm run voice -- my-video           # then the real voice
npm run check -- my-video           # again: the real voice changes the timing
npm run render -- my-video
```

`check` leaves two sheets in `frames/my-video/`: `video.png` (one frame per second) and
`transitions.png`. Look at both.

### Marks: when things happen

Inside `say`, a mark like `{g1}` means "this happens at the next word". Marks are never spoken. A mark
at the end of the line fires in the silence after it, so give that line a `pause` in seconds:

```json
{ "id": "s4", "say": "{request}For example, someone wants a screw {match}that is no longer made.{q1}", "pause": 3 }
```

Without a mark the kit guesses, and `check` tells you. `spoken` replaces the words for the voice only.
Marks count words, so keep the same number of words, or put the marks in `spoken` too.

| Scene | Marks, in order | Optional |
|---|---|---|
| `groups` | `t2` second title, `g1` `g2` `g3` each group, `t3` third title | `tour` the mascot walks over the groups, `help` it helps the last group |
| `talk` | `a1` `a2` `a3` areas, `request`, `match` the piece finds its pair (see below), `q1` `r1` first question and answer, `tag`, `q2` `r2`, `myth` the wrong answer falls, `kick` it is kicked away, `rule`, `quote`, `check` the rule is ticked | `show` the mascot arrives, `near` the camera goes to one person |
| `phone` | `q1` `r1`, `tag`, `q2` `r2`, `myth`, `kick`, `rule`, `quote`, `check`: the same as in `talk` | |
| `board` | `b1` `b2` `b3` each row, `first` what to do, and the row that goes first | |
| `money` | `count`, `total`, `split`, `half`, `after` | `doubt` the question marks over the people |
| `ask` | `cta` | |

Marks of parts you leave out are not needed.

**`{match}` is only for a story where the piece fits.** Without it nothing flies and nothing fits: the piece stays on the
counter while they talk. Use that when the problem is that something is missing or wrong.

**A longer `pause`** on the line with `{q1}` gives more time to the question and to the answer, each by its length.

### Fields

```
meta     locale, label?, header? ("for Bicis Cumbre"), sound? (false: no effects),
         brand { name, color, accent?, font?, logo? }
mascot?  { shape: block | ball | spark | badge | image, color? }   leave it out: a square with your initial
people   { role: { hat, hair, hairColor?, shirt, apron?, vest?, coat?, stethoscope?, glasses?, beard?, skin? } }
crowd?   [roles]: who fills the groups and the sum. Default: everybody in people. "all": the groups are their own team
uniform? colour of caps and aprons. Default: your brand colour
hello?   { title, name, role, say?, audio?, from?, to? }            used only if there is a hello clip
voice?   stability, similarity, style, seed, language
scenes   [{ type, cut?, lines: [{ id, say, spoken?, pause? }], ... }]
```

- **`meta.label`** is a small text on the whole video ("Invented example"). Remove it only when every fact is real.
- **Colours**: give one brand colour. The kit makes the rest and keeps every text readable, also with yellow or light blue.
- **Font**: `Poppins`, `Nunito`, `Space Grotesk` or `Fraunces`. Your own: put `font.woff2` (or ttf, otf) in the
  folder of the video. Check that its license lets you use it.
- **Logo**: put the file in the folder of the video and write its name in `brand.logo`.
- **Your mascot**: `"shape": "image"` and `mascot.png` (or `.svg`, `.webp`) with no background. `badge` is a square with your initial.
- **People**: `hat` is `cap`, `helmet`, `chef`, `headset` or `none`; `hair` is `short`, `long`, `bun`, `curly` or
  `bald`; `shirt` is `brand`, `light`, `dark`, `white` or a colour; `apron` is a short name, or `true` for a plain
  one. `vest` is a safety vest. `coat` is an open white coat over the shirt, for a clinic, a lab or a pharmacy;
  `stethoscope` goes well with it. `skin` (0 to 4) works only for the person who talks: in groups the kit deals the tones equally.
- **Customers and staff are different people.** Dress a few of each, and put only the customers in `crowd`:
  `"crowd": ["patient", "patient2"]`. Without it, the doctor would walk into the group of patients who do not come.
  If the groups are the prospect's **own team**, write `"crowd": "all"`.
- **`who` in a group or an option** says which roles stand there, one or a list: `{"label": "Drivers", "mood": "worried", "who": ["driver", "driver2"]}`.
  Use it when the label is a team: without it, helmets can end up under "Office".
- **Titles** are two lines with `|` between them. The second one takes your colour.

| Scene | Fields |
|---|---|
| `groups` | `titles` (1 to 3), `groups: [{label, mood, who?}]` (2 or 3) |
| `talk` | `trade`, `place?`, `title?`, `areas?: [{who, label, icon}]` (2 or 3), `person` (who talks; with `areas` it is the first one), `request?`, `chat?: [{q, a, mark?}]`, `tag?`, `myth?`, `mythAs?` (`box`, `book`), `rule?: {title, items: [{text, ok}], foot?}`, `quote?: {from, text}` |
| `phone` | `person`, `chat: [{q, a, mark?}]`, `contact?` (name on top; default: your brand), `place?`, `title?`, `tag?`, `myth?`, `mythAs?`, `rule?`, `quote?` |
| `board` | `person` (who looks at it: the one who decides), `name?` (their first name), `title?`, `heads: ["What is hard", "What to do"]`, `rows: [{who, label, cost, do}]` (2 or 3), `first?` (the row that goes first; default 1) |
| `money` | `what`, `count`, `each`, `times?` with `timesUnit`, `currency`, `label`, `per`, `split?: {share, label, side, part?, rest?}`, `after?`, `source: []`, `unit?`, `badge?` (`spark`, `clock`, `coin`, `none`) |
| `ask` | `question`, `options?: [{label, mood, who?}]` (default: the groups), `cta` |

- `mood`: `happy`, `shrug`, `no`, `worried`, `busy`.
- `trade` is the object on the counter: `paint`, `parts` (hardware, spares), `bakery`, `parcel` (logistics),
  `document`, `agenda` (clinics, salons, anything with appointments), `screen` (a computer: offices, software).
  **Any other trade**: `image`, with your own picture in the folder of the video, called `object.png`, `object.svg`,
  `object.jpg` or `object.webp`. No background, and the thing seen from the front.
- `place` is the wall behind: `shop`, `warehouse`, `office`, `clinic`, `home`, `route` (a truck and the customer's door) or `none`. Each trade brings its own
  (`agenda` and `screen`: `office`), so write it only to change it: `"trade": "agenda", "place": "clinic"`.
- `icon`: `object`, `tool`, `doc`, `chat`, `cart`, `box`, `phone`.
- `cut`, how a scene comes in: `sweep` (neutral), `roller` (paint), `truck` (logistics).
- `unit` is what the sum counts: `people` (default), `box` (deliveries, orders), `clock` (hours), or any `icon`:
  `doc`, `phone`, `chat`, `cart`, `tool`, `object`. If `what` says "80 deliveries", draw boxes, not people.
- `money`: the kit does the sum, `count` x `each` x `times`, and shows every step: "80 sales a month × US$25 × 12 months".
  `what` is the first step, with its number ("80 sales a month"); `timesUnit` is the last one ("months"). `label` says
  what the big number is ("in lost sales"). `side` is what the `share` means, `lost` or `won`; `part` and `rest` name
  the two halves ("you win back", "still lost").

### `board`: what the one who decides sees

A drawing of a board, with one row per team: what is hard for them, and what to do. It goes after `talk` or `phone`.
It is not a picture of your product, and it must not look like one: keep each text under five words.

```json
{ "type": "board", "cut": "sweep", "person": "owner", "name": "Marina", "title": "And you see|what to fix first.",
  "heads": ["What is hard", "What to do"],
  "rows": [
    { "who": "counter", "label": "Counter", "cost": "Noting what is missing", "do": "Practise this week" },
    { "who": "workshop", "label": "Workshop", "cost": "Giving a date", "do": "Review in a month" }],
  "lines": [{ "id": "s7", "say": "And you see {b1}what is hard {b2}for each team, {first}and what to fix first.", "pause": 1.9 }] }
```

### `talk` or `phone`?

`talk` when your product helps the person who works there: a customer comes, and the product asks the employee.
`phone` when your product writes to the prospect's customer: a big phone shows the chat, and that customer answers.
You can use both, one after the other: the patient answers on the phone, then the doctor sees the agenda.

```json
{ "type": "phone", "cut": "sweep", "place": "home", "person": "owner", "contact": "Vet Norte",
  "title": "It writes to every owner|on WhatsApp, a day before.",
  "chat": [
    { "q": "Hi, Ana. Milo's surgery is tomorrow at 9. Are you coming?", "a": "Yes, see you there." },
    { "q": "Did you know he cannot eat tonight?", "a": "No. Nobody told me.", "mark": "Nobody told me" }],
  "tag": "Confirmed",
  "lines": [
    { "id": "s3", "say": "How? It writes to every owner on WhatsApp." },
    { "id": "s4", "say": "{q1}For example, Milo has surgery tomorrow at nine.", "pause": 1.2 },
    { "id": "s5", "say": "It looks {tag}confirmed. But the app {q2}keeps asking.", "pause": 3 }] }
```

### The filmed hello

`hello.mp4` (or `.mov`, from the phone) in the folder of the video opens it in a circle. `bye.mp4`, silent, comes back
next to the last question. Both are optional. How to film them: [`../references/story-mode.md`](../references/story-mode.md#the-filmed-hello).

## Webcam box (modes A and B)

Put `videos/<slug>/cam.mp4` next to `video.json` and set `meta.cam`:
`{ "show": "opening" | "opening+closing" | "always", "seconds": 8 }`. The clip is muted and looped
in a small box at the bottom left. It is in frame 0 and leaves at the end of the line, never mid-word;
`opening+closing` brings it back for the last lines. See [`../references/voice.md`](../references/voice.md).

## Changing the look (modes A and B)

Colours and fonts are in `src/theme.ts` (system fonts only, nothing to download). The accent is
`meta.accent`. Scenes are in `src/scenes.tsx`; the layout, captions and webcam box are in
`src/Video.tsx`. Run `npm run typecheck` after a change.

## Fonts and sounds in this folder

`assets/fonts/` has Poppins, Nunito, Space Grotesk and Fraunces, used by mode C. All four are under the
SIL Open Font License 1.1, which allows sharing them with the software. Each license is next to its font. The
sound effects and all the drawings are made by the code: there is nothing else to license.

## Troubleshooting

- `npm run preview` or `check` is slow the first time: Remotion downloads its browser once.
- "The greeting clip has no sound that can be used": film it again, or run `npm run voice` and the narrator says `hello.say`.
- "cannot be drawn as an exact block": use a round `count` (20, 40, 60, 80, 100, 200...) and a `share` of 10, 20, 25 or 50.
- `Texts that go away too soon to be read`: shorten the text, or give that line more `pause`. What falls on the counter
  (`myth`) stays until it can be read, so leave a few words between `{myth}` and `{kick}`.
- `ElevenLabs answered 401`: the key is wrong. `404` or `422` about the voice: check `ELEVENLABS_VOICE_ID` and the model.
- A headline lights all at once instead of word by word: its `text` has different words than `say`. That is on purpose for short headlines. To light with the voice, use the same words.
- Render fails with `NaN` in an input range: an `atWord` points past the last word of the line. Remember it counts from 0.
- `loudnorm` missing in your ffmpeg: the voice is joined without levelling. It still works.
