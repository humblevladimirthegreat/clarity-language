---
band: beginner
checkpoint:
  path: 3
  status: exists
  setting: a bank
  introduces: PoS letters; SVO; `/ɡ/` after noun; `/w/`; `/h/`; hosted `/ɡ
  notes: >-
    h/`+`/b/` (*like*); unhosted `/b/` recipient/addressee; house names; **-l** / **-m** / **-n** as used in examples
movedFrom:
  - from: /core.html
    note: Public URL after renaming core.md to clause.md. Keep hash fragments; browsers preserve them on 301 and on the
      build stub.
  - from: /clause.html#beginner
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (2): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #who-acts-and-the-action: 4 construction homes, 4 interpreter classes, 14 grammar row cites (src/grammar/)
- #direct-object-d: 2 construction homes, 7 grammar row cites (src/grammar/)
- #adjectives-ɡ: 2 construction homes, 1 interpreter class, 10 grammar row cites (src/grammar/)
- #adjective-detail-w: 2 construction homes, 1 rejection, 1 interpreter class, 7 grammar row cites (src/grammar/)
- #adverbs-h: 3 construction homes, 1 interpreter class, 10 grammar row cites (src/grammar/)
- #stance-th: 9 grammar row cites (src/grammar/)
- #which-covers-which: 100 pair-table rules, 25 grammar row cites (src/grammar/)
- #extra-nouns: 5 construction homes, 2 rejections, 1 overlay row, 2 interpreter classes, 26 grammar row cites (src/grammar/)
- #role-letters: 16 grammar row cites (src/grammar/)
- #beginner-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- clause.md
-->

# The clause

How to read and write one Ageben **clause** (roughly, one simple sentence): who does what, how each word is shaped, and the default order.

You already write a [citation](word-endings.md), the root and ending you use for a word outside a sentence (`odozel`, `owurol`, `azozon`). In a sentence, you put a **role letter** in front of it, and that letter says what the word is doing there: who acts, the action, and so on. The rest of the word stays as you cited it.

### Who acts and the action
<!-- Agent summary: subject (who acts) = `/z/`, verb (the action) = `/v/`. Word = role letter + root + ending, one word: citation `odozel` → `zodozel`; root and ending stay as cited. A name keeps its `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: `azozon` → `zazozon`. Subject + verb only → order Subject – Verb. A period ends the statement, so `zodozel vowurol.` is a whole sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #who-acts-and-the-action | rows 6a2f806487ed | prose 2cdd90042fcb | confirmed by agent 2026-12-22, prose unchanged
rows: 5 (src/grammar/clause/core.ts)
row sentence.unit.unit | placement | allowed
  template: [clause] units:*+
  reads: structure | key body:sentence
  also cites: clause.md#who-acts-and-the-action, clause.md#who-acts-and-the-action, clause.md#who-acts-and-the-action, no-subject.md#no-subject, no-subject.md#no-subject
  accept: zodozel vowurol.
  teach: zodozel vowurol. ; zazozon vowurol. ; dazozon vayebel.
row sentence.unit.vpCoord | placement | allowed
  template: [clause] verb:v
  reads: structure | key unit:vp
  prefer: slot verb
  solve: fn Translator.body | holds(T) :- on(Id).
  also cites: clause.md#who-acts-and-the-action, clause.md#stance-th, clause.md#stance-th
  accept: zodozel vowurol.
  teach: zodozel vowurol. ; zazozon vowurol.
row sentence.vpCoordPart.V | placement | allowed
  template: [clause] verb:v
  reads: structure | key unit:vp
  accept: zodozel vowurol.
  teach: zodozel vowurol.
row sentence.npPackage.Z | placement | allowed
  template: [clause] subject:z
  reads: structure | key unit:np
  also cites: clause.md#who-acts-and-the-action, predication.md#classification, predication.md#classification
  accept: zodozel vowurol.
  teach: zodozel vowurol. ; zazozon vowurol.
row token.content | word | allowed
  slot: *
  reads: structure | key lexReading:ordinary
  also cites: clause.md#who-acts-and-the-action, clause.md#who-acts-and-the-action
  accept: zodozel vowurol.
  teach: zodozel vowurol. ; zazozon vowurol.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #who-acts-and-the-action | rows f1ea3143a5d8 | prose 2cdd90042fcb | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/speech/turns.ts)
row sentence.sentence.leftEdge | placement | allowed
  template: [sentence] turnWords:y+ body:…*
  at: sentenceStart
  reads: structure | key body:sentence
  also cites: speech-moves.md#vocative
  accept: yalazun.
  teach: yalazun. ; yalazun. zawan vowurol.
row sentence.sentence.edgeBody | placement | allowed
  template: [sentence] turnWords:y+ body:…+
  at: sentenceStart
  reads: structure | key body:sentence
  also cites: speech-moves.md#speech-act-statement-question-command
  accept: yol vowurol.
  teach: yol vowurol.
-->

To say who does something and what they do, mark the **subject** (who acts) with `/z/` and the **verb** (the action) with `/v/`. The letter goes in front of the citation, and the two are written as one word: `odozel` with `z`{data-form=form.roleLetter.subject} in front becomes `zodozel`, and `owurol` takes `v`{data-form=form.roleLetter.verb} the same way. With only a subject and a verb, the order is Subject – Verb. A period ends the statement, so these two words are already a whole sentence.

> `zodozel vowurol.`
>
> z-dog | v-walk
>
> "A dog walks."

Each word keeps the ending of its citation. The dog still ends in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, and a name still ends in `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named}: you cite `azozon`, so here it's `zazozon`.

> `zazozon vowurol.`
>
> z-Azozon | v-walk
>
> "Azozon walks."

### Direct object (`/d/`)
<!-- Agent summary: direct object (who/what is acted on) = `/d/`. Default order Subject – Direct Object – Verb (`zodozel dogozel vayebel.`). The letters carry the roles: swapping `z`{data-form=form.roleLetter.subject} and `d`{data-form=form.roleLetter.object} between two nouns swaps who does what (`zogozel dodozel vayebel.` = a cat sees a dog). Moving words keeps each role and adds no stress; keep the default order anyway. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #direct-object-d | rows 571895a34e24 | prose 7c5096d69ce3 | confirmed by agent 2026-12-22, prose unchanged
rows: 2 (src/grammar/clause/core.ts)
row sentence.unit.objectCoord | placement | allowed
  template: [clause] object:d+
  reads: structure | key unit:np
  prefer: slot before
  also cites: clause.md#direct-object-d, clause.md#direct-object-d, clause.md#direct-object-d, clause.md#direct-object-d, speech-moves.md#act-word-order, tone-marks.md#emphasis-and-clefts, speech-moves.md#act-word-order, tone-marks.md#emphasis-and-clefts
  accept: zodozel dogozel vayebel.
  teach: zodozel dogozel vayebel. ; dogozel zodozel vayebel. ; zazozon dubogal vabuvul. ; zazozon dogozel vayebel. ; dogozel zazozon vayebel.
