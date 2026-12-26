# Handoff: parser-gloss-follow-ups-2026-12-24

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight)

**Landable cut:** none (no cluster is built yet)

## Work map

- D1 (Part 1 items fixed or dropped): C1, open
- D2 (a gloss test per fixed item): C1, open
- D3 (a test glosses each hook the parser accepts): C1, open
- D4 (Part 2 items fixed or dropped): C2, open
- D5 (a grouping test per fixed item, in the gloss and in the reading): C2, open
- D6 (`npm run round-trip -- --check`): C2, open
- D7 (Part 3 items fixed or dropped): C3, open
- D8 (a test of the error each fixed sentence gives): C3, open
- D9 (`npm run engine-diff -- --diff` changes only what a fixed item names): C3, open
- D10 (`npm run build` and `npm test` pass): C3, open
- D11 (`npm run verify -- --changed`): C3, open

Clusters:

- C1 (D1, D2, D3): landable
- C2 (D4, D5, D6): landable
- C3 (D7, D8, D9, D10, D11): landable

## Done items that hold

none

## Closed files

none

## Clusters left

1. **C1, glosses.** `src/parse/morph-gloss.ts`, `src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss.test.ts`, `src/grammar/hooks/in-clause.ts`, `src/parse/enforce-rows.ts`, `src/parse/invalid-forms.test.ts`, `docs/meta/unassigned-reserved.md` (generated). Cases that hold:
   - `zazozon vowurol oel al blohahal.` throws, as does every hook with a range vowel pair (`aol` `uel` `oel` `ual` `uol`, on `-l` `-m` `-n`) that stands right before another hook; no other position throws (34 positions, every hook and ending tried). `docs/backlog/follow-ups.md` has the same fault again (`form-guess-test`, phase 2).
   - No point-back arrow: `gonumuthur` (`gonumur` has it), and `dodozexohahar` with no earlier word (it has one after `dodozexohahal`; `dodozer` has it either way).
   - The second root is lost: `yazozoxalazuxon.`, `azozoxalazuxon.`, `vezuvexowuroxol`.
   - An overlay word with a label reach takes the root's plain sense: `hewethum` (`h-reflection`, where `hewem` is *like*), `hewethul`, `gewethum`, `gorethul` (`g-coin`, where `gorel` is `IDENTITY`). `gorethum` keeps *same*.
   - `azozoxalazun.` gives `grace-x-courage`, where `azozon.` gives `Azozon` and `zazozoxalazun` gives `Azozon-x-Alazun`.
   - `gagamaxolamathul` prints `g-crush-th-love-th-episode`: its first seam is `x`.
2. **C2, grouping.** `src/grammar/sakes/bars.ts`, `src/grammar/types.ts`, `src/parse/grammar/modifier-rules.ts`, `src/parse/sentence-build.ts`, `src/parse/gloss-structure.ts`, `src/interpret/read.ts`, `src/interpret/read-audit.test.ts`. Cases that hold:
   - The bar rows' `at: ["beforeJoin"]`; `POSITIONS` says `listLast` is right before a list's join.
   - `zuan godozel gelazem om blazozon vowurol.` and with `zual`: `gelazem` is a unit of its own in the gloss, and the reader makes it a predicate beside the verb with `om` on the claim. `zuan godozel om blazozon vowurol.` is right.
   - `zalazun hedam bledavol gelazem blezahol bal vehohel.`: `gelazem` hosts the list `blezahol bal`.
   - `zahelan vudurul wuhuram thahum blerulal.`: the reader leaves `wuhuram` (and `welazem`, `wemem`) before a hinge unplaced, and the solver then loses the claim.
3. **C3, messages, pages and records.** `src/grammar/pronouns/tags.ts`, `src/grammar/pronouns/pointers.ts`, `src/parse/resolve.ts`, `src/grammar/clause/core.ts`, `src/parse/grammar/modifier-rules.ts`, `docs/grammar/intermediate/scope-islands.md`, `docs/meta/syntax-test-corpus.md`, `docs/meta/unassigned-reserved.md`, `src/parse/invalid-forms.test.ts`. Every case of both items holds. Beside them: `zar oel zahelan vowurol.` no longer crashes, but its refusal speaks of two number ends.

## Open files

none

## Facts

- Forecast: three phases, C1 with part of C2, then C2, then C3 with the landing; the size stays 4.

## Decisions settled

- A range hook with no pair (`zazozon vowurol oel al blohahal.`): the parser refuses it on a row of its own, listed as open. Autonomous, following the grammar: a range hook goes between two words of one role (`ranges.md#ranges`), and the same place already refuses `ael`.
- `zahelan vanam derl dar …` keeps its grouping. Autonomous, stated by an owner: `joins.md#right-close`.
- `gahul` stays *wall*. The user's decision of 2026-12-24 on untaught forms (`page-parser-differences.md`).
- `hedam bledavol gelazem blezahol bal`: the list takes both `bl-` nouns, and `gelazem` stays on `bledavol`. Autonomous, following the grammar: `joins.md#right-close` (an adjective between two nouns stays on the earlier) and `clause.md#role-letters` (a word hosts `bl-` only when it names a relation).
- `wuhuram thahum`: the degree goes on the hinge. Autonomous, following the grammar: a `/w/` word describes the word right after it (`clause.md#adjective-detail-w`).
