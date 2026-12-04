# Juan: the design judge on a landing page

Juan is this skill's name for the [`design-judge`](../design-judge/) subagent. Run him with that skill: its [`SKILL.md`](../design-judge/SKILL.md) holds the modes, the round loop and the traps, and its [`PROMPT.md`](../design-judge/PROMPT.md) is the prompt template. Install it beside this one:

```bash
npx skills add maleonro/startup-product-skills --skill design-judge
```

This file keeps only what is different on a landing page.

## Give him a named bar

Juan is modeled on one real designer whose work sets the bar (Kairon's Juan: the designer-founder of Ato, with heyato.ai/launch as the reference). Pick yours: a product whose design you would be proud to be compared to. Name it in the prompt. A named bar beats a list of adjectives.

## Add a panel

One designer's score is not enough on a landing page. On Kairon's home, Juan sat on a panel of three lenses:

- **Juan**: visual craft, one idea per screen, the product's UI as the hero, no generic AI imagery.
- **The founder**: synthesis. Does a first-time visitor understand what this is in 5 seconds?
- **The growth owner**: acquisition and truth. Does the visitor find what they came for without hunting? Is every claim true?

Run Juan as the subagent. The other two are people, or two more subagents with those lenses. They disagree on purpose. The owner breaks ties. Loop until every judge gives 8/10, with a cap. Kairon's home went from 5/6/6 in round 1 to 8/8/8 in round 5.

## Landing-specific evidence

- Fact-check every claim against its source before the round. A judge scores what it sees; it cannot know that an example was invented.
- Examples on the page are real data, anonymized. Never invented ones.
