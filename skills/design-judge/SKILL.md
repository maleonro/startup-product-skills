---
name: design-judge
description: Bring in a strict, read-only product-designer subagent. It benchmarks peer products, shapes a flow while it is still a plan, then judges mocks and the live build from screenshots, round after round, until it scores 8/10. It also judges emails, documents, slides and video cuts. Use when the user says "bring in the design judge", "judge this design", "design review until it's good", "score this screen", "how would a designer improve this", "be my product designer", or wants a design partner for a screen, an onboarding or other multi-step flow, a landing page, an email, a report or a video.
---

# design-judge

The judge is a subagent, not a style guide. You build the evidence. It looks at the evidence and writes a verdict file. You apply the verdict and run the next round. It never edits your code.

This skill ships three reference files, in the same directory as this `SKILL.md`:

- [`PROMPT.md`](PROMPT.md): the prompt template for the judge. Fill every `{…}` before you launch it.
- [`MEASURE.md`](MEASURE.md): how to measure a live page so that a check can fail, with a script to start from. Read it before the first live round.
- [`OTHER-MEDIA.md`](OTHER-MEDIA.md): emails, documents, slides and video. Read it when the thing under review is not an app screen.

## Pick the mode

| The ask | Mode | Pass |
| --- | --- | --- |
| "Show it to the judge, how would it improve it?" | Quick take: one pass, at most 3 changes | None |
| A screen or flow that does not exist yet | Plan, then the judge loop | Plan: no blocking issue. Loop: 8/10 |
| A screen that exists and needs a redesign | Plan on today's live screens, then the judge loop | Same |
| A mock or a build to score | Judge loop | 8/10 |
| A spec (PRD) before any code | Spec review, beside a senior engineer | 8/10 and no Critical or Major from the engineer |

You build the mock and the build from the judge's verdict. The judge only writes.

## Pick the bar first

The judge needs a reference product to measure against. It scores "would this sit well next to that product?"

1. If the user named a reference product (a site, an app, a launch page), use it.
2. If not, **ask one question**: "Which product has the design quality you want to match?" Do not start without an answer.
3. Put the reference in the prompt. Ask the judge to open it and name what it does well, so the bar is concrete. If the page you need is behind a login, ask the owner for screenshots of it.

**The bar is the owner's goal, not a rulebook.** A judge once gave a launch video 8.5/10 under the written brand rules. The owner rejected it: the goal was "a launch video as good as the best YC launches". Put the goal in the owner's own words into the bar. When the owner raises the bar, say so and plan again. Do not polish the old version.

## Give it what users really do

Screenshots show what a product looks like. Logs show how people use it. If the screen already exists, give the judge both before plan mode. Use the last 2 to 4 weeks, without your own staff.

- **Count each action.** In one run the main button got about 50 times more clicks than "regenerate". The first mock had made "regenerate" bigger. The rare action goes small.
- **Measure the rhythm.** About 4 in 10 approvals came less than 1 second after the previous one: people approved in bursts, too fast to read each one. A mock had scored 9/10 on static screens. On the live screen, with the rhythm in the prompt, a judge scored 5/10. The top issue it named was the burst: the design served the careful reader.
- **Measure the devices.** If phones do under 1% of the work, do not design the phone first. If the phone is the main door, shoot it first.
- **Read the session recordings and the support tickets** if you have them. Write what people do or ask (scroll to read, open a side panel, fight an error, "where is my invoice?"), with counts.
- **Use data that looks real.** Seed data with a one-word company name made the judge remove the company line. Users needed that line.
- **Measure how often a problem happens before you build its fix.** A judge found 16 screens that said "nothing here" when the load failed. That was true. The logs showed zero failed loads on those 16 screens in 7 days, so that fix waited.

Write these as facts in the prompt (the "What real users do" block in [`PROMPT.md`](PROMPT.md)). Give each one its source and its dates.

## Benchmark before you propose

An owner who sees a design proposal will ask "did you benchmark this?". Do it before plan mode, or have the judge do it as step 1 of plan mode.

