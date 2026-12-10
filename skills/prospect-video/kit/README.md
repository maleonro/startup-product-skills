# Prospect video kit

A small [Remotion](https://www.remotion.dev) project. You write one JSON file (the lines and what
shows on screen for each), the kit records the voice with ElevenLabs, and renders a 1080p MP4
with word-synced scenes, captions and an optional webcam box.

Remotion's license is free for individuals and companies of up to 3 people. Larger companies need
a license: read [remotion.pro/license](https://www.remotion.pro/license).

## Install

Needs Node 20 or newer.

```bash
cd skills/prospect-video/kit        # or copy this folder anywhere
npm install
cp .env.example .env                # then fill in the two values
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
npm run frames -- my-video              # 6 stills in frames/my-video/ (use --n 8 for more)
npm run render -- my-video              # out/my-video-v1.mp4  (a few minutes)
npm run web -- my-video                 # out/my-video-v1-web.mp4, about 14 MB
```

- `npm run voice -- my-video --dry` shows the character count without calling ElevenLabs.
- Re-run `npm run voice` after **any** edit of `video.json`, even a visual one: it rebuilds
  `props.json`, and unchanged lines cost nothing.
- A second version: `npm run render -- my-video --name v2`.
- Live preview: `npm run studio -- --props=videos/my-video/props.json`.
- `videos/`, `out/`, `frames/`, `public/` and `.env` are git-ignored.

## video.json

```
meta   brand, locale ("es-AR", "en-US", "pt-BR"), sampleLabel, accent (hex), captions, gap, cam
voice  stability, similarity, style, seed, language   (all optional)
beats  [{ id, say, spoken?, kicker?, sample?, source?, scene }]
```

`say` is what the voice says and the caption shows. `spoken` replaces it for the voice only
(pronunciation). `kicker` is the small label top left. `sample: true` adds an "Example" tag.
`source` is the small line top right where the data came from.

Scene types (`scene.type`):

| Type | Fields | Use for |
|---|---|---|
| `statement` | `text?` with `==accent==` words | Hook, the turn, how it works. Lights up word by word with the voice |
| `stat` | `value`, `label`, `sub?`, `prefix?`, `suffix?`, `atWord?` | Market size |
| `table` | `rows`, `head?`, `title?`, `hl?` (row indexes), `widths?`, `hlAtWord?` | The signal: companies and what happened |
| `people` | `people: [{name, title, company?}]`, `title?` | Network and deciders |
| `messages` | `messages: [{to, lang?, text}]`, `title?` | Example first messages |
| `bars` | `bars: [{label, value, display}]`, `title?` | A measured comparison |
| `cta` | `headline`, `button`, `sub?` | The close |

Two full examples are in `examples/`: a Spanish buyer-area video and an English named-prospect video.
Both use invented companies and people.

## Webcam box

Put `videos/<slug>/cam.mp4` next to `video.json` and set `meta.cam`:
`{ "show": "opening" | "opening+closing" | "always", "seconds": 8 }`. The clip is muted and looped
in a small box at the bottom left. See [`../references/voice.md`](../references/voice.md).

## Changing the look

Colours and fonts are in `src/theme.ts` (system fonts only, nothing to download). The accent is
`meta.accent`. Scenes are in `src/scenes.tsx`; the layout, captions and webcam box are in
`src/Video.tsx`. Run `npm run typecheck` after a change.

## Troubleshooting

- `ElevenLabs answered 401`: the key is wrong. `404` or `422` about the voice: check `ELEVENLABS_VOICE_ID` and the model.
- Words light up evenly instead of with the voice: the number of words in a statement's `text` differs from `say`.
- Render fails with `NaN` in an input range: a line the scene syncs to ends too early (a number
  as the last word, for `stat.atWord`, `table.hlAtWord`). Keep a word after it.
- `loudnorm` missing in your ffmpeg: the voice is joined without levelling. It still works.
