---
name: prospect-video
description: Makes a personalized prospecting video of about 80 seconds, either for one named prospect or for one buyer area (collections, payroll, logistics...) that a team sends to many prospects. It researches real data on LinkedIn (market size, network, a "why now" signal, who decides, example messages), writes a short script, voices it with a cloned voice through ElevenLabs, optionally adds a small webcam box, renders it in Remotion and writes the 2-3 chat bubbles to send with it. It stops at the MP4 and never sends anything. Use when the user wants a prospecting video, a "video for this prospect", a video per buyer area or segment, a video to send after a "can I record you a short video?" reply, an outbound video with a cloned voice, or a video that goes with an ROI calculator or lead magnet.
---

# Prospect video

A prospect gets one video that shows, with real data, that you already did the work for them
(or for their area). One voice, a dark stage, five or six scenes, about 80 seconds.
It is not a screen recording and not a pitch deck.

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

| | A. One named prospect | B. One buyer area (segment) |
|---|---|---|
| Who gets it | One person, by name | Everyone in an area: collections, payroll, field service... |
| Opening | "Jordan, I made this for Sample Logistics." | "If you run collections at a lender, this is for you." |
| Research | Their site, their market, **your network** next to theirs, a signal at their company | The area's buyer, the market size, a signal across the area, 3 to 5 typical companies |
| Messages on screen | Written as them, to people they sell to | Written as you, to the area's buyers |
| Ends with | "Can I run this for you this week?" | The calculator, report or offer built for that area |
| Reuse | None | Same MP4 to every prospect in the area, sent with a one-line personal bubble |

Mode B example: a team that has an ROI calculator per area makes one video per area, ends it on
that area's calculator link, and sends the file to every prospect in the area. Use real, public
companies only as "examples of who is hiring" if you checked them, never as "our clients".

In both modes the video is in the **prospect's language**: Spanish with voseo (Argentina,
Uruguay) or with "tú" (everyone else), English, or Portuguese. Write each version from scratch.
Do not translate a finished script.

## Workflow

```
- [ ] 1. Intake: mode, who sends, language, the offer, the one angle
- [ ] 2. Research with real data and pick the signal and the network   (references/research-brief.md)
- [ ] 3. Fix the weakest point before building; show the idea as text and get a yes
- [ ] 4. Script: 9-12 lines, one beat each                              (references/script-structure.md)
- [ ] 5. Voice: record the lines, listen, fix what sounds wrong         (references/voice.md)
- [ ] 6. Stills: look at 6 frames, fix, then render the MP4
- [ ] 7. Review rounds until the checklist passes                       (references/review-checklist.md)
- [ ] 8. Web copy and 2-3 bubbles. Stop. Hand both to the owner.
```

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

Use [references/script-structure.md](references/script-structure.md): the beats, the word counts
and how each beat maps to a scene type of the kit. Write the whole script as `videos/<slug>/video.json`
(start with `npm run new -- <slug>`).

### 5-6. Voice and stills

Set up once with the [kit README](kit/README.md) (`npm install`, `.env`). Then:

```bash
cd kit
npm run voice -- <slug>      # records only changed lines; prints the character count first
npm run frames -- <slug>     # 6 stills in frames/<slug>/. Look at them.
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

Lowercase and loose beats formal. Do not write "as promised", "the strongest data point" or
"hope you don't mind": it reads as a template. Do not mention the voice is cloned unless asked.
Then stop. Say plainly that nothing was sent.

## Files

- [`references/research-brief.md`](references/research-brief.md): what to find, in which order, with which tools.
- [`references/script-structure.md`](references/script-structure.md): the beats of the 80 seconds and the rules for each.
- [`references/voice.md`](references/voice.md): cloning a voice, ElevenLabs settings, pronunciation, the webcam box.
- [`references/review-checklist.md`](references/review-checklist.md): what to check before the owner sees it.
- [`kit/`](kit/): the Remotion project and its README.
