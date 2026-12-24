# summaries-data-homes: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 2 done; parked on the review of the sentences the homes replace.
**Landable cut:** C2: D7 holds through it.

## Work map

Every noise sentence of the five kinds has its home filled. 353 of them name it (`home`) and still render as before; C8 takes them out once the user has answered.

- D1 readings from the row's reader note: C5, C8. 146 sentences, moved word for word.
- D2 memory cues from the inventories: C3, C8. 46 sentences.
- D3 advice field beside `prefer`: C4, C8. 140 sentences.
- D4 contrasts from a rejection row's `advice`: C6, C8. One has such a row; the other 71 are owned text on their rows, listed under Facts.
- D5 pointers dropped: C6, C8. 20 sentences.
- D6 the review park answered: C7. The report is written; the answer is open.
- D7 `--summaries` counts each home: C2. Holds.
- D8 the docs: C7, C8. `grammar-tables.md#rows` states `choose` and leads to the table of homes in `#owned-text`; C8 rereads both once the owned text is gone.
- D9 `engine-diff -- --diff` zero, `npm run build`: C8. Both passed at the end of phase 2.
- D10 `verify -- --since origin/main`: C8.

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. Done.
- C2 (D1, D2, D3, D4, D7): landable. Done.
- C3 (D2): not landable (a cue stands in its home and in the owned text until the review). Done.
- C4 (D3): not landable (advice stands in both places until the review). Done.
- C5 (D1): not landable (readings stand in both places until the review). Done.
- C6 (D4, D5): not landable (a contrast and the pointers wait for the review). Done.
- C7 (D6): not landable (the story parks on it). The report is done.
- C8 (D1, D2, D3, D4, D5, D8, D9, D10): landable. The owned text goes, the pages are rendered, the docs.

## Done items that hold

- D7: `npm run grammar-rows -- --summaries`; `src/grammar/summary-homes.test.ts` covers the homes.

## Closed files

- `src/grammar/summary-homes.ts`
- `src/grammar/summary-homes.test.ts`
- `src/grammar/summary-text.ts`
- `src/grammar/registry.ts`
- `src/grammar/stamp.ts`
- `src/grammar/expand.ts`
- `src/grammar/types.ts`
- `src/forms/map.ts`
- `scripts/grammar-sets.ts`
- `scripts/grammar-rows.ts`
- `scripts/lib/grammar-rows-own-text.ts`

## Clusters left

1. C7 (D6): the user's answer, and with (b) the sentences kept, each as an argument of the C8 script.
2. C8 (D1, D2, D3, D4, D5, D8, D9, D10): the grammar files with a `home:` entry, by one script; then the rendered stage pages, stamps and read-by blocks, and `docs/meta/grammar-tables.md` (`#rows`, `#owned-text`).

## Open files

- `docs/meta/grammar-tables.md`: D8, in `#rows` and `#owned-text`: reread the sentence on `home` waiting for the review.

## Facts

