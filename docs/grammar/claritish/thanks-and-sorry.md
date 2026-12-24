<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- H1: the journal editor's lesson title (src/claritish-editor/data.ts)
- #forms: the editor's "Learn this" link (src/claritish-editor/data.ts)
- #gap: a level-2 section with id gap; each italic phrase in it raises the lesson's cue or is exempt (scripts/lint-claritish-editor.ts, src/claritish-editor/data.ts)
- tables: each table row's spans are on the Claritish cheat sheet (scripts/lint-cheat-sheets.ts)
- practice: numbered practice items, each a bold number, an italic prompt and an optional note, then the answer in a Show answer details block (src/claritish-editor/data.ts)
Named by data: 2 cues (claritish-triggers.csv), 2 flows (claritish-flows.json), 2 cheat-sheet rows.
Inbound links: npm run page-refs -- claritish/thanks-and-sorry.md
-->

# Thanks and sorry {#thanks-and-sorry}

## The gap {#gap}

*Thanks* and *sorry* say that something happened between two people, but not what it did for anyone. A bare thank-you or apology does not say whether you noticed what the act did for you or cost the other person, so thanks for a lift to the station sounds the same as thanks for sitting up all night with someone in the hospital. In Ageben, a thanks or an apology names the **sake**: the need that the act met or harmed.

## The forms {#forms}
<!-- Agent summary: nine sakes (table); pick the row whose *What pays off* matches what the act did. Groups: `una` `uwa` `owe` `uro` (choose, do, learn, aim), `awe` `ewa` (other people), `ode` `oba` (body and senses). Can't or won't pick → `uda`. Thanks: `th`{data-form=form.roleLetter.stance} + sake + `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} + ending (`thawetham`), after what they did, as its own sentence or after a comma; `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} = the sake was met. Sorry: `th`{data-form=form.roleLetter.stance} + sake + `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} + ending, then `blawan` (*yours*), after what you did; set phrase `thawethum blawan`. Default ending `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Omit when the English already says what the act did. -->

Every thanks or sorry word is built on one of nine sakes. To pick one, think about what the act did, and find the row whose *What pays off* line says it.

| Sake | Need | What pays off | Sounds like |
|------|------|---------------|-------------|
| `una` | autonomy | *I chose it.* | *ooh, nah*: you turn it down, because the choice is yours |
| `uwa` | competence | *It worked; I can do this.* | *hoo-ah*: the cheer when it worked: I can do this |
| `owe` | understanding | *It makes sense; I learned something.* | *oh, when*: oh, when you put it that way, it makes sense |
| `uro` | purpose | *It matters.* | *ooh, role*: you have a role to play, so what you do matters |
| `awe` | relatedness | *We're connected.* | *ah, welcome*: you're welcomed in, and you feel connected |
| `ewa` | beneficence | *Someone is better off because of me.* | *eh, wallet*: you hand back a lost wallet, and someone is better off because of you |
| `ode` | pleasure | *It feels good.* | *oh, decadent*: the chocolate cake is so good |
| `oba` | physical (health, rest, safety) | *My body is cared for and safe.* | *oh, body*: your body is rested, cared for and safe |
| `uda` | a sake, unspecified | | *ooh, da-da-da*: like humming da-da-da when you don't know the words |

Nine sakes are easier to learn as four groups, and the table lists them in group order. The first four are about you as someone who chooses, does, learns, and aims: autonomy, competence, understanding, and purpose. The next two are about other people, because relatedness is your connection to them and beneficence is leaving someone better off. Pleasure and physical are about your body and senses, from enjoying a meal to sleeping well. The last row, `uda`, is for when you can't pick or would rather not, so `thudatham` thanks someone for doing you good without saying how.

To thank someone, start with `th`{data-form=form.roleLetter.stance}, add the sake, then `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open}, which says the sake was met, and finish with an ending. The ending is usually `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}, so a thanks for feeling connected is `thawetham`, *that helped me feel connected*. Put it after you say what they did, as a sentence of its own or after a comma.

To apologize, replace `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} with `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close}, which says a sake went unmet, and then add `blawan`, *yours*. Together they say to the other person that what you did cost them something. Learn `thawethum blawan`, *that hurt your sense of connection*, as a set phrase, and build other apologies by swapping in a different sake. Put it after you say what you did.