row sentence.npPackage.D | placement | allowed
  template: [clause] object:d
  reads: structure | key unit:np
  also cites: clause.md#direct-object-d, no-subject.md#no-subject, no-subject.md#no-subject, no-subject.md#no-subject, no-subject.md#no-subject
  accept: zodozel dogozel vayebel.
  teach: zodozel dogozel vayebel. ; zogozel dodozel vayebel. ; zalazun dazozon vayebel. ; dazozon vayebel.
-->

To say who or what the action is done to, add a **direct object**, marked with `/d/`. By default it goes between the subject and the verb: Subject – Direct Object – Verb.

> `zodozel dogozel vayebel.`
>
> z-dog | d-cat | v-see
>
> "A dog sees a cat."

English uses word order to say who sees whom. Ageben uses the letters. Give the cat the subject's letter and the dog the object's, and the cat is the one seeing:

> `zogozel dodozel vayebel.`
>
> z-cat | d-dog | v-see
>
> "A cat sees a dog."

That's also why you can move the subject, the direct object and the verb around without changing who did what. Here the object comes first, and it's still the dog that sees:

> `dogozel zodozel vayebel.`
>
> d-cat | z-dog | v-see
>
> "A dog sees a cat."

Moving a word doesn't stress it either. Keep the default order anyway, because listeners expect it.

### Adjectives (`/ɡ/`) {#adjectives-ɡ}
<!-- Agent summary: adjective (property of a noun) = `/ɡ/`, right after the noun it describes; several may stack after one noun. Position picks the noun: `zodozel gonumul dogozel vayebel.` = an angry dog sees a cat; `zodozel dogozel gonumul vayebel.` = a dog sees an angry cat. Event root in `/ɡ/` → the noun is in the middle of the event (`gowurol` on a dog = a walking dog). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #adjectives-ɡ | rows 9edd67738e91 | prose 1fe4379029d8 | confirmed by agent 2026-12-22, prose unchanged
rows: 4 (src/grammar/clause/modifiers.ts)
row sentence.npPackage.gPackage | placement | allowed
  template: [clause] noun:z|d|b adjectives:g+
  reads: detail:adjective | key slot:adj
  prefer: slot afterHost | realizer beforeNounAdjectives
  also cites: clause.md#adjectives-ɡ, clause.md#adjectives-ɡ, clause.md#adjectives-ɡ, left-bound-adjectives.md#left-bound-adjectives, compounds.md#one-thing-or-two, predication.md#property-is-adj, predication.md#in-progress, joins.md#right-close, dependents.md#which-noun, label-reach.md#identity-endings, compounds.md#one-thing-or-two, dependents.md#which-noun, joins.md#right-close, left-bound-adjectives.md#left-bound-adjectives, predication.md#property-is-adj, predication.md#in-progress, label-reach.md#identity-endings
  accept: zodozel gonumul vowurol.
  teach: zodozel gonumul vowurol. ; zodozel dogozel gonumul vayebel. ; glonumul zodozel vowurol. ; zodozel gobulol ; zazozon gamahum dodozel vayebel. ; zazozon dodozel gowurol vayebel. ; zodozel gerulol zogozel zal ; zazozon vezuyol bagayul gonumul. ; zeyel gorel blazozon vehohel.
row sentence.gPackage.G | placement | allowed
  template: [clause] adjective:g
  reads: detail:adjective | key slot:adj
  also cites: clause.md#adjectives-ɡ, clause.md#adjectives-ɡ, measures-and-percent.md#measure-phrases, measures-and-percent.md#measure-phrases
  accept: zodozel gozerom g+2
  teach: zodozel gozerom g+2 ; zodozel gonumul gowurol dogozel vayebel.
row sentence.gPackage.gPackage | placement | allowed
  slot: g
  template: [list] host:g landmark:b adjectives:g+
  at: hosted
  reads: detail:adjective | key slot:adj
  also cites: longer-chains.md#complex-chaining, longer-chains.md#complex-chaining, longer-chains.md#complex-chaining, longer-chains.md#complex-chaining
  accept: zagayul gorel blazozon guzemel
  teach: zagayul gorel blazozon guzemel ; zagayul gorel blazozon gorel blebayol
row sentence.hUnitRule.gPackage | placement | allowed
  slot: h|th
  template: [list] host:h|th landmark:b adjectives:g+
  at: hosted
  reads: detail:adjective | key slot:adj
  also cites: longer-chains.md#complex-chaining, longer-chains.md#complex-chaining, stance-bars.md#who-sets-the-bar, stance-bars.md#who-sets-the-bar
  accept: zazozon vezuvel hewem blodozel gadamul.
  teach: zazozon vezuvel hewem blodozel gadamul. ; zazozon vowurol thezem blozulul gelazem. ; zazozon vowurol herom blovuvam g_1962. ; zazozon vowurol herom blamalom grogel. ; zazozon thubom blwozeluyolx guzemel zol gozuyel.
-->

An **adjective** names a property of a noun, such as *angry*. Mark it with `/ɡ/` and put it right after the noun it describes: for *an angry dog*, say the dog first and *angry* after it.

> `zodozel gonumul vowurol.`
>
> [z-dog | g-angry] | v-walk
>
> "An angry dog walks."

Since an adjective follows its noun, moving it changes which noun it describes. Here `gonumul` moves from after the dog to after the cat:

> `zodozel gonumul dogozel vayebel.`
>
> [z-dog | g-angry] | d-cat | v-see
>
> "An angry dog sees a cat."

> `zodozel dogozel gonumul vayebel.`
>
> z-dog | [d-cat | g-angry] | v-see
>
> "A dog sees an angry cat."

