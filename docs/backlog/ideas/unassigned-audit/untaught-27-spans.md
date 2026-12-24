# Unassigned forms: Spans and quotes

**Status:** IDEA, 2026-12-24. Part of the audit of unassigned forms the user asked for.

The parser accepts every form here today, and no page gives it a meaning. "The solver" is the tool that works out what follows from a sentence.

| Form | Proposed meaning | Rating |
|------|------------------|--------|
| `zahelan g[gonumul]`, `w[welazem]`, `gl[gonumul]` | *the "angry" Ahelan*, *"very" big*: someone else's word, not mine | strong |
| `{ hual zalazun } varuyol` | *it's always Alazun who writes* (`hal`: *never*; `huam`: *usually*) | strong |
| `dodozel g(yel)`, `w(yel) gamezem` | *a dog (?)*, *a small (?) dog*: I'm not sure about this word | strong |
| `g<proud> blalazun`, `h<via> bl@<Paris>` | *proud of Alazun*, *via Paris*: a borrowed word with its partner | strong |
| `glegol d^@[odoze]` | *one "odoze" on the page*, one place where the word stands | possible |
| `vudurul h[zuwen guzemel]` | *leaves with the words "I'm sleepy"* | possible |
| `v[gonumul] dalazun` | *calls Alazun "angry"* | possible |
| `d[#] vezuyol` | *starts to say something, and stops* | possible |

## A describing word in someone else's mouth

**Forms:** `zahelan g[gonumul] vowurol.`, `zahelan g[gonumul].`, `gl[gonumul] zahelan vowurol.`, `zodozel w[welazem] gelazem.`, `zahelan g[yul vezuyol].` (entry untaught)

**Today:** The parser prints *Ahelan, quote: angry*. The page on spans says that a quote goes under every letter except `/th/`. For `/ɡ/` and `/w/` it then shows only a foreign word (`g<rouge>`) and an aside. The solver has no rule for the form. It doesn't conclude that the noun is angry, which is right. But it doesn't conclude that the noun walks either.

**Parts:** `[…]` holds someone's exact words: `zazozon d[azozon] vezuyol.` *Azozon said, "Azozon."* `/ɡ/` describes the noun before it, and a borrowed word there is used as a description: `zodozel g<rouge> vowurol.` *A rouge dog walks.* `/w/` says how much.

**Meanings considered:**

1. *So-called*: the description is used, and the brackets mark it as somebody's wording. This is `g<rouge>` with Ageben words inside. English writes it the same way: *the "angry" Ahelan*.
2. *With that word on it*: a dog with *angry* written on its collar. `glegol zodozel` (*a dog with letters on it*) makes this thinkable. But `glegol` is what points at spelling, and there is none here.

**Best:** *the word is theirs, not mine*. Examples: `zahelan g[gonumul].` "Ahelan is 'angry'." `zodozel w[welazem] gelazem.` "The dog is 'very' big." A longer quote gives an attitude in a phrase: `zahelan g[yul vezuyol].` "Ahelan is all 'don't talk to me'." There is no short way today. `zahelan gonumul.` takes the word as yours, and `zahelan d[…] vezuyol.` needs a named speaker.

**Clashes:** `g(gonumul)`, in round brackets, is *(she is angry)*, your own side comment. `g<…>` is a foreign word. `zahelan theyom gonumul.` says you have signs that she is angry. None of these hands the word to someone else. The same idea came up for `th[…]` in the group on spans, where the form is refused. In speech the brackets must be said as words, as with every span.

**Rating:** strong, because it is the loan-word rule plus what a quote is, and English readers know the look. It serves bias awareness and honest claims: you can pass on a label without signing it.

## It's always this one

**Forms:** `{ hual zalazun } varuyol.`, `{ hal zazozon } vowurol.`, `{ har zazozon } vowurol.`, `zazozon { huam dogozel } vayebel.`, `{ hanurul hal zalazun } vozuyel.`, `zazozon vezuyol { hal balazun }.`, `yel { har zazozon } vowurol.` (entry untaught)

