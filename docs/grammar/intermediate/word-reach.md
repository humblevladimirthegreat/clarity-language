---
band: intermediate
checkpoint:
  path: 100
  status: exists
  setting: a ski slope
  introduces: >-
    Reading scope with forms taught earlier: how far a word reaches (one word, a phrase, a clause, the rest of the
    sentence, past the period); earlier covers later; what gets into a join clause, dependent, island, quote, or
    aside; whose a word is (the seam word over a sake word); what carries past a period and what ends it
  notes: >-
    Synthesis page closing Intermediate: it teaches no new form, so items test choosing and reading scope. Recycle =
    all Beginner + all earlier Intermediate. Do not test whether the seam word covers holder-owned words other than a
    sake word, or what a goodbye sentence itself reads: both are open
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
Sections named by data:
- #word-reach: 1 grammar row cite (src/grammar/)
- #reach-sizes: 45 grammar row cites (src/grammar/)
- #earlier-covers-later: 37 grammar row cites (src/grammar/), 2 truth check reach quotes (truth-check/reach.ts)
- #layer: 7 grammar row cites (src/grammar/), 1 solver law quote (solver-laws/lists.ts)
- #boxes: 1 pair-table rule, 29 grammar row cites (src/grammar/)
- #whose-it-is: 10 grammar row cites (src/grammar/)
- #past-the-period: 30 grammar row cites (src/grammar/)
- #doubling: 9 grammar row cites (src/grammar/)
- #intermediate-english-to-ageben: 2 grammar row cites (src/grammar/)
Inbound links: npm run page-refs -- word-reach.md
-->

# How far a word reaches {#word-reach}

In English you often have to guess how far a word reaches: in *I doubt Azozon said the dog runs*, only context tells you whether you doubt the saying or the running. In Ageben a few rules settle it, and you've met them one page at a time. This page puts them side by side: how far each kind of word reaches, which of two words covers the other, how each word stands to the claim, what gets into a dependent, an island, or a quote, whose view each word gives, what carries past a period, and what two words of the same kind do together.

### Reach: from one word to past the period {#reach-sizes}
<!-- Agent summary: reach = the stretch of talk a word is about; seven values, smallest first, told by the word's spelling and place. **word**: the one word it is written on: a tone mark written onto a word (`zazozon ?dodozel vayebel.` = unsure about just the dog). **operand**: the word or run it attaches to, not the clause; takes no part in clause order: `uom` with its stance (`zazozon vowurol uom thagom thomam.` = only the plan is gone against; `thomam` still on the claim), a `/th/` join right after stance words (`zazozon vowurol thomam thul.` = denies the maybe), a `u`{data-form=parser.JOIN_SERIES.not} list join (its list), `/w/` on the next adjective, a restrictor's occasion list. **span**: what its braces or brackets hold: an island's binder (`zazozon { hogugem dodozel gerulol } vayebel.`: `hogugem` reaches only the red dog), a tone mark before a bracket. **clause**: its own clause, not a joined one: a stance word, a channel, your attitude (`thevemem`), a sake word on `/th/`, an intention adverb (`thevemem zazozon vowurol xam zalazun veruvol.` = only the walking is in doubt). **onward**: from its place to the period, into later join clauses and the sentence a stand-in there points to: an *every* phrase, a newly mentioned noun, a bound tag, a free-standing tone mark (`zual gogozel vezuvel thahum blarl. zogozer guzemel.`: `zogozer` = each cat in turn). **sentence**: every clause of the turn: the act word, a call (`yel zazozon vowurol xam zalazun veruvol.` = both asked). **talk**: past the period: a carried channel (`zalazun thebam vudurul. zalazun veruvol.` = the running is hearsay too), the topic, what `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} and a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point back to. Shared: a newer *onward* or *talk* word of the same kind ends the old one; two words of one kind on the same word → the one with the smaller reach applies to it (`! zazozon ?vowurol.` = only the walking sounds unsure). -->

When you read a sentence, the question to ask of each word is what it's about. The stretch of talk a word is about is its **reach**. Each kind of word has one of seven reaches, and its spelling and its place tell you which. Once you know the reach, you know what a word adds to the sentence and what it leaves alone.