- **The script of C8** is `tmp/scratch/finalize-homes.ts` in this worktree (untracked). `npx --no-install tsx tmp/scratch/finalize-homes.ts --write` takes out each noise entry with a `home` and puts the home's name in its place in the section's `order`, once where several share it, and nothing for `drop`. An argument `ANCHOR|NAME` (`ANCHOR|` for an entry with no name) keeps that sentence: it loses its `home` and stays. Without the file, write it again from this.
- A sentence the user keeps leaves its home unused, and the check fails a `reader` or `choose` entry no order list names: take that entry off the row too. A table member's `cue` may stay.
- **Dry run, done in phase 2:** the script, then `grammar-rows -- --render --write` and `page-readers -- --write`, gave 0 findings in `--check` and passed every doc lint. The tests that check pages also passed, in a dry run before the last three small commits. Then `--render` names the sections to `--confirm`, if any.
- The report: `npm run grammar-rows -- --homes` writes `tmp/out/summary-homes.md`; the copy the user was given is `tmp/out/summary-homes-review.md`.
- 16 noise sentences turned out to be remarks (`about: "remark"`) and stay owned: ten cues for a group that no one member holds (`hooks.md#closed-open`, `already-still-yet.md#stage-of-change`, `word-endings.md#abstract-m`, `spans.md#writing`, `spans-as-words.md#one-of-a-title`, `sakes.md#sake-inventory`, `numbers.md#counts` twice, `viewpoint.md#the-eight-arrow-roots`, `how-you-feel.md#feeling-label`), and six that point nowhere or choose nothing.
- Seven sentences were split so that a cue stands alone; the second halves are the entries named `same-as-tail` (four, `about: "lexicon"`), `cue-rest` (two remarks) and `resume-says` (a reading).
- **Contrasts with no rejection row**, each owned text on the row that teaches it (D4 asks for this list): `already-still-yet.md#ever-never` (`overlay.already.adverb`); `bars.md#bars` (`sentence.subjectCoordPart.bar`); `causation.md#if` (`overlay.if.stance`); `clause-sequence.md#clause-sequence` (`sentence.clause.midJoin`); `collectives.md#reciprocal` (`reciprocal.each`); `comparative-arity.md#full-comparative-arity` (`shared.scale`); `comparative-arity.md#manner-scale` (`shared.scale`); `compound-families.md#ordinary-compound-order` (`word.xFamily.compound`); `dependents.md#hinges` (`overlay.although.stance`); `dependents.md#which-person-or-thing-who-that-which` (`sentence.npPackage.gPackage`); `digit-strings.md#time` (`number.calendar`); `digitless-exponents.md#a-number-with-no-digits` (`word.family.number`); `evidentiality.md#deduction` (`overlay.evidential.stance`); `evidentiality.md#forecast` (`overlay.evidential.stance`); `evidentiality.md#hand-depth` (`overlay.evidential.stance`); `feelings.md#speaker-attitude` (`sake.emotion`); `fill-ask-jobs.md#what-kind` (`sentence.gCoordPart.standaloneJoin`); `fill-ask-jobs.md#where` (`sentence.extraNounCoordPart.standaloneJoin`); `here-there.md#deixis` (`sentence.hookUnit.ExtraNoun`); `holder.md#what-the-holder-covers` (`word.xFamily.holder`); `hooks.md#discourse-hooks` (`hook`); `hooks.md#instead-el` (`hookJob.clause`); `hooks.md#since` (`sentence.hookUnit.ExtraNoun`); `how-you-feel.md#feeling-label` (`sentence.unit.predicate`); `join-limits.md#rare-arities-and-edge-readings` (`sentence.subjectCoord.subjectCoordPart`); `joins.md#clause-joins` (`sentence.clause.midJoin`); `joins.md#unspecified-member-r-phrase` (`token.join`); `label-seams.md#reach-vowels` (`word.xFamily.scope`); `mirative.md#mirative` (`overlay.mirative.stance`); `mood-on-one-adjective.md#mood-on-one-adjective` (`overlay.evidential.nextDescriber`); `notional.md#notional-as-if-framing` (`overlay.notional.stance`); `numbers.md#ordinals` (`number.marker.ordinalFwd`); `numeric-derivation.md#hyperbole-sense` (`numeric.body.hyperbole`); `numeric-derivation.md#label-below-zero` (`numeric.body.codeBelowZero`); `numeric-derivation.md#ordinal-digit-morphs-n` (`numeric.body.rank`); `numeric-derivation.md#portion-of-a-kind` (`numeric.body.percent`); `numeric-derivation.md#quasi-the-shape-of-a-kind` (`numeric.body.quasi`); `numeric-derivation.md#rank-from-the-end` (`numeric.body.rankFromEnd`); `numeric-derivation.md#scalar-digit-morphs-n-n` (`numeric.body.parts`); `open-ranges.md#rays` (`hookJob.span`); `permission-consent.md#permission` (`word.family.say`); `polar-inventory.md#the-six-polar-words` (`sentence.leftEdge.Polar`); `ranges.md#ranges` (`hookJob.span`); `residue-and-former.md#former-climate` (`overlay.former.adverb`); `role-parts.md#acting-as` (`role.actingAs`); `role-parts.md#content-of-the-event` (`role.part.adverb`); `roles.md#the-event-itself` (`word.xFamily.role`); `sakes.md#which-sake` (`word.reading.sake`); `same-role-words.md#before-and-after` (`sentence.unit.sameRolePair`); `same-role-words.md#same-role-while` (`sentence.unit.sameRolePair`); `scope-islands.md#scope-islands` (`sentence.unit.islandUnit`); `sentence-linkers.md#continue-x-overview` (`sentence.bodyClause.Linker`); `social-ties.md#social-relations` (`hookJob.genitive`); `spans-as-words.md#gl-spans` (`word.gl`); `special-values.md#special-values` (`number.exp.landmark`); `special-values.md#zero-exponent` (`number.exp.zero`); `speech-moves.md#vocative` (`sentence.turnWord.Vocative`); `stand-in-vowels.md#stand-in-back` (`word.reading.standInBack`); `universals-domains.md#generic-neighbors` (`shared.kind`); `universals-domains.md#not-every` (`shared.kind`); `usually-vs-must.md#how-things-work` (`overlay.cause.stance`); `very-and-slightly.md#grading-a-quality` (`sentence.gPackage.W`); `viewpoint.md#viewpoint-vs-landmark` (`word.xFamily.lateral`); `want-and-decide.md#want` (`overlay.want.stance`); `want-and-decide.md#whose-intention` (`overlay.decision.stance`).
- Approach check: preflight, several hundred moves of one recipe: kept, since the general change is the homes of C2, and what is left is one script.