**Today:** The parser prints the restrictor and the noun as one island. The page on islands asks for a "scope-taking" word inside and shows only `hogugem` *possibly* and joins. It never shows *always* or *never* there. The reader ties the restrictor to the noun in the braces, as wanted. The solver has no rule for any island, the taught `hogugem` one included, so it concludes nothing.

**Parts:** Braces keep a word's reach to what they hold: `zazozon { hogugem dodozel } vayebel.` *Azozon sees what is possibly a dog.* `hual` is *always*, `hal` *never*, `huam` *usually*, `har` *sometimes*. An occasion can stand before them: `hanurul hal` *only at night*.

**Meanings considered:**

1. *Whoever writes, it's always Alazun*: put *always* where the taught sentence has *possibly*, and this comes out.
2. *Every cat*, for `{ hual dogozel }`: a learner may hear *always* on a noun as *all*. But the restrictor counts times, and the join `dual` counts things.

**Best:** *each time, it is this one*. Examples: `{ hual zalazun } varuyol.` "It's always Alazun who writes." `zazozon { huam dogozel } vayebel.` "What Azozon sees is usually a cat." `{ hanurul hal zalazun } vozuyel.` "Only at night is it Alazun who sings." `zazozon vezuyol { hal balazun }.` "Azozon talks, but never to Alazun." `yel { har zazozon } vowurol.` "When is it Azozon who walks?"

**Clashes:** Without braces, `hual zalazun varuyol.` says that Alazun writes all the time, which is another claim. `zazozon zul vowurol.` *Azozon isn't the one who walks* is about one walk, and `{ hal zazozon }` is about all of them. Before a describing word the braces add nothing: `zodozel wual gerulol.` already means *always red*. The planned `hual blazurom` *every day* has a `bl-` word, so the two stay apart.

**Rating:** strong, because it swaps one word in a taught sentence. It serves bias awareness. *It's always me who cleans up* is a common complaint, and `huam` and `har` offer the more careful versions.

## Not sure about this word

**Forms:** `zahelan dodozel g(yel) vayebel.`, `zodozel w(yel) gamezem vowurol.`, `zahelan vezuvel h(yel).`, `zahelan vezuvel th(yel).`, and the soft `th(yem)` (entry untaught)

**Today:** The parser prints an aside that holds the question word. The solver sets the aside apart and keeps the sentence: it still concludes that a dog is seen. The page shows only a whole question in an aside (`th(yel zalazun vezuvel)`).

**Parts:** `yel.` alone is *Huh?*, a question about what was just said. The soft `yem.` is *Hm?* A question in an aside is one you wonder aloud, and nobody has to answer it. The letter says what the aside is about: `g(…)` the noun before it, `w(…)` the next word, `h(…)` the action, `th(…)` the whole sentence.

**Meanings considered:**

1. *(?)*: a small doubt about the word it stands next to. Each part does its taught job.
2. *(…, right?)*: asking the listener to confirm. It is the likely rival on `th(yel)`. But an aside asks nobody, and `yel yaol` is the taught check.

**Best:** *(?)*. Examples: `zahelan dodozel g(yel) vayebel.` "Ahelan sees a dog (?)." `zodozel w(yel) gamezem vowurol.` "A small (?) dog walks." `zahelan vezuvel th(yel).` "Ahelan is asleep (I wonder)." Today you write `?dodozel`, which marks only your voice, or `g(thomam)` *(maybe)*, which makes a claim about how likely it is.

**Clashes:** `zahelan vezuvel. yel.` with a period is a new turn, *Huh?*, and does ask. `g(yel)` right after the verb is refused, so it can't drift to the wrong noun. `g(yul)` and `th(yal)`, with a command or statement word alone, also parse. They mean nothing: see *Also tried*.

**Rating:** strong on a noun or a describing word, where *(?)* is familiar from English writing. On `h(…)` and `th(…)` it is weaker, because *right?* is a close guess. It serves honest claims, since the doubt sits on the exact word.

## A borrowed word with its partner

**Forms:** `zazozon g<proud> blalazun.`, `zahelan vudurul h<via> bl@<Paris>.`, `zahelan vudurul h<via> blohahal.`, `zahelan g[gonumuthel] blalazun.` (entry untaught)