When the root names an event, the adjective says the noun is in the middle of it. As a verb, in `zodozel vowurol.`, the root reports the walking. As the adjective `gowurol`, it describes the dog as *a walking dog*, and the sentence's verb can report something else.

A noun can have several adjectives after it, and each one describes that noun. Here the dog is angry and walking, and the verb `vowurol` is replaced by one that says what it sees:

> `zodozel gonumul gowurol dogozel vayebel.`
>
> [z-dog | g-angry | g-walk] | d-cat | v-see
>
> "An angry dog that is walking sees a cat."

### Extra detail on an adjective (`/w/`) {#adjective-detail-w}
<!-- Agent summary: `/w/` = detail on the word right after it, such as how strongly an adjective holds: `zodozel welazem gonumul` = a very angry dog; `welazem` describes `gonumul` only, not the dog. Goes immediately before its word; before a noun or a verb a `/w/` word is rejected (`welazem` after `gonumul` would land before the verb). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #adjective-detail-w | rows b61a7fa59228 | prose 40341314b7f5 | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/clause/modifiers.ts)
row sentence.gPackage.W | placement | allowed
  template: [clause] degree:w+ adjective:g
  reads: detail:degree | key slot:nextDescriber
  prefer: realizer plainWord
  also cites: clause.md#adjective-detail-w, clause.md#adjective-detail-w, very-and-slightly.md#grading-a-quality, very-and-slightly.md#grading-a-quality, restrictors.md#on-the-following-adjective-w, comparatives.md#degree-much-slightly, longer-chains.md#complex-chaining, label-reach.md#how-firmly-a-kind-holds, for-a-sake.md#attachment-sites, comparatives.md#degree-much-slightly, restrictors.md#on-the-following-adjective-w, very-and-slightly.md#grading-a-quality, longer-chains.md#complex-chaining, label-reach.md#how-firmly-a-kind-holds, for-a-sake.md#attachment-sites
  accept: zodozel welazem gonumul vowurol.
  teach: zodozel welazem gonumul vowurol. ; zodozel wamezem gonumul vowurol. ; zodozel welazem gonumul hadurom vowurol. ; zazozon welazem guzemel. ; zazozon zalazun zol wohalal gamahum. ; zagayul welazem gorel blazozon ; zazozon waburom godozel. ; zewal welazem gawethal.
row sentence.hUnitRule.W | placement | allowed
  template: [clause] degree:w+ adverb:h|th
  reads: detail:degree | key slot:nextDescriber
  also cites: clause.md#adverbs-h, clause.md#adverbs-h, very-and-slightly.md#grading-a-quality, very-and-slightly.md#grading-a-quality
  accept: zodozel welazem hadurom vowurol.
  teach: zodozel welazem hadurom vowurol. ; welazem hadurom
row wNoHost | predicate | open | rejects wNoHost
  slot: w
  on failure: at WBeforeOther
  note: `/w/` before `/z/`, `/d/`, `/b/`, or `/v/` is not guessable: *very* on a verb could mean how intensely, how often, or how fully, and an `/h/` adverb says which (a degree word before a manner adverb); degree on a noun goes through an adjective.
  advice: Grade an `/h/` adverb (`zodozel welazem hadurom vowurol.`), or the noun's `/ɡ/` word (`zodozel welazem gonumul vowurol.`).
  also cites: clause.md#adjective-detail-w, very-and-slightly.md#grading-the-action, clause.md#role-letters, clause.md#adjective-detail-w, clause.md#role-letters, clause.md#role-letters, clause.md#role-letters, left-bound-adjectives.md#left-bound-adjectives, very-and-slightly.md#grading-a-quality, very-and-slightly.md#grading-the-action, digitless-exponents.md#how-big, restrictors.md#on-the-following-adjective-w, restrictors.md#on-the-following-adjective-w, left-bound-adjectives.md#left-bound-adjectives, very-and-slightly.md#grading-a-quality
  accept: zodozel welazem gonumul vowurol.
  teach: zodozel welazem gonumul vowurol.
  reject: zodozel welazem dogozel vayebel.
-->

To say how strongly a property holds (*very* angry), put a word marked with `/w/` immediately before the adjective. It describes the adjective right after it and not the noun: `zodozel gonumul vowurol.` already says the dog is angry, and `welazem` says how angry.

> `zodozel welazem gonumul vowurol.`
>
> [z-dog | [w-very | g-angry]] | v-walk
>
> "A very angry dog walks."

Keep the `/w/` word in front. After `gonumul`, `welazem` would stand right before the verb `vowurol`, and a verb takes no `/w/` word, so that sentence isn't well formed. A noun takes none either: to describe the dog itself, use a `/ɡ/` word.

### Adverbs (`/h/`) {#adverbs-h}
<!-- Agent summary: adverb (how, when or where the action happens) = `/h/`, anywhere in the sentence; moving it changes nothing (`zodozel hadurom vowurol.` = `zodozel vowurol hadurom.`). Several may sit together (`hadurom halozum` = hastily and quietly). Same root in `/ɡ/` describes the noun instead (`zodozel gadurom` = a hasty dog). A `/w/` word goes right before an `/h/` word too (`welazem hadurom` = very hastily). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #adverbs-h | rows 864850089a88 | prose bb14af30aea6 | confirmed by agent 2026-12-22, prose unchanged
rows: 3 (src/grammar/clause/modifiers.ts)
row sentence.unit.hCoord | placement | allowed
  template: [clause] adverbs:h|th+
  reads: detail:adverb | key unit:adverb
  prefer: slot detailsBefore
  also cites: clause.md#adverbs-h, clause.md#adverbs-h, clause.md#adverbs-h, clause.md#stance-th, clause.md#which-covers-which, clause.md#which-covers-which, clause.md#which-covers-which, clause.md#which-covers-which, clause.md#which-covers-which, clause.md#which-covers-which, restrictors.md#again, longer-chains.md#complex-chaining, label-reach.md#how-firmly-a-kind-holds, label-reach.md#how-firmly-a-kind-holds, label-reach.md#how-firmly-a-kind-holds, label-reach.md#how-firmly-a-kind-holds, tone-marks.md#speech-manner, list-structure.md#a-word-for-the-whole-list, word-reach.md#earlier-covers-later, word-reach.md#earlier-covers-later, word-reach.md#doubling, clause.md#stance-th, restrictors.md#again, longer-chains.md#complex-chaining, tone-marks.md#speech-manner, list-structure.md#a-word-for-the-whole-list, word-reach.md#earlier-covers-later, word-reach.md#earlier-covers-later, word-reach.md#doubling
  accept: thevemem thomam zazozon vowurol.
  teach: thevemem thomam zazozon vowurol. ; zodozel hadurom vowurol. ; zodozel vowurol hadurom. ; thevemem zodozel vowurol. ; thewemum thevemem zodozel vowurol. ; thevemem thewemum zodozel vowurol. ; zazozon thevemem vowurol. ; thevemem zazozon vowurol. ; zodozel herugom veruvol. ; zazozon hadurom hewem blodozel vowurol. ; zazozon godozel hual. ; zazozon hual godozel. ; zazozon godozel gul hual. ; zazozon hual godozel gul. ; thagebem zazozon vowurol. ; zazozon thagebem vowurol. ; zazozon zalazun zal hahunom vowurol.
