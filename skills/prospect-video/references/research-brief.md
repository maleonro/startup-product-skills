# Research brief

Read-only research. Never send, invite, create lists or campaigns, or write anything in your
outreach tool while researching. Save the result as `videos/<slug>/research.md` with the date of each read (format at the end of this file).

The tool names below are the [Kairon](https://heykairon.com) MCP's. Any LinkedIn data source
that returns people, companies, posts and job posts works: use its nearest equivalent.
Read the tool's own playbooks first if it has them (Kairon: `skill_list`, then `skill_get` for
the strategy, lists and copies sections). Work from the sender's own account, because the
network results depend on whose account runs the search.

## What to produce

Each mode needs different research, because the viewer is different. In mode A the viewer
sells, so their buyers are the value. In mode B the viewer is the buyer, so **their own work** is
the value.

### Mode C: a story with characters

You need less, and all of it about the viewer: (1) what they sell and to whom, from their site; (2) one
scene of their work with a detail only their trade has; (3) one public phrase of theirs, word by word, with
link and date; (4) one public price, read that day, and a quantity that makes sense for their size; (5) photos of
their shops or teams, to dress the characters. No LinkedIn tool is required: web pages are enough. Then
follow [story-mode.md](story-mode.md).

### Mode A: one named prospect

| # | Item | What |
|---|---|---|
| 1 | **Sells** | One line from their own site, one short quote, who they sell to, in which countries |
| 2 | **Market** | Count of their buyer with sharp filters. Keep the exact filters |
| 3 | **Network** | 3 or 4 real fits in the sender's network (name, title, company, city) and in the prospect's |
| 4 | **Signal** | The best "why now" for their buyers |
| 5 | **Deciders** | Who decides at the 2 highlighted companies |
| 6 | **Messages** | 2 or 3 example first messages, as the prospect writing to their buyers |
| 7 | **Weakest point** | One honest sentence |

### Mode B: one buyer area (for the video)

| # | Item | What |
|---|---|---|
| 1 | **The signal** | The best "why now" across the area, with its count: "11 lenders posted collector jobs this month" (see "Pick the signal" below) |
| 2 | **The work inside the signal** | Open the posts and count the tasks they ask for (call debtors, send payment reminders, log promises to pay). Keep 3 tasks, each as "N of M posts". Quote the post when you can. `job_search` returns the title, company, date and link of each post, not its text. Open each `url` in a browser (the owner logged in to LinkedIn, or a browser tool) and paste the task lines into `research.md`. **Never infer the tasks from a job title** |
| 3 | **One real calculator run** | Put stated example inputs (team size, hours per week) into the real calculator, and copy **its result and the inputs** exactly. The video shows what the tool returns, not a number you computed. Say in the video that the inputs are an example. **Open the calculator in a browser** (the owner, or a browser tool: the page needs JavaScript), set the inputs, and copy the numbers from the screen. **Never compute the result yourself**, even if the formula looks obvious: the page may round, add or use factors you cannot see. Save a screenshot as `videos/<slug>/calculator.png` |
| 4 | **Weakest point** | One honest sentence |

### Send list (not in the video)

For mode B, who to send the video to is research too, but it feeds your outreach, not the video.
Keep it in `research.md` for the bubbles and the campaign:

| # | Item | What |
|---|---|---|
| 1 | **Market** | Count of the area's buyer with sharp filters. Keep the exact filters |
| 2 | **Deciders** | Who decides at 3 typical companies |
| 3 | **Messages** | 1 or 2 example first messages, as the sender writing to the area's buyers (40-59 words, below) |
| 4 | **Network** | "Contacts in common", only if true |

## Tools, in the order that worked

1. **Verify who they sell to** from their own site and company page (`linkedin_fetch` on the
   company, plus the web). A short company slug can return the wrong company: check the id, the
   size and the location before you use anything from it.
2. **Market size**: `search_sales_navigator` (or `search_people`) with sharp filters: exact
   titles, company size, country, and exclude agencies, vendors and staffing firms. Narrow until
   someone is left out. A count from loose filters is the number a prospect will not believe.
3. **Network**: `search_people` with the "connections of" filter. With the default distance you
   only get **mutual** contacts. When the sender is connected to the prospect, ask for the second
   distance to get everyone the prospect knows that the sender does not. If fewer than 3 fit,
   say what is true ("start from contacts in common") instead of inventing "your network".