**Today:** The parser ties the `bl-` word to the span before it. The pages show a span as the partner (`hewem bl<koala>` *like a koala*) but never as the word that takes one. The solver has no rule for a borrowed describing word, with or without a partner.

**Parts:** A `bl-` word completes the relation word right before it: `hewem blazozon` *like Azozon*, `zahelan gamayam blalazun.` *Ahelan is Alazun's friend.* A borrowed word sits where a native word with its letter sits.

**Meanings considered:**

1. *The foreign word's own relation, with this partner*: *proud of*, *via*, *à la*, *vis-à-vis*. The foreign word brings the relation, as the native word does.
2. *Proud, belonging to Alazun*, with the partner as an owner. No `bl-` word does that alone, so this guess is weak.

**Best:** *the borrowed relation holds with this partner*. Examples: `zazozon g<proud> blalazun.` "Azozon is proud of Alazun." `zahelan vudurul h<via> bl@<Paris>.` "Ahelan leaves via Paris." A quoted word works the same way: `zahelan g[gonumuthel] blalazun.` "Ahelan is 'angry with' Alazun." Without the form, you must put the whole phrase in the span (`h<via Paris>`), and then *Paris* is only letters inside it.

**Clashes:** `zazozon vezuyol balazun`, with a plain `b`, is still the person told. The cost is that a relation word is required, and the parser can't check a foreign one: `h<allegro> blalazun` parses and says nothing. A clause as the partner stays out: `h<malgre> blarl …` is refused. An aside takes no partner, see *Also tried*.

**Rating:** strong, because it joins two taught rules and the foreign word itself tells the listener the relation.

## One "odoze" on the page

**Forms:** `zahelan glegol d^@[odoze] vayebel.`, `zahelan glegol d^@[odoze] gragel varuyol.`, `glegon d^@[onuren]`, `glegol d^@<kimchi>` (entry untaught)

**Today:** The parser prints the mention marker with a named quote, *instance*. The solver goes wrong. From `zazozon glegol d^@[odoze] varuyol.` it concludes `zazozon d^@[odoze] varuyol.`, that Azozon wrote a copy of a work called *Odoze*. It treats the marker as an adjective that can be dropped.

**Parts:** `glegol` before a span means *the word, as spelled*. `^@` in place of `@` means one thing that a name applies to: `d^@<iPhone>` *an iPhone*, and `d^@[onuren alazun]` *a copy of Onuren Alazun*.

**Meanings considered:**

1. *One occurrence of the word*: the word is one thing, and each place where it is written is one of it. This is the step from *the iPhone* to *an iPhone*.
2. *The title of one copy, as spelled*: `@` usually marks a title, so a learner may think of a book called *Odoze*. But `d[odoze]` with `glegol` is already the word, and a copy has no spelling of its own.

**Best:** *one written or spoken occurrence of the word*. Examples: `zahelan glegol d^@[odoze] vayebel.` "Ahelan sees an 'odoze' (there on the page)." `zahelan glegol d^@[odoze] gragel varuyol.` "Ahelan wrote 'odoze' three times (three of them)." Today `glegol d[odoze]` gives only the word itself, so you can't tell one word from three uses of it.

**Clashes:** `d^@[odoze]` without `glegol` is a copy of a work with that title. The marker is the only thing that keeps the two apart, and the solver loses it. `glegol y@<Sam>` got *none* in the group on turn words, but there the `@` calls a person.

**Rating:** possible, because the step from a word to one use of it is natural, but the `@` pulls toward a title. It helps mostly when you talk about texts.

## Doing it with these words

**Forms:** `zahelan vudurul h[zuwen guzemel].`, `zahelan h[zuwen guzemel] vudurul.`, and with one word, `zahelan vowurol h[hugowul].` (entry untaught)

**Today:** The parser prints a quote in the adverb's place. The page gives `/h/` a borrowed adverb and an aside, and says nothing about a quote. The solver has no rule for it and concludes nothing, not even that Ahelan leaves.