You don't always need the drop-in. When your English already says what the act did for you, as in *thanks for the ride, I'd have been soaked*, the English names the sake, so a plain thanks is enough.

## Whose sake it is {#whose-sake}
<!-- Agent summary: thanks names your own met sake, and saying it to the helper makes it a thanks; sorry names the listener's unmet sake via `blawan`. A lone `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} word (`thawethum`) says your own sake went unmet: a cost to you, not an apology. Being helped never serves your beneficence: the helper's beneficence is theirs; thank with whichever of your sakes the help met (`thobatham`, `thawetham`). -->

A thanks and a sorry are about different people's sakes. A thanks names your sake, meaning what the other person's act did for you, and saying it to the person who helped is what makes it a thanks. A sorry names theirs, meaning what your act cost them.

That's why the sorry needs `blawan` and the thanks doesn't. Without it, a `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} word is about your own sake, so it names a cost to you:

> You skipped my party. `thawethum`.  
> I skipped your party. `thawethum blawan`.

The first says to a friend that their absence hurt your sense of connection. That's a fair thing to say, but it isn't an apology. The second is the apology: it says that you harmed their connection with you.

The same question of whose sake it is applies to thanks, and there it is easy to get wrong. When a friend helps you move, it's tempting to choose beneficence, because helping is what they did. Beneficence belongs to the person whose act left someone better off, so here it's your friend's. Your thanks names what the help did for you instead: rest for your back (`thobatham`), or the sense that someone will come when you need help (`thawetham`).

## Telling sakes apart {#telling-apart}
<!-- Agent summary: near misses. Competence (`thuwatham`) = it works; understanding (`thowetham`) = it makes sense (you can fix what you don't understand). Competence = how well it goes; purpose (`thurotham`) = whether it's worth doing (a failed try at something that matters still serves purpose). Relatedness (`thawetham`) = the bond, both ways; beneficence (`thewatham`) = your act left someone better off, with or without a bond. -->

A few sakes are close in meaning, so the same favor can seem to fit either of two sakes until you ask what paid off.

### It works or it makes sense {#works-or-makes-sense}

Competence is about getting something to work, and understanding is about it making sense. You can fix a machine you don't understand, so the two often come apart:

> You walked me through the router setup. `thuwatham`.  
> You walked me through the router setup. `thowetham`.

With `thuwatham`, the wifi works and you're thanking them for that. With `thowetham`, you now understand how the router works, which is a different thing to be grateful for.

### It works or it matters {#works-or-matters}

Competence is how well something goes, and purpose is whether it's worth doing at all. Because a try at something that matters serves purpose even when it fails, the two sakes can describe the same help in different ways:

> You read my application for the clinic job. `thuwatham`.  
> You read my application for the clinic job. `thurotham`.

With `thuwatham`, their notes made the application better. With `thurotham`, you're thanking them for helping with something that matters to you, and that thanks is still true even if you don't get the job.

### The bond or the effect {#bond-or-effect}

Relatedness is about the bond between people, and the bond goes both ways. Beneficence is about the effect: your act leaves someone better off, with or without a bond. So when a friend brings you along to volunteer at the food bank, you can thank them for either:

> You brought me to the food bank. `thawetham`.  
> You brought me to the food bank. `thewatham`.

With `thawetham`, the afternoon you spent together is what paid off. With `thewatham`, what paid off is the families who ate because you came to help.

## How long it lasts {#endings}
<!-- Agent summary: on thanks, ending = how long the payoff lasts: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} it will stay with me, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} for a while (the payoff covers a stretch: this week, this project), the most common, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} got me through right now. On sorry, = how lasting the harm is: `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} fixed as far as you can tell (deeply sorry), `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} (default) effort or circumstance may soften it, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} passing (my bad). Neither end is better. Unsure → `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}. Same direction as How sure are you? (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} ≈ lasting, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} ≈ right now). -->

The last letter of a thanks or sorry word is its ending, and it says how long the effect lasts. You met these three endings in *How sure are you?*, where you could think of `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} as *lasting* and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} as *right now*. They go in the same direction here, from lasting to right now, with `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} in the middle as the most common. If you can't tell how long the effect will last, use `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}.