row sentence.hCoordPart.hUnitRule | placement | allowed
  template: [clause] adverb:h|th
  reads: detail:adverb | key unit:adverb
  accept: zodozel hadurom vowurol.
  teach: zodozel hadurom vowurol.
row sentence.hUnitRule.H | placement | allowed
  template: [clause] adverb:h|th
  reads: detail:adverb | key unit:adverb
  prefer: realizer plainWord
  also cites: clause.md#adverbs-h, clause.md#adverbs-h, clause.md#stance-th, tone-marks.md#speech-manner, tone-marks.md#speech-manner, feelings.md#speaker-attitude, feelings.md#speaker-attitude, feelings.md#speaker-attitude, clause.md#stance-th, tone-marks.md#speech-manner, feelings.md#speaker-attitude
  accept: zodozel hadurom vowurol.
  teach: zodozel hadurom vowurol. ; zodozel hevemem vowurol. ; thagebem zazozon vowurol. ; zazozon vowurol hagebem. ; zazozon theguyom vowurol. ; zazozon tholezem vowurol. ; zazozon thewemum vowurol. ; zazozon thonumum vowurol. ; zazozon heguyom vowurol.
-->

An **adverb** says how, when, or where an action happens. Mark it with `/h/`. It describes the action whichever word it's next to, so you can put it anywhere in the sentence.

> `zodozel hadurom vowurol.`
>
> z-dog | h-haste | v-walk
>
> "A dog walks hastily."

Put `hadurom` last, as in `zodozel vowurol hadurom.`, and the sentence means the same. Several adverbs can sit together, as in `hadurom halozum` (*hastily and quietly*). A `/w/` word goes before an adverb as it does before an adjective, so `welazem hadurom` is *very hastily*.

The same root with `/ɡ/` describes the dog, and then the sentence says nothing about how this walk goes:

> `zodozel gadurom vowurol.`
>
> [z-dog | g-haste] | v-walk
>
> "A hasty dog walks."

Use `/h/` when the word says how the action happens. Use `/ɡ/`, right after the noun, when it says what the person or thing is like.

### Stance (`/th/`) {#stance-th}
<!-- Agent summary: stance word = `/th/`: how the speaker stands toward the whole claim (how sure, how known, why it holds, only imagined); place it as freely as `/h/`. `thevemem zodozel vowurol.` = I doubt a dog is walking; without it, `zodozel vowurol.` = a dog walks, stated as so with no stance on it. Same root in `/h/` describes the action instead (`zodozel hevemem vowurol.` = a dog walks doubtfully). `/th/` = what is in a mind; with nothing else marked, the speaker's mind, now, as they speak. -->

An adverb describes the action. A **stance** word describes how you, the speaker, stand toward the whole claim: how sure you are, how you know it, why it holds, or whether it's only imagined. Mark it with `/th/` (`th`{data-form=form.roleLetter.stance} counts as one letter, [phonology](phonology.md#consonants)), and place it as freely as an `/h/` word.

> `thevemem zodozel vowurol.`
>
> th-doubt | z-dog | v-walk
>
> "I doubt a dog is walking."

The claim is still `zodozel vowurol.`, *a dog walks*, and `thevemem` adds your stance on it in the same sentence. With no stance word, the sentence states that claim as so: a dog walks, with no doubt or other stance on it.

As an `/h/` adverb, the same root says how the dog walks:

> `zodozel hevemem vowurol.`
>
> z-dog | h-doubt | v-walk
>
> "A dog walks doubtfully."

With `/th/`, the doubt is yours, and it's about whether the dog walks at all. So where English says *I doubt*, use `/th/`, and where it says *doubtfully*, use `/h/`.

`/th/` marks what is in a mind, and with nothing else marked, that mind is yours, at the moment you speak.

### Which word covers which {#which-covers-which}
<!-- Agent summary: a `/th/` stance word is about the whole claim, as are some words taught later (*always*, *I plan*). With two such words, the earlier covers the later: it is about the later word and the claim together, so swapping them changes the meaning (`thewemum thevemem …` = the doubt worries you; `thevemem thewemum …` = the walking would worry you). A noun introducing someone or something new (*a dog* on first mention) takes part too: `zodozel thevemem vowurol.` = there is a dog that I doubt is walking; so put stance words before such a noun. A name brings nobody new in, so it takes no part (`zazozon thevemem vowurol.` = `thevemem zazozon vowurol.`). With one such word, its place changes nothing. Ordinary `/h/` adverbs never take part. Table: words with their own rule (speech-act word first in its turn; *because* / *if* clause last, said first and pointed back to in order to cover; whose-view word covers the whole clause; join word right after stance words works only on them). Then the seven traits, one line per value: Reach (word < operand, e.g. `welazem` on `gonumul` < span < clause, the stance word < onward, the first-mention noun < sentence < talk); Order (text, the rule above; covers, the whose-view word; free; none, adverbs, names, operand words); Layer (act, remark, ground, claim); Owner (speaker, view); Carry, who uses the word after the period whatever its reach (frame, your later statements until the statement word is written out, as with an evidence word; thread, pointer, address; a goodbye ends all, the written statement word ends only frame, a quote starts empty); Box (part, argument, speech); Doubling (nest, two stance words; free). Holders taught later are named in words. -->

A stance word is about the whole claim, and so are a few other words you'll meet later, such as *always* and *I plan*. When one sentence has two such words, the earlier one **covers** the later one: it's about the later word and the claim together. So swapping the two changes what you say.

