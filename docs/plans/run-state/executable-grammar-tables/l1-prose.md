# L1: prose absolutes and cite noise (P5d)

Run at a26aa0df, before D1 and D2 land their rulings: the discourse-hooks.md and holder.md findings are against the rows and pages as they stood before the rulings.

## Totals

- **Prose check** (`npm run grammar-rows -- --prose join-relations.md discourse-hooks.md holder.md numeric-derivation.md`; the four pages with the most rows by their cites): 42 sentences with an absolute in a cited section. 9 rest on a row (a witness or a rejection row quotes them), 0 are quoted only by a row that runs nothing, 33 are quoted by no row. Of the 33: 2 real disagreements, 6 missing rows (one of them maybe), 25 noise.
- **Cite noise** (`tmp/scratch/cite-noise.ts`, not committed): 103 quoted cites, each tested against its section at each of its page's last 30 revisions (`git log --follow -n 30`): 2927 page revisions tested in all. At 1009 of them the quote fails, but almost all of those come before the text was written. Counted the other way, an edit that turned the page into today's quote would have broken a cite written against the text before it: 49 such breaks, made by 14 distinct revisions: 31 reword, 13 move (an anchor split off, a page restructured), 5 respelling. 19 more arrivals were new text, not noise. Of the 49 breaks, 14 come from one restructure (8d1e17b6, the agent-summary pass on 2026-12-02) and 8 from one rewrite of numeric prefixes (782d485e). Two of the rewords are the language rename (2b4f4f1c), which a respelling retie would carry. By page: numeric-derivation 23 breaks on 29 cites, discourse-hooks 13 on 20, holder 12 on 14, join-relations 1 on 8; solver.md (23 cites), unassigned-reserved.md (7), permission-consent.md and same-role-words.md had none.
- So the cite check fails about once per restructuring commit on a page with many quotes, and seldom between them. A reword pass breaks many quotes at once.

## Prose findings

Verdicts: **backed** (a rejection row, a closed exception or a witness quotes the sentence), **disagreement** (the engine accepts what the sentence rules out), **missing row** (a rule the sentence states that no row runs), **noise** (*no* or *only* in a description, advice, or a reading claim with no executable rule).

