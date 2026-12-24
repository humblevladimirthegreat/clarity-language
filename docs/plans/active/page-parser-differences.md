# Page and parser differences: handoff

**Status:** IN PROGRESS (2026-12-24), phase 6 done: every cluster of work, C1 to C7, is finished; only the landing (C8) is left.
**Landable cut:** C7: D1 (D1a, D1b, D1c), D2, D3, D4 and D5 hold through it.

Every form of the story's tables was run again on 2026-12-24 at `70ec18ebf`, and each gave the result the story states.

## Work map

- D1: every line of `#refused`, `#accepted` and `#pages` settled, or in `docs/backlog/ideas/page-parser-rulings.md`. Holds.
  - D1a: the lines of `#refused`: C1, C2, C3 and C4, all done.
  - D1b: the lines of `#accepted`: C4 (`zeyen gradol`) and C5, all done.
  - D1c: the lines of `#pages`: C1, C4 and C6, all done.
- D2: the ignored letters refused with advice, and listed as open: C7, done. Holds.
- D3: `docs/meta/design-decisions.md` entries for the refusals with a reason: C4 and C5. C7 needs none, since its forms are open. Holds.
- D4: `npm run engine-diff -- --diff` changes only texts of the tables or of the search. Holds.
- D5: no doc example breaks. Holds.
- D6: `npm run round-trip -- --check` and `npm run build`: C8. Open.
- D7: `npm run verify -- --since origin/main`: C8. Open.

- C1 (D1a, D1c): landable. Claims with no verb. Done in phase 1.
- C2 (D1a): landable. Short replies, pointers, tags and topics. Done in phase 2.
- C3 (D1a): landable. Lists and hooks between phrases. Done in phase 3.
- C4 (D1a, D1b, D1c, D3): landable. Reach and number on pronouns. Done in phase 4.
- C5 (D1b, D3): landable. The other forms accepted against a page. Done in phase 5.
- C6 (D1c): landable. Page and row wording, no engine change. Done in phase 4.
- C7 (D2, D4, D5): landable. Endings whose letters the parser dropped. Done in phase 6.
- C8 (D6, D7): landable. The landing.

## Done items that hold

- D1 (D1a, D1b, D1c): phases 1 to 5; every line has its witness on its row, or its number in the rulings idea.
- D2: phase 6; the rows `reserved.standInEnding`, `reserved.pinnedEnding`, `number.reserved.markAndEnding` and `reserved.pluralLinkerAgain`, all `open`, each in `docs/meta/unassigned-reserved.md`, and the test *an ending letter the word has no reading for* in `src/parse/enforce-rows.test.ts`.
- D3: phase 5, by the entries D-103, D-104 and `#cite-wording`.
- D4: phase 6; the diff against the fork `1c9b40c6` lists added texts only, all built on the story's new page examples.
- D5: phase 6; the full `verify` at its end.

## Closed files

- `src/parse/verbless.ts`
- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/intermediate/more-turn-words.md`
- `src/parse/resolve.ts`
- `src/parse/resolve-pointers.ts`
- `src/parse/linkers.ts`
- `src/parse/grammar/clause-rules.ts`
- `src/interpret/reply-clause.ts`
- `src/grammar/fill-ask.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/topic.ts`
- `src/grammar/dependents/stand-ins.ts`
- `docs/grammar/beginner/dependents.md`
- `src/parse/hook-jobs.ts`
- `src/parse/grammar/np-rules.ts`
- `src/parse/grammar/unit-rules.ts`
- `src/parse/construction-trace.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/joins/lists.ts`
- `docs/grammar/beginner/hooks.md`
- `docs/grammar/intermediate/scope-islands.md`
- `src/grammar/predication/reach.ts`
- `src/grammar/roles/core.ts`
- `src/grammar/pronouns/resume.ts`
- `src/grammar/speech/turns.ts`
- `src/interpret/predicate-fns.ts` (a row's new `predicate` still gets its entry here)
- `docs/grammar/beginner/pronouns.md`
- `docs/grammar/beginner/label-seams.md`
- `docs/grammar/beginner/roles.md`
- `docs/grammar/beginner/speech-moves.md`
- `docs/grammar/beginner/fill-ask-jobs.md`
- `docs/grammar/intermediate/sentence-linkers.md`
- `docs/grammar/intermediate/proper-names.md`
- `src/parse/sentence-build.ts`
- `src/parse/types.ts`
- `src/parse/parse-core.ts`
- `src/parse/enforce-rows.ts`
- `src/forms/number-body.ts`
- `src/grammar/dependents/linkers.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/clause/modifiers.ts`
- `src/grammar/knowing/core.ts`
- `src/grammar/numbers/roles.ts`
- `src/grammar/numbers/special-values.ts`
- `src/grammar/spans/core.ts`
- `src/grammar/spans/words.ts`
- `docs/grammar/beginner/clause.md`
- `docs/grammar/beginner/spans.md`
- `docs/grammar/intermediate/resume-sense.md`
- `docs/grammar/intermediate/number-roles.md`
- `docs/meta/design-decisions.md`
- `docs/backlog/ideas/page-parser-rulings.md`
- `src/grammar/endings.ts`
- `src/grammar/plurality.ts`
- `src/grammar/numbers/markers.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/grammar/claim-words.ts`
- `src/grammar/render-reserved.ts`
- `src/grammar/types.ts`
- `src/grammar/check.ts`
- `src/forms/word-reads.ts`
- `src/parse/enforce.ts`
- `src/parse/enforce-word.ts`
- `src/parse/enforce-binding.ts`
- `src/parse/enforce-bind-rows.ts`
- `docs/grammar/advanced/stand-in-roles.md`
- `docs/grammar/intermediate/collectives.md`
- `docs/grammar/intermediate/number-markers.md`

## Clusters left

1. C8 (D6, D7), the landing. Files: the grammar prose the story changed (`git diff --name-only main...HEAD -- docs/grammar`), for the style tail when `land-story` asks for one, and this handoff. Then `npm run round-trip -- --check`, `npm run build`, and the full `verify` with `npm run verify -- --since origin/main --reuse` after it.

## Open files

None: C8 opens only what the style tail or a failing check names.

## Facts

- C7's checks run last in `enforceWord` (`enforceEndingLetters`), so a word with a rule of its own is refused by that rule first. The error names the word to write: `zodozern (write zodozen or zodozer)`, `thomarl (write thomar or thomal)`, `g@#2e-1l (write g@#2e-1)`, `g~ragel (write gragem)`, `xahorx (write xahor)`.
- After C7 the search (`npx --no-install tsx tmp/scratch/endings-search.ts 4`, untracked) finds no dropped letter but the kinds settled as not this story's: a pin on a name or a compound, `-l` on a number with no mark, and glosses that leave out a one-letter ending (ability, role compound, reach seam, numeric prefix, lateral, hook prefix, the digitless `gruge`).
- `src/grammar/claim-words.ts` leaves out of the claims' word pool a word refused by `reserved.standInEnding` or `reserved.pinnedEnding` (`ENDING_RULES`), as it does a retired root.
- A page example of a number with a mark and an ending letter is written spelled (`g~ragel`): the shorthand `g~+3l` also matches the word shape of `number.reserved.letterMarker`, which `src/grammar/word-shapes.test.ts` refuses on a page.
- A grammar row that does not expand (`src/grammar/expand.ts`) stops the hook `scripts/hooks/procedure-at-edit.mjs`, which then blocks every edit and every `npm run`. `git restore` of the row's file, when the bad row is its only change, clears it.
- `src/grammar/claims-solved.test.ts` takes 49 s alone and passes the 60 s limit when probes run beside a scoped verify: rerun it alone before you look for a cause.
- The next free decision id is D-106.
- The forecast: phase 7 is the landing. The first estimate was 3, and `resize-candidates` said at phase 5 that the story did not run far from it.