**Parts:** `/h/` says how an action is done. `[…]` holds exact words. `h<allegro>` is *in the way called "allegro"*.

**Meanings considered:**

1. *With the words "…"*: the words go along with the act. For a whole sentence this is the natural guess: *She left with "I'm sleepy".*
2. *"Quietly", as they put it*: for a single adverb, the first section's meaning wins: `zahelan vowurol h[hugowul].` "Ahelan walks 'quietly'."
3. *In an "I'm sleepy" way*: the attitude reading, as with `g[yul vezuyol]`. It is close to the first.

**Best:** *with the words "…"* for a sentence, and *"quietly", in someone's word* for an adverb. Example: `zahelan vudurul h[zuwen guzemel].` "Ahelan leaves with the words 'I'm sleepy'." Today that takes two sentences: `zahelan vudurul. zahelar d[zuwen guzemel] vezuyol.`

**Clashes:** `h(zuwen guzemel)`, in round brackets, is your own side comment, and `zuwen` in it is you. In the square brackets `zuwen` is Ahelan. That difference is large and hangs on the bracket. With *say* the quote belongs under `/d/`: `zahelan d[zuwen guzemel] vezuyol.`

**Rating:** possible, because two readings follow from what is inside, and a learner has to feel which one fits.

## Calling someone something

**Forms:** `zahelan v[gonumul] dalazun.`, `yul v[gonumul] dahelan.` (entry untaught)

**Today:** The parser prints a quote as the verb, with Alazun as its object. The page shows a quote as the verb with a subject only: `yul zalazun v[vezohul].` *Don't say "stop", Alazun.* The solver has no rule for a quote as the verb.

**Parts:** A quote under `/v/` is the act of saying those words. `/d/` is what the act is done to. `/b/` is who is told.

**Meanings considered:**

1. *Calls Alazun "angry"*: the saying is done to Alazun, and the word is a description, so it lands on him.
2. *Says "angry" to Alazun*: that is the plain receiver, `zahelan v[gonumul] balazun.`, by the taught rule for *say*. A learner who mixes up `d` and `b` will guess this one.
3. *Shouts "stop" at Alazun*: with an order inside (`v[vezohul] dalazun`), this is the better guess, since *stop* doesn't describe anyone.

**Best:** *calls them that*, when the quote holds a describing word or a noun. Examples: `zahelan v[gonumul] dalazun.` "Ahelan calls Alazun 'angry'." `yul v[gonumul] dahelan.` "Don't call Ahelan 'angry'." Today you quote a whole sentence: `zahelan d[zalazun gonumul] vezuyol.` "Ahelan said, 'Alazun is angry.'"

**Clashes:** `v<google> dazozon` *googled Azozon* has the same shape and an ordinary object, which helps. `v[gonumul] balazun` is one letter away and means *to Alazun*. The two can stand together: `zahelan v[gonumul] dalazun balazun.` parses, but a real sentence would name two people. With an order inside, the form needs the third meaning or none.

**Rating:** possible, because the object fits the parts, but the `d` / `b` difference carries a lot and the meaning shifts with what is quoted. It serves bias awareness: it names labeling as an act that someone does.

## Starting to speak, and stopping

**Forms:** `zalazun d[#] vezuyol.`, `zalazun v[#].`, `y[#].` (entry untaught)

**Today:** The parser prints an empty quote with the cut-off mark. The page shows `#` only after some words. The solver has no rule for a quote with `#`, so it concludes nothing.

**Parts:** `#` before the closing bracket says that the wording is cut off or trails off: `zazozon d[abezum#] vezuyol.` *Azozon said "flaw…".* Here nothing comes before the cut.

**Meanings considered:**

1. *Started to say something and stopped*: *"…"*. The mark says that words were cut off, and none got out.
2. *Said something I couldn't make out*: the mark also covers faulty wording, so a listener may think of a mumble or a bad line.
3. *Said nothing*: this is what a learner would guess for `d[]`, without the mark.

**Best:** *was about to speak, and no words came*. Examples: `zalazun d[#] vezuyol.` "Alazun started to say something." `y[#].` "…" (you have no words). Today you need a sentence of its own about the attempt, or `dar vezuyol` *said something*, which claims that words were said.