| Page:line | Section | Words | Sentence (short) | Verdict |
| --- | --- | --- | --- | --- |
| join-relations.md:125 | join-relations | no, only | standalone `/b/` join … as the only `/b/` word | noise (advice: how to say *something* / *nothing*) |
| join-relations.md:201 | join-relations | only | after `hewem` the `bl-` word only names what the act is compared to | noise (reading claim) |
| discourse-hooks.md:215 | stacked-discourse | no | at the front, with no `/b/` after it, `aol` does this job | backed (hook.* witnesses) |
| discourse-hooks.md:239 | stacked-discourse | no | No other two-vowel hook opens a sentence | backed (hookDiscourseStack, rejection + witness) |
| holder.md:65 | naming-a-holder | only, never | the only way to name a holder | noise (design remark) |
| holder.md:91 | naming-a-holder | only | `-r` when you could only gesture at it | noise (reading) |
| holder.md:105 | naming-a-holder | never | `-n` is never a seam | missing row (maybe): `zalazun theyonazozon vudurul.` parses (`parseWithTables`); `--check-lexicon` reads it as an unlisted compound `eyo+n+azozo`, not a holder, so the page may hold; no row says either |
| holder.md:107 | naming-a-holder | no | a holder carries forward … when they have no channel of their own | noise |
| holder.md:107 | naming-a-holder | only | the MAY itself covers only its own sentence | missing row (reader/solver: a MAY's reach with a carried holder) |
| holder.md:124 | naming-a-holder | every | Every holder so far was a name on `-n` | noise |
| holder.md:144 | naming-a-holder | never | a tag never goes in the seam | backed (holderSeamW) |
| holder.md:146 | naming-a-holder | no | The generic pronoun takes no `-x` | missing row: the engine rejects `zalazun theyomeyenx vudurul.` (pronouns.md#generic-pronoun), and word.xFamily.holder has `theyomeyenx zalazun vudurul.` as a reject witness, but no cite quotes this sentence |
| holder.md:299 | what-the-holder-covers | no | a feeling with no object | noise |
| holder.md:307 | what-the-holder-covers | no | `thul` *no judgment* goes to the holder | noise |
| holder.md:315 | what-the-holder-covers | no | *no judgment* is Azozon's | noise |
| holder.md:315 | what-the-holder-covers | no | To take no view yourself, say it in a sentence of its own | noise (advice) |
| holder.md:317 | what-the-holder-covers | no | With no holder you assert that fact | noise |
| holder.md:327 | what-the-holder-covers | only | before `thezem` the holder gets only the hinge's expectation | missing row (a holder/hinge pair exception or reading witness quoting it) |
| holder.md:335 | what-the-holder-covers | never, always, only | on MEMORY a sweeping *never* or *always* covers only the times you both remember | noise (the absolutes are quoted English) |
| holder.md:343 | what-the-holder-covers | only | You can't know the listener's memory, only claim the view is shared | noise |
| holder.md:353 | what-the-holder-covers | never | hope is the holder with WANT, never with `theguyom` | **disagreement**: `zalazun theguyomazozon vudurul.` parses (`parseWithTables`); the holderHost ruling names `thagom` and `them`, not `theguyom` |
| holder.md:355 | what-the-holder-covers | never, no | You are never the holder | backed (holderSeamSpeaker) |
| holder.md:365 | what-the-holder-covers | only | a dependent with its own seam word switches holder for that sentence only | missing row (reader: holder carry stops at the dependent) |
| holder.md:373 | what-the-holder-covers | no | The first sake word has no holder | noise |
| holder.md:375 | what-the-holder-covers | only | Only the seven channels and MAY take a holder | **disagreement** today: `zalazun thagomazozon vudurul.` parses; D2's holderHost ruling closes it (and should cite this sentence) |
| numeric-derivation.md:24 | numeric-derivation-page | every | The root comes last, as in every `x` compound | backed (numeric.stem) |
| numeric-derivation.md:64 | numeric-derivation | no | The number body has no role letter and no ending of its own | backed (numeric.ending) |
| numeric-derivation.md:84 | numeric-derivation | always, only | a real word is always spelled out | backed (numeric.spelledBody) |
| numeric-derivation.md:96 | numeric-derivation | only | A body with digits has one digit only | backed (numeric.body.manyDigits) |
| numeric-derivation.md:162 | quasi-root-e-e-1-e-2 | only | Change only the role letter | noise (advice) |
| numeric-derivation.md:179 | quasi-root-e-e-1-e-2 | no | with no root, `gruwul` is … | noise |
| numeric-derivation.md:183 | quasi-root-e-e-1-e-2 | no | a bare order of magnitude, with no digit before the exponent | missing row (a body shape: `ru` + `wu` + digit, nothing before; no row quotes it) |
| numeric-derivation.md:183 | quasi-root-e-e-1-e-2 | only | that many parts only as if | noise (reading) |
| numeric-derivation.md:185 | quasi-root-e-e-1-e-2 | no | with no root, `gruwubal` / `gruwudol` … | noise |
| numeric-derivation.md:239 | null-anti-null-by-pos-0-0 | no | *void of ROOT* (no such kind) | noise |
| numeric-derivation.md:250 | null-anti-null-by-pos-0-0 | only | the wipe is only approximate | backed (numeric.body.parts) |
| numeric-derivation.md:258 | null-anti-null-by-pos-0-0 | no | *Annihilate* with no root | noise |
| numeric-derivation.md:273 | zero-×-exponent-0e-±0e-1 | only | English … leaves only a trace | noise |
| numeric-derivation.md:273 | zero-×-exponent-0e-±0e-1 | no | *annihilate* with no kind attached | noise |
| numeric-derivation.md:311 | zero-×-exponent-0e-±0e-1 | no | With no root: `vramowal` … | noise |
| numeric-derivation.md:396 | label-code-sense | only | prefer ordinary syntax when the number is only an argument | noise (advice) |
| numeric-derivation.md:540 | numeric-derivation-page | every | See-also bullet: as in every `x` compound | noise (a link line) |

Noise is mostly *no* in *with no root*, *no holder*, *no judgment*. Leaving *no* out of the word list would drop 13 of the 25 noise lines and lose one backed line (numeric-derivation.md:64) and two missing rows (holder.md:146, numeric-derivation.md:183).

## Cite noise per cite

Columns: grammar file, cite anchor, quote (first 60 characters), revisions tested, revisions where the quote fails (and the revision, counted from the oldest of the 30, since which it holds unbroken), and the edits that would have broken a cite written to the text before them (commit, cause).

| File | Anchor | Quote | Revs | Fails | Breaks |
| --- | --- | --- | --- | --- | --- |
| join-relations.ts | join-relations.md#join-relations | `gan` + `/b/` describes a noun, and `han` + `/b/` works as o | 19 | 0 (held from rev 1) | none |
| join-relations.ts | join-relations.md#join-relations | After a join-relation you can leave the `/b/` word out. The  | 19 | 15 (held from rev 16) | none |
| join-relations.ts | join-relations.md#join-relations | The pair goes wherever an adverb goes, with the `bl-` word r | 19 | 15 (held from rev 16) | c0a701cc reword |
| join-relations.ts | join-relations.md#join-relations | The adverbs work the same way: `zazozon han vowurol.` is Azo | 19 | 15 (held from rev 16) | none |
| join-relations.ts | join-relations.md#join-relations | For several members, put a [phrase join](/joins) inside the  | 19 | 13 (held from rev 14) | none |
| join-relations.ts | join-relations.md#join-relations | the members, then one join word after the last of them | 19 | 13 (held from rev 14) | none |
| join-relations.ts | join-relations.md#join-relations | then one join word after the last of them | 19 | 13 (held from rev 14) | none |
| join-relations.ts | join-relations.md#join-relations | The ten vowels are the ones the list verbs have, and each gi | 19 | 13 (held from rev 14) | none |
| discourse-hooks.ts | discourse-hooks.md#discourse-placements | `al yal zalazun vowurol` and `yal al zalazun vowurol` are bo | 27 | 21 (held from rev 22) | none |
| discourse-hooks.ts | discourse-hooks.md#discourse-placements | A written turn marker such as `yal` may come before or after | 27 | 21 (held from rev 22) | 6d4e82a7 reword |
| discourse-hooks.ts | discourse-hooks.md#discourse-placements | A sentence opening can take a second discourse hook right af | 27 | 21 (held from rev 22) | 6d4e82a7 reword |
| discourse-hooks.ts | discourse-hooks.md#discourse-placements | it applies to the linker and the rest of the sentence togeth | 27 | 0 (held from rev 1) | none |
| discourse-hooks.ts | discourse-hooks.md#discourse-placements | the hook goes right after the join, before that clause's bod | 27 | 20 (held from rev 21) | 8d1e17b6 reword |
| discourse-hooks.ts | discourse-hooks.md#discourse-placements | A hook later in the body is an in-clause hook. | 27 | 21 (held from rev 22) | 6d4e82a7 reword |
| discourse-hooks.ts | discourse-hooks.md#stacked-discourse | No other two-vowel hook opens a sentence | 27 | 0 (held from rev 1) | none |
| discourse-hooks.ts | same-role-words.md#before-and-after | That's where any blank goes when it completes a word: at the | 15 | 12 (held from rev 13) | none |
| discourse-hooks.ts | discourse-hooks.md#discourse | After `al`, the sentence is a single extra point, and after  | 27 | 20 (held from rev 21) | none |
| discourse-hooks.ts | discourse-hooks.md#discourse | `ol`: *In other words, …* | 27 | 12 (held from rev 13) | 9c774217 move |
| discourse-hooks.ts | discourse-hooks.md#discourse | `om …` gives one way to reword the last claim, `em …` gives  | 27 | 20 (held from rev 21) | none |
| discourse-hooks.ts | discourse-hooks.md#stacked-discourse | At the front of a sentence, with no `/b/` right after it, th | 27 | 7 (held from rev 8) | c97fc288 respelling |
| discourse-hooks.ts | discourse-hooks.md#stacked-discourse | With `-m`, `aem …` adds *among others* and `aom …` adds *in  | 27 | 16 (held from rev 17) | de4697b8 reword |
| discourse-hooks.ts | discourse-hooks.md#stacked-discourse | Opening with **`ael …`** gives English *For example, …*: thi | 27 | 7 (held from rev 8) | c97fc288 respelling |
| discourse-hooks.ts | discourse-hooks.md#discourse | `er …` returns to it, and `el …` in the same place would rep | 27 | 20 (held from rev 21) | none |
| discourse-hooks.ts | discourse-hooks.md#discourse | `ul`: *Except, …* | 27 | 12 (held from rev 13) | 9c774217 move |
| discourse-hooks.ts | discourse-hooks.md#discourse | `ar …` adds to an earlier point, where `al …` adds a separat | 27 | 20 (held from rev 21) | 8d1e17b6 reword |
| discourse-hooks.ts | discourse-hooks.md#discourse | `or …` says an earlier point again. | 27 | 20 (held from rev 21) | 8d1e17b6 reword |
| discourse-hooks.ts | discourse-hooks.md#discourse | `er …` returns to it | 27 | 20 (held from rev 21) | 8d1e17b6 reword |
| discourse-hooks.ts | discourse-hooks.md#discourse | `ur …` drops the last point | 27 | 20 (held from rev 21) | 8d1e17b6 reword |
| discourse-hooks.ts | discourse-hooks.md#discourse | A hook in that place is a discourse hook, and this section g | 27 | 20 (held from rev 21) | none |
| holder.ts | holder.md#naming-a-holder | Keep the channel's own last letter (`-l`, `-m`, or `-r`) and | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#naming-a-holder | never goes in the seam, since the seam letter before its `w` | 30 | 8 (held from rev 9) | d492a09a move |
| holder.ts | holder.md#what-the-holder-covers | You are never the holder, because your own view needs no sea | 30 | 22 (held from rev 23) | none |
| holder.ts | holder.md#what-the-holder-covers | Each clause has one holder, which covers the clause and any  | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#what-the-holder-covers | the sentence is still your turn | 30 | 8 (held from rev 9) | d492a09a move |
| holder.ts | holder.md#naming-a-holder | After a holder, your bare claims go on giving that person's  | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#what-the-holder-covers | Joined to the name it is your guess about Azozon's view | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#what-the-holder-covers | As a word of its own under a holder, it is Azozon's guess | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#naming-a-holder | CLUES says how you know that Azozon thinks so | 30 | 22 (held from rev 23) | none |
| holder.ts | holder.md#what-the-holder-covers | The seam word is how you know, and the other channel is how  | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#holder-plans-and-motives | With a seam word in the clause, the plan is the holder's | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#what-the-holder-covers | A sake word or a feeling word under a holder gives the holde | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#what-the-holder-covers | `theguyom` hopefully is still your hope | 30 | 22 (held from rev 23) | 8d1e17b6 reword |
| holder.ts | holder.md#what-the-holder-covers | Each clause has one holder | 30 | 8 (held from rev 9) | d492a09a move |
| every-program.ts | solver.md#encoding | clash(P) :- holds(P), holds(neg(P)). | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#encoding | clash(Q) :- holds(neg(Q)), holds(P), fits(Q, P). | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#encoding | holds(isa(X, H)) :- holds(isa(X, C)), head(C, H), switch(wid | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#encoding | holds(neg(P)) :- candidate(P), not holds(P), switch(closed). | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | clash(view(H, P)) :- holds(view(H, P)), holds(view(H, neg(P) | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | and its `fits` form | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#translation-table | clash(more(S, B, A)) :- holds(more(S, A, B)), holds(more(S,  | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#translation-table | clash(tie(S, A, B, l)) :- holds(tie(S, A, B, l)), holds(more | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#translation-table | clash(place(S, A, M)) :- holds(place(S, A, N)), holds(place( | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#translation-table | holds(neg(most(S, A))) :- holds(place(S, A, N)), N != rk(1). | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | clash(say(W, P, R, u, E, T)) :- holds(say(W, P, R, a, E, T)) | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | the `o` line | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | and the `fits` forms | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | keeps its `bl-` word as a seventh argument, `to(X)` | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | holds(say(W, P, R, a, E, T)) :- holds(say(W, P, R, o, E, T)) | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | and the plain form, `fired` id `bans` | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | holds(neg(say(W, P, R, a, E, Q))) :- holds(say(W, P, R, u, E | 30 | 0 (held from rev 1) | none |
| every-program.ts | solver.md#holders-and-say-words | holds(against(T, say(W, P, R, u, E))) :- holds(T), holds(say | 30 | 0 (held from rev 1) | none |
| may.ts | solver.md#because-fault-and-contrary-to | `holds(Out)` and `holds(Cond)` stay claimed | 30 | 0 (held from rev 1) | none |
| say.ts | permission-consent.md#say-words | the earlier of the two words covers the later | 30 | 26 (held from rev 27) | none |
| say.ts | solver.md#holders-and-say-words | No part holds, no MAY choice, no hinge rule. | 30 | 0 (held from rev 1) | none |
| hinge.ts | solver.md#holders-and-say-words | rows 5 to 7 with the say term as the outcome and no conditio | 30 | 0 (held from rev 1) | none |
| hinge.ts | solver.md#may-and-or-worlds | then row 5's forward rule as a choice | 30 | 0 (held from rev 1) | none |
| hinge.ts | solver.md#may-and-or-worlds | *Only if* over MAY | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | The Ageben columns below write the shape in shorthand (`+exR | 30 | 14 (held from rev 15) | 2b4f4f1c reword |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | The number body has no role letter and no ending of its own; | 30 | 11 (held from rev 12) | 0c89ee7c reword |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | A numeric-prefix noun takes plural `-x` at the end as usual: | 30 | 19 (held from rev 20) | bc8213f7 reword |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation-page | The root comes last, as in every `x` compound, so the word i | 30 | 5 (held from rev 6) | none |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | Any content root (`V(CV)+`), or an ordinary [`x` compound](/ | 30 | 11 (held from rev 12) | 0c89ee7c reword |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | In Ageben you write the role letter, a number body, **`x`**, | 30 | 14 (held from rev 15) | 2b4f4f1c reword |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | An `m` before the `x` makes the number approximate: | 30 | 5 (held from rev 6) | none |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | The letters between number and root: `x` the number is exact | 30 | 19 (held from rev 20) | bc8213f7 reword |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | Before a root, they say what the kind is, not how many there | 30 | 19 (held from rev 20) | bc8213f7 reword |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | essence / absolute / pure type of ROOT | 30 | 5 (held from rev 6) | 782d485e move |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | grain / seed / infinitesimal of ROOT | 30 | 5 (held from rev 6) | 782d485e move |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | void of / absolute anti-ROOT | 30 | 5 (held from rev 6) | 782d485e move |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | quasi-ROOT: the shape of ROOT without treating it as fully r | 30 | 5 (held from rev 6) | 782d485e move |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | origin / prototype / onset-form of ROOT | 30 | 5 (held from rev 6) | 782d485e move |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | telos / culmination / final form of ROOT | 30 | 5 (held from rev 6) | 782d485e move |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | poly- / multi-ROOT (unspecified >1) | 30 | 5 (held from rev 6) | 782d485e move |
| numeric-prefixes.ts | numeric-derivation.md#limit-polarity-stage | de- / un- / deficit-ROOT | 30 | 5 (held from rev 6) | 782d485e move |
| numeric-prefixes.ts | numeric-derivation.md#quasi-n | For *quasi-* with a number of parts (*as if one*, *as if a p | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | numeric-derivation.md#scalar-digit-morphs-n-n | Write a one-digit plus body before the `x`: spoken, the mark | 30 | 13 (held from rev 14) | f89a024b respelling |
| numeric-prefixes.ts | numeric-derivation.md#null-anti-null-by-pos-0-0 | A `+0` body treats ROOT as resettable or emptied; a `-0` bod | 30 | 19 (held from rev 20) | bc8213f7 reword |
| numeric-prefixes.ts | numeric-derivation.md#null-anti-null-by-pos-0-0 | With a final `-m`, the wipe is only approximate: nearly empt | 30 | 19 (held from rev 20) | bc8213f7 reword |
| numeric-prefixes.ts | numeric-derivation.md#zero-exponent-derivation | they say the kind is wiped out, or leaves a residue, instead | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | numeric-derivation.md#rank-annihilated-morph-0e | A rank body can be wiped too, which makes a disqualified kin | 30 | 19 (held from rev 20) | none |
| numeric-prefixes.ts | numeric-derivation.md#ordinal-digit-morphs-n | Write a one-digit rank body before the `x`: shorthand **`#Nx | 30 | 13 (held from rev 14) | f89a024b respelling |
| numeric-prefixes.ts | numeric-derivation.md#label-code-sense | Put the digit-string marker `_` before the `x`; its digits a | 30 | 5 (held from rev 6) | 782d485e reword |
| numeric-prefixes.ts | numeric-derivation.md#hyperbole-sense | To exaggerate a kind for comic effect (*a gazillion-mess*, * | 30 | 9 (held from rev 10) | 9d10f226 reword |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | A body with digits has one digit only: `+N` / `-N` (how many | 30 | 5 (held from rev 6) | none |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | The marker gives the spoken vowel (`ra` / `ru` / `ro`). | 30 | 20 (held from rev 21) | 6bc5776a respelling |
| numeric-prefixes.ts | numeric-derivation.md#numeric-derivation | Number body: the same marker vowel and digit or digitless ex | 30 | 11 (held from rev 12) | 0c89ee7c reword |
| numeric-prefixes.ts | unassigned-reserved.md#numeric-prefixes | Kind twin of free ones-band `g+e0`: a kind has no ones band | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | unassigned-reserved.md#numeric-prefixes | Kind twin of free `…0e0`: zero at any magnitude is zero | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | unassigned-reserved.md#numeric-prefixes | Kind twin of free scale-assert `Ne0`: a numeric prefix has n | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | unassigned-reserved.md#numeric-prefixes | Ordinal prefix: no job | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | unassigned-reserved.md#numeric-prefixes | Only `±0e-1` assigned; no job for a wipe at another scale | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | unassigned-reserved.md#numeric-prefixes | Two guesses compete: anti-null (`-0xROOT`) and micro-residue | 30 | 0 (held from rev 1) | none |
| numeric-prefixes.ts | unassigned-reserved.md#numeric-prefixes | No job: *quasi-* with a part count past two (*as-if three-pa | 30 | 0 (held from rev 1) | none |
