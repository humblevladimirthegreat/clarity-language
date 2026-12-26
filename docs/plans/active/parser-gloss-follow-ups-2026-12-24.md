# Handoff: parser-gloss-follow-ups-2026-12-24

**Status:** IN PROGRESS, 2026-12-26, phase 1 done

**Landable cut:** C3: D1, D2, D3, D7 and D8 hold through it

## Work map

- D1 (Part 1 items fixed or dropped): C1, holds
- D2 (a gloss test per fixed item): C1, holds
- D3 (a test glosses each hook the parser accepts): C1, holds
- D4 (Part 2 items fixed or dropped): C2, open; one case is under `## Dropped`
- D5 (a grouping test per fixed item, in the gloss and in the reading): C2, open
- D6 (`npm run round-trip -- --check`): C2, open
- D7 (Part 3 items fixed or dropped): C3, holds
- D8 (a test of the error each fixed sentence gives): C3, holds
- D9 (`npm run engine-diff -- --diff` changes only what a fixed item names): C2, open
- D10 (`npm run build` and `npm test` pass): C2, open
- D11 (`npm run verify -- --changed`): C2, open

Clusters, in the order they were built:

- C1 (D1, D2, D3): landable
- C3 (D7, D8): landable
- C2 (D4, D5, D6, D9, D10, D11): landable

## Done items that hold

- D1, D2, D3: phase 1, `src/parse/morph-gloss.test.ts` (its `LINES`) and `src/parse/morph-gloss-labels.test.ts` (*each hook the parser accepts has a gloss*)
- D7, D8: phase 1, `src/parse/invalid-forms.test.ts` (`tagPlural`, `nameInstanceSlot`, `barNoItem`, `pointerNewSpecial`, `rangeEndpointKind`, `tagEnding`, `rangeHookPair`)

## Closed files

- `src/parse/morph-gloss.ts`
- `src/parse/morph-gloss-labels.ts`
- `src/parse/morph-gloss-labels.test.ts`
- `src/parse/enforce-rows.ts`
- `src/parse/enforce.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/pronouns/tags.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/predication/core.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/endings.ts`
- `src/grammar/spans/islands.ts`
- `docs/grammar/intermediate/scope-islands.md`
- `docs/meta/syntax-test-corpus.md`

## Clusters left

1. **C2, grouping and the landing (D4, D5, D6, D9, D10, D11).** `src/grammar/sakes/bars.ts`, `src/grammar/types.ts`, `src/parse/grammar/modifier-rules.ts`, `src/parse/sentence-build.ts`, `src/parse/gloss-structure.ts`, `src/interpret/read.ts`, `src/interpret/read-audit.test.ts`, `src/parse/morph-gloss.test.ts` (add rows to `LINES`), then the landing. Four cases hold:
   - The three bar rows' `at: ["beforeJoin"]` (`sentence.subjectCoordPart.bar`, `sentence.objectCoordPart.bar`, `sentence.extraNounCoordPart.bar`). `POSITIONS` (`src/grammar/types.ts`, its comment at line 139) says `beforeJoin` is the last unit of a clause that a clause join follows, and `listLast` is right before a list's join.
   - `zuan godozel gelazem om blazozon vowurol.`, and with `zual`: the parser makes `gelazem` a unit of its own (`[z-the-kind | g-dog] | [g-big | [used-by | bl-Azozon]] | v-walk`), and the reader makes it a predicate beside the verb, with `om` on the claim. `zuan godozel om blazozon vowurol.` is right in both: `[z-the-kind | g-dog | [used-by | bl-Azozon]]`.
   - `zalazun hedam bledavol gelazem blezahol bal vehohel.`: `gelazem` hosts the list `blezahol bal`, in the gloss and in the reading.
   - `zahelan vudurul wuhuram thahum blerulal.`: the gloss puts the `/w/` word on `thahum`, and the reader leaves it `unplaced` (`slot:nextDescriber`), as it does `welazem` and `wemem` there. The solver then loses the claim.

## Open files

none

## Facts

- `npm run engine-diff -- --diff` has its start record (phase 1's baseline ran with `--harness`), of the fork from `main`. No diff has run yet. Expect in it: the glosses of C1, the refusals of the range hooks before another hook (`rangeHookPair`), the new rejection ids `rangeHookPair` and `barNoItem`, `tagPlural` for `zeyelx zwanx`, and the texts whose example went from `hogugem zodozel gerulol` to `hogugem dodozel gerulol`.
- `rangeHookPair` (`src/grammar/hooks/core.ts`) also settles an open item of `docs/backlog/follow-ups.md`: `form-guess-test`, phase 2, hooks side by side with no gloss.
- Phase 1's full `verify` failed on one test that pinned the old `pointerNewSpecial` message (`src/parse/resolve.test.ts`). The test now holds the new message, and the scoped verify passes; no full `verify` has run since.
- `hewethum`, `gewethum` and `gorethul` now gloss by their overlay (`h-like-th-episode`), but the reader still takes each as a plain adverb or adjective, with no `overlay:likeness` or `overlay:identity` key. Part 1 asks for the gloss alone, and no page teaches a label reach on these words.
- `zazozon vowurol aol al blohahal.` (`aol` and `aom` before another hook) had a gloss before and is refused now with the other range hooks: a hook in the middle of a clause has no discourse reading.
- A gloss row goes in `LINES` of `src/parse/morph-gloss.test.ts`, a refusal in the list of `src/parse/invalid-forms.test.ts`.
- A new grammar row with no cite needs a `PLACEMENT` key in `src/grammar/render-reserved.ts`.
- `hedam bledavol blezahol bal` is right in the gloss and the reading. A word that names a relation (`gewem`) does host the `bl-` word after it, so only a word that names none leaves `blezahol` to the list.
- Forecast: C2 is one phase; the size stays 4.

## Decisions settled

- A range hook with no pair (`zazozon vowurol oel al blohahal.`): refused on the row `rangeHookPair`, listed as open. Autonomous, following the grammar: a range hook goes between two words of one role (`ranges.md#ranges`), and the same place already refuses `ael`.
- `thudatham zoel.`: still refused, on its own row `barNoItem`, whose message names the bar. Autonomous, following the grammar: a sake word beside a rank join is a bar (`bars.md#sake-bars`), and `zoel` is no noun.
- `zahelan vanam derl dar …` keeps its grouping. Autonomous, stated by an owner: `joins.md#right-close`.
- `gahul` stays *wall*. The user's decision of 2026-12-24 on untaught forms (`page-parser-differences.md`).
- `hedam bledavol gelazem blezahol bal` (for C2): the list takes both `bl-` nouns, and `gelazem` stays on `bledavol`. Autonomous, following the grammar: `joins.md#right-close` (an adjective between two nouns stays on the earlier) and `clause.md#role-letters` (a word hosts `bl-` only when it names a relation).
- `wuhuram thahum` (for C2): the degree goes on the hinge. Autonomous, following the grammar: a `/w/` word describes the word right after it (`clause.md#adjective-detail-w`).
