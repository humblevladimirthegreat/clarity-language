---
band: beginner
checkpoint:
  path: 36
  status: exists
  setting: a workshop
  introduces: >-
    Ability **`xa`{data-form=form.wordMark.compoundSeam+form.vowelSeries.open}/`xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front}/`xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back}/`xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close}** on a verb or adjective; hostless **`oda`**; role + ability
  notes: Recycle = all earlier Beginner. Not DECISION / try / want
movedFrom:
  - from: /clause.html#intention-adverbs
    to: intention-adverbs
---

<!-- read-by (generated: npm run page-readers -- --write; do not edit)
Page shape read by code:
- cheat-sheet markers (1): each marker names a sheet id and sits right before a table whose forms are on that sheet (scripts/lint-cheat-sheets.ts)
- checkpoint front matter (1): the page's checkpoint allowlist row: status, and path, setting, introduces and notes where it has them (scripts/lib/peel-band.ts, src/lint/allowlist.ts)
- movedFrom entries (1): each retired page or fragment that redirects here, as from, with to for the fragment it lands on (src/lint/moved-from.ts)
Sections named by data:
- #can-and-cant: 3 grammar row cites (src/grammar/)
- #ability: 2 construction homes, 1 rejection, 2 interpreter classes, 2 frame keys, 21 grammar row cites (src/grammar/)
- #can-xa: 20 grammar row cites (src/grammar/)
- #can-be-role-ability: 1 construction home, 24 grammar row cites (src/grammar/)
- #can-t-xe-xo-xu: 14 grammar row cites (src/grammar/)
- #ability-fallback: 1 construction home, 2 rejections, 3 overlay rows, 2 interpreter classes, 2 frame keys, 46 grammar row cites (src/grammar/)
- #intention-adverbs: 6 grammar row cites (src/grammar/)
- #beginner-ageben-to-english: 1 grammar row cite (src/grammar/)
- #beginner-pick-one: 1 grammar row cite (src/grammar/)
- #beginner-fix-it: 1 grammar row cite (src/grammar/)
Inbound links: npm run page-refs -- can-and-cant.md
-->

# Can and can't {#can-and-cant}

Ageben puts English *can* and *can't* inside the verb or adjective: after the root you write `x`{data-form=form.wordMark.compoundSeam} and a vowel, and the vowel also says whether a *can't* is for now, not yet, or never. When no single root names the activity, the special word `oda` takes the same `x`{data-form=form.wordMark.compoundSeam} and vowel instead. Used for the whole clause, that word is an intention adverb, a word about the whole claim, so it can sit anywhere in the sentence.

### Ability and incapability {#ability}
<a id="incapability"></a>
<!-- Agent summary: can / can't goes inside the verb or adjective: root + `x`{data-form=form.wordMark.compoundSeam} + ability vowel + the word's usual ending (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} concrete, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} name, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume; the ending does not change the kind of can). `/v/` for an action, `/ɡ/` for a quality; no separate word for can. Only a verb or adjective takes it (not a noun, a name or an `/h/` word, apart from the special word for *can* with no single verb). Vowels: `xa`{data-form=form.wordMark.compoundSeam+form.vowelSeries.open} can; *can't* = the settled-to-passing scale on the vowel (knowing.md#settled-to-passing), in the order of `huvul` / `huvum` / `huvur`: `xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close} can never / impossible (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} end); `xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front} can't yet (the middle, the one to pick when unsure how lasting, knowing.md#when-unsure); `xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back} can't just for now, usually can (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} end). Contrast: `zazozon vozuyexal.` (can sing) vs `zazozon vozuyel.` (sings, which also answers *can he?* with yes); `zalazun vozuyexol.` (can't right now) vs `zalazun vozuyexel.` (can't yet) vs `zalazun vozuyexul.` (can never). *So can I*: resume the verb and keep `x`{data-form=form.wordMark.compoundSeam} + vowel: `zazozon vowuroxal. zalazun vowuroxar.`; a plain resume drops the can. Denied, `zazozon vozuyexal vul.` = isn't able to sing, not saying which can't: no clash with a stated act (`zazozon vozuyel.`), as with `xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back} and `xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front}; `xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close} clashes with the act. *Can be* a role: role compound on `/ɡ/` + `x`{data-form=form.wordMark.compoundSeam} + vowel + ending (`zalazun gwuzaruyoxam.`), `/ɡ/` only; reach `u`{data-form=form.vowelSeries.close} this once, `o`{data-form=form.vowelSeries.back} as a practice; `veduyoxal` can teach (the act) vs `gwozeduyoxal` can be a teacher (the role). Not a sake word: sake root + `th`{data-form=form.wordMark.reachSeam} + vowel (`tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} met, `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} unmet) vs verb or adjective root + `x`{data-form=form.wordMark.compoundSeam} + vowel. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #ability | rows 2d9e727f6f8a | prose 39cc2d85cd59 | confirmed by agent 2026-12-25, prose unchanged
rows: 5 (src/grammar/intention/ability.ts)
form ability / role | set parser.WORD_XFAMILY_CONSTRUCTIONS
form ability | set parser.WORD_READING_CONSTRUCTIONS
family ability | seat body | order text | forms lexReading:ability/clause, xFamily:ability/word, overlay:ability:adverb/clause, overlay:ability:nextDescriber/adjective
  in a short reply: carried
  boundary: outerFrames
row word.xFamily.ability | word | allowed
  slot: root ability {parser.WORD_XFAMILY_CONSTRUCTIONS}
  reads: frame:ability | family ability | reach word | key xFamily:ability
  prefer: realizer verbWord
  also cites: can-and-cant.md#can-t-xe-xo-xu, can-and-cant.md#can-xa
  accept: zazozon vozuyexal.
  teach: zazozon vozuyexal. ; zazozon gozuyexal. ; zalazun vozuyexol. ; zalazun vozuyexel. ; zalazun vozuyexul. ; zazozon vowuroxal. zalazun vowuroxar. ; zalazun vozuyexam. ; zazozon vozuyexal vul.
row word.reading.ability | word | allowed
  slot: root ability {parser.WORD_READING_CONSTRUCTIONS}
  reads: frame:ability | family ability | reach clause | key lexReading:ability
  also cites: can-and-cant.md#ability-fallback
  accept: zazozon hodaxol.
  teach: zazozon hodaxol. ; zazozon vozuyexol. ; zazozon dogozel wodaxam guzemel vayebel. ; zazozon vozuyexal.
row role.ability | word | allowed
  slot: g root role {parser.WORD_XFAMILY_CONSTRUCTIONS}
  reads: frame:ability | family ability | reach word | key xFamily:ability
  also cites: can-and-cant.md#can-be-role-ability
  accept: zalazun gwuzaruyoxam.
  teach: zalazun gwuzaruyoxam. ; zazozon gwozeduyoxul.
  reject: zazozon zwozeduyoxul vowurol.
row reserved.abilitySlot | word | open | rejects abilitySlot
  slot: z|d|b|h|w|th|x|y
  note: *Can* belongs to an act or a quality, and a noun, a name, a pronoun, an adverb, a degree, a stance, a topic or a call is none of those.
  advice: Put *can* in the verb or adjective (`vozuyexal`), or use `hodaxal` on `/h/` or `wodaxam` on `/w/` when no single root names it.
  accept: zazozon vozuyexal.
  reject: zodozexal vowurol.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*[Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

English *can* and *can't* usually sit in front of the verb (*can sing*, *can't sing*). In Ageben the meaning goes inside the verb or adjective itself: after the root, write **`x`{data-form=form.wordMark.compoundSeam}**, then a vowel for *can* or for which kind of *can't*, then the same [ending](word-endings.md) the word would have without it. That vowel is the **ability vowel**. It says whether someone can, or whether they can't just for now, not yet, or never, which English *can't* leaves unsaid.

#### Can (`xa`{data-form=form.wordMark.compoundSeam+form.vowelSeries.open})
<a id="can"></a>
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #can-xa | rows 8fcffcbd2ebc | prose 8dc409ed2977 | confirmed by agent 2026-12-24, prose unchanged
rows: 1 (src/grammar/intention/ability.ts)
row abilitySlot | word | allowed | rejects abilitySlot
  slot: v|g
  also cites: conversation-length.md#conversation-length, can-and-cant.md#ability
  accept: zazozon vozuyexal.
  teach: zazozon vozuyexal. ; zazozon gozuyexal. ; yalazuxon.
  reject: zodozexal vowurol.
-->

To say someone can do something (*can sing*) or can have a quality, keep the verb or adjective and add `x`{data-form=form.wordMark.compoundSeam} and `a`{data-form=form.vowelSeries.open} after the root, before the usual ending. The first letter stays `/v/` for an action or `/ɡ/` for a quality, and no separate word for *can* is needed. (cue: `a`{data-form=form.vowelSeries.open} ≈ full can-do)

> `zazozon vozuyexal.`
>
> z-Azozon | v-sing-able
>
> "Azozon can sing."

The pieces of `vozuyexal` are `v`{data-form=form.roleLetter.verb}, the root `ozuye` (*sing*), `x`{data-form=form.wordMark.compoundSeam}, `a`{data-form=form.vowelSeries.open}, and the ending `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}. Take `x`{data-form=form.wordMark.compoundSeam} and `a`{data-form=form.vowelSeries.open} out, and the sentence reports the singing:

> `zazozon vozuyel.`
>
> z-Azozon | v-sing
>
> "Azozon sings."

If Azozon sings, he can sing, so that sentence also answers *Can Azozon sing?* with *yes*.

As a quality, the same word goes on `/ɡ/`: `zazozon gozuyexal` (*Azozon is able to sing*). Only a verb or an adjective takes the ability vowel; a noun, a name, or an `/h/` word does not, apart from the special word in *When there is no single verb*.

The ending (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete} concrete, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} abstract, `-n`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.named} name, `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} resume) doesn't change what kind of *can* you mean:

> `zalazun vozuyexam.`
>
> z-Alazun | v-expression-able
>
> "Alazun can express themself."

For English *so can I* / *can too*, [resume](pronouns.md#resume-r) the verb, which means pointing back to it with `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} in place of its ending, and keep the `x`{data-form=form.wordMark.compoundSeam} and vowel: the whole stem, then `x`{data-form=form.wordMark.compoundSeam}, the vowel, and `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. A plain resume (`vowuror`) would drop the *can*.

> `zazozon vowuroxal. zalazun vowuroxar.`
>
> z-Azozon | v-walk-able . z-Alazun | v-←walk-able
>
> "Azozon can walk, and so can Alazun."

#### Can be (role + ability)
<a id="role-ability"></a>
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #can-be-role-ability | rows 6dc06aeb9913 | prose 662fb29103a6 | confirmed by agent 2026-12-30, prose unchanged
rows: 1 (src/grammar/roles/core.ts)
row reserved.roleAbilitySlot | word | open
  shape: [word] PoS:z|d|b|h hosted:l? w:w reach:a|e|o|u|ao|ae|oe|ua|ue|uo part:z|d|b|g|w|h|th|x|y ROOT:root ((x:x ROOT:root))* seam:x ability:a|e|o|u ending:l|m|n|r|rl|rm|rn plural:x?
  note: `x` and a vowel after the root say *can* or *can't*, and a role word takes them only on `/ɡ/` (`zazozon gwozeduyoxul.` *Azozon can never be a teacher*).
  advice: End the root in one ending (`zwozeduyol` for `zwozeduyoxul`), or put the word on `/ɡ/`.
  accept: zazozon gwozeduyoxul.
  reject: zwozeduyoxul vowurol.
-->

*Can teach* is about doing the act, and *can be a teacher* is about being fit for the role. For the second (*can be the author*, *can be a teacher*), put the ability vowel on a [role compound](roles.md#role-compounds), the one word that names a participant from an event: write the role compound, then `x`{data-form=form.wordMark.compoundSeam} and the ability vowel, then the ending. This works only on `/ɡ/`, the same first letter that says *is a teacher* ([classification](predication.md#classification)). The role compound keeps its [reach](roles.md#one-time-or-a-practice) at the front, so reach and ability combine: `u`{data-form=form.vowelSeries.close} is the role this once (*can be the author* of this), `o`{data-form=form.vowelSeries.back} the role as a practice (*can be a teacher*).

> `zalazun gwuzaruyoxam.`
>
> z-Alazun | g-episode-agent-authorship-able
>
> "Alazun can be the author."

> `zazozon gwozeduyoxul.`
>
> z-Azozon | g-role-agent-teach-unable-irreversible
>
> "Azozon can never be a teacher."

**Compare with:** `veduyoxal` is *can teach* (the act). `gwozeduyoxal` is *can be a teacher, as a practice* (fit for the role).

#### Can't (`xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front} / `xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back} / `xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close})
<a id="ability-changeability"></a>
<a id="ability-stance"></a>
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #can-t-xe-xo-xu | rows 0faabea194ff | prose ff45d8720e95 | confirmed by agent 2026-12-19, prose unchanged
rows: 1 (src/grammar/intention/ability.ts)
row reserved.abilityStackedVowel | word | open
  shape: [word] PoS:v|g|h ((w:w reach:a|e|o|u|ao|ae|oe|ua|ue|uo part:z|d|b|g|w|h|th|x|y))? ROOT:root ((x:x ROOT:root))* ability:x vowel:a|e|o|u{2,2} ending:l|m|n|r|rl|rm|rn plural:x?
  note: Two vowels after ability `x` are not guessable (*can again*? *it depends*?): *it depends* is MAY or a sentence, and *can again* is `xa` plus a sentence.
  advice: Write one ability vowel after `x`, and say *again* or *it depends* in a sentence of its own.
  accept: zazozon vozuyexal.
  reject: zazozon vozuyexual.
-->

For *can't*, the vowel after `x`{data-form=form.wordMark.compoundSeam} says which kind, and the three kinds are the [settled-to-passing scale](knowing.md#settled-to-passing) on the vowel, in the same order as [*never again*, *no longer* and *paused*](already-still-yet.md#stage-of-change) (`huvul`, `huvum`, `huvur`): `u`{data-form=form.vowelSeries.close} is the settled end, *never*; `e`{data-form=form.vowelSeries.front} is the middle, *not yet*; and `o`{data-form=form.vowelSeries.back} is the passing end, *just for now*. The ending stays the word's usual one. [When you're not sure](knowing.md#when-unsure) how lasting it is, pick `e`{data-form=form.vowelSeries.front}, the middle. (cue: `u`{data-form=form.vowelSeries.close} ≈ never, `e`{data-form=form.vowelSeries.front} ≈ not yet, `o`{data-form=form.vowelSeries.back} ≈ a dip)

> `zalazun vozuyexol.`
>
> z-Alazun | v-sing-unable-temporary
>
> "Alazun can't sing right now."

<!-- cheat-sheet: knowing-intending -->
| Word | Graded on | `xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close} settled (`-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}) | `xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front} middle (`-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract}) | `xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back} passing (`-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}) |
|------|-----------|---------------------|--------------------|---------------------|
| *can't* | how lasting the inability is | **`xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close}** *can never* / *impossible* | **`xe`{data-form=form.wordMark.compoundSeam+form.vowelSeries.front}** *can't yet* | **`xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back}** *can't right now*: they usually can |

Plain *can* is `xa`{data-form=form.wordMark.compoundSeam+form.vowelSeries.open}, which is not on the scale.

That example has `o`{data-form=form.vowelSeries.back}. Put `e`{data-form=form.vowelSeries.front} or `u`{data-form=form.vowelSeries.close} in its place, and the sentence says *not yet* or *never*:

> `zalazun vozuyexel.`
>
> z-Alazun | v-sing-unable-modifiable
>
> "Alazun can't sing yet."

> `zalazun vozuyexul.`
>
> z-Alazun | v-sing-unable-irreversible
>
> "Alazun can never sing."

Two more, with other people and another verb:

> `zahelan vozuyexel.`
>
> z-Ahelan | v-sing-unable-modifiable
>
> "Ahelan can't sing yet."

> `zazozon veruvoxul.`
>
> z-Azozon | v-run-unable-irreversible
>
> "Azozon can never run."

To say that someone isn't able to do something without saying which *can't* it is, put [*not*](joins.md#negation-u) after the word with *can* in it:

> `zazozon vozuyexal vul.`
>
> z-Azozon | [v-sing-able | v-not]
>
> "Azozon isn't able to sing."

The *not* denies being able, so the sentence says no more than the weakest *can't*: it may be just for now. It doesn't clash with *Azozon sings*, and neither do *can't right now* and *can't yet*. *Can never* does clash with it.

**Compare with:** a [sake](sakes.md) word puts `th`{data-form=form.wordMark.reachSeam} and a vowel after a sake root: `tha`{data-form=form.wordMark.reachSeam+form.vowelSeries.open} / `thu`{data-form=form.wordMark.reachSeam+form.vowelSeries.close} is met / unmet (`thuwathum` *competence unmet*). `x`{data-form=form.wordMark.compoundSeam} and a vowel after a verb or adjective root is *can* / *can't*.

### When there is no single verb (`oda`) {#ability-fallback}
<!-- Agent summary: no single root to carry the can / can't (the activity takes more than one root, a bare can't, or the can covers the whole sentence) → special word `oda` (ABIL) + `x`{data-form=form.wordMark.compoundSeam} + ability vowel + ending, as on a verb: on `/h/` when it is about the whole clause (`zazozon hodaxol.` = Azozon can't right now; a multi-root activity and a whole-sentence can't are the same construction, `hodaxol` over the clause: `zazozon hodaxol dodozel vowurol.` = Azozon can't walk the dog right now), or on `/w/` immediately before the adjective it grades (`zazozon dogozel wodaxam guzemel vayebel.` = sees a cat that can be sleepy; without it, `zazozon dogozel guzemel vayebel.` = sees a sleepy cat); or on `/v/` in the verb's place, the same as `/h/` (`zazozon vodaxol.` = `zazozon hodaxol.`). Goes only under `/h/`, `/w/` or `/v/`. Ends only in `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}. With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume} it resumes an earlier `oda` word, as `vowuroxar` resumes a verb: the same activity, still not named (`zazozon vodaxol. zalazun vodaxor.` = Azozon can't right now, and neither can Alazun). Contrast: `zazozon vozuyexol.` names the activity (can't sing right now); `hodaxol` names none. One root is enough → the verb itself. Nothing goes in `/b/` right after the word on `/h/`: a noun or a name there (*five dogs*, *Alazun*) = not a sentence. -->
<!-- grammar-rows (generated: npm run grammar-rows -- --render --write; do not edit)
stamp: #ability-fallback | rows a764e9e1fd66 | prose 02172bfd7be3 | confirmed by agent 2026-12-25, prose unchanged
rows: 8 (src/grammar/intention/ability.ts)
form hodam / wodam / vodam = ABIL | job ability | set overlay.ability
row overlay.ability.adverb | word | allowed
  slot: h root ability {overlay.ability}
  its /b/: none
  reads: frame:ability | family ability | reach clause | key overlay:ability:adverb
  solve: fn abilityOf | [term] holds(able(V, T)) :- on(Id). % trace Id [program] holds(able(open, T)) :- holds(T), abl(T). % trace able [fuller] holds(able(open, T)) :- holds(Q), abl(T), fits(T, Q). % trace able [program] clash(able(close, T)) :- holds(able(open, T)), holds(able(close, T)). [program] clash(able(close, T)) :- holds(able(back, T)), holds(able(close, T)). [program] clash(able(close, T)) :- holds(able(front, T)), holds(able(close, T)). [program] clash(able(front, T)) :- holds(able(open, T)), holds(able(front, T)), fired(R, able(open, T)), R != able. [quality] holds(able(open, A)) :- holds(Q), asact(Q, A). % trace able [unable] unable(T) :- on(Id). [denied] unable(T) :- unable(Q), fits(Q, T). [denied] clash(able(close, T)) :- holds(T), unable(T), holds(able(close, T)). [deniedFuller] clash(able(close, T)) :- holds(Q), fits(T, Q), unable(T), holds(able(close, T)). [deniedQuality] clash(able(close, A)) :- holds(Q), asact(Q, A), unable(A), holds(able(close, A)).
  also cites: can-and-cant.md#ability
  exception to: abilitySlot
  accept: zazozon hodaxol.
  teach: zazozon hodaxol. ; zazozon hodaxol dodozel vowurol.