4. **Signal**: test two or three types, pick the best (below).
5. **Mode B, the work**: `job_search` finds the posts (title, company, date, link). Open each link and
   tally the tasks from the text. If you cannot open them, ask the owner to paste the text of 10 posts.
   Then run the real calculator with the example inputs.
6. **Deciders**: `search_people` at the 2 or 3 companies, then `linkedin_fetch` each to confirm the
   title and the start month.
7. **Messages**: write them last, from facts you verified.

## Pick the signal: type first, then two tests

Pick the list type by product, closest first.

| Type | Fits when | Tool |
|---|---|---|
| Job posts | The role being hired IS the work the product replaces (hiring collectors for a collections tool) | `job_search` |
| People who post about the problem | The pain has words people use in posts | `signal_search` (posted with keyword), `search_posts` |
| People who engage with a competitor | The competitor has a LinkedIn page | `signal_search` (engaged with profile), `company_followers` |
| People who react to the prospect's own posts | The prospect posts often | `post_interactions`, `profile_posts` |
| A new leader in the seat | Timing matters more than pain | `search_sales_navigator` "changed jobs", then `linkedin_fetch` for the start month |
| Events and public lists | The market meets somewhere | web search, then `search_sales_navigator` |

Every list must pass both tests or it does not go in the video:

1. **Direct.** "If they see this list they say: those are my buyers and they have my problem,
   because ...". If the sentence needs "maybe" or "probably", it fails.
2. **Enough.** 20 or more people or companies in the market's zone in the last 30 to 90 days,
   5 named rows that fit, and the decider found by name at 2 of them.

What went wrong when this was first tried, so you do not repeat it:
- Job posts were used as the signal for every product. Most came out weak: either the hire was
  not the pain, or there were only 3 to 11 rows. Choose the type per product.
- Searching job posts by role title returned unrelated posts for some roles. Use keywords, and
  show only end clients: results mix in vendors and staffing firms.
- Post search returns few posts per page and no country. For a niche B2B pain it often finds
  vendors and agencies. Test it before you rely on it.
- A "changed jobs" search gives no dates. `linkedin_fetch` on each row gives the start month of
  the current position: use that to say "in September and October".
- A legal or market-wide trigger ("the new law") is a claim you cannot fully verify, and the
  prospect knows their market better than you. Drop it.

## Widening and honesty

- No signal in their own country: widen to the company's real footprint, and say so.
- No network that fits: say what is true.
- A small list: show the honest number ("4 companies"). A small true list beats a padded one.
- Every start month, location and claim in the example messages is checked with `linkedin_fetch`
  before it appears on screen or in the voice.

## Example messages

40 to 59 words. One real, checked reason. An offer made for that person (a short video, a
one-page map, a calculation). One yes/no question. No link. Never a demo. Never claim work you
did not do: **promise it** ("I can put together...", "We have a calculator that shows...", never
"I put together a calculation of how much your team could recover"). If the message needs the
reader's numbers, ask for them: "Tell me how many are on the team and I will send the calculation."
Example (40 words): "Hola Lucía, vi que Crédito Ejemplo busca gestores de cobranza. Tenemos una
calculadora que muestra cuántas horas de llamadas y recordatorios se pueden automatizar. Si me
decís cuántos son en el equipo, te paso la cuenta hecha. ¿Te sirve?" In the language of the person who receives it.

The offer depends on who the leads are. Founders and small tech teams answer to "can I have 20
minutes of your view?". Established companies (banks, lenders, insurers, universities) do not:
offer something made for them, such as a benchmark, a calculation or a list they can use.

## Notes format

```
mode: A | B
sells / buyer: ...
market: <count> — filters: <exact filters> — read on <date>   (mode B: send list only)
the work (mode B): <task> — N of M posts, x3
calculator run (mode B): inputs ..., result ..., screenshot ..., run on <date>
network: <source: sender's | prospect's | mutual> — kept: ... — dropped: ... and why
signals tested: <type, count, passed direct?, passed enough?> x2-3 → chosen: ...
signal rows: 5 rows (company, what happened, when), highlight 2
deciders: name, title, company, start month
messages: 2-3, with word counts
weakest point: ...
unverified: ...
```