Put `thewemum` first, and what worries you is your own doubt. Put `thevemem` first, and you doubt the walking, and the worry is about the walking, if it happens:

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

A noun that brings someone or something new into the talk, such as *a dog* the first time you mention it, takes part in this order too. Put the dog before the stance word, and the dog covers the doubt:

> `zodozel thevemem vowurol.`
>
> z-dog | th-doubt | v-walk
>
> "There is a dog that I doubt is walking."

You say there is a dog, and what you doubt is its walking. In `thevemem zodozel vowurol.` the doubt comes first and covers the dog too: *I doubt a dog is walking*. That's why the examples above put the stance words before the dog.

A name doesn't bring anyone new in, so it takes no part: `zazozon thevemem vowurol.` and `thevemem zazozon vowurol.` say the same.

With one such word in the sentence, its place changes nothing. An ordinary adverb (how, when, or where) never takes part, so it can sit anywhere, before or after a stance word.

A few words keep a rule of their own, which their pages give:

| Word | Its own rule |
|------|--------------|
| A speech-act word, such as the one that makes a question | Comes first in its turn, so it covers the rest |
| A *because* or *if* word | Keeps its clause last, so the words before it cover it. To put it over them, say its clause first and point back to it |
| The *maybe* word right before a *because* or *although* word | Covers only the link between the two things you say, not the things themselves |
| A word that only gives your own feeling, your surprise, whose good the act serves, or the plan or expectation the event goes against | Stays outside what a question asks: the question asks only about the claim |
| A word naming whose view the clause gives | Covers the whole clause, wherever it sits |
| A join word (a word that closes a list, such as *and* or *not*) right after stance words | Works only on those stance words, so it covers nothing else |

These rules come from seven traits a word can have: Reach, Order, Layer, Owner, Carry, Box and Doubling. Each trait has a few values, and each value gives one rule. Many values belong to words you'll meet later, and their pages name the value, so this list is where you look one up.

Reach is what stretch of the talk a word is about. From smallest to largest:

- **word**: the one word it's written on. A tone mark you'll meet later can sit on a single word, and for that word it applies instead of a mark for the whole sentence: the smaller reach is the one that applies to its word.
- **operand**: the word or run it attaches to, not the claim. In `zodozel welazem gonumul vowurol.`, `welazem` is about `gonumul` alone.
- **span**: what its brackets hold, and nothing outside them, as with a quote you'll meet later.
- **clause**: the whole claim, as a stance word is.
- **onward**: from its place up to the period, into later joined clauses too, until a newer word of the same kind ends it. A first-mention noun such as `zodozel` above has it, which is why it covers a stance word after it.
- **sentence**: the whole sentence from its start, as the speech-act word is, and a word that calls someone by name.
- **talk**: past the period, into later sentences, until a newer one of the same kind or a goodbye ends it, as with a topic you set or a word that points back to an earlier sentence.

Order is what happens when two words both reach the clause:

- **text**: the rule above, where the earlier covers the later.
- **covers**: covers its whole clause, wherever it sits, as the whose-view word in the table does.
- **free**: either order says the same, as with a word that calls someone by name.
- **none**: takes no part in the order, as an ordinary adverb, a name, or an operand word such as `welazem`.

Layer is how a word stands to the claim:

- **act**: makes the sentence a statement, a question or another act, and covers the words that are not remarks: the speech-act word.
- **remark**: your own comment on the claim, kept outside what a question asks: the words in the table's third row.
- **ground**: what backs or frames the whole claim, such as how you know it or whose view it gives. In a question it asks about the listener's grounds instead. The whose-view word in the table is one.
- **claim**: part of what's claimed, and so what a question asks about, such as the dog and the walking in `zodozel vowurol.`

Owner is whose the word is:

- **speaker**: yours, even when the clause gives someone else's view: the speech-act word and a word that gives just your own feeling.
- **view**: whoever's view the clause gives. That is yours by default, as `thevemem` is above, and the other person's when a whose-view word names someone.

Carry is who can still use a word in the later sentences of a conversation, whatever its reach:

- **frame**: your later statements, until you write out the statement word (the speech-act word that makes a statement, which you can usually leave out), as with a word that says how you know the claim.
- **thread**: either speaker can take it up, until a newer one, *next* or *by the way* ends it, as with a topic and the answer a question asks for.
- **pointer**: either speaker can point back to it, and a goodbye sentence can still use it, as with a word that points back to an earlier sentence or noun.
- **address**: each speaker has their own, as with who you're talking to, set by a word that calls them.

A goodbye ends all four, a written-out statement word ends *frame* alone, and a quote starts with nothing carried in.

Box is what a group of words set inside a sentence lets in and out:

- **part**: what reaches the clause around it reaches inside too, and its own words stay in, as with a bracketed group or one clause of a join.
- **argument**: it fills a role, such as the object. The outer stance words and the speech-act word stay out, and whose view it is passes in, as with a dependent clause.
- **speech**: a speech act of its own, as a quote or an aside is, so the sentence's words don't cross into it.

Doubling is what two words of the same kind do:

- **nest**: the earlier covers the later, as the two stance words above do.
- **free**: either order says the same, as with two remarks, or two words that call people by name.