row overlay.ability.nextDescriber | word | allowed
  slot: w root ability {overlay.ability}
  reads: frame:ability | family ability | reach adjective | key overlay:ability:nextDescriber
  accept: zazozon dogozel wodaxam guzemel vayebel.
  teach: zazozon dogozel wodaxam guzemel vayebel.
row overlay.ability.verb | word | allowed
  slot: v root ability {overlay.ability}
  reads: frame:ability | family ability | reach clause | key overlay:ability:adverb
  accept: zazozon vodaxol.
  teach: zazozon vodaxol. ; zazozon vodaxol. zalazun vodaxor.
row odaSlot | word | allowed | rejects odaSlot
  slot: h|w|v
  accept: zazozon hodaxol.
  teach: zazozon hodaxol. ; zazozon dogozel wodaxam guzemel vayebel. ; zazozon vodaxol.
  reject: zodaxol vowurol.
row odaEnding | word | allowed | rejects odaEnding
  slot: -n|ln|rl|rm|rn|rth
  accept: zazozon hodaxal.
  teach: zazozon vodaxol. zalazun vodaxor.
  reject: zazozon hodaxan.
row token.clauseAdverb | word | allowed
  slot: h
  reads: frame:ability | family ability | reach clause | key overlay:ability:adverb
  prefer: slot late
  also cites: can-and-cant.md#intention-adverbs
  accept: zazozon hodaxol.
  teach: zazozon hodaxol. ; hodaxol zazozon.