**Clashes:** `d[]` parses too, and the solver takes it as a saying that happened. `d[#]` differs from it by the mark alone. `d<#>` is the character `#` itself. `th(#)` parses as a side comment that trails off, by the same idea.

**Rating:** possible, because the first two guesses are close: *didn't say it* and *I didn't catch it*. The second could take `d~[#]`, but that is one more thing to learn.

## Also tried

- **An empty quote:** `d[]`, `d<>`, `v[]`, `g[]`, `x[]` and `glegol z[]` parse. *Said nothing*, *said an empty string* and *said "blank"* compete, and none wins.
- **A command, statement or don't word alone in an aside:** `th(yal)`, `th(yul)` and `g(yul)` parse, while `yal` alone as a turn is refused. No meaning follows, and the solver then gives up on the whole sentence. They look like a gap in the parser.
- **A `bl-` word after an aside:** `zodozel g(gonumul) blalazun vowurol.` parses, but the aside can be dropped and the partner can't. No good meaning. Put the partner inside.
- **A partner after a named or plain adverb:** `h@<Bach> blalazun` and `hugowul blalazun` parse, and nothing in them is a relation.
- **Marks on an aside:** `th~(…)` could be *(or something like that)*, but an aside is your own words, so *roughly* has little to hold on to. `th@(…)` and `g@(…)` give nothing. `^@` there is refused.
- **`~`, `@` and `#` on a mentioned word:** `glegol d~[odoze]` *a word like "odoze"* and `glegol d[odo#]` *the letters "odo…"* follow from what the marks mean on any span.
- **Other endings on the marker:** `glegom`, `glegor` and `glegolx` before a span fall back to the ordinary adjective or its plural. The page limits the marker to `glegol` and `glegon`. `glegul` isn't a word.
- **The marker before a verb, an adverb or an adjective span:** refused.
- **Names under describing letters:** `zodozel g@<Gucci>` *a Gucci dog* and `h@<Bach>` follow from the taught `-n` table for names (a named style, a named standard) and from `@` = `-n`.
- **Calling "a" someone:** `y^@<Ann>` follows from the taught `-ln` on `/y/`: it calls one person of that name.
- **Counting spans:** `d[vezohul] gragel` *three "stop"s*, `d<kimchi> gragel` and `d^@<iPhone> gragel` follow from *a span is an ordinary noun*. `hragel` with *say* counts the times.
- **Joins and restrictors on spans:** `d[vezohul] dal` *only "stop"*, `dual` *anything but "stop"*, `dul`, `dar`, `g<cute> gul`, `wal g<cute>` and `h@<Ramadan> hal` *only during Ramadan* all do what they do on words. A quote and a foreign word can share a list.
- **A quote as the verb with a receiver:** `v[vezohul] balazun` *says "stop" to Alazun* follows from the rule for *say*.
- **Orders and calls in an aside:** `th(yol vezuyol hugowul)` and `th(yalazun yol …)` parse. The page lets an aside have its own act word, and says that an aside doesn't call anyone. Whether an order in brackets must be obeyed isn't said, and the page could say it.
- **Several asides:** two in a row, on a noun or on the sentence, are two comments. `g(…) g(…) gal` adds nothing.
- **Tone marks:** on a span, an aside or an island they do what the page says. After the letter (`d![…]`) they are refused.
- **Islands with a plain adverb:** `{ hugowul vowurol }` parses but says the same as without braces. `{ hanurul zazozon }` could be *Azozon, at night* and has no word that takes a reach.
- **Islands in questions, commands, asides and quotes, and with `zar`, `zol` or `zul` inside:** each keeps its taught meaning.
- **Islands with no noun, with an act word inside, or alone as a turn:** refused.
- **`bl` spans with no host, `hl<…>`, `wl<…>`, `dl<…>`, a mark `+` or `^` alone before a bracket, a letter after the bracket (`d<iPhone>x`), a bracket with no letter:** refused.
- **Two foreign topics before one sentence:** `x<kimchi> x<ramen> xam` is refused.
