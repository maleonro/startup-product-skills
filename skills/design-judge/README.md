# design-judge

A [Claude Code](https://claude.com/claude-code) skill that gives you a strict product-designer subagent. It benchmarks peer products, shapes a flow while it is a plan, then judges your mocks and your live build from screenshots, round after round, until it scores 8/10. It also judges emails, documents, slides and video cuts.

Most AI design feedback is one soft pass: "looks good, maybe more spacing". This is a loop with a bar, a score and a stop rule.

## What it does

1. **Picks a bar.** You name a reference product, and your goal in your own words. If you do not, the skill asks.
2. **Learns how people use it.** For a screen that exists, the judge gets the measured facts: how often each action is used, how fast people act, on which device, and what the session recordings show.
3. **Benchmarks.** 3 to 8 peer products, from public sources, with one link per claim.
4. **Plan mode.** The judge sees today's screens, the facts and the benchmark. It returns the structure: steps, what each screen asks for, empty and error states, and what each big idea costs in space. You build from it; the judge only writes.
5. **Judge loop.** You build evidence (an HTML mock, then screenshots of the live app). The judge writes a verdict file: the answer and 1 to 3 actions first, then a score per part, issues and exact fixes. You apply them. A fresh judge checks each issue as fixed, partly or not, and pixel-diffs against the last round.
6. **Stops at 8/10, or at the cap.** 8 means "I would ship it as is". If 3 rounds bring no new best score, the owner decides.

There is also a **quick take** (one pass, at most 3 changes) and a **spec review**, where the judge works beside a senior-engineer subagent on a spec before any code.

## The rules that came from mistakes

- Give the judge what users really do, not only screenshots. A mock scored 9/10 on static screens. On the live screen, with the usage logs in the prompt, a judge scored 5/10. About 4 in 10 approvals came less than a second after the previous one, and the design only served the careful reader.
- Benchmark before you propose. The owner will ask.
- Shoot the hard states in round 1: each role, billing state, empty, loading, error, size and language once, then the worst case with everything piled up. Every late round in real runs was caught on one of these.
- Treat the author's list of changes as claims to verify. A "neutral" refactor once moved two things nobody saw.
- Judge the live build, not the mock and not the code. A mock passed 8/10 with 46 states drawn, and the built page still pushed its main button below the fold.
- Prove each live check by breaking the code. Three versions of one fold test were green on broken code.
- Ask what a big idea costs in space before you build it.
- Measure how often a problem happens before you fix it.
- Set a cap before you start, and stop when 3 rounds bring no new best score. One loop went back and forth between 6 and 7 for about 15 rounds.
- The judge never edits your code, and runs its checks in the foreground. It writes only in its own folder: the verdict, the benchmark, its own shots.

## Files

- [`SKILL.md`](SKILL.md): the modes, the usage facts, the benchmark, the round loop, the hard-states list, who decides what, and the traps.
- [`PROMPT.md`](PROMPT.md): the prompt template for the judge subagent.
- [`MEASURE.md`](MEASURE.md): how to measure a live page so a check can fail, with a Playwright script to start from.
- [`OTHER-MEDIA.md`](OTHER-MEDIA.md): emails, documents, slides and video.

## Install

```bash
npx skills add maleonro/startup-product-skills --skill design-judge
```

Or manually, by dropping the folder into your skills directory:

```bash
cp -r skills/design-judge ~/.claude/skills/design-judge
# or per-project:
cp -r skills/design-judge /path/to/repo/.claude/skills/design-judge
```

## Use

Ask Claude Code to "bring in the design judge" for a screen or flow. Name a reference product you want to match.

You need:

- **Subagents.** The judge is a separate agent. In Claude Code that is the Agent tool.
- **A way to take screenshots.** A browser tool or a Playwright script, light and dark.
- **Usage data, if the screen exists.** Product analytics, logs or session recordings.
- **Web access for the benchmark.** Or run the benchmark yourself and pass it in.
- **Budget.** Use the most capable model. Each round is one judge run.

Pairs with [`frontend-ui`](../frontend-ui/) (build) and [`verify-live`](../verify-live/) (watch it work). [`landing-page`](../landing-page/) uses it as "Juan".

## Why it exists

A designer who also built the screen cannot see its flaws. A judge with no bar gives soft scores. A judge that sees only screenshots designs for a user who does not exist. And a loop with no stop rule never ends. This skill fixes all four.
