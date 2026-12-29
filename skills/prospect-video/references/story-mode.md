# Mode C: a story with characters

One named prospect, 45 to 60 seconds. Characters who look like the prospect's own people live one
scene of their work, and your product does its job in it. Use it when you sell a product that needs
explaining. Everything is in `videos/<slug>/video.json`; there is no code to touch.

The fields and the marks are in [`../kit/README.md`](../kit/README.md#mode-c-the-story). The full
invented example is [`../kit/examples/story-bikes.json`](../kit/examples/story-bikes.json).

## Before you write: five questions

Ask them one at a time, in the owner's language. Do not write a line without the first three.

1. **What does your product do, in one sentence a customer would say?** Read their website too.
2. **Who is it for?** Name, job, company, country, and what they said when you offered the video.
3. **What scene of that person's work shows it?** If the owner does not know, propose two from what
   you read, and let them pick.
4. **Who greets?** The person who writes the chat or takes the call. Do they have a filmed clip?
5. **Whose voice narrates?** Best: the same person who greets, cloned with their permission.

Then show the story as six lines of text and get a yes. Changing a line of text is free.

## The scenes

| Scene | What it answers | On screen | Voice |
|---|---|---|---|
| `groups` | **What can it do for me?** | The prospect's people walk into 2 or 3 groups | "Marina, this is what X can do for you: show you who buys, who..." |
| `talk` or `phone` | **What does it do?** | `talk`: the product asks the person who works there. `phone`: it writes to their customer, on a big phone | "How does it do it? It..." and one example |
| `board` | **What do I see?** | The prospect looks at a board: each team, what is hard, what to do | "And you see what is hard for each team, and what to fix first." |
| `money` | **What is it worth?** | People (or boxes, or hours) become a sum, and the sum splits | "Do the sum: eighty lost sales a month are..." |
| `ask` | **What now?** | The same groups, as a question | "What happens more at your counter? Answer me, and we look at it on a call." |

Use `board` when your product shows something to the one who decides, and that person is not the one who talks to it:
training, quality, safety, sales coaching. If you leave it out, they see their team working and never what **they** get.
To stay under 60 seconds with `board`, write short lines. The check tells you the total.

## The rules, and why

1. **First what it does for them, then what it does. Both in the first 20 seconds.** An early version
   of the video behind this mode opened with artificial intelligence in general. It was
   correct and it did not land: the viewer asked "and what does this do for me?".
2. **One scene, from that person's work, with a detail only their trade has.** "A screw that is no
   longer made" beats "a customer with a problem". If the scene would fit any company, it is not
   the scene yet. Two scenes are two videos.
3. **A twist: it looks like X, and the product finds Y.** `tag` is what everybody would think
   ("out of stock"). `myth` is the expected fix, and it gets kicked away ("more stock").
   The second question finds the real thing ("nobody writes down what we do not sell"). Without
   the twist it is a demo; with it, the viewer learns something about their own business.
4. **Use a public phrase of the prospect, and say where it is from.** On screen, in `quote`: "From
   your talk at...:" and the exact words. It proves the video was made for them. Copy it from the page,
   never from memory, and save the link and the date in `research.md`. No phrase? Leave it out.
5. **The money is a sum they can redo.** Every step is on screen (80 sales a month × US$25 × 12 months), the big
   number says what it is (`label`), and `source` says where each number comes from, in two short lines. The price is public and read that day, with the date. The quantity is an example, and says so.
   - **Say "if".** "If one in four comes back" is honest. "You will recover 6,000" is not.
   - **Never show a saving from your product** unless a real customer case proves it and the
     customer agreed to be named.
   - **Size it for that company.** In our case a figure of a few thousand dollars moved nobody in a
     large company, and one five times bigger, just as true, did. Count per year, or per branch.
     Change the unit, never the truth.
6. **The last question is answered with one word, and leads to the call.** The groups of the first
   scene are the options. Say it as people talk in the viewer's country, and read it aloud to
   someone from there: a phrase that is natural in Spain can sound foreign in Argentina.
7. **Say where your product lives.** In our muted test the viewer understood everything except whether it was an
   app, a chat or a machine. One word in the title of `talk` fixes it: "It asks your team by chat".
8. **The product is a noun when you hear it.** If its name is also a common word or a verb, listen to
   every line: "Notes keeps asking" confuses the ear. Put "the app" before it, or change the line.
9. **Count two things: replies and booked calls.** A reply is not a call. In our own outreach they did
   not go together, so do not judge the video by replies alone.

10. **It has to look like their place in the first second.** Choose who works there (coat, apron, helmet), the
   `trade` and the `place`. A clinic with jars on a shelf is a shop, and the prospect sees a template. If nothing in
   the list looks like them, use `"trade": "image"` with a drawing of the thing they touch all day.
   Every picture must agree with the words: if a box is **missing**, nothing may fit in place (leave `{match}` out);
   if the sum counts deliveries, draw boxes (`unit`); if a group is a team, dress it like that team (`who`).

## Motion, and why

- **The opening decides.** Something moves in the first second and the prospect's name is there.
- **Nothing stays still for more than one second**, or it feels like a slide.
- **Every movement explains a word.** That is what the `{marks}` are for: put each one just before
  the word it goes with. If you cannot say which word a movement explains, remove it.
- **Text does not move while it is read**, and nothing covers it.

`npm run check` measures all of this. Read it as a list of things to fix, then look at the two
sheets it leaves in `frames/<slug>/`: the check does not see everything.

## People

The prospect's customers and their staff are different people. List the customers in `crowd`: they fill the groups
and the sum. The one who works there goes in `person` or `areas`. If you sell something for the prospect's own team
(training, HR, safety), the groups **are** the staff: write `"crowd": "all"`.

Skin tones are dealt equally by the kit, in every group. Do not try to change that: if "the ones who buy"
and "the ones who leave" had different skins, the video would say something you do not mean. Pick
clothes from photos of the prospect's real shops or teams: apron or not, cap colour, helmet.
Put their short name on the apron. Use their public name in text only. Do not use their logo without permission.

## The filmed hello

Four or five seconds of a real person at the start change how the rest is watched: it stops looking like
a template. The video is also complete without it, so do not wait for the clip to show a preview.

**Who.** Whoever writes the chat or takes the call. Really filmed, and with a written yes. Never a
face made with AI, never a stock person, never someone who left the company.

**How to film it** (paste this to the person):

> 1. Phone **sideways**, back camera, at the height of your eyes, on something that does not move.
> 2. Stand facing a window. Never with the window behind you.
> 3. Plain, light background. Leave air around your head: the video cuts a circle in the middle.
> 4. Quiet room, phone one metre away or less. Turn off the fan and the TV.
> 5. Look at the lens, wait one second, say: **"Hi, Marina. I made you a short video about the counter at Cumbre."** Wait one more second, smiling.
> 6. Do it three times and send the three.
> 7. Then three more seconds **without talking**: smile and wave.

Pick the take where they look most like themselves, not the most correct one. Save it as `hello.mp4`
(or `.mov`, straight from the phone) in `videos/<slug>/`. Save the silent one as `bye.mp4`: it comes
back in a small circle next to the last question. Fill `hello` in `video.json` with the title, the
person's name and their job. The kit trims, crops and levels the sound.

**If the sound is bad**, the kit says so and the narrator speaks `hello.say` over the picture. Then lips and
voice do not match, so film it again if you can. To force it, set `hello.audio` to `"voice"`.

**If the narrator is another person**, only the one who greets says "I". The narrator talks about the product by
its name. The check warns you about lines that break this.

## The muted viewer

Many people watch without sound. Before the owner sees the video, give the sheet to someone who knows
nothing. With Claude Code, open a **new agent** (a new agent, not this chat, because this chat already
knows the answer) with only the image and this prompt:

```
You receive one image: frames of a short video, one per second, in order. You have no sound and
no context. Do not open any other file. Answer in short sentences:
1. Who is this video for? How do you know?
2. What does the product do? 
3. What would it do for that person?
4. What is the money figure, and where does it come from? Could you redo the sum?
5. What does it ask at the end? What would you answer?
6. At which second did you get lost, or could not read something?
Say "I do not know" when you do not know. Do not guess to be kind.
```

If 1, 2, 3 or 5 is wrong, fix the texts on screen, not the voice, and ask **another** new agent.
