---
name: prospect-video
description: Makes a personalized prospecting video, either for one named prospect (about 80 seconds) or for one buyer area (collections, payroll, logistics...) that a team sends to many prospects (35-50 seconds). It researches real data on LinkedIn (market size, network, a "why now" signal, who decides, example messages), writes a short script, voices it with a cloned voice through ElevenLabs, optionally adds a small webcam box, renders it in Remotion and writes the 2-3 chat bubbles to send with it. It stops at the MP4 and never sends anything. Use when the user wants a prospecting video, a "video for this prospect", a video per buyer area or segment, a video to send after a "can I record you a short video?" reply, an outbound video with a cloned voice, or a video that goes with an ROI calculator or lead magnet.
---

# Prospect video

A prospect gets one video that shows, with real data, that you already did the work for them
(or for their area). One voice, a dark stage, a few scenes: about 80 seconds for one prospect,
35 to 50 seconds for an area. It is not a screen recording and not a pitch deck.

The whole thing is: a script, **one call to ElevenLabs per line** with a cloned voice of someone on
your team, **a couple of review rounds**, and optionally **a webcam clip of that person in a
small box** at the bottom. The kit in [`kit/`](kit/) renders it from one JSON file.

## Hard rules

1. **Real data only.** Every number, company, name and quote on screen came from a tool result or
   a page you read. If you do not have it, leave the scene out. Data you made up for a mock-up
   carries `"sample": true` (an "Example" tag) and never goes to a prospect. See
   [references/research-brief.md](references/research-brief.md).
2. **The angle lives in the voice AND in the text.** The same idea must be in the spoken line, on
   screen and in the chat bubbles. A video about "your buyers are hiring" with a message that
   pitches your product is two videos. Check the three agree.
3. **Show the work, not the product.** What persuades is a list, a number or a message made for
   them. Asking for their view, or offering something made for them (a short calculation, a
   one-page map), beat offering a demo in the outbound campaigns this was built on.
4. **A weak signal is a proxy, not proof.** Say only what it shows ("they are hiring collectors"),
   not what you infer ("so they call by hand"), unless the sentence says "if".
5. **Never imply you already contacted a real person**, and never claim work you did not do.
   Promise it ("I can build you...") or call it an example.
6. **Voice and face are the owner's, with their OK.** Clone only a voice whose owner agreed, and
   do not say the voice is AI-made unless asked. Never use a stranger's face or voice.
7. **The skill stops at the MP4 and the bubbles.** It never sends, posts or emails. A human reads
   the text, picks the channel and presses send.
8. **Money stays with the owner.** The voice step prints how many characters it will send and
   stops above a cap. Re-running costs nothing for lines that did not change.

## Two modes

The viewer decides which story the video tells. In **A** the viewer sells, so the list of their
buyers is the value. In **B** the viewer is the buyer, so the value is their own work.

| | A. One named prospect (about 80 s) | B. One buyer area (35-50 s) |
|---|---|---|
| Who gets it | One person, by name | Everyone in an area: collections, payroll, field service... |
| The video is about | **Their** prospecting: their buyers, their network, their signal | **The viewer's work**: the tasks their area repeats, and what the calculator or offer gives back |
| Opening | "Jordan, I made this for Sample Logistics." | A real number from the signal: "11 lenders are hiring collectors this month." |
| Research | Their site, their market, your network next to theirs, a signal at their company | The work inside a signal (3 tasks, "N of M posts") and one real calculator run |
| Messages on screen | Written as them, to people they sell to | **None.** Example messages go to your send list and the chat bubbles, not the video |
| Ends with | "Want me to run this for you this week?" | A question they can answer in chat ("How many are in your team?"). The link goes in your reply after they answer |
| Reuse | None | Same MP4 to every prospect in the area, with a one-line personal bubble |

Mode B example: a team that has an ROI calculator per area makes one video per area. The video
says what the area's job posts ask for, shows what the real calculator returns for stated example
inputs (for instance hours recovered), and ends on a question. Who to send it to (market size,
deciders, example messages) is research for the **send list**, not content for the video.
Use real, public companies only as "examples of who is hiring" if you checked them, never as
"our clients".

In both modes the video is in the **prospect's language**: Spanish with voseo (Argentina,
Uruguay) or with "tú" (everyone else), English, or Portuguese. Write each version from scratch.
Do not translate a finished script.

## Workflow

```
- [ ] 0. First run, once: the setup works before any research      (kit/README.md)
- [ ] 1. Intake: mode, who sends, language, the offer, the one angle
- [ ] 2. Research with real data and pick the signal and the network   (references/research-brief.md)
- [ ] 3. Fix the weakest point before building; show the idea as text and get a yes
- [ ] 4. Script: 6 beats for an area, about 12 for one prospect                              (references/script-structure.md)
- [ ] 5. Voice: record the lines, listen, fix what sounds wrong         (references/voice.md)
- [ ] 6. Stills: look at frame 0 and 6 more, fix, then render the MP4
- [ ] 7. Review rounds until the checklist passes                       (references/review-checklist.md)
- [ ] 8. Web copy and 2-3 bubbles. Stop. Hand both to the owner.
```

