# Voice, and the webcam box

## One voice, one call per line

The kit calls ElevenLabs once per line (`/v1/text-to-speech/{voice_id}/with-timestamps`), and sends
the line before and after as context so each line flows like one take. The response carries the
time of every character, so the kit knows when each word starts without any other tool.

Set two environment variables (in `kit/.env`, which is not committed):

```
ELEVENLABS_API_KEY=...        # your own key, from your ElevenLabs profile
ELEVENLABS_VOICE_ID=...       # the id of the cloned voice
```

**Cloning needs a paid plan.** The free plan does not include Instant Voice Cloning: check ElevenLabs' pricing page for the cheapest plan that does. Prices and plan limits change: read it again before a large batch. The voice
step shows the character count before it sends anything, stops above `ELEVENLABS_MAX_CHARS`
(default 4000), and keeps every take in `videos/<slug>/takes/`. A line whose text did not change is
never sent again. An 80-second video is about 1000 to 1400 characters; a mode C story, 600 to 800.

**No key yet?** `npm run preview -- <slug>` makes the whole video without a voice, with estimated times. In
mode C the words are written under the picture. Agree on the story there, and pay for the voice after.

**Mode C:** the narrator should be the person who greets, with their permission. If it is someone else,
only the one who greets says "I". `npm run voices` lists the voices of the account with their ids.
No clone yet? Choose a voice born in the viewer's language: the default ones of ElevenLabs speak Spanish with an
English accent. `npm run voices -- --library es --accent mexican` lists native ones, with a link to hear each.
Listen to the name of the product: a name that is also a common word can confuse the ear.

## Cloning a voice

1. **Pick the person**: whoever the prospect will "hear from". They must agree, in writing if
   you can. Clone only your own voice or a teammate's who said yes.
2. **Record 3 to 10 minutes** of the person talking, alone in a quiet room, in the **language the
   videos will use**. Casual speech works better than reading a script: a few voice notes you would
   really send are enough. One speaker, no music, no echo, no other voices. Vary the energy a little.
3. **Create the voice** in ElevenLabs (Voices, then add a voice, then Instant Voice Clone), upload the
   audio, name it, and copy the voice id into `ELEVENLABS_VOICE_ID`. If the clone is flat or
   robotic, record more natural audio, not more audio.
4. **Test on one line** before the whole script: set the three numbers in `video.json`:

| Setting | Effect | Start at |
|---|---|---|
| `stability` | Lower = more expression and variation, higher = steadier | 0.4 (0.3 for a "talking to camera" feel) |
| `similarity` | How close to the clone | 0.85 |
| `style` | Exaggeration of the speaking style. Raises cost of errors | 0.3 |

   Change one number at a time, listen, keep the best. `voice.seed` fixes the take so you can compare.
5. The default model is `eleven_multilingual_v2`. Set `ELEVENLABS_MODEL` to try a newer one.
   Check that the model supports the timestamps endpoint, and listen again.

Spanish, English and Portuguese all work with the same clone. A clone made from Spanish audio
speaks English with a Spanish accent: for another language, clone from audio in that language
or test carefully.

## What to check by ear (the agent cannot)

You cannot hear the result: ask the owner to listen with headphones, and give them the list.
- Does it sound like them, and not read? Is the energy flat at the end of a line?
- Names, brands and numbers: any mispronounced word? Fix with `spoken`, delete that line's take
  (`rm videos/<slug>/takes/<id>.*`), run `npm run voice` again. Changing `say` or `spoken` re-records by itself.
- Any breath, click or noise between lines? Is the volume even from line to line?
- Is it too fast or too slow? The owner judges that, not you. Do not speed it up to hit a length: cut words.
- Never send the voice at a low bitrate: the light copy uses 128 kbps AAC. A 47 kbps copy sounded bad.

## The webcam box (optional, modes A and B)

Mode C uses a filmed hello instead: see [story-mode.md](story-mode.md#the-filmed-hello).

Not AI video, no lip-sync. It is a short clip of the person, shown in a small box at the bottom
left while their cloned voice speaks. It tells the viewer a person made this.

1. Record **10 to 20 seconds** with a phone or webcam: wide shot (head and shoulders, some room above),
   good light in front of the face, steady, a plain background. Look at the camera, speak naturally
   about anything (or nod and smile). Never a tight close-up: stiffness shows.
2. Save it as `videos/<slug>/cam.mp4` (the kit mutes it and loops it).
3. In `video.json`: `"cam": { "show": "opening", "seconds": 8 }`. `show` is `opening`, `opening+closing` or `always`.
   The box scales in and out by itself.
4. Because the mouth does not match the voice, keep the box small and show it for the first
   seconds and the close, not for the whole video. If it looks wrong, drop it: the video works without.
5. Use a real clip of the real person. Do not use a generated or borrowed face.

## Light copy for chat apps

`npm run web -- <slug>` writes a copy of about 14 MB at any length, with audio at 128 kbps, which
stays under the size limits of most chat apps (WhatsApp is about 16 MB). Check your channel's limit, and send the full file if it allows it.
