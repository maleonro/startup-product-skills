# prospect-video

A [Claude Code](https://claude.com/claude-code) skill that makes a personalized prospecting video
of about 80 seconds, for one named prospect or for one buyer area that a team sends to many
prospects. It is a script, one call to ElevenLabs per line with a cloned voice of someone on your
team, a couple of review rounds, and optionally a short webcam clip of that person in a small box.

The research behind each video is real: the market size, a "why now" signal, who decides, and
example messages, found on LinkedIn (written for the [Kairon](https://heykairon.com) MCP; any
LinkedIn data source works). Every number on screen has a source and a date. The skill stops at
the MP4 and the 2 or 3 chat bubbles to send with it: it never sends anything.

## What you get

- A research brief that picks the signal and the network, with two tests every list must pass.
- A script structure of 12 beats mapped to 7 scene types, with the word-sync rules that matter.
- A Remotion kit: `video.json` in, a 1080p MP4 out. Dark stage, one accent colour, system fonts,
  word-synced text, captions, optional webcam box. No media or fonts are included.
- Voice by ElevenLabs with your own key and your own cloned voice. The step shows the character
  count first and never re-sends a line that did not change.
- A review checklist and the format of the bubbles that go with the video.

## Two modes

- **One prospect**: "Jordan, I made this for Sample Logistics." Their network, their signal.
- **One area**: "If you run collections at a lender, this is for you." One video per buyer area,
  ending on that area's ROI calculator or offer, sent to everyone in the area.

Spanish (voseo or "tú"), English and Portuguese are supported: write each version from scratch.

## Files

- [`SKILL.md`](SKILL.md): hard rules, the two modes, the 8-step workflow.
- [`references/research-brief.md`](references/research-brief.md): what to find and how.
- [`references/script-structure.md`](references/script-structure.md): the beats of the 80 seconds.
- [`references/voice.md`](references/voice.md): cloning a voice, settings, pronunciation, the webcam box.
- [`references/review-checklist.md`](references/review-checklist.md): before the owner sees it.
- [`kit/`](kit/): the Remotion project; [`kit/README.md`](kit/README.md) has the install steps.

## Needs

Node 20 or newer, an ElevenLabs account with a cloned voice, and a LinkedIn data source (Kairon
for the research steps as written). The "agent per research" step needs an agent with subagents,
such as Claude Code.

## Honesty

The skill refuses to put made-up data in front of a prospect: mock-ups carry an "Example" tag, and
the checklist forbids implying you contacted someone or claiming work you did not do. Clone only a
voice whose owner agreed, and use only a real clip of the real person for the webcam box.

## Install

```bash
npx skills add maleonro/startup-product-skills --skill prospect-video
```

Or copy the folder into your skills directory:

```bash
cp -r skills/prospect-video ~/.claude/skills/prospect-video
cd ~/.claude/skills/prospect-video/kit && npm install
```
