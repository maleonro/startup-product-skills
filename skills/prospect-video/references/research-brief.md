# Research brief

Read-only research. Never send, invite, create lists or campaigns, or write anything in your
outreach tool while researching. Return the result as notes with the date of each read.

The tool names below are the [Kairon](https://heykairon.com) MCP's. Any LinkedIn data source
that returns people, companies, posts and job posts works: use its nearest equivalent.
Read the tool's own playbooks first if it has them (Kairon: `skill_list`, then `skill_get` for
the strategy, lists and copies sections). Work from the sender's own account, because the
network results depend on whose account runs the search.

## What to produce

| # | Item | Mode A (a prospect) | Mode B (an area) |
|---|---|---|---|
| 1 | **Sells** | One line from their own site, one short quote, who they sell to, in which countries | Not needed. Instead: the buyer's title, company type and size, countries |
| 2 | **Market** | Count of their buyer with sharp filters. Keep the exact filters | Count of the area's buyer with sharp filters. Keep the exact filters |
| 3 | **Network** | 3 or 4 real fits in the sender's network (name, title, company, city) and in the prospect's | Skip, or "contacts in common" if true |
| 4 | **Signal** | The best "why now" for their buyers | The best "why now" across the area |
| 5 | **Deciders** | Who decides at the 2 highlighted companies | Who decides at 3 typical companies |
| 6 | **Messages** | 2 or 3 example first messages, as the prospect writing to their buyers | 1 or 2 example first messages, as the sender writing to the area's buyers |
| 7 | **Weakest point** | One honest sentence | One honest sentence |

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
5. **Deciders**: `search_people` at the 2 or 3 companies, then `linkedin_fetch` each to confirm the
   title and the start month.
6. **Messages**: write them last, from facts you verified.

## Pick the signal: type first, then two tests

Pick the list type by product, closest first.

| Type | Fits when | Tool |
|---|---|---|
| Job posts | The role being hired IS the work the product replaces (hiring collectors for a collections tool) | `job_search` or `signal_search` |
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
did not do: promise it. In the language of the person who receives it.

The offer depends on who the leads are. Founders and small tech teams answer to "can I have 20
minutes of your view?". Established companies (banks, lenders, insurers, universities) do not:
offer something made for them, such as a benchmark, a calculation or a list they can use.

## Notes format

```
mode: A | B
sells / buyer: ...
market: <count> — filters: <exact filters> — read on <date>
network: <source: sender's | prospect's | mutual> — kept: ... — dropped: ... and why
signals tested: <type, count, passed direct?, passed enough?> x2-3 → chosen: ...
signal rows: 5 rows (company, what happened, when), highlight 2
deciders: name, title, company, start month
messages: 2-3, with word counts
weakest point: ...
unverified: ...
```
