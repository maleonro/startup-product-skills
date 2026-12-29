# prospect-video

**¿Hablás español y no programás? Empezá por [GUIA.md](GUIA.md).**

A [Claude Code](https://claude.com/claude-code) skill that makes a personalized prospecting video:
a story with animated characters for one prospect (45 to 60 seconds), a data video for one prospect (about 80),
or a video for one buyer area that a team sends to many prospects (35 to 50).

[![A one-minute story made with mode C](examples/story-example-poster.jpg)](examples/story-example.mp4)

*Mode C, with sound. The company, the person, the product and the numbers are invented. The voice is a stock
ElevenLabs voice.*

It is a script, one call to ElevenLabs per line with a cloned voice of someone on your
team, a couple of review rounds, and optionally a short real clip of that person.

The research behind each video is real: the market size, a "why now" signal, who decides, and
example messages, found on LinkedIn (written for the [Kairon](https://heykairon.com) MCP; any
LinkedIn data source works). Every number on screen has a source and a date. The skill stops at
the MP4 and the 2 or 3 chat bubbles to send with it: it never sends anything.

## What you get

- A research brief that picks the signal and the network, with two tests every list must pass.
- Two scripts: 12 beats for a named prospect and 6 for a buyer area, mapped to 8 scene types, with the word-sync rules that matter.
- A Remotion kit: `video.json` in, a 1080p MP4 out. No code to touch.
  - **Mode C:** characters, a mascot, seven trades (or your own picture), five places (shop, warehouse, office, clinic, home), a phone that chats with the prospect's customer, three transitions, a sum that draws
    itself, a closing question. You give one brand colour and it makes the rest.
  - **Modes A and B:** dark stage, one accent colour, word-synced text, captions, optional webcam box.
- **A free preview** of the whole video without a voice, before you pay anything.
- **A check** that finds covered or cut texts and moments where nothing moves (mode C).
- A guide to film a five-second hello with a phone, shown in a circle at the start (mode C).
- Voice by ElevenLabs with your own key and your own cloned voice. The step shows the character
  count first and never re-sends a line that did not change.
- A review checklist and the format of the bubbles that go with the video.

## Three modes

- **C. A story** (45-60 s): the prospect's people, one scene of their work, and your product solving it. For a
  product that needs explaining.
- **A. One prospect, with data** (about 80 s): "Jordan, I made this for Sample Logistics." Their network, their signal.
- **B. One area** (35-50 s): about the viewer's own work. "11 lenders are hiring collectors this month, and
  the tasks are the same." One video per buyer area, with what that area's ROI calculator returns,
  sent to everyone in the area. The video has no message examples: they belong in the send list.

Spanish (voseo or "tú"), English and Portuguese are supported: write each version from scratch.

## Files

- [`SKILL.md`](SKILL.md): hard rules, the three modes, the 8-step workflow.
- [`GUIA.md`](GUIA.md): one page in Spanish for people who do not program.
- [`references/story-mode.md`](references/story-mode.md): mode C: the rules and why, the filmed hello, the muted viewer.
- [`references/research-brief.md`](references/research-brief.md): what to find and how.
- [`references/script-structure.md`](references/script-structure.md): the beats of modes A and B.
- [`references/voice.md`](references/voice.md): cloning a voice, settings, pronunciation, the webcam box.
- [`references/review-checklist.md`](references/review-checklist.md): before the owner sees it.
- [`kit/`](kit/): the Remotion project; [`kit/README.md`](kit/README.md) has the install steps.

## Needs

Node 20 or newer, a paid ElevenLabs plan with Instant Voice Cloning (the free plan does not include it; check the pricing page for the cheapest plan that does), and a LinkedIn data source (Kairon
for the research steps as written; mode C needs only web pages). The "agent per research" step needs an agent with subagents,
such as Claude Code.

Remotion is free for individuals and companies of up to 3 people; larger ones need [a license](https://www.remotion.dev/docs/license).
The fonts in the kit are under the SIL Open Font License 1.1 (their licenses are next to them).

## Honesty

The skill refuses to put made-up data in front of a prospect: mock-ups carry an "Example" tag, and
the checklist forbids implying you contacted someone or claiming work you did not do. Clone only a
voice whose owner agreed, and use only a real clip of the real person, never a generated face.

## Install

```bash
npx skills add maleonro/startup-product-skills --skill prospect-video
```

Or copy the folder into your skills directory:

```bash
cp -r skills/prospect-video ~/.claude/skills/prospect-video
# work outside the skill folder, so a skill update never touches your videos and voice takes:
cp -r ~/.claude/skills/prospect-video/kit ~/prospect-videos && cd ~/prospect-videos && npm install
```