### 0. First run (once, 10 minutes)

Do this before any research, so a wrong key or voice shows up now and not after an hour of work.
1. `node -v` must say 20 or newer.
2. **Copy `kit/` out of the skill folder** to `~/prospect-videos/` and work there. Updating or
   reinstalling the skill can overwrite the folder it lives in, and your voice takes cost money.
3. `cd ~/prospect-videos && npm install`.
4. Create the `.env` file there yourself with `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID`
   (copy `.env.example`). Never paste the key into the chat. Cloning a voice needs a paid
   ElevenLabs plan (see [references/voice.md](references/voice.md)).
5. Smoke test: `npm run new -- test && npm run voice -- test --dry && npm run voice -- test && npm run frames -- test`.
   If the owner hears their voice and you see 7 stills, the setup works.

### 1. Intake

Ask, one question at a time, only what you cannot read from the context:
- Mode A or B. For A: the person, company, and what they said when you offered the video.
  For B: the area, the buyer's title, the offer or calculator it ends on.
- Who the voice is (a person on the team who agreed to be cloned), and the language and form
  of address.
- The one thing the video should leave in their head. If you need two, make two videos.
- Whether there is a webcam clip (optional).

### 2. Research

Follow [references/research-brief.md](references/research-brief.md). It is written for the
[Kairon](https://heykairon.com) MCP (`search_people`, `search_sales_navigator`, `signal_search`,
`linkedin_fetch`, `profile_posts`, `company_posts`, `post_interactions`), but any LinkedIn data
source works if it returns the same facts. Keep every result with the date you read it.
For several areas or prospects, run one research agent per video, two at a time, and read each
result yourself before it goes on screen.

### 3. Fix the weakest point first

Rendering is cheap, but the prospect gives you one look. Before you build, write one sentence:
"the weakest point is ...". Examples: the signal is only a proxy; the list is small; the network
does not fit. Then fix it (a better signal, a narrower buyer, a better offer) or make it the
smallest part of the story. If you cannot fix it honestly, say so and offer 2 or 3 options.
Show the owner the idea as text (buyer, signal, offer, messages) and build only after a yes.

### 4. Script

Use [references/script-structure.md](references/script-structure.md): mode A has about 12 beats,
mode B has 6. Each beat maps to a scene type of the kit. Write the whole script as
`videos/<slug>/video.json` (start with `npm run new -- <slug>`, or `--from prospect` for mode A),
and keep the research in `videos/<slug>/research.md`.

### 5-6. Voice and stills

From your work folder (`~/prospect-videos`, see step 0):

```bash
npm run voice -- <slug>      # records only changed lines; prints the character count first
npm run frames -- <slug>     # frame 0 (the thumbnail) and 6 more stills in frames/<slug>/. Look at them.
npm run render -- <slug>     # out/<slug>-v1.mp4
npm run web -- <slug>        # a light copy for chat apps (about 14 MB)
```

The agent cannot hear the voice. Read [references/voice.md](references/voice.md) for what to
check by ear and what to ask the owner to listen for.

### 7. Review rounds

Two rounds is usual. Round 1: you, with the checklist in
[references/review-checklist.md](references/review-checklist.md) and the stills. Round 2: the
owner watches the whole MP4 and listens. Collect their notes in one batch, fix them all, render
as `--name v2` (it keeps v1). Do not send anything the owner has not approved.

### 8. Deliver

Hand over: the MP4 path, the light copy, the script, the research with dates, and **2 or 3 chat
bubbles**, in the sender's own voice. The format that worked:

1. A short opener with the name or area: "Jordan! here is the video for Sample Logistics".
2. The strongest real fact from the video: the number and two company names.
3. Optional: one extra line (the angle, or the price if they asked for it. Read the price on
   your own pricing page that day).
4. A low-pressure next step: "if it makes sense, I can run it for you this week. What email do I
   use?"

**Mode B (one area)** goes as the first message after they accept the connection, in 2 bubbles, with no link:
1. "Hola Lucía, gracias por conectar. Te dejo un video de 35 segundos sobre lo que piden los avisos de cobranza este mes."
2. "¿Cuántos son en tu equipo? Te paso la cuenta hecha."

When they answer, run the real calculator with their number and send the result and the link.

Lowercase and loose beats formal. Do not write "as promised", "the strongest data point" or
"hope you don't mind": it reads as a template. Do not mention the voice is cloned unless asked.
Then stop. Say plainly that nothing was sent.

## Files

- [`references/research-brief.md`](references/research-brief.md): what to find, in which order, with which tools.
- [`references/script-structure.md`](references/script-structure.md): the beats of each mode and the rules for each.
- [`references/voice.md`](references/voice.md): cloning a voice, ElevenLabs settings, pronunciation, the webcam box.
- [`references/review-checklist.md`](references/review-checklist.md): what to check before the owner sees it.
- [`kit/`](kit/): the Remotion project and its README.