row reserved.odaSlot | word | open | rejects odaSlot
  slot: z|d|b|g|th|x|y
  note: `oda` stands in for a verb that is missing, and a noun, a name, a quality or a stance that *can* has no reading yet.
  advice: Use `hodaxal` over the whole clause, `vodaxal` in the verb's place, or `wodaxam` right before an adjective.
  accept: zazozon hodaxol.
  reject: zodaxol vowurol.
row reserved.odaEnding | word | open | rejects odaEnding
  slot: -n|ln|rl|rm|rn|rth
  note: `oda` names no activity: `-n` would make it the name of one and a stand-in ending (`-rl`, `-rm`, `-rn`) a stand-in for one, and neither has a reading yet.
  advice: End `oda` in `-l`, `-m` or `-r` (`hodaxal`), or name the activity with its own verb.
  accept: zazozon hodaxal.
  reject: zazozon hodaxan.
-->
<!-- trait-badge (generated: npm run grammar-rows -- --render --write; do not edit) -->
*[Part of the claim](clause.md#which-covers-which)*
<!-- /trait-badge -->

Sometimes English *can* / *can't* is not about one named verb or quality: the activity takes more than one root, you want a bare *can't*, or the *can* covers the whole sentence. With no single root to put `x`{data-form=form.wordMark.compoundSeam} into, write the special word **`oda`** with the same `x`{data-form=form.wordMark.compoundSeam}, vowel, and ending as a verb: on `/h/` when it is about the whole clause, or on `/w/` immediately before the adjective it grades. That lets you say *can* / *can't* without naming the activity in that word. (cue: same root as `odal` *bowl*: it holds what you can do)

> `zazozon hodaxol.`
>
> z-Azozon | h-ABIL-unable-temporary
>
> "Azozon can't right now."

The other two uses are the same construction, not new ones. Put the rest of the clause around `hodaxol`, and the *can't* covers the whole sentence, so an activity that takes more than one root (*walk the dog*) is said this way too:

> `zazozon hodaxol dodozel vowurol.`
>
> z-Azozon | h-ABIL-unable-temporary | d-dog | v-walk
>
> "Azozon can't walk the dog right now."

Prefer the verb itself whenever one root is enough, with the same `x`{data-form=form.wordMark.compoundSeam} and `o`{data-form=form.vowelSeries.back} inside it:

> `zazozon vozuyexol.`
>
> z-Azozon | v-sing-unable-temporary
>
> "Azozon can't sing right now."

Here is the `/w/` form. Like a [mood word on `/w/`](/already-still-yet#stage-of-change), `wodaxam` immediately before `guzemel` (*sleepy*) covers only that adjective:

> `zazozon dogozel wodaxam guzemel vayebel.`
>
> z-Azozon | [d-cat | [w-ABIL-able.abstract | g-sleepy]] | v-see
>
> "Azozon sees a cat that can be sleepy."

Without `wodaxam`, the same sentence, `zazozon dogozel guzemel vayebel.`, is *Azozon sees a sleepy cat*.

On `/v/`, in the verb's place, `oda` says the same as on `/h/`:

> `zazozon vodaxol.`
>
> z-Azozon | v-ABIL-unable-temporary
>
> "Azozon can't right now."

The special word takes only these three letters, `/h/`, `/w/` and `/v/`.

Nothing goes in `/b/` right after the special word on `/h/`, so a noun or a name there, such as *five dogs* or *Alazun*, isn't a sentence.

Its ending is `-l`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.concrete}, `-m`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.abstract} or `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, and works as a verb's does. With `-r`{data-form=parser.WORD_ENDING_CONSTRUCTIONS.resume}, the special word [resumes](pronouns.md#resume-r) an earlier one, as `vowuroxar` resumes a verb: it is the same activity, still not named.

> `zazozon vodaxol. zalazun vodaxor.`
>
> z-Azozon | v-ABIL-unable-temporary . z-Alazun | v-←ABIL-unable-temporary
>
> "Azozon can't right now, and neither can Alazun."

### Intention adverbs {#intention-adverbs}
<!-- Agent summary: intention adverb = an `/h/` word about the whole claim, as a stance is; an ordinary adverb tells how, when or where the action happens (`zazozon hadurom vowurol.` = Azozon walks hastily). `hodaxol` is an intention adverb: Azozon can't, no verb named. It may sit anywhere in the sentence: alone, its place changes nothing (`hodaxol zazozon.` = `zazozon hodaxol.`); next to another word about the whole claim, the earlier of the two covers the later. -->

An ordinary adverb tells how, when, or where the action happens: in `zazozon hadurom vowurol.` (*Azozon walks hastily*), `hadurom` is about the walking. Some `/h/` words are about the whole claim instead, as a [stance](clause.md#stance-th) is, and these are called **intention adverbs**. `hodaxol` in the section above is one: it says Azozon can't, without naming any verb. You may put an intention adverb anywhere in the sentence, and here it comes first:

> `hodaxol zazozon.`
>
> h-ABIL-unable-temporary | z-Azozon
>
> "Azozon can't right now."

This says the same as `zazozon hodaxol.` in the section above: alone, an intention adverb means the same wherever it sits. Next to another word about the whole claim, the earlier of the two covers the later ([which word covers which](clause.md#which-covers-which)).

### Practice {#beginner-practice}

Short drills for Beginner. Try each item before opening **Show answer**.

**Setting:** a workshop

**New words:**

| English | Ageben | Cue |
|---------|--------|-----|
| *clipboard* | `ugowal` | 📋 |
| *capacity* | `odam` | 🥣 from *bowl*; as **`hodaxol`**, a bare *can't* |

**Review:**

| English | Ageben |
|---------|--------|
| *Azozon* | `azozon` |
| *Alazun* | `alazun` |
| *Ahelan* | `ahelan` |
| *write* | `varuyol` |
| *sit* | `vehohel` |
| *run* | `veruvol` |
| *basket* | `abowal` |
| *open* | `vohel` |

#### English → Ageben {#beginner-english-to-ageben}

**1.** *Azozon can write on the clipboard.*

::: details Show answer
`zazozon varuyoxal ael blugowal.`

z-Azozon | v-write-able | [on | bl-clipboard]
:::

**2.** *Alazun can't write yet.*

::: details Show answer
`zalazun varuyoxel.`

z-Alazun | v-write-unable-modifiable
:::

**3.** *Ahelan can't sit right now.* (Ahelan usually can)

::: details Show answer
`zahelan vehohexol.`

z-Ahelan | v-sit-unable-temporary
:::

**4.** *Alazun can't open the basket right now.*

::: details Show answer
`zalazun hodaxol dabowal vohel.`

z-Alazun | h-ABIL-unable-temporary | d-basket | v-open

The activity takes two roots, so **`hodaxol`** carries the *can't* over the whole clause.
:::

#### Ageben → English {#beginner-ageben-to-english}

**1.** `zalazun gwuzaruyoxam.`

::: details Show answer
z-Alazun | g-episode-agent-authorship-able

*Alazun can be the author.*
:::

**2.** `zazozon hodaxol.`

::: details Show answer
z-Azozon | h-ABIL-unable-temporary

*Azozon can't right now.*
:::

**3.** `zahelan veruvoxul.`

::: details Show answer
z-Ahelan | v-run-unable-irreversible

*Ahelan can never run.*
:::

**4.** `zahelan hodaxel dabowal vohel.`

::: details Show answer
z-Ahelan | h-ABIL-unable-modifiable | d-basket | v-open

*Ahelan can't open the basket yet.*
:::

#### Pick one {#beginner-pick-one}

**1.** *Azozon can't sit right now.* (Azozon usually can) `zazozon vehohexol.` or `zazozon vehohexul.`

::: details Show answer
`zazozon vehohexol.`

z-Azozon | v-sit-unable-temporary

**`xo`{data-form=form.wordMark.compoundSeam+form.vowelSeries.back}** is *can't, just for now*; **`xu`{data-form=form.wordMark.compoundSeam+form.vowelSeries.close}** is *can never*.
:::

#### Fix it {#beginner-fix-it}

**1.** *Ahelan can write.* <!-- lint: error -->`zahelan hodaxal varuyol.`

::: details Show answer
`zahelan varuyoxal.`

z-Ahelan | v-write-able

With one named verb, say *can* inside it with **`x`{data-form=form.wordMark.compoundSeam}** and **`a`{data-form=form.vowelSeries.open}**; **`hodaxal`** is for a *can* with no single verb.
:::