- Pick 3 to 8 peers: the best products for this pattern, plus 2 or 3 direct competitors.
- Use public sources only: docs, help centers, changelogs, their own screenshots. Give one source URL per claim. If no source shows it, write "not verified". Never invent how a product works.
- Say what you copy and from whom. Say what you do not copy, and why.
- The judge can run the benchmark itself, as step 1 of plan mode, if it has web access. After plan mode, pass `benchmark.md` in as evidence.
- The benchmark also catches clashes of meaning. A promo bar in green read as "done", because green means success everywhere else in the product.

## Launch

- Use a subagent (in Claude Code: the `Agent` tool, general-purpose type) on the most capable model you have. In our runs, a faster, cheaper model gave softer scores and missed real problems.
- The prompt is the template in [`PROMPT.md`](PROMPT.md). Fill every `{…}`. Do not drop the constraints block: it holds your design system. Without it, the judge redesigns your brand.
- Run one fresh judge per round. Its previous verdict and the "scores so far" line carry the context. The stop rule below handles the variance between fresh judges.
- **The judge runs every check in the foreground.** A subagent cannot wait for a background job. One judge started its checks in the background and reported "done" three times. A script had crashed, and the verdict file was never written.
- **Optional second opinion.** Run a different model (another Claude model, or another vendor's CLI) as a separate critic, in parallel, against a named framework such as Nielsen's 10 heuristics. Ask it for violations, not validation. Act where both agree. Where they disagree, show the owner both.
- After each round, tell the user the score and the top 3 issues in plain words. Ask a question only when the next round needs the owner's call.

## The modes

**Quick take.** One pass, no loop. Ask for at most 3 changes, each with an exact fix. Under a deadline, narrow the scope ("look only at the fold").

**Plan mode (design partner).** Use it while the flow is still a plan, before any code.

- Give it the real screens of today (screenshots of the running app), the usage facts, the benchmark, and the proposed flow as short text or a rough mock.
- Ask for the structure: steps, what each screen asks for, where the user can leave and come back, the empty and error states.
- Tell it to reuse what you already own first: your components, illustrations, and the visuals on your site.
- **Ask what each big idea costs in space**, and what it pushes off the screen. In one run the judge's "bigger idea" was right, but it needed 200 px that the panel did not have. In the next round, the top blocker was that same idea, built as written.
- For a progress or "we are working on it" effect, list the facts the system really knows (counts, start time, what is in flight). The judge designs from those facts only. No fake counters, and no row marked done before its answer arrives.
- If the design needs data the backend does not send, say what it costs to add. Never show a guessed value in its place (for example, a guessed send time).
- Score the plan, or give no score. If the owner says "build it when the judge is done", the plan passes when no issue is marked as blocking.

**Judge loop (mock, then live).**

1. **Mock.** Build an HTML mock with the real design tokens from your code. The code is the source of truth for colors, fonts and radius. Use real data from the app, anonymized. Show "Today" beside "Proposal".
2. **Shoot.** Take screenshots with your browser tool, light and dark, into `shots-mock-r1/`.
3. **Round.** The judge writes `verdict-mock-r1.md`. You apply the fixes. Repeat until 8/10.
4. **Spec rules.** Some behavior a mock cannot draw: undo after an action, a partial failure, a count that comes from the server, a keyboard shortcut. The judge lists them as numbered spec rules. Put them in the build spec. The judge checks them in the live rounds.
5. **Live.** Build it. Then judge the REAL app, not the code: `shots-live-r1/`, `verdict-live-r1.md`. Take screenshots of every state. Force states by intercepting API responses. Log in once and reuse the saved session. Read [`MEASURE.md`](MEASURE.md) first.

The live build is a new test, not a formality. A mock passed 8/10 with 46 states drawn. The built page still had two blockers, because the real form was taller than the one in the mock and pushed the main button below the fold.

**Spec review beside a senior engineer.** When the design is a spec, run two reviewers in rounds. The judge reviews the screens, states and copy (mode `SPEC` in [`PROMPT.md`](PROMPT.md)). A senior-engineer subagent gets this prompt: "Read the spec at {path} and the code at {paths}. Find what breaks at scale, under concurrency, across permissions and in edge cases. Tag each finding Critical, Major or Minor, with the spec line and the code line. Write `DIR/engineer-rN.md`, and edit nothing else." Apply what both find, then run both again. Many owners prefer one report at the end over approving piece by piece: what the reviewers saw, what changed, how it ended, and the one decision left. Ask yours.

## Draw the hard states up front

In the runs this skill came from, every late round was caught on something missing from this list. Shoot each line once in round 1, against one base state (an admin, a paying account, full data, 1440x900, the main language, light). Then shoot the worst case: everything piled up, at the smallest size, in the longest language, in dark. Do not shoot every combination.

- Every role your product has: for example an admin, a member without billing rights, support staff acting as a customer.
- Every billing state: for example trial, the last days of trial, out of credit, payment failed.
- Empty, loading, error. A screen must never say "all done" or "nothing here" while it loads, or after the load failed.
- Sizes: 1440x900, 1440x720, 1366x768, the width where your sidebar collapses (read it from your CSS breakpoints), and phones at 390x844 and 320 wide.
- Every language the product ships. Spanish ran about 40 px taller than English: a block that fit in English did not fit in Spanish.
- Light and dark.
- Real hit areas (the judge measures them) and one action at a time per block.
- Motion: the judge sees stills. A drawing or a bar that grows on scroll gets shot half done and scored "broken". Render it complete at rest.

Name each shot by what it shows, for example `billing-member-1366x768-es-dark.png`.

## Each round after the first

- Give the judge its previous verdict file. Ask for **fixed / partly / not** per issue, with evidence.
- List what changed as **claims to verify, not to trust**. Your own "verified" is a claim too: a builder once reported a check as verified, but had run it against the old page.
- Shoot into a new folder each round. Never overwrite the last round: the judge needs both to compare.
- Ask for a pixel diff against the previous round. A "visually neutral" refactor once moved two things nobody saw.
- When the judge asks for a measurement, give it a script that prints the numbers ([`MEASURE.md`](MEASURE.md) has one to start from). It runs the script and checks, instead of arguing.
- The judge and a code reviewer can run in parallel on the same shots. If the code review changes the UI, re-shoot before the next judge round.

## Who decides what

- **The judge decides design calls inside the bar.** Its verdict is what you work to, until 8.
- **The owner decides strategy, legal, priorities, brand colors and final taste.** The judge proposes; the owner chooses. A real example: the judge put the in-product assistant first in an onboarding, and the owner chose the external one first.
- **The owner's standing decisions beat the judge.** Put them in "Decided and final" in every round, round 1 included.

## Rules for you

- Keep screenshots, verdicts and the saved login out of the repo. The saved login holds a live session: delete it when you are done. If you need the evidence after this session (a baseline, a report to send later), keep it in a folder that lasts, for example `~/design-reviews/<feature>/`. Temp folders get cleaned.
- Check any copy the judge proposes against your product's voice rules before you apply it.
- 8/10 means "I would ship it as is". Do not call a screen done below that without telling the user.
- **Set a cap before you start: rounds and spend** (for example 5 rounds, and a token or money budget). Read the trend, not one score: fresh judges vary by about a point. One loop went back and forth between 6 and 7 for about 15 rounds. Stop when 3 rounds in a row bring no new best score, and show the piece to the owner. The owner's eye decides, not the judge.
- Launch gates the design cannot fix (a customer's OK on a testimonial, a claim not yet checked) go in the prompt as a separate list. If not, the judge scores them again every round.
- For a landing page, add other judges with other lenses (for example clarity of message, and honest claims). One designer's score is not enough there.

## Traps

| Trap | Instead |
| --- | --- |
| Designing from screenshots alone | Give it the usage facts: counts, rhythm, devices, recordings |
| A proposal with no benchmark | 3-8 peers, one source per claim, "not verified" when unsure |
| Judging only the happy path | Each hard state once, then the worst case |
| A "bigger idea" built as written | Ask its cost in space first |
| Scoring a mock and calling the live build done | Judge the live build, every state |
| A live check that passes on a broken page | Break the code and watch the check fail ([`MEASURE.md`](MEASURE.md)) |
| The loop never reaches 8 | A cap first; 3 rounds with no new best and the owner decides |
| Shipping at 7 because it is "close" | 8 is the bar; tell the user if you stop below it |