### Extra nouns (`/b/`) {#extra-nouns}
<!-- Agent summary: extra noun beyond subject and object = `/b/`; the letter after `b`{data-form=form.roleLetter.extraNoun} sets its job. Plain `b`{data-form=form.roleLetter.extraNoun} = who receives what the verb passes on (who is paid, who is told); the thing given or said stays `/d/` (`zazozon daral varal balazun.` = Azozon pays Alazun money); at most one receiver per verb, usually right after the verb (S – D – V – B). `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = the second person or thing of a relation word (its host) in `/ɡ/`, `/h/` or `/th/`, right after the host: `hewem blazozon` = like Azozon; `/w/` goes before the host (`welazem hewem blazozon`). `/h/` host → the relation describes the action; anywhere an adverb may sit, usually right before the verb (`zodozel hewem blazozon vezuvel.` = `zodozel vezuvel hewem blazozon.` = a dog sleeps like Azozon). A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word not right after its host is not a sentence; plain `b`{data-form=form.roleLetter.extraNoun} may stand next to any word (`hadurom balazun` = still the one paid). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #extra-nouns | rows 5df2bffa08e8 | prose 3f527f5506b9 | confirmed by agent 2026-12-22, prose unchanged
rows: 8 (src/grammar/clause/core.ts)
form hewem = like | job like | set overlay.likeness
row sentence.unit.extraNounCoord | placement | allowed
  template: [clause] extra:(b !bl)+
  reads: structure | key unit:np
  prefer: slot after
  also cites: clause.md#extra-nouns, clause.md#extra-nouns, speech-moves.md#act-word-order, speech-moves.md#act-word-order
  accept: zazozon vezuyol balazun.
  teach: zazozon vezuyol balazun. ; zazozon daral varal balazun. ; zazozon hadurom balazun varal. ; yol varal bazozon.
row sentence.npPackage.B | placement | allowed
  template: [clause] receiver:(b !bl)
  reads: structure | key unit:np
  also cites: clause.md#extra-nouns, clause.md#extra-nouns, clause.md#extra-nouns, no-subject.md#no-subject, proper-names.md#multipart-names, no-subject.md#no-subject, proper-names.md#multipart-names
  accept: zazozon daral varal balazun.
  teach: zazozon daral varal balazun. ; zazozon hadurom balazun varal. ; varal balazun. ; zalon golowon balazun vezuyol.
row sentence.hUnitRule.B | placement | allowed
  template: [word] host:h|th hosted:b
  reads: structure | key slot:hosted
  prefer: realizer plainWord
  also cites: clause.md#extra-nouns, clause.md#extra-nouns
  accept: zodozel vezuvel hewem blazozon.
  teach: zodozel vezuvel hewem blazozon. ; welazem hewem blazozon
row word.bl | partner | allowed
  slot: b
  partner: before g|h|th [required, adjacent]
  reads: structure | key slot:hosted
  predicate: enforceLocks (kept as code)
  also cites: clause.md#extra-nouns, spans.md#pos, spans.md#pos, spans-as-words.md#span-noun, clause.md#extra-nouns, fill-ask-jobs.md#how, spans.md#pos, phonotactics.md#syllabic-l, spans-as-words.md#span-noun, generations.md#kin-generations, fill-ask-jobs.md#how, phonotactics.md#syllabic-l, generations.md#kin-generations
  accept: zodozel vezuvel hewem blazozon.
  teach: zodozel vezuvel hewem blazozon. ; zagayul gorel bl@<Sam>. ; zazozon hewem blodozel bl@<Ann> bal vezuvel. ; yel hewem blar zazozon vowurol. ; zalazun growamol blazozon vowurol.
row overlay.like.adverb | word | allowed
  slot: h root like {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:adverb
  prefer: slot detailsBefore | realizer likenessDetail
  also cites: clause.md#extra-nouns, clause.md#extra-nouns, clause.md#extra-nouns, relations.md#likeness, clause.md#extra-nouns, relations.md#likeness, relations.md#likeness, relations.md#likeness, fill-ask-jobs.md#how, fill-ask-jobs.md#how
  accept: zodozel hewem blazozon vezuvel.
  teach: zodozel hewem blazozon vezuvel. ; welazem hewem blazozon ; zazozon hewem bladozal vowurol. ; zazozon zalazun zal hewem vowurol. ; yel hewem blar zazozon vowurol. ; zazozon vowurol hewem blarl zadozal vazuvol.
row reserved.blAfterRole | word | closed | rejects blNoHost
  slot: b
  predicate: enforceLocks (kept as code)
  decision: D-22
  advice: Put the relation word in `/ɡ/`, `/h/` or `/th/` right before it (`hewem blazozon`), or write the recipient as a plain `/b/` (`balazun`).
  also cites: clause.md#beginner-fix-it, clause.md#role-letters, clause.md#role-letters, clause.md#extra-nouns, clause.md#role-letters, clause.md#role-letters
  reject: zazozon varal blazozon.
row reserved.blNoHost | word | open | rejects blNoHost
  slot: b
  predicate: enforceLocks (kept as code)
  note: It completes the word before it, and that word names no relation.
  advice: The recipient is a plain `/b/` (`balazun`).
  also cites: left-bound-adjectives.md#left-bound-adjectives, scope-islands.md#scope-islands, left-bound-adjectives.md#left-bound-adjectives, scope-islands.md#scope-islands
  accept: zazozon { hogugem zodozel gelazem blazozon } vowurol.
  reject: blazozon zodozel vowurol.
row blListItem | word | open | rejects blListItem
  slot: b !bl
  predicate: enforceLocks (kept as code)
  note: Every item of the hosted slot takes `bl-`.
  advice: Write each item with `bl-` (`hazam blodahal blozedel bal`).
  also cites: locative-relations.md#locative-relations, spans-as-words.md#span-noun, spans-as-words.md#span-noun
  reject: hazam blodahal bozedel bal
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #extra-nouns | rows c949efc46d2a | prose 3f527f5506b9 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/predication/core.ts)
row sentence.gPackage.B | placement | allowed
  template: [clause] host:g label:b
  at: hosted
  reads: structure | key slot:hosted
  also cites: predication.md#identity, social-ties.md#genitive, social-ties.md#genitive, social-ties.md#social-relations, social-ties.md#social-relations, social-ties.md#social-relations, label-reach.md#identity-endings, label-reach.md#identity-endings, label-reach.md#identity-endings, viewpoint.md#viewpoint-vs-landmark, viewpoint.md#viewpoint-vs-landmark, social-ties.md#social-relations, label-reach.md#identity-endings, viewpoint.md#viewpoint-vs-landmark
  accept: zanal gewuhol bledalol.
  teach: zanal gewuhol bledalol. ; zebezel vehohel gabuhol blodozel. ; zalazun gorel blazozon. ; zazozon gorel blebayol. ; zalazun gorem blazozon. ; zazozon gegunum blalazun vowurol. ; zalazun gamayam blazozon. ; zazozon dalazun gegobom blazozon vayebel. ; zalazun gabolem blazozon.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #extra-nouns | rows 68129fdb178e | prose 3f527f5506b9 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/numbers/measures.ts)
row sentence.hUnitRule.G | placement | allowed
  template: [word] host:h|th hosted:b amount:(g family number body(markers ra|ru))
  reads: structure | key slot:hosted
  also cites: measures-and-percent.md#measure-phrases, measures-and-percent.md#measure-phrases
  accept: zazozon danal heham bluberem grazal veham.
  teach: zazozon danal heham bluberem grazal veham.
-->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #extra-nouns | rows 24420b6ceea8 | prose 3f527f5506b9 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/relations/core.ts)
form hewel = like.closed | job likeClosed | set overlay.likeness
row overlay.likeClosed.adverb | word | allowed
  slot: h root likeClosed {overlay.likeness}
  reads: detail:likeness | key overlay:likeness:adverb
  prefer: slot detailsBefore | realizer likenessDetail
  also cites: relations.md#like-nothing-else, relations.md#like-nothing-else, same-role-words.md#same-role-like, same-role-words.md#same-role-like, relations.md#like-nothing-else, relations.md#like-nothing-else, relations.md#like-nothing-else, same-role-words.md#same-role-like, same-role-words.md#same-role-like
  accept: zazozon hewel bladozal vowurol.
  teach: zazozon hewel bladozal vowurol. ; zazozon hewel blahelan vowurol.
-->

Some sentences name a person or thing beyond the subject and direct object: who receives what is given, or whom something is like. Mark that **extra noun** with `/b/`, and the letter after the `b`{data-form=form.roleLetter.extraNoun} says which of the two it is.

A plain `/b/` word is whoever receives what the verb passes on: the person who gets the thing given, or hears what's told. A verb has at most one receiver, and it usually comes right after the verb (Subject – Direct Object – Verb – Extra noun).

> `zazozon vezuyol balazun.`
>
> z-Azozon | v-tell | b-Alazun
>
> "Azozon tells Alazun."

The thing given or said is still the direct object. Here the money is `/d/`, and Alazun, who receives it, is `balazun` with a plain `b`{data-form=form.roleLetter.extraNoun}:

> `zazozon daral varal balazun.`
>
> z-Azozon | d-money | v-pay | b-Alazun
>
> "Azozon pays Alazun money."

Some words name a relation that needs a second person or thing (*like …*: like whom?). Put the relation word in `/ɡ/`, `/h/`, or `/th/`, then put the other noun right after it, with `l`{data-form=form.wordMark.hosted} after the `b`{data-form=form.roleLetter.extraNoun}. The relation word is then the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word's **host**, and the `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word completes the relation. (cue: think of `l`{data-form=form.wordMark.hosted} as *lock*: the word is locked to the host right before it)

