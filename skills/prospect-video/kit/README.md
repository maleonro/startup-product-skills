# Prospect video kit

A small [Remotion](https://www.remotion.dev) project. You write one JSON file (the lines and what
shows on screen for each), the kit records the voice with ElevenLabs, and renders a 1080p MP4
with word-synced scenes, captions and an optional webcam box.

Remotion's license is free for individuals and companies of up to 3 people. Larger companies need
a license: read [remotion.pro/license](https://www.remotion.pro/license).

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
# edit videos/my-video/video.json
# optional: put a 10-20 s webcam clip at videos/my-video/cam.mp4
npm run voice -- my-video               # records changed lines, joins them, times every word
npm run frames -- my-video              # frame 0 (00-first.png, the chat thumbnail) + 6 stills (--n 8 for more)
npm run render -- my-video              # out/my-video-v1.mp4  (a few minutes)
npm run web -- my-video                 # out/my-video-v1-web.mp4, about 14 MB
```

- `npm run voice -- my-video --dry` shows the character count without calling ElevenLabs.
- `render` and `frames` rebuild `props.json` from `video.json` themselves, so a visual edit needs no
  voice run. If you changed the **text** of a line, they stop and tell you to run `npm run voice`
  (unchanged lines cost nothing).
- Keep your research in `videos/my-video/research.md` (`npm run new` creates it).
- A second version: `npm run render -- my-video --name v2`.
- Live preview: `npm run studio -- --props=videos/my-video/props.json`.
- `videos/`, `out/`, `frames/`, `public/` and `.env` are git-ignored.

## video.json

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

Two full examples are in `examples/`: a 6-beat Spanish buyer-area video (about 35 s) and an English named-prospect video.
Both use invented companies and people.

## Webcam box

Put `videos/<slug>/cam.mp4` next to `video.json` and set `meta.cam`:
`{ "show": "opening" | "opening+closing" | "always", "seconds": 8 }`. The clip is muted and looped
in a small box at the bottom left. It is in frame 0 and leaves at the end of the line, never mid-word;
`opening+closing` brings it back for the last lines. See [`../references/voice.md`](../references/voice.md).

## Changing the look

Colours and fonts are in `src/theme.ts` (system fonts only, nothing to download). The accent is
`meta.accent`. Scenes are in `src/scenes.tsx`; the layout, captions and webcam box are in
`src/Video.tsx`. Run `npm run typecheck` after a change.

## Troubleshooting

- `ElevenLabs answered 401`: the key is wrong. `404` or `422` about the voice: check `ELEVENLABS_VOICE_ID` and the model.
- A headline lights all at once instead of word by word: its `text` has different words than `say`. That is on purpose for short headlines. To light with the voice, use the same words.
- Render fails with `NaN` in an input range: an `atWord` points past the last word of the line. Remember it counts from 0.
- `loudnorm` missing in your ffmpeg: the voice is joined without levelling. It still works.
