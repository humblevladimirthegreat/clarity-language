# gap-classes-member-claims: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight: the work map, before the first edit).

Story `gap-classes-member-claims.md`, design `engine-gap-classes.md#member-claims`.

## Work map

One code cluster, C1, holds every item: all of them meet in `src/interpret/translate.ts`. C2 is the checks that read the whole tree.

- **D1** (a `member` detail adds its derived claim; `zahelan vowurol.` and `zazozon vazuvol.` answer *yes*): C1, open.
- **D2** (a `distribute` detail adds a derived claim per ordered pair; `yel zazozon hewem blalazun vowurol.` answers *yes*, and `zazozon zalazun zal gewem vowurol.` leaves no `unused shared:distribute`): C1, open.
- **D3** (row 28 is the verbless case of the same step, its tests unchanged): C1, open.
- **D4** (the step is a row of the translation table, added by `solver.md#adding-a-row`, its class key from `npm run class-row`): C1, open.
- **D5** (`npm run sweep -- --diff` shows no left, unused or self-answer count rising): C2, open. The start record is saved (`npm run sweep -- --save`, before the first edit).
- **D6** (`npm run engine-diff -- --diff` shows only the solver changes the items name): C2, open. The start record is the baseline's `--harness` save.
- **D7** (`npm run verify -- --changed` passes): C2, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the member-claims step** (D1, D2, D3, D4). Files:
   - `src/interpret/translate-members.ts` (new): the step's two functions, by `solver.md#adding-a-row`.
   - `src/interpret/translate-members.test.ts` (new): its test.
   - `src/interpret/translate.ts`: the dispatch in `Translator.body` (lines 797-840), and `Translator.asOne` (lines 1083-1116), whose ordered-pair branch becomes the step's verbless case.
   - `src/interpret/solve-fns.ts`: the step's function in `SOLVE_FNS`.
   - `src/grammar/joins/structure.ts` (lines 222-262, row 28 on `shared.distribute`) and `src/grammar/relations/same-role.ts` (the `lexReading:sameRole` row at line 23, the `overlay.ewem.cite` row at line 147): the new row's `solve` and `table` line, number 76, and row 28's `fn`.
   - `docs/meta/solver.md`: only if the row needs a sentence under the translation table.
   - `docs/backlog/agent-decisions.tsv`: the review-later line, in the row's own commit.
   - Whatever the rows' generated files and `npm run test-doc-reads -- --write` name.
2. **C2, the checks** (D5, D6, D7): `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, the full `verify`. No file of its own.

## Open files

None.

## Facts

- The reader's details (`node scripts/reading.mjs log`): `zazozon abam zahelan vowurol.` gives the claim `vowurol | z zazozon` with the claim detail `lexReading:sameRole abam`, `values.role` `member`, hosting `zahelan`; `zazozon vowurol abam vazuvol.` the same with `vazuvol` hosted (`values.part` `v`); `zazozon zalazun zal hewem vowurol.` the claim detail `overlay:likeness:h`, `values.role` `distribute`, not hosted; `zazozon zalazun zal gewem vowurol.` the list's SHARED detail `overlay:likeness:g`, role `distribute`, and the link `shared:distribute`.
- Today's programs: a `member` claim is row 1 with the detail inside the term, `holds(owuro(z(azozo),w(dt("lexReading:sameRole","abam",ahela,w))))`; the `/h/` likeness on a list is row 11 with the unhosted detail in each member's term; the `/ɡ/` likeness with a verb writes nothing and is left `unused shared:distribute`.
- Row 28 is `heads: [{ term: "T[a][b]", over: "orderedPair" }]`, `fn: "Translator.asOne"`, on the grammar row `shared.distribute` (`src/grammar/joins/structure.ts`); its test is `R4c-6` in `src/interpret/solve-rounds.test.ts` (line 455). The last table row is 75; the new row takes 76.
- Class rows (`npm run class-row`): `lexReading:sameRole` is `detail:time` (`src/grammar/relations/same-role.ts:23`, `same-role-words.md#before-and-after`); `overlay:likeness:cite` is `detail:likeness` (`same-role.ts:153`, `same-role-words.md#same-role-like`); `overlay:likeness:h` (`src/grammar/clause/core.ts:230`), `overlay:exchange:h` and `overlay:proxy:h` (`src/grammar/relations/core.ts:156`, `:188`); `shared:distribute` is a link (`src/grammar/joins/structure.ts:229`).
- No fixture under `src/interpret/fixtures/` holds a same-role word or a likeness after a join, so no golden `.lp` moves.

## Decisions settled

None yet. The story leaves these open, each settled in C1:

- **The row's class.** Review later, as `engine-gap-classes.md#member-claims` states: its own commit and a line of the agent decisions ledger.
- **The rule a derived claim is written by** (a head beside the claim's own, or an entailment from the claim's term). Autonomous, *Following the grammar*.
- **What a derived claim keeps of its clause** (the other details, a chain's other members). Autonomous, *Following the grammar*.
- **The frames the step runs under** (a denial, a view, MAY). Autonomous, *Combining readings*.