## Decisions settled

- **Kinds on owned text** (autonomous, code shape): `about`, a closed list (`NOISE_KINDS`), so the map of which sentence goes where is in the grammar files.
- **The old text until the review** (autonomous, code shape): `home` marks what replaces a sentence, and nothing is deleted before the user has reviewed the report.
- **The summary readings stay out of the translation prompt** (review later, medium, ledger line `summaries-data-homes-1`).
- **Contrasts moved to their rows before the review** (autonomous, code shape): the text is the same word for word and still owned, so nothing the user reviews went.
- **One mnemonic per likeness word** (autonomous, lexicon detail): the seven overlay rows of `ewem` and `ewel` had five wordings, and a cue renders only where the rows agree, so each word has one now. The report's question tells the user.

## Decisions for the user

1. **Review of the summary sentences the data homes replace.** 353 agent-summary sentences wait to be replaced by text rendered from the data. The full list, old beside new, is `tmp/out/summary-homes-review.md` in the run worktree (`npm run grammar-rows -- --homes` writes it again). Agent summaries are read by agents, not learners. By kind:
   - Readings (146): moved word for word.
   - Advice (140): 14 the same, 126 reworded into *when → form* lines, such as "One of the ten fits → the pair; unsure → leave the pair out."
   - Cues (46): 18 the same, 28 reworded. Seven sections lose their "same root as …" cue and get the mnemonic from the data instead, for example `relations.md#exchange`: "same root as `ehal` *currency exchange*" becomes "`eham` = currency arrows swap one for another; in-exchange-for is the other side of the swap in /b/".
   - Contrasts (1): `number-roles.md#number-as-degree` takes the near miss of the row that rejects a factor there.
   - Pointers (20): dropped. Most only name a table; `numeric-derivation.md#numeric-derivation` also lists which bodies have a table of their own.

   Two things the story did not say: the reading sentences are kept out of the translation prompt, though they sit in the row's reader note; and the flashcard mnemonics of `ewem` and `ewel` (*like*, *like nothing else*) now have one wording each, where they had several.
   - (a) Accept the report: every sentence is replaced as listed.
   - (b) Keep some: name the sentences (by section) that keep their owned text; the rest are replaced.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The choices and readings all carry over and the page lints pass on the result. The main loss is the "same root as" wording of some cues, and the mnemonic that takes its place tells the same picture.