> `hewem blazozon`
>
> [h-like | bl-Azozon]
>
> "like Azozon"

A `/w/` word still goes before the host, so the host and its `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word stay side by side.

> `welazem hewem blazozon`
>
> [[w-very | h-like] | bl-Azozon]
>
> "very like Azozon"

`hewem` is an adverb here, so *like Azozon* describes how the dog sleeps. Like any adverb, the pair may go anywhere in the sentence, and the usual place is right before the verb:

> `zodozel hewem blazozon vezuvel.`
>
> z-dog | [h-like | bl-Azozon] | v-sleep
>
> "A dog sleeps like Azozon."

With the pair after the verb, `zodozel vezuvel hewem blazozon.` says the same.

A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word needs its host right before it. Anywhere else, the sentence isn't well formed. A plain `/b/` word is never a host's partner, so the receiver can stand next to any word. To choose between them, ask what the noun does: if it receives something, use plain `b`{data-form=form.roleLetter.extraNoun}, and if it completes the relation word before it, use `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}.

**Compare with:** in <!-- lint: moved -->`zazozon hadurom balazun varal.` (*Azozon hastily pays Alazun*), `balazun` sits right after an `/h/` word and is still the one paid. `hewem blalazun` is *like Alazun*.

### Role letters {#role-letters}
<!-- Agent summary: the eight role letters so far, in three groups. Nouns: `/z/` subject, `/d/` direct object, `/b/` extra noun (plain = receiver; `bl`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = partner of the relation word before it). Action: `/v/` verb. Describers: `/ɡ/` a noun (right after it), `/w/` the next `/ɡ/`, `/h/` or `/th/` word, `/h/` the action (anywhere), `/th/` the speaker's stance on the claim (anywhere). Attach column: head `/z/`, `/d/`, `/v/`; free `/h/`, `/th/`, plain `/b/`; binds left `/ɡ/` (the noun before it), `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} (its host right before it); binds right `/w/` (the next `/ɡ/`, `/h/` or `/th/` word). A binder with no suitable neighbour on its side has no reading (`/ɡ/` ahead of every noun, `/w/` before a noun or verb, `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} with no host). The `l`{data-form=form.wordMark.hosted} in `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} = bound by position; `/z/` `/d/` `/v/` `/h/` `/th/` `/w/` never take it. Hosting rule: a word hosts `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} iff it names a relation of its own and is not a noun: a relation word on `/ɡ/`, `/h/` or `/th/` hosts (`hewem blazozon`); a noun never does; a verb relates its own nouns, so it hosts none (after a verb the one paid is a plain `/b/`). -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #role-letters | rows 1a17a1922945 | prose d9296fda70f8 | confirmed by agent 2026-12-22, prose unchanged
rows: 1 (src/grammar/clause/core.ts)
row reserved.leanL | word | open
  slot: z|d|v|h|th|w
  shape: [word] PoS:z|d|v|w|h|th lean:l rest:…
  note: No job: a noun modifying a noun is mid-word `x`, an event root on `/ɡ/` or in `gl-` is already an act in progress, `/h/` and `/th/` already go anywhere, and `/w/` already sits before its host.
  advice: Join a noun to a noun with mid-word `x`, and write `/h/`, `/th/` and `/w/` words plain.
  also cites: clause.md#role-letters
  reject: zlodozel vowurol.
-->

The role letters you've used so far:

<!-- cheat-sheet: consonants -->
| Ageben | Use | Attach | Cue |
|--------|-----|--------|-----|
| `/z/` | subject (who acts) | head | `z`{data-form=form.roleLetter.subject} ≈ star (who the sentence is about) |
| `/d/` | direct object (who is acted on) | head | `d`{data-form=form.roleLetter.object} ≈ done to (sound of *acted on*) |
| `/b/` | extra noun: recipient of the verb; with `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted}, the piece after a relation word | free; `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} binds left, to its host | `b`{data-form=form.roleLetter.extraNoun} ≈ bolted on (the extra piece) |
| `/v/` | verb (the action) | head | `v`{data-form=form.roleLetter.verb} ≈ *verb* (the English name for the job starts with it) |
| `/ɡ/` | adjective (a property of the noun) | binds left, to the noun before it | `ɡ` ≈ grade (a rating of the noun) |
| `/w/` | extra detail on the next `/ɡ/`, `/h/`, or `/th/` word | binds right, to that word | `w`{data-form=form.roleLetter.nextDescriber} ≈ with (stuck to that host) |
| `/h/` | adverb (how / when / where) | free | `h`{data-form=form.roleLetter.adverb} starts *how* / *when* / *where* |
| `/th/` | stance (how sure, how known, why, as if): what is in a mind | free | `th`{data-form=form.roleLetter.stance} ≈ *think* (your stance on the claim) |