| Reach | What the word is about | Words with that reach | Example | Taught in |
|-------|------------------------|-----------------------|---------|-----------|
| **word** | The one word it's written on | A tone mark written onto a word | `zazozon ?dodozel vayebel.` *Azozon saw a dog, I think* (unsure about just the dog) | [Tone marks](tone-marks.md#showing-your-tone) |
| **operand** | The word or run of words it attaches to, not the clause | `uom` with its stance, a `/th/` join right after stance words, a `u`{data-form=parser.JOIN_SERIES.not} list join, `/w/` on the next adjective, a restrictor's occasion list | `zazozon vowurol thomam thul.` *Azozon walks, and not just maybe.* | [Contrary to](contrary-to.md#contrary-to-stance), [how far a stance join reaches](verb-and-stance-joins.md#stance-join-reach) |
| **span** | What its braces or brackets hold | The binder inside an island's braces, a tone mark before a bracket | `zazozon { hogugem dodozel gerulol } vayebel.` *Azozon saw what was possibly a red dog* | [Scope islands](scope-islands.md#scope-islands) |
| **clause** | Its own clause | A stance word, a channel, your attitude, a sake word on `/th/`, an intention adverb | `thevemem zazozon vowurol xam zalazun veruvol.` *I doubt Azozon walks, and Alazun runs* (only the walking is in doubt) | [Which word covers which](/clause#which-covers-which), [hopefully and other attitudes](feelings.md#speaker-attitude), [clause joins](/joins#clause-joins) |
| **onward** | From its place to the period | An *every* phrase, a newly mentioned noun, a bound tag, a free-standing tone mark | `zual godozel dogozel vayebel.` *Every dog sees a cat* (each dog may see a different cat) | [Everything](/joins#everything-ua), [bound tags](universals-domains.md#bound-tags) |
| **sentence** | Every clause of the turn | The act word, a call | `yel zazozon vowurol xam zalazun veruvol.` *Does Azozon walk, and does Alazun run?* (both are asked) | [Speech acts](/speech-moves#speech-act-statement-question-command), [call someone](/speech-moves#vocative) |
| **talk** | Later sentences, past the period | A channel carried forward, the topic, what `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} and a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point back to | `zalazun thebam vudurul. zalazun veruvol.` *Alazun left, so they say. Alazun ran* (the running is hearsay too) | [Carrying a channel forward](evidentiality.md#carry-forward), [topic](topic.md#topic) |

The rows go from the smallest reach to the largest. A tone mark reaches the one word it's written onto, so `?` on `dodozel` says you're unsure about just the dog.

An *operand* word is about the word or the run of words it attaches to, and it leaves the clause around it alone. `uom` and the stance after it are one such run: in `zazozon vowurol uom thagom thomam.` *Azozon may be walking, contrary to my plan*, the plan is what the walking goes against, and `thomam` later in the clause still makes the claim a maybe. A `/th/` join right after stance words works on those stance words, so `thul` in `zazozon vowurol thomam thul.` denies the maybe. In the same way a `u`{data-form=parser.JOIN_SERIES.not} list join works on its list, `/w/` on the adjective after it, and a restrictor's occasion list on the restrictor right after it. Because it's about one word or run, an *operand* word stays out of the order of the clause's words.

Braces mark off a phrase, and the binder, the word inside the braces that applies to the phrase, reaches what the braces hold:

> `zazozon { hogugem dodozel gerulol } vayebel.`
>
> z-Azozon | SCOPE[h-possibility | [d-dog | g-red]] | v-see
>
> "Azozon saw what was possibly a red dog."

Here `hogugem` *possibly* reaches only *a red dog*, not the seeing.

A stance word, a channel, your attitude, a sake word on `/th/`, and an intention adverb each reach one clause. Such a word stays in its clause even when another clause is joined to it, while the act word at the start of the turn reaches every clause of the join. Watch the first word of each sentence below: your attitude `thevemem` is about Azozon walking only, and `yel` asks about both clauses.

> `thevemem zazozon vowurol xam zalazun veruvol.`
>
> [th-doubt | z-Azozon | v-walk | x-and.open | z-Alazun | v-run]
>
> "I doubt Azozon walks, and Alazun runs." (only the walking is in doubt)

> `yel zazozon vowurol xam zalazun veruvol.`
>
> y-question | [z-Azozon | v-walk | x-and.open | z-Alazun | v-run]
>
> "Does Azozon walk, and does Alazun run?" (both are asked)

The act word and a call have the reach of the whole turn: all its clauses, from the start.

Three more kinds of word reach from their place to the end of the sentence: an *every* phrase, a noun you mention for the first time, and a bound tag, which is the tag right after a phrase such as *every cat* that names each cat in turn. A tone mark standing on its own, with a space after it, reaches onward too, up to the period or the next mark that stands on its own. A phrase with this reach also reaches into the sentence a stand-in in it points to. Here `blarl` points to the next sentence, so the *every* phrase still reaches it, and `zogozer` there is each cat in turn:

> `zual gogozel vezuvel thahum blarl. zogozer guzemel.`
>
> [z-everything | g-cat] | v-sleep | [th-because | bl-that-clause] . z-←cat | g-sleepy
>
> "Every cat sleeps because it is sleepy." (each cat, because that cat is sleepy)

The largest reach goes past the period. A channel on one of your statements carries to your later statements that have no channel of their own: in `zalazun thebam vudurul. zalazun veruvol.` the running is hearsay too, like the leaving. The topic, and what `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} and a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point back to, also stay available to later sentences.

Two more rules say what happens when reaches overlap. A newer *onward* or *talk* word of the same kind ends the old one early: a second tone mark standing on its own ends the first, and a new topic ends the old one. And when two words of one kind both reach a word, the one with the smaller reach applies to that word: in `! zazozon ?vowurol.`, the `!` is about the sentence, but the walking sounds unsure.

### Order: earlier covers later {#earlier-covers-later}
<!-- Agent summary: two words that both reach the whole clause need an order; four values. **text**: the earlier covers the later = it is about the later word and the claim together, so swapping them changes the meaning (`thewemum thevemem zodozel vowurol.` = the doubt worries you; `thevemem thewemum zodozel vowurol.` = the walking would worry you); an *every* phrase and a first-mention noun take part (`zual godozel dogozel vayebel.` = each dog may see a different cat; `dogozel zual godozel vayebel.` = one cat for all); one such word → its place changes nothing; the act word is first in its turn, so it covers the rest (`yel zazozon vowurol.`); of two act words the first is the act really done (`yol yel vabuvul dubogal zawan.` = a request). **covers**: a holder's seam word covers its whole clause wherever it sits (`zalazun theyomazozon thugem vudurul.`). **free**: a call changes nothing claimed, before or after a stance word (`yalazun.`). **none**: an ordinary adverb (how, when, where), a name, an *operand* word. A *because* or *if* hinge orders at the place of the clause it links: after it → last (`zazozon vowurol thohem blerulal.`), `blarth` → first. Fixed pairs, one rule: when only one order makes sense, place doesn't matter: a channel covers a hinge (`theyom thahum blarl`). A restrictor covers an *if* hinge (`zazozon hual vowurol thohem blerulal.` = on each occasion, if it rains, Azozon walks). FORMER after the verb covers a `hual` before it (`zazozon hual vozuyel helam.`); with `helam` before `hual`, text order applies. A channel and a remark (attitude, MIRATIVE, a sake word on the clause) commute: see Layer. -->

Two words that both reach the whole clause need an order, because one of them is about the other. Each such word follows one of four rules, and which one is its **order**:

| Order | Its rule | Words |
|-------|----------|-------|
| **text** | The earlier word covers the later one | Most words that reach the clause: the act word, stance words, channels, attitudes, an *every* phrase, a noun you mention for the first time (a channel with your attitude, your surprise, or a sake on the clause is the exception: either order of the two says the same, as Layer below shows) |
| **covers** | Covers its whole clause, wherever it sits | The seam word of a holder |
| **free** | Its place changes nothing claimed | A call |
| **none** | Takes no part in the order | An ordinary adverb of how, when, or where; a name; an *operand* word |

Under *text* order, the earlier word **covers** the later one: it's about the later word and the claim together. So swapping two such words changes what you say.

Put `thewemum` first, and what worries you is your own doubt. Put `thevemem` first, and the doubt covers the worry: the worry is about the walking, if it happens.

> `thewemum thevemem zodozel vowurol.`
>
> th-concern | th-doubt | z-dog | v-walk
>
> "Worryingly, I doubt a dog is walking." (the doubt worries you)

> `thevemem thewemum zodozel vowurol.`
>
> th-doubt | th-concern | z-dog | v-walk
>
> "I doubt a dog is walking, worrying as that would be." (the walking would worry you)

An *every* phrase and a noun you mention for the first time take part in the same order, so you choose which covers which by moving one of them to the front. Watch which comes first below, *every dog* or the cat:

> `zual godozel dogozel vayebel.`
>
> [z-everything | g-dog] | d-cat | v-see
>
> "Every dog sees a cat." (each dog may see a different cat)

> `dogozel zual godozel vayebel.`
>
> d-cat | [z-everything | g-dog] | v-see
>
> "There is a cat that every dog sees." (one cat)

With only one such word in the clause, its place changes nothing. An ordinary adverb of how, when, or where never takes part.

The act word follows *text* order too. It comes first in its turn, so it covers the rest, as `yel` does in `yel zazozon vowurol.` *Does Azozon walk?* ([speech acts](/speech-moves#speech-act-statement-question-command)).

Of two different act words, the first is the act you really do and covers the second: `yol yel vabuvul dubogal zawan.` is a request, *Could you punch the box?* ([stacking two act words](more-turn-words.md#stacked-acts)). The same act word said twice is a different case, in Doubling below.

The seam word of a holder covers its whole clause, wherever it sits: in `zalazun theyomazozon thugem vudurul.` *I gather Azozon is watching Alazun leave*, it comes after `zalazun` and still covers it ([what belongs to the holder](holder.md#what-the-holder-covers)). A call changes nothing claimed, so it may sit before or after a stance word, as in `yalazun.` *Alazun!* ([call someone](/speech-moves#vocative)).

A *because* or *if* hinge takes its place in the order from the clause it links. In `zazozon vowurol thohem blerulal.` *Azozon walks if it rains*, that clause comes after the hinge, so the hinge counts as last, and the words before it cover it ([if](/causation#if)). When the hinge links an earlier sentence through `blarth`, it counts as first instead ([pointing back](stand-in-vowels.md#stand-in-back)).

MAY right before a *because* or *although* hinge covers less than *text* order gives it: only the link, and not the two claims the hinge joins. `zazozon vowurol thomam thahum blerulal.` is *Azozon walks, maybe because of the rain*: the walk and the rain are facts, and the reason is a guess ([fault](/fault#fault), [*although*](contrary-to.md#contrary-to-holder)). Earlier in the clause, MAY covers the whole as usual.

A few pairs keep one order wherever they sit, under one rule: when only one order makes sense, place doesn't matter.

- A channel covers a *because* or *if* hinge, since it backs the whole claim, the cause included: `theyom thahum blarl` *inferred, and it was caused* ([evidence clause](evidentiality.md#evidence-clause)).
- A restrictor covers an *if* hinge, since the condition holds on each occasion. `zazozon hual vowurol thohem blerulal.` *Azozon always walks if it rains* says that each time it rains, Azozon walks.
- FORMER after the verb covers a `hual` before it: `zazozon hual vozuyel helam.` *Azozon always used to sing* (no claim about now, [a pattern that used to hold](residue-and-former.md#former-climate)). With `helam` before `hual`, *text* order applies instead: the earlier covers the later.

### Layer: how a word stands to the claim {#layer}
<!-- Agent summary: layer = how a word stands to the claim; four values. **act**: makes the turn's act and covers the body words that are not remarks: the act word, a greeting. **remark**: your comment on the claim, yours and outside what is asked, though the act word comes first: an attitude, MIRATIVE, a met, unmet or motive sake word on the clause, `uom` with its stance (`yel zazozon vowurol thobatham.` asks only about the walking). **ground**: backs or frames the whole claim: a channel, a holder and its seam word, NOTIONAL; it starts a frame your later statements carry; it is not under an attitude, MIRATIVE or a sake word on the clause wherever it sits (they commute); in a question it is turned to the listener (`yel zazozon thugem vowurol.` = can you see Azozon walking?). **claim**: part of what is claimed and asked: MAY, a hinge, an intention, a restrictor, a prescription, the event (`yel zazozon vowurol thobathem.` asks whether Azozon should walk); in a command a prescription is a remark. -->

Some words are part of the claim. Others are about it: they make the sentence a statement or a question, comment on the claim, or back it. How a word stands to the claim is its **layer**, and it tells you what a question asks, what stays yours, and what carries to your next statements.

| Layer | What it does | Words |
|-------|--------------|-------|
| **act** | Makes the turn's act, and covers the words of the body that aren't remarks | The act word, a greeting |
| **remark** | Your comment on the claim: it stays yours and outside what is asked, though the act word comes first | Your attitude, MIRATIVE, a sake word on the clause other than a prescription, `uom` with its stance |
| **ground** | Backs or frames the whole claim: it starts a frame that carries to your later statements, and in a question it asks about the listener's grounds | A channel, a holder and its seam word, NOTIONAL |
| **claim** | Part of what is claimed, and what a question asks | MAY, a hinge, an intention, a restrictor, a prescription, and the event itself |

A remark is your comment, so a question leaves it out. In `yel zazozon vowurol thobatham.` *Is Azozon walking? That would be good for my health*, the listener answers about the walking, and the health remark stays yours ([attitudes](feelings.md#speaker-attitude), [it turns out](mirative.md#mirative), [whose stake](for-a-sake.md#whose-stake), [contrary to](contrary-to.md#contrary-to-stance)).

A prescription is the one sake word that isn't a remark, because it doesn't say that the act happens. So `yel zazozon vowurol thobathem.` *Should Azozon walk, for my health?* asks about the *should*. In a command it's a remark, since what the command asks for is the act.

A channel backs the whole claim instead of being part of it. So it's not under your attitude, your surprise or a sake on the clause, wherever it sits: they commute, which means either order says the same. It starts a frame your later statements carry, as in [Reach](#reach-sizes) above. In a question it asks about the listener's grounds: `yel zazozon thugem vowurol.` asks whether the listener can see Azozon walking.

### Box: what gets in and out {#boxes}
<!-- Agent summary: box = a stretch that keeps words apart from the sentence around it: a clause in a join, a dependent, an island, a quote, an aside; three kinds, each setting which outside words reach in and whether inside words reach out. **part**: open inward, what reaches the sentence around it reaches in. Clause in a join (`… xam …`): in = the act word, an *every* phrase or bound tag from earlier in the sentence, a channel carried from an earlier sentence; out = a stance word, a channel or a holder in another clause (a word that reaches one clause stays in it). Island (`{ … }`): everything that reaches the clause gets in; its binder reaches only the island (`zazozon { hogugem dodozel gerulol } vayebel.`). **argument**: fills a role in the main sentence: a dependent (after `darl`, `blarl` and the other stand-ins); in = the holder of the clause around it, an *every* phrase or bound tag, a carried channel; out = the speaker's act word and main-sentence stance words (`thevemem zazozon vezuyol balazun darl zodozel veruvol.` = the telling is doubted, nothing is said about the dog); a stance word inside the dependent belongs to the inner sentence, so under a saying verb it is part of what was said (`zazozon vezuyol balazun darl zodozel thevemem veruvol.` = Azozon tells Alazun he doubts the dog runs); the speaker's own doubt of the inner claim goes in a sentence of its own. Exception: a channel backs everything the sentence claims, so it reaches the clause after a hinge's `blarl`. **speech**: a speech act of its own, with its own act word; nothing inside reaches out. Quote (`d[…]`): closed both ways, keeps its own act word, tone mark and frame (`thevemem zazozon d[zalazun vowurol] vezuyol.` = the saying is doubted, not the walking). Aside (`th(…)`): in = only a pronoun or other pointer back; a question in it is wondered aloud, a reply answers the outer sentence (`zazozon vowurol th(yel zalazun vezuvel).`). A carried channel covers everything the later statement claims: every clause of a join, the dependents and islands inside it, never a quote. -->

Some stretches of a sentence keep words apart from the sentence around them: a clause in a join, a dependent after a stand-in, an island in braces, a quote, and an aside. Call each of these a **box**. Each kind of box sets two things: which outside words reach in, and whether words inside reach out. Knowing the kind tells you, for example, that your doubt about a report is never a doubt about the reported words.

The five boxes come in three kinds:

| Box | Its rule | Boxes |
|-----|----------|-------|
| **part** | Open inward: what reaches the sentence around it reaches in too | A clause in a join, an island |
| **argument** | Fills a role in the main sentence, so your act word and your stance words there stay out | A dependent |
| **speech** | A speech act of its own, with its own act word, and nothing inside it reaches out | A quote, an aside |

Here is what gets into each box, and what stays out:

| Box | Written | Reaches in | Stays out |
|-----|---------|------------|-----------|
| A clause in a join, a *part* | `… xam …` | The act word; an *every* phrase or bound tag from earlier in the sentence; a channel carried from an earlier sentence | A stance word, a channel, or a holder in another clause |
| An island, a *part* | `{ … }` | Everything that reaches the clause | Nothing; the island's binder reaches only the island |
| A dependent, an *argument* | after `darl`, `blarl`, and the other stand-ins | The holder of the clause around it; an *every* phrase or bound tag; a carried channel | Your act word and your stance words in the main sentence |
| A quote, a *speech* box | `d[…]` | Nothing | Everything in your sentence: the quote keeps its own act word, tone mark, and frame |
| An aside, a *speech* box | `th(…)` | Only a pronoun or other pointer back to earlier words | Everything else, and nothing in the aside reaches out |

A clause in a join is a *part* of the sentence, so a word that reaches the whole sentence gets in, while a word that reaches one clause stays in its own. You saw this in [Reach: from one word to past the period](#reach-sizes): in a join, `yel` reaches both clauses, and `thevemem` stays in the clause it's in.

An island is open to the words around it, so everything that reaches the clause reaches the words in the braces too. What stops at the braces is the binder inside them: in `zazozon { hogugem dodozel gerulol } vayebel.`, `hogugem` reaches only the red dog.

A dependent is the *argument* box: the inner sentence only fills a role in the main sentence, so your act word and your stance words in the main sentence are about the main claim, and they say nothing about the inner sentence ([dependent clauses](/dependents#dependent-clauses)):

> `thevemem zazozon vezuyol balazun darl zodozel veruvol.`
>
> th-doubt | z-Azozon | v-tell | b-Alazun | d-that-clause | z-dog | v-run
>
> "I doubt Azozon tells Alazun that the dog runs." (you doubt the telling; you say nothing about the dog)

A channel is different: it backs everything the sentence claims, so it reaches the clause after a hinge's `blarl` ([evidence clause](evidentiality.md#evidence-clause)).

The box works the same way from inside. A stance word inside the dependent belongs to the inner sentence, so under a saying verb it is part of what was said, not your own view of it:

> `zazozon vezuyol balazun darl zodozel thevemem veruvol.`
>
> z-Azozon | v-tell | b-Alazun | d-that-clause | z-dog | th-doubt | v-run
>
> "Azozon tells Alazun that he doubts the dog runs." (the doubt is Azozon's, part of the telling)

To doubt the inner claim yourself, say so in a sentence of your own, after the report.

A holder does reach a dependent: it covers its clause and any dependent sentence inside it ([what belongs to the holder](holder.md#what-the-holder-covers)). An *every* phrase and a bound tag reach into the sentence a stand-in points to as well ([bound tags](universals-domains.md#bound-tags)).

A quote and an aside are *speech* boxes: each is a speech act of its own, with its own act word. A quote is closed both ways. Your act word and stance words are about your claim that the words were said, and a quoted question keeps its own `yel` ([act words in a quote](quote-contents.md#quote-acts)):

> `thevemem zazozon d[zalazun vowurol] vezuyol.`
>
> th-doubt | z-Azozon | d-CITE[z-Alazun | v-walk] | v-tell
>
> "I doubt Azozon said, “Alazun walks.”" (you doubt the saying, not the walking)

An aside lets in only a pronoun or another pointer back to earlier words. It takes its own act word, and a question in it is one you wonder aloud, so a reply answers the outer sentence ([asides](/spans#asides-th)):

> `zazozon vowurol th(yel zalazun vezuvel).`
>
> z-Azozon | v-walk | th-ASIDE[y-question | z-Alazun | v-sleep]
>
> "Azozon walks (is Alazun asleep?)."

A channel you carry from an earlier sentence covers everything your later statement claims. That includes every clause of a join and the dependents and islands inside it, but never a quote ([carrying a channel forward](evidentiality.md#carry-forward)).

### Owner: whose the word is {#whose-it-is}
<!-- Agent summary: owner = whose a word is; it decides what the listener can agree or disagree with; two values. **speaker**: yours, under a holder too: the act word, pronouns, attitudes and remarks, the seam word itself (it says how the speaker knows the holder's view). **view**: whoever's view the clause gives, the speaker's or, when a seam word names one, the holder's: the rest of the clause (the event, MAY, CAUSE hinges and *so that*, plans, another channel, sake and feeling words wherever they sit) and a dependent inside the clause; the seam word covers these whether they come before or after it (`zazozon vezuyol thawethom theyomazozon.` = the motive is Azozon's). A dependent with a seam word of its own switches the holder for that sentence only (`wawethum goyom zarl zalazun wawethum goyom theyomazozon.`: the first sake word is the speaker's, the second the holder's). In a question only the claim is asked; remarks stay the speaker's (`yel zazozon vowurol uom thagom.` asks whether Azozon walks, nothing about the plan; `yel themem vowurol zazozon.`); a channel in a question asks about the listener's grounds (`yel zazozon thugem vowurol.` = can you see Azozon walking?). -->

Besides how far it reaches, each word has an **owner**: whose word it is. The owner decides what the listener can agree or disagree with, and it has one of two values:

| Owner | Its rule | Words | Taught in |
|-------|----------|-------|-----------|
| **speaker** | Yours, under a holder too | The act word, pronouns, your attitudes and remarks, and the seam word itself, which says how you know the holder's view | [What belongs to the holder](holder.md#what-the-holder-covers), [attitudes](feelings.md#speaker-attitude) |
| **view** | Whoever's view the clause gives: yours, or the holder's when a seam word names one | The rest of the clause: the event, MAY, CAUSE hinges and *so that*, plans, another channel, and sake and feeling words wherever they sit; a dependent inside the clause | [What belongs to the holder](holder.md#what-the-holder-covers), [someone else's plan, aim, or motive](holder.md#holder-plans-and-motives), [whose stake](for-a-sake.md#whose-stake) |

A word that is yours stays yours wherever it sits; only the words of the claim go to a holder or into the question.

The seam word is the word that carries the holder's name. It covers every word the holder owns, whether that word comes before it or after it. Here the motive comes first and is still Azozon's, and the seam word says how you know Azozon's reason:

> `zazozon vezuyol thawethom theyomazozon.`
>
> z-Azozon | v-tell | th-relatedness-motive-for-a-while | th-CLUES-Azozon
>
> "I gather Azozon talks to feel connected."

A dependent with a seam word of its own switches the holder for that sentence only. So one sake word can be yours and another the holder's in the same stretch. Below, the first `wawethum goyom` stands outside the dependent and is yours, and the second is in the dependent that has Azozon's seam word:

> `wawethum goyom zarl zalazun wawethum goyom theyomazozon.`
>
> [w-relatedness-unmet-modifiable | g-stimulus] | z-that-clause | z-Alazun | [w-relatedness-unmet-modifiable | g-stimulus] | th-CLUES-Azozon
>
> "It sits badly with me that, as I gather, Alazun sits badly with Azozon."

In a question, your remarks stay outside what is asked, so the listener answers only the claim. In the first question below the listener says whether Azozon walks, and nothing about your plan ([contrary to](contrary-to.md#contrary-to-stance)). In the second, the surprise is yours in the same way:

> `yel zazozon vowurol uom thagom.`
>
> y-question | z-Azozon | v-walk | [contrary-to | th-plan-itinerary]
>
> "Is Azozon walking, against my plan?"

> `yel themem vowurol zazozon.`
>
> y-question | th-MIRATIVE | v-walk | z-Azozon
>
> "Is Azozon walking, of all things?"

A channel in a question isn't about your own grounds: it asks about the listener's ([carrying a channel forward](evidentiality.md#carry-forward)). With LIVE, you ask whether the listener sees it:

> `yel zazozon thugem vowurol.`
>
> y-question | z-Azozon | th-LIVE | v-walk
>
> "Can you see Azozon walking?"

### Carry: what lasts past a period {#past-the-period}
<!-- Agent summary: most words stop at the period: an *every* phrase and a bound tag end with their sentence (they still reach into the sentences a stand-in in that stretch points to); a call closed by a period reaches only its own turn (`yalazun. zazozon veruvol.`). A word reads an earlier sentence = what it says depends on that sentence. Carry = who reads a thing in later sentences and what ends it; four values. **frame**: the speaker's later statements with no channel of their own read it, never someone else's; a question neither takes nor ends it (`zalazun thebam vudurul. yel zalazun veruvol. zalazun vozuyel.` = the singing is hearsay too): a channel, a holder, or NOTIONAL (a supposition: either speaker can ask inside it with NOTIONAL on the question); ends with a new frame or *by the way* (`xavedam`). **thread**: either speaker reads it, until the talk moves on: the topic (a topic pronoun; ends with a new topic or a return, *next*, *by the way*, a sentence that starts with `xan`), a question's blank (the sentence right after; ends with any other sentence or a reply that opens with *by the way*). **pointer**: either speaker reads it, until something newer of its kind: the latest content of each kind (a stand-in on `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}), the latest landmark (a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}), the latest word with each stem (a resume: `zazozon vowurol. zazozor vehohel.`), the latest sentence with someone in each part (a role pointer: `zazozon dalazun vayebel. zwuder veruvol.`), who each tag names (a tag on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, until the tag is given again: `zodozel zwal vowurol. zwar vehohel.`), the sentence before (a sentence linker, a discourse hook, a polar word or a short reply; ends with the next sentence: `yel zahelan vowurol. har.`; a short reply skips a sentence with no clause: `yel zahelan vowurol. yuol. hur.`). **address**: set by calls: who *you* is (`zawan` in a turn with no call; ends with the next call: `yalazun. zawan vowurol.` = *you* is Alazun), who *you all* is (`zawanx`; a later call adds to it, so it lasts until a goodbye). Shared rules, once: a goodbye ends all four (the goodbye sentence itself still reads the sentence before, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} and a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}: `alazuxan. yel zazozon vowurol. yaol alazuxun.`); a quote begins with nothing carried in; a written statement word (`yal`, `yam`, `yar`) ends a *frame* and nothing else (`zalazun thebam vudurul. yal zalazun vezuvel.` = the sleeping no longer rests on the report), and a reply that opens with one still fills the blank (`yel zar vowurol. yam azozon.`). Binding table: every word that points back (resume, pinned resume, role pointer, tag, bound tag, topic pronoun, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}, hook `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the sentence-before readers) = a lookup with a key (what it searches for), a selector (which match), a window (how far back, what ends it) and a fallback (no match); one fallback rule: a key the shared world can hold (a stem's referent, a claim, a place) → the one you both know (`zodozer vowurol.` can open a conversation); a key only the talk sets (a part, a tag, the topic) needs an earlier mention, else not a sentence; no sentence before → a sentence that opens with a linker, a discourse hook or a polar word is not a sentence, and neither is a short reply; a quote opens its own windows, nothing carried in or out. -->

Most words stop at the period. An *every* phrase and a bound tag end with their sentence, though they reach on into the sentences a stand-in in that stretch points to. A call closed by a period reaches only its own turn, so in `yalazun. zazozon veruvol.` the call doesn't make the statement one that's said to Alazun ([what carries past a period](sentence-linkers.md#past-a-period)). A few things do carry on, each until a set event ends it. Knowing those events tells you when a later sentence still depends on an earlier one.

A word **reads** an earlier sentence when what it says depends on that sentence. Who can read a thing in later sentences, and what ends it, is its **carry**, and it has one of four values:

| Carry | Its rule |
|-------|----------|
| **frame** | Your own later statements read it, not someone else's; a question neither takes it nor ends it |
| **thread** | Either speaker reads it, until the talk moves on |
| **pointer** | Either speaker reads it, until something newer of its kind takes its place |
| **address** | Your calls set it: who *you* and *you all* are |

For each thing that carries, the table names its carry, the words that read it, and what ends it.

| What carries | Carry | Read by | Ends with | Taught in |
|--------------|-------|---------|-----------|-----------|
| Your frame: a channel, a holder, or NOTIONAL, which keeps a supposition going | *frame* | Your later statements with no channel of their own | A new frame, a written statement word (`yal`, `yam`, `yar`), *by the way* (`xavedam`) | [Carrying a channel forward](evidentiality.md#carry-forward), [naming a holder](holder.md#naming-a-holder), [as if](notional.md#notional-as-if-framing) |
| The topic | *thread* | A topic pronoun | A new topic or a return, *next* or *by the way*, a sentence that starts with `xan` | [Topic](topic.md#topic), [sentence linkers](sentence-linkers.md#sentence-linkers) |
| A question's blank | *thread* | The sentence right after the question | Any other sentence, a reply that opens with *by the way* | [Fill-ask](/questions#fill-ask) |
| The latest content of each kind | *pointer* | A stand-in on `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} | Newer content of that kind | [Pointing back](stand-in-vowels.md#stand-in-back) |
| The latest landmark | *pointer* | A hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | A new landmark | [Point back](in-clause-hooks.md#hook-resume) |
| The latest word with each stem | *pointer* | A resume on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | A newer word with that stem | [Resume with -r](/pronouns#resume-r) |
| The latest sentence with someone in each part | *pointer* | A role pointer | A newer sentence with someone in that part | [Role pointers](/pronouns#role-pointers) |
| Who each tag names | *pointer* | A tag on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} | The tag given to someone new | [Naming with a tag](tag-pronouns.md#naming-with-a-tag) |
| The sentence before | *pointer* | A sentence linker, a discourse hook, a polar word, or a short reply, whoever said that sentence | The next sentence | [What carries past a period](sentence-linkers.md#past-a-period), [short replies](/fill-ask-jobs#short-replies) |
| Who *you* is | *address* | `zawan` (*you*) in a turn with no call | The next call | [Call someone](/speech-moves#vocative) |
| Who *you all* is | *address* | `zawanx` (*you all*) | A goodbye; a later call adds to it | [Addressing several people](collectives.md#addressing-several-people) |

Three rules hold for all four values, so the table leaves them out: a goodbye ends them all, a quote begins with nothing carried in, and a written statement word ends a *frame* and nothing else. The paragraphs below show each.

A word that points back looks something up, and four things say how. Its **key** is what it searches for, its **selector** says which match it takes, its **window** is how far back it looks and what ends that, and its **fallback** is what it means when nothing matches. The table gives the four for each word that points back:

| Word | Key | Selector | Window | Fallback |
|------|-----|----------|--------|----------|
| [A resume](/pronouns#resume-r): `zazozor` | The word's whole stem | The latest word with that stem: its own kind first, then any | The conversation, until a goodbye | The one you both know |
| [A pinned resume](resume-sense.md#resume-sense): `dodozerl` | The stem and one sense | The latest word of that sense | The conversation, until a goodbye | The one you both know |
| [A role pointer](/pronouns#role-pointers): `zwuder` | A part: the doer, the one it happens to, the one told | `e`{data-form=form.vowelSeries.front} the latest, `a`{data-form=form.vowelSeries.open} the other one, `o`{data-form=form.vowelSeries.back} this sentence, `u`{data-form=form.vowelSeries.close} the part left unsaid | The conversation, until a goodbye | None: not a sentence |
| [A tag](tag-pronouns.md#naming-with-a-tag): `zwar` | The tag letter | The one it was given to | The conversation, until the tag is given again or a goodbye | None: not a sentence |
| [A bound tag](universals-domains.md#bound-tags): `zwar` after `zual gogozel zwal` | The tag letter | Each member in turn | Its sentence, and the sentences its stand-ins point to | None: not a sentence |
| [The topic pronoun](topic.md#topic-pronoun): `zalen` | The topic | The current topic | The topic stretch, until the talk moves on | None: not a sentence |
| [A stand-in on `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}](stand-in-vowels.md#stand-in-back): `darth` | Content of its vowel's kind | The latest content of that kind | The conversation, until a goodbye | The claim you both know |
| [A hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}](in-clause-hooks.md#hook-resume): `er` | A landmark | The latest landmark; with stacked vowels, the latest with those vowels | The conversation, until a goodbye | The place you both know |
| [A linker, a discourse hook, a polar word, a short reply](sentence-linkers.md#past-a-period): `xezem`, `yaol`, `har` | The sentence before | The sentence right before; a short reply skips one with no clause | The sentence right before | None: not a sentence |

One rule gives the fallback, by what the word searches for. A key the shared world can hold, such as a stem's referent, a claim, or a place, falls back to the one you both know, so `zodozer vowurol.` can open a conversation. A key the talk alone sets, such as a part in an earlier sentence, a tag, or the topic, needs an earlier mention; without one, the words don't make a sentence. The sentence before has no fallback either: with none there, a linker, a discourse hook, or a polar word can't open a sentence, and a short reply is not a sentence. A quote opens its own windows, so nothing outside it is carried in, and nothing in it is carried out.

Your frame is the channel, the holder, or NOTIONAL that you put on a claim and that your later statements keep. It applies only to statements. A question neither takes it nor ends it, so it applies again to your next statement:

> `zalazun thebam vudurul. yel zalazun veruvol. zalazun vozuyel.`
>
> z-Alazun | th-REPORTED | v-departure . y-question | z-Alazun | v-run . z-Alazun | v-sing
>
> "Alazun left, so they say. Did Alazun run? Alazun sang." (the singing is hearsay too)

With NOTIONAL, your frame is a supposition, so a made-up story runs on over several sentences, and either speaker can ask inside it by putting NOTIONAL on the question ([as if](notional.md#notional-as-if-framing)).

A written statement word does end the frame. After the `yal` in `zalazun thebam vudurul. yal zalazun vezuvel.`, Alazun sleeping no longer rests on the report.

The *thread* and *pointer* rows hold words you know from their own pages:

- Once `xodozel` sets a dog as the topic, a topic pronoun in a later sentence is still the dog: `xodozel zazozon dalen vayebel. zalen veruvol.` *Now, about a dog: Azozon sees it. It runs.* A sentence that starts with `xan` clears the topic, as *next* does ([sentence linkers](sentence-linkers.md#sentence-linkers)).
- A stand-in on `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} points back to the latest content of its kind, as `darth` does to the claim in `zalazun vehohel. zazozon vezuyol darth.` *Alazun sits. Azozon says so.*
- A hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} points back to the latest landmark, which is the house in `zazozon vehohel el blohahal. zalazun vehohel er.` *Azozon sits at the house. Alazun sits there too.*
- A resume points back to the latest word with its stem: `zazozon vowurol. zazozor vehohel.` *Azozon walks. Azozon sits.*
- A role pointer points back to the latest sentence with someone in its part, so in `zazozon dalazun vayebel. zwuder veruvol.` *Azozon sees Alazun. Alazun runs.* the runner is the one who was seen.
- A tag on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} points back to whoever the tag was given to, until it's given to someone new: `zodozel zwal vowurol. zwar vehohel.` *A dog walks. It sits.*

Four kinds of word read the sentence right before them, whoever said it: a sentence linker, a discourse hook, a polar word such as `yaol` *yes*, and a short reply. A short reply is a piece of a sentence with no verb, such as *sometimes*, and it adds its words to the sentence before ([short replies](/fill-ask-jobs#short-replies)). Here `har` *sometimes* reads the question before it:

> `yel zahelan vowurol. har.`
>
> y-question | z-Ahelan | v-walk . h-sometimes
>
> "Does Ahelan walk?" "Sometimes."

For a short reply, a sentence with no clause in it, such as a lone *no*, is skipped. So in `yel zahelan vowurol. yuol. hur.` *“Does Ahelan walk?” “No. Some other time.”* the reply `hur` still adds its words to the question.

A written statement word ends nothing else in the table: the topic, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}, a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and the sentence before all go on past `yal`. A reply that opens with any statement word still fills the blank, so you can hedge an answer with `yam` or `yar`:

> `yel zar vowurol. yam azozon.`
>
> y-question | z-wh | v-walk . y-soft-statement | Azozon
>
> "Who walks?" "Azozon, I think."

The *address* rows are what a call sets for later sentences. A call closed by a period reaches only its own turn, but it still settles who *you* is. In `yalazun. zawan vowurol.` *Alazun! You walk.*, the second sentence has no call of its own, and its `zawan` is Alazun. That lasts until you call someone else or someone says goodbye ([call someone](/speech-moves#vocative)).

Who *you all* is lasts longer: a later call adds to it instead of replacing it, so `zawanx` keeps everyone you've called until a goodbye ([addressing several people](collectives.md#addressing-several-people)).

A goodbye ends the conversation, so every row of the table ends there for the sentences after it, whoever says it and whatever was set before. The goodbye sentence itself still reads the sentence before, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack}, and a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, so you can answer and leave at once:

> `alazuxan. yel zazozon vowurol. yaol alazuxun.`
>
> Alazun-presence . y-question | z-Azozon | v-walk . y-yes | Alazun-passing
>
> "Alazun here, I have time." "Is Azozon walking?" "Yes. I'm off now."

A quote also begins with nothing carried in: inside it, `-rth`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.standInBack} and a hook on `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} point back only within the quoted words, and your frame does not carry in.

### Doubling: the same kind twice {#doubling}
<!-- Agent summary: doubling = what two words of the same kind in one clause do together; three values. **intensify**: the same word twice is stronger, and the two commute: an act word (`yul yul vozuyul.` = don't sneak, I mean it; still forbids), a tone mark (`zazozon ??dodozel vayebel.` = very unsure about the dog). **nest**: the earlier covers the later, as in text order: stance words, intentions, binders (`thevemem thomam zazozon vowurol.` = the doubt covers the maybe). **free**: the two commute: calls, and remarks with each other. Two different act words are not doubling: text order, the first is the act really done. -->

When two words of the same kind meet in one clause, what the pair says depends on the kind. What two of a kind do together is that kind's **doubling**, and it has one of three values:

| Doubling | What two of them do | Words |
|----------|---------------------|-------|
| **intensify** | The same word twice is stronger, and the two commute | An act word, a tone mark |
| **nest** | The earlier covers the later, as in *text* order | Stance words, intentions, binders |
| **free** | The two commute | Calls, and your remarks with each other |

The same act word said twice is one act, said more insistently: `yul yul vozuyul.` *Don't sneak, I mean it* still forbids ([doubling an act word](more-turn-words.md#doubled-act)). A doubled tone mark is a stronger tone, so `??` in `zazozon ??dodozel vayebel.` is very unsure about the dog ([tone marks](tone-marks.md#showing-your-tone)). Two different act words aren't a doubling: they follow *text* order, and the first is the act you really do.

Two stance words nest, so the earlier one covers the later:

> `thevemem thomam zazozon vowurol.`
>
> th-doubt | th-MAY | z-Azozon | v-walk
>
> "I doubt that Azozon may be walking." (the doubt covers the maybe)

Two of your remarks, such as an attitude and a met sake word on the clause, are both your comment on the same claim, so either order says the same.

### Practice {#intermediate-practice}

Short drills for Intermediate. Try each item before opening **Show answer**.

**Setting:** a ski slope

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *ski* | `uzunol` | ⛷️ |
| *snowboard* | `ozunol` | 🏂 |
| *goggles* | `egebul` | 🥽 |
| *snowman* | `ozalel` | ☃️ |
| *concern* | `thewemum` | 😟 from *worried* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *person* | `eyel` |
| *doubt* | `thevemem` |
| *CLUES* | `theyom` |
| *REPORTED* | `thebam` |
| *see* | `vayebel` |
| *tell* | `vezuyol` |
| *sleep* | `vezuvel` |

#### English → Ageben {#intermediate-english-to-ageben}

**1.** *Azozon saw goggles, I think.* (only the goggles are a guess)

::: details Show answer
`zazozon ?degebul vayebel.`

z-Azozon | ?d-goggles | v-see
:::

**2.** *I doubt Ahelan told Azozon that Alazun skis.* (you doubt the telling)

::: details Show answer
`thevemem zahelan vezuyol bazozon darl zalazun vuzunol.`

th-doubt | z-Ahelan | v-tell | b-Azozon | d-that-clause | z-Alazun | v-ski
:::

**3.** *I doubt Alazun skis, and Azozon snowboards.* (only the skiing is in doubt)

::: details Show answer
`thevemem zalazun vuzunol xam zazozon vozunol.`

[th-doubt | z-Alazun | v-ski | x-and.open | z-Azozon | v-snowboard]
:::

**4.** *I gather Alazun skis to feel connected.* (the motive is Alazun's)

::: details Show answer
`zalazun vuzunol thawethom theyomalazun.`

z-Alazun | v-ski | th-relatedness-motive-for-a-while | th-CLUES-Alazun

**Also correct:** `zalazun theyomalazun vuzunol thawethom.`
:::

#### Ageben → English {#intermediate-ageben-to-english}

**1.** `zalazun vuzunol th(yel zahelan vezuvel).`

::: details Show answer
z-Alazun | v-ski | th-ASIDE[y-question | z-Ahelan | v-sleep]

*Alazun skis (is Ahelan asleep?).*
:::

**2.** `thevemem zazozon d[zahelan vozunol] vezuyol.`

::: details Show answer
th-doubt | z-Azozon | d-CITE[z-Ahelan | v-snowboard] | v-tell

*I doubt Azozon said, “Ahelan snowboards.”* (you doubt the saying, not the snowboarding)
:::

**3.** `yel themem vuzunol zazozon.`

::: details Show answer
y-question | th-MIRATIVE | v-ski | z-Azozon

*Is Azozon skiing, of all things?*
:::

**4.** `yel zar vozunol. yam azozon.`

::: details Show answer
y-question | z-wh | v-snowboard . y-soft-statement | Azozon

*“Who is snowboarding?” “Azozon, I think.”*
:::

#### Pick one {#intermediate-pick-one}

**1.** *I doubt Alazun skis, worrying as that would be.* `thevemem thewemum zalazun vuzunol.` or `thewemum thevemem zalazun vuzunol.`

::: details Show answer
`thevemem thewemum zalazun vuzunol.`

th-doubt | th-concern | z-Alazun | v-ski

The earlier word covers the later one: doubt first puts the worry under the doubt, on the skiing.
:::

#### Fix it {#intermediate-fix-it}

**1.** *There is one snowman that everyone sees.* <!-- lint: error -->`zual geyel dozalel vayebel.`

::: details Show answer
`dozalel zual geyel vayebel.`

d-snowman | [z-everything | g-person] | v-see

English order puts *everyone* first, which lets each person see a different snowman; the snowman goes first to be one for all.
:::

#### What changes {#intermediate-what-changes}

**1.** `zalazun thebam vozunol. yel zahelan vuzunol. zazozon vozunol.` / `zalazun thebam vozunol. yal zahelan vuzunol. zazozon vozunol.`

::: details Show answer
z-Alazun | th-REPORTED | v-snowboard . y-question | z-Ahelan | v-ski . z-Azozon | v-snowboard

z-Alazun | th-REPORTED | v-snowboard . y-statement | z-Ahelan | v-ski . z-Azozon | v-snowboard

In the first, the question skips the hearsay, so Azozon snowboarding is hearsay too. In the second, `yal` ends it: Ahelan skiing and Azozon snowboarding are your own claims.
:::