| Ending | Thanks (how long the payoff lasts) | Sorry (how lasting the harm is) |
|--------|------------------------------------|---------------------------------|
| `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} | it will stay with me | I'm deeply sorry |
| `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} | thank you: it pays off for a while, such as this week or this project (the most common) | I'm sorry (the most common) |
| `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | that got me through right now | my bad |

On a thanks, the ending says how long the payoff will last:

> You helped me with the spreadsheet. `thuwathar`.  
> You helped me with the spreadsheet. `thuwathal`.

With `thuwathar`, the help got today's report out on time. With `thuwathal`, you can now build the next one yourself, and that will stay with you. Neither is the better thanks, because help that comes at the moment you need it is often what was needed.

On a sorry, the ending says how lasting the harm is:

> I missed your recital. `thawethur blawan`.  
> I missed your recital. `thawethul blawan`.

With `thawethur blawan`, there's another recital next month, and the harm will pass. With `thawethul blawan`, it was the last one, and as far as you can tell nothing will repair the harm. The middle `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} is between them: the harm is real, and effort or a change in circumstance could soften it.

## Thanks for something you own {#possession}
<!-- Agent summary: thank a thing you own: `g`{data-form=form.roleLetter.adjective} for `th`{data-form=form.roleLetter.stance}, right after the English noun (*my coat* `gobathal`); the word already says it's yours. Only for things you own; for anything else, thank the event with the `th`{data-form=form.roleLetter.stance} word after the clause. -->

You can also thank a thing, such as a coat that has kept you warm for years. Start the word with `g`{data-form=form.roleLetter.adjective} instead of `th`{data-form=form.roleLetter.stance}, and put it right after the English noun. *My old coat `gobathal`* says the coat itself keeps your body well, and its `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} says that care is lasting. The `g`{data-form=form.roleLetter.adjective} word also says the coat is yours.

Because of that, use it only for things you own. When the thing belongs to someone else, thank the event instead, with the `th`{data-form=form.roleLetter.stance} word after the clause:

> My boots `gobatham` kept me dry.  
> Your boots kept me dry. `thobatham`.

In the first, the boots are yours, and you're thanking them directly. In the second, they're your friend's, and putting `gobatham` after *your boots* would say they are yours, so you thank what happened instead: their boots keeping you dry.

## Examples {#examples}

> You covered my shift. `thobatham`.  
> I cancelled again. `thawethum blawan`.  
> Thanks for teaching me the shortcut, `thuwathal`.  
> You let me plan the trip my way. `thunatham`.  
> My old coat `gobathal` has lasted ten winters.  
> I spoiled the ending. `thodethur blawan`.

`thobatham` thanks someone for the rest they gave you. *Thanks for teaching me the shortcut* keeps the English thanks and adds what it did: `thuwathal` says the skill will stay with you. `thodethur blawan` is an apology for a small, passing harm to someone's enjoyment of the story.

## Practice {#practice}

Thank or apologize, naming the sake the note describes.

**1.** *You let me pick the restaurant.* (thanks; for once, the choice was mine)

::: details Show answer
You let me pick the restaurant. `thunatham`.
:::

**2.** *You let me pick the restaurant.* (thanks; the meal was wonderful)

::: details Show answer
You let me pick the restaurant. `thodetham`.
:::

**3.** *I forgot your birthday.* (sorry; it hurt our connection, and the harm can be mended)

::: details Show answer
I forgot your birthday. `thawethum blawan`.
:::

**4.** *You explained the bill to me.* (thanks; now it makes sense, and that will stay with me)

::: details Show answer
You explained the bill to me. `thowethal`.
:::

**5.** *You explained the bill to me.* (thanks; I got it paid on time today)

::: details Show answer
You explained the bill to me. `thuwathar`.
:::

**6.** *I broke your mug.* (sorry; you liked drinking from it, but you have others, so it won't matter for long)

::: details Show answer
I broke your mug. `thodethur blawan`.
:::

**7.** *I broke your mug.* (sorry; your grandmother gave it to you, and it can't be replaced)

::: details Show answer
I broke your mug. `thawethul blawan`.
:::

<!-- Source (editors): thanks-and-sorry.md#saying-thanks, thanks-and-sorry.md#saying-sorry, sakes.md#sake-inventory, sakes.md#which-sake, sakes.md#time-horizon-endings-on-met, sakes.md#sake-changeability, sakes.md#personal-possession. -->