The eight letters fall into three groups. `/z/`, `/d/`, and `/b/` mark nouns, the people and things in the sentence, and `/v/` marks the action. The other four each describe something different: `/ɡ/` a noun, `/w/` the word right after it, `/h/` the action, and `/th/` your stance on the whole claim. When you choose a letter, first ask whether the word names someone, the action, or a description, and then ask what it describes.

The **Attach** column says where a word may sit. The nouns and the verb are *heads*: the words the others attach to. A *free* word can sit anywhere in the clause. A word that *binds left* attaches to a suitable word before it, and one that *binds right* attaches to the word right after it.

The `l`{data-form=form.wordMark.hosted} in `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} marks a word bound by position, to the word right before it. `/z/`, `/d/`, `/v/`, `/h/`, `/th/` and `/w/` never take that `l`{data-form=form.wordMark.hosted}.

A binder with no suitable neighbour on its side has no reading. That one rule is behind each placement that fails on this page: a `/ɡ/` word ahead of every noun ([adjectives](#adjectives-ɡ)), a `/w/` word before a noun or a verb ([extra detail](#adjective-detail-w)), and a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word with no host right before it ([extra nouns](#extra-nouns)).

A word hosts a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word when it names a relation of its own and isn't a noun. A relation word on `/ɡ/`, `/h/`, or `/th/` hosts, as `hewem` does in `hewem blazozon`. A noun never hosts. A verb relates its own nouns, so it names no relation for a `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word to complete: after a verb, the one paid is a plain `/b/`.

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a bank

The word bank has two tables. **New words** are introduced here: **English** is what you produce, and **Ageben** is its citation, or the word with its role letter when that letter is part of the English (*pay* is `varal`, the money root as a verb). Then the **Cue** names the citation's sense (💰 from *money*). **Review** lists words from earlier checkpoints.

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *pay* | `varal` | 💰 from *money* |
| *angry* | `onumul` | 😠 |
| *very* | `welazem` | 🐘 from *elephant*: big, as a degree |
| *haste* | `hadurom` | 💨 from *dash* |
| *doubt* | `thevemem` | 🤔 from *think* |
| *like* | `hewem` | 🪞 from *mirror*: the image is like the model |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *find* | `vumewel` |
| *eraser* | `erewul` |
| *book* | `anal` |
| *bell* | `eboral` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon pays Alazun.*

::: details Show answer
`zazozon varal balazun.`

z-Azozon | v-pay | b-Alazun

**Also correct:** `zazozon balazun varal.`
:::

**2.** *A very angry Alazun finds money.*

::: details Show answer
`zalazun welazem gonumul daral vumewel.`

[z-Alazun | [w-very | g-angry]] | d-money | v-find

**Also correct:** `zalazun welazem gonumul vumewel daral.`
:::

**3.** *Ahelan hastily finds an eraser.*

::: details Show answer
`zahelan hadurom derewul vumewel.`

z-Ahelan | h-haste | d-eraser | v-find

**Also correct:** `zahelan derewul vumewel hadurom.`
:::

**4.** *I doubt that Azozon pays Ahelan.*

::: details Show answer
`zazozon thevemem varal bahelan.`

z-Azozon | th-doubt | v-pay | b-Ahelan

**Also correct:** `zazozon bahelan thevemem varal.`
:::

**5.** *Ahelan finds Azozon.*

::: details Show answer
`zahelan dazozon vumewel.`

z-Ahelan | d-Azozon | v-find

**Also correct:** `zahelan vumewel dazozon.`
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** <!-- lint: moved -->`dalazun zahelan vumewel.`

::: details Show answer
d-Alazun | z-Ahelan | v-find

*Ahelan finds Alazun.*
:::

**2.** `zahelan welazem hadurom varal bazozon.`

::: details Show answer
z-Ahelan | [w-very | h-haste] | v-pay | b-Azozon

*Ahelan pays Azozon very hastily.*
:::

**3.** `zalazun deboral hewem blazozon vumewel.`

::: details Show answer
z-Alazun | d-bell | [h-like | bl-Azozon] | v-find

*Alazun finds a bell, like Azozon.*
:::

**4.** `zahelan thevemem danal vumewel.`

::: details Show answer
z-Ahelan | th-doubt | d-book | v-find

*I doubt that Ahelan finds a book.*
:::

**5.** `zalazun gonumul varal bazozon.`

::: details Show answer
[z-Alazun | g-angry] | v-pay | b-Azozon

*An angry Alazun pays Azozon.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon finds Alazun.* `zazozon dalazun vumewel.` or `zalazun dazozon vumewel.`

::: details Show answer
`zazozon dalazun vumewel.`

z-Azozon | d-Alazun | v-find

The finder takes `/z/` and the one found takes `/d/`; the other form has Alazun finding Azozon.
:::

**2.** *Alazun pays Azozon hastily.* `zalazun hadurom blazozon varal.` or <!-- lint: moved -->`zalazun hadurom bazozon varal.`

::: details Show answer
<!-- lint: moved -->`zalazun hadurom bazozon varal.`

z-Alazun | h-haste | b-Azozon | v-pay

The person paid takes plain `/b/`. `blazozon` would lock Azozon to `hadurom` as the partner of a relation, and *haste* has none.
:::

#### Fix it {#beginner-fix-it}

**1.** *An angry Ahelan pays Alazun.* <!-- lint: error -->`zahelan gonumul varal blalazun.`

::: details Show answer
`zahelan gonumul varal balazun.`

[z-Ahelan | g-angry] | v-pay | b-Alazun

A `bl-`{data-form=form.roleLetter.extraNoun+form.wordMark.hosted} word completes the `/ɡ/`, `/h/`, or `/th/` word right before it. After the verb there is no host, so the one paid takes plain `/b/`.
:::
