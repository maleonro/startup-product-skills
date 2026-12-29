# Script structure (modes A and B)

Mode C, the story with characters, has its own page: [story-mode.md](story-mode.md).

One line = one scene. The voice speaks a line, the scene appears with it, the next line replaces
it. The kit's `video.json` holds the lines; see [`kit/examples/`](../kit/examples/) for a full
mode B script (Spanish, 6 beats) and a mode A script (English).

**Length.** One named prospect: about 80 s (180 to 230 words). One area: **35 to 50 s, about 80
words.** A cold buyer rewards short.

## Mode B: one buyer area (6 beats, 35-50 s)

The video is about the **viewer's work**. No market size of their peers, no "who decides", no
example messages: those go to the send list.

| # | Beat | Scene | Example `say` (Spanish, voseo) | On screen |
|---|---|---|---|---|
| 1 | The signal as a hook | `statement` | "Este mes, once financieras salieron a buscar gestores de cobranza." | ==11 financieras== buscan gestores de cobranza |
| 2 | The work in those posts | `statement` + `table` | "Y en casi todos los avisos, la tarea es la misma." Then: "Llamar a clientes y mandar recordatorios de pago." | "La misma tarea." Then rows: Llamar a clientes en mora, 9 de 11 / Mandar recordatorios, 8 de 11 / Registrar promesas, 6 de 11 |
| 3 | The turn | `statement` | "Si suman gente para eso, hoy lo hacen a mano." | Hoy, ==a mano.== |
| 4 | Who we are | `statement` with `strike` | "Somos Ficticia. En vez de sumar gente, automatizamos esas tareas con inteligencia artificial." | ~~Sumar gestores.~~ ==Automatizar== los recordatorios. The strike lands on "sumar" (`strikeAtWord`), "Automatizar" on "automatizamos" (`atWord`) |
| 5 | The calculator's answer | `stat` | "Con seis gestores, diez horas por semana cada uno, la calculadora da doscientas sesenta horas por mes." | First the inputs, large, while the voice says them ("Ejemplo: 6 gestores × 10 h por semana"); then **260**, then its unit ("horas por mes a mano, entre todo el equipo") |
| 6 | The ask | `cta` | "¿Cuántos son en tu equipo? Respondeme el número y te paso la cuenta hecha." | ¿Cuántos son en tu equipo? |

The table figures above are examples. In a real video they come from counting the posts, and the
calculator beat shows what the **real calculator returns** for the stated inputs (the unit it
measures: hours recovered, cost, a rate. Do not show a metric the calculator does not give).
Give the camera box the opening and the closing (`opening+closing`): the ask is better with a face.
The close is a question the viewer can answer in the chat. The link goes in your reply after they
answer, not on the screen (a link on a video cannot be tapped). Beat 5 shows the inputs first and the
result after: that is the order the real calculator uses, and the order the viewer needs to trust it.
The example uses 6 gestores x 10 h per week x 4.33 = 260 h per month, the real calculator's formula
(copy its screen in a real video, never this arithmetic).

## Mode A: one named prospect (about 80 s)

| # | Beat | Seconds | Scene type | Rule |
|---|---|---|---|---|
| 1 | **Hook** | 3-6 | `statement` | Their name and company. Lit from frame 0 |
| 2 | **How it works** | 6-10 | `statement` | Optional. Three short steps. Cut it first when over 95 s |
| 3 | **Who they sell to** | 5-8 | `statement` | From their own words |
| 4 | **Market size** | 6-10 | `stat` | The number lands on the word where the voice says it (`atWord`). The line goes on after the number |
| 5 | **Network** | 5-8 | `people` | "You already know people who fit. For example, ..." Say whose network it is |
| 6 | **Why now: the signal** | 7-12 | `table` | 5 rows, 2 highlighted. The line says exactly what the signal is |
| 7 | **The turn** | 3-5 | `statement` | "If they hire X, today they do Y by hand." Use "if": it is an inference |
| 8 | **Who decides** | 5-8 | `people` | 2 or 3 deciders found by name. Beats 5 and 8 can merge |
| 9 | **What we would write** | 8-14 | `messages` | One message of 35 words or fewer, with the real reason in the accent colour. Say it is an example |
| 10 | **Proof** | 4-6 | `proof` | Optional. Only results or logos you can show |
| 11 | **Close** | 5-8 | `cta` | One ask that can be answered in chat: "Want me to run this for you this week?" |

## Rules for both modes

- **Something new at least every 4 s**, and no data scene over 9 s. A short headline may hold for 4 s on the slow push-in. For a longer data line, split it into two beats (a `statement` and the data scene). `npm run voice` warns.
- **3 to 7 words on screen** for a headline. The voice says the rest. If `text` differs from `say`,
  the whole headline lights at once (at `atWord`); if it has the same words, it lights word by word.
- **Everything arrives with its word.** Use `atWord`, `rowsAtWords`, and `atWord` on a person or a bar
  so each item appears when the voice names it. The first frame must already be full.
- **Kickers name the steps the voice announced, in the same order.** If the voice does not announce steps, use no kickers.
- **One orange per scene**, on what the voice is saying.

## Lines that must keep their shape

The kit syncs scenes to words, so some shapes matter:
- **The line with a number must go on after it**: "...about two thousand six hundred people,
  so the list will not run out." If the line ends on the number, nothing can appear after it.
  Use `atWord` to pick the word where the count starts.
- **`==word==`** marks accent words. `atWord`, `rowsAtWords` and `hlAtWord` count spoken words from **0**:
  in "Para un equipo de ocho gestores", "ocho" is word 4.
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
- Pace: a cloned voice speaks 2 to 3 words per second, measured on one clone at 2.0. Plan 80 words for
  35 to 40 s and 200 for 80 s, then read the real length from `npm run voice`, and cut words, never speed up.

## What on-screen data needs

- `kicker`: "1 · Who you sell to", drawn "01 — WHO YOU SELL TO". Only when the voice announced steps.
- `source`: where the data came from, with the date ("Sales Navigator search, 12 May"). Real data only. Hidden on sample scenes.
- `sample: true` for anything that is a mock-up. One fixed pill ("Example data") then shows on the whole video, from frame 0.
  Remove `sample` only when the data is real and checked.

## Mode B: one video, many prospects

- Keep the video free of any one prospect's name. The personal part goes in the first bubble.
- Use the research of the area, not of one company. If you show example companies, they are
  "examples of who is hiring", sourced and dated.
- The ask points to the area's own asset (a calculator, a report). Make one video per area and
  reuse it: re-record nothing, re-render nothing, send the same file.
- Re-measure the signal count and the calculator run before each new batch: both go stale.