## Decisions settled

All autonomous (*pages and tools in line*, or *following the grammar*), by `grammar-tables.md#settling`, and each open to change when its cluster reads the code:

- Settled in C1: `havem hodaxol` and its neighbours are allowed: `can-and-cant.md#ability-fallback` says `/h/` says the same as `/v/`.
- Settled in C1 (the first two) and C2: `yohumal ol blazozon.` and two joined verbless claims, `xezem wamezem.`, `hewem bladozal.`, `zar … zwuzer`, `zur zwal … zwar` and the topic `xewuhothazozon` are allowed: a page's own rule covers each, and only the engine leaves it out.
- Settled in C3: a hook takes the whole phrase before it, on any role, and a range hook does too (`zodozel gelazem oel zogozel vowurol.`): `hooks.md#closed-open` calls A *the phrase right before the hook*. A list takes an island after two nouns or more: `scope-islands.md#scope-islands` says a join outside looks back past the island.
- Settled in C1: `zazozon ewem zahelan guzemel.` stays refused: a `/ɡ/` word describes the noun right before it, so the clause has no claim.
- Settled in C2: `thahum blarl.` followed by a lone `/h/` or `/th/` word is refused with the period as it is without one, for every stand-in (`darl` too). `yal thevemem.` after it is a turn of its own.
- `hadurom blazozon` and `gonumul blazozon` stay accepted (settling rule 2): plain roots such as `garolem` host a `bl-` word on the pages, and no word class tells the roots apart.
- Settled in C4: `zuwethun` and `zwuzuwen` stay refused, and `zeyethun` and `zwuzeyen` are refused with them, since the generic pronoun is no label and no event either. Phase 1 meant to refuse `zwuzuwer`; it stays, as the resume of `zwuzuwel`.
- Settled in C4: `zeyen gradol` is refused (D-104): `pronouns.md#generic-pronoun` says it takes no number.
- Settled in C6: a command may name its doer, as `firm-soft.md` and `stand-in-vowels.md` already do; with none it is for the listener.
- Settled in C5: an `e` join after a linker is refused as one that opens the sentence, and `xar` there too (`clauseJoinSeries`), since both rules speak of a join to the sentence before.
- Settled in C5: a likelihood with a size for its figure is refused from `e2` up. `e1` is ten and stays, and so do the special values.
- Settled in C5: an aside is refused for whatever its words are refused for alone, not only for `yul`, since `spans.md#asides-th` calls its inside ordinary Ageben. `th(<tree>)` stays, as `spans.md#loans` writes a foreign word on its own with no letter.
- Settled in C5: `hewer blodozel` is refused by the jobs of `hostedJob` (D-103). The other resumed relation words, `thazozon`, `zodozel hwuvul.`, `hwudam` with no `/d/` and the tie of one are lines 2 to 6 of the rulings idea.
- Settled in C7: a number with a mark and any ending letter is refused, the matching letter too (`g~ragem`): `number-markers.md#ending-marks-second-slot-after-pos` says a spelled word shows its ending as its last letter *instead of a mark*. A written number with an ending letter and no mark (`g+2m`) stays, since it drops nothing.
- Settled in C7: a pin on a holder (`theyomazozorl`) is refused with the other `x` words: `resume-sense.md#resume-sense` gives pins to a content word or a compound only.
