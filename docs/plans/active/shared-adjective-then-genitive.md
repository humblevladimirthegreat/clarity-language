# A list's shared adjective, then `om`: handoff

**Status:** IN PROGRESS (2026-12-26, phase 1, preflight)
**Landable cut:** none (nothing is built yet)

## Work map

- D1 (the idea built): C1, C2, open. The idea was checked: the six sentences of the story's table read as it says.
- D2 (the page states decisions 1 and 2, its row holds the reading): C1 for decision 1, C2 for decision 2, open
- D3 (tests on the six sentences): C1, C2, open
- D4 (`npm run realize` writes the three back): C1, C2, open
- D5 (one commit and one ledger line for each decision): C1, C2, open
- D6 (`engine-diff -- --diff`): C2, open
- D7 (`round-trip -- --check`): C2, open
- D8 (`npm run build`): C2, open, by the full `verify`
- D9 (`npm test`): C2, open, by the full `verify`
- D10 (`verify -- --changed`): C2, open, by the full `verify`

Clusters:

- C1 (D1, D2, D3, D4, D5): landable. Decision 1, after every join but a rank one: `sharedHookJoin` (`src/parse/scope.ts:517`), which the reader's `sharedHookList` and the gloss share; the test at `src/interpret/read-audit.test.ts:262`; the realizer's shared words (`src/realize/lists.ts`); the rows `shared.distribute` (`src/grammar/joins/structure.ts`) and `hookJob.genitive` (`src/grammar/relations/core.ts`); `list-structure.md#a-word-for-the-whole-list`, `social-ties.md#genitive`.
- C2 (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10): landable. Decision 2, the same after a rank join, in the same files, then the story's checks.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5): the files its line names.
2. C2 (D1, D2, D3, D4, D5, D6, D7, D8, D9, D10): the same files.

## Open files

None.

## Facts

- `zal gamahum garolem om …`: only the first `/ɡ/` word after the join is SHARED, the second is the predicate.
- `gewem blodozel blogozel bal gamahum`: a plain `/ɡ/` word after a hosted list is the outer noun's, so `om` after it is that noun's, as now.

## Decisions settled

1. **Whose `om` is after an `a` list's shared adjective.** Every item's (the story's decision 1, option (a)). Review later, medium.
2. **The same after a rank join.** Yes (the story's decision 2, option (a)). Review later, medium.
3. **Which hooks.** `om` alone. Autonomous (following the grammar): `om` is the hook that comes after its noun's `/ɡ/` words (`social-ties.md#genitive`), and on one noun any other hook there is already the clause's (`zodozel gamahum el blohahal vowurol.`).
