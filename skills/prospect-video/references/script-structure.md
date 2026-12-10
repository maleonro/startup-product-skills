# Script structure: the 80 seconds

About 180 to 230 spoken words, 9 to 12 lines. One line = one scene. The voice speaks a line, the
scene appears with it, the next line replaces it. The kit's `video.json` holds the lines; see
[`kit/examples/`](../kit/examples/) for a full Spanish segment video and an English named-prospect video.

## The beats

| # | Beat | Seconds | Scene type | Rule |
|---|---|---|---|---|
| 1 | **Hook** | 3-6 | `statement` | A: their name and company. B: "If you run X, this is for you". On a subtitle-sized webcam box, never a close-up |
| 2 | **Who we are / what this is** | 5-8 | `statement` | One sentence. Only in B. In A, skip: the hook already says it is for them |
| 3 | **How it works** | 6-10 | `statement` | Three steps in three short sentences: who to write to, why now, what to write. Optional: cut it when the video is short |
| 4 | **Who they sell to / the buyer** | 5-8 | `statement` or `stat` | A: from their own words. B: the area's buyer |
| 5 | **Market size** | 6-10 | `stat` | The number lands on the word where the voice says it (`atWord`). End the line on something that continues ("so the list will not run out"): the scene syncs to the word after the number |
| 6 | **Network** (A only) | 5-8 | `people` | "You already know people who fit. For example, ..." Say whose network it is |
| 7 | **Why now: the signal** | 7-12 | `table` | 5 rows, 2 highlighted. The line says exactly what the signal is |
| 8 | **The turn** | 3-5 | `statement` | "If they hire X, today they do Y by hand." The last two words in the accent colour. Use "if": it is an inference |
| 9 | **Who decides** | 5-8 | `people` | 2 or 3 deciders found by name |
| 10 | **What we would write** | 8-14 | `messages` | 1 to 3 messages, in each person's language. Say they are examples |
| 11 | **The value** | 6-10 | `bars` or `stat` | Only a measured comparison, or what the calculator computes. Skip it when you have no real number |
| 12 | **Close** | 5-8 | `cta` | One ask. A: "I can run this for you this week." B: the calculator or offer, with its link on the button |

Beats 6 and 9 can merge. Beat 3 and 11 are the first to go if you are over 95 seconds.

## Lines that must keep their shape

The kit syncs scenes to words, so some shapes matter:
- **The market line must go on after the number**: "...about two thousand six hundred people,
  so the list will not run out." If the line ends on the number, nothing can appear after it.
  Use `atWord` to pick the word where the count starts.
- **The turn line** (`==a mano.==`): `==` marks accent words. The word count of `text` must equal
  the word count of `say`, or the words light up on an even beat instead of in sync.
- **A table line** says what the rows are: "agencies looking for influencer people", not "hiring
  influencers" (that reads as a different thing). When the count includes supervisors, say "people", not "leaders".

## Writing the lines

- Short sentences. One idea each. Spoken, not written: read it aloud.
- **No acronyms and no foreign terms in what the voice says.** Voices spell "CFO" and say "real estate"
  wrong. Say it in plain words ("the finance lead"), and leave the term on screen. If you must say a
  brand or acronym, put the sound in `spoken`: `"spoken": "Fictisia"`. Captions keep `say`.
- Write numbers as words in `say` ("four thousand two hundred"). The scene shows the digits.
- No English words on screen in a Spanish or Portuguese video ("momento", not "timing"). Job titles may stay as written.
- Address form: voseo ("tenés", "me pasás") only for Argentines and Uruguayans; "tú" for everyone else
  in Spanish. Check every line, including the bubbles.
- What is an example is said as an example, on screen (`"sample": true`) and in the voice
  ("some examples", "an example message").
- Never imply you contacted a real person. "Tells you when they reply", not "Jordan replied".
- Pace: the voice speaks about 2.5 to 3 words per second. 80 seconds is about 200 words plus
  pauses. `npm run voice` warns when the result is outside 60 to 95 seconds.

## What on-screen data needs

- `kicker`: "1 · Who you sell to". Numbered steps help the viewer keep track.
- `source`: where the data came from, with the date ("Sales Navigator search, 12 May"). Real data only.
- `sample: true` for anything that is a mock-up. Remove it only when the data is real and checked.

## Mode B: one video, many prospects

- Keep the video free of any one prospect's name. The personal part goes in the first bubble.
- Use the research of the area, not of one company. If you show example companies, they are
  "examples of who is hiring", sourced and dated.
- The close points to the area's own asset (a calculator, a report). Make one video per area and
  reuse it: re-record nothing, re-render nothing, send the same file.
- Re-measure the market count and the signal before each new batch: both go stale.
