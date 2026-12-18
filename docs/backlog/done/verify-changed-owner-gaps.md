---
{
  "epic": null,
  "after": [],
  "related": [
    "verify-changed-parallel-lints"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ]
}
---
Make a passing `npm run verify -- --changed` in a phase owner's own checkout mean the full `verify` passes on what it checked. Outside a unit worktree, it keeps as findings the stale generated blocks it now passes as the merge's to refresh, each naming its `--write`; and it selects the tests that read every grammar row file when a row file changes.

**Design authority:** the three changes below, their tests and the documentation lines they name, and only those. No lint, generator, row or test result changes.

## Why

The ledger opportunity `scoped-verify-before-full-verify` (`docs/meta/optimization-ledger.md`) found, over 7 retros and about 47 critical-path minutes, phase owners whose scoped check passed and whose full `verify` then failed on something in the scoped check's scope. `conducting.md#quiet-verification` now has the owner run its `--write`s before the scoped check, and skip the scoped check right before the full one. This story closes the two holes in the tool itself, so a scoped check that passes is worth its run.

1. **Stale blocks passed as expected.** `regeneratedBlockKeys` (`scripts/lib/changed-scope.ts`, about line 232, called in `scripts/verify.ts` about line 702) drops every stale cheat-sheet, read-by and grammar-rows block key the change explains, on any `--changed` run. That is right in a unit worktree: its leaf never runs `--write`, and `unit-worktree -- merge --generate` runs the generators after the merge. In the owner's own checkout nothing runs them before the full `verify`, which fails on them. In `rulings-compounds-pronouns` P1 (calls 61 to 63) and P5 (call 57) the scoped check passed and the full `verify` failed on a stale read-by block; in `gap-classes-clause-composition` P3 the owner spent about 1.2 min and 70k weighted tokens finding stale section stamps.
2. **Tests that read every row file.** `changedScope` picks a changed source's tests by its sibling, its direct importers (`importerTestsOf`, `scripts/verify.ts` about line 371), the tests that list its folders, and the doc-reads map. Seventeen tests read every row file through `GRAMMAR_FILES` (`src/grammar/index.ts`), among them `src/interpret/solve-fns.test.ts`, which counts translation rows. None imports a single row file (`src/grammar/joins/clauses.ts`, say) directly, so a change to one selects none of them. In `rulings-compounds-pronouns` P2 (call 78) the full `verify` failed after 1.1 min on `solve-fns.test.ts`.

## The change

1. **Stale blocks in the owner's checkout.** In `scripts/verify.ts`, apply `regeneratedBlockKeys` only when the check runs in a unit worktree (`inUnitWorktree`, `scripts/lib/wave-active.ts`). Elsewhere keep the keys, so the check fails on them as the full `verify` does, and end the failure with one `fix:` line per generator whose blocks are stale (`npm run page-readers -- --write`, `npm run grammar-rows -- --render --write`, `npm run cheat-sheet-blocks -- --write`), and for a stale stamp a `npm run grammar-rows -- --render <pages>` line that names the sections to confirm. A run checkout (`tmp/worktrees/<run>`) is an owner's checkout, not a unit worktree: confirm that `inUnitWorktree` tells the two apart, and that a snapshot baseline's worktree is neither. Test both sides.
2. **Row-registry tests.** When a changed path is a row file under `src/grammar/` (one `GRAMMAR_FILES` lists), select every test file that imports `src/grammar/index.ts` directly, from the same importer index, not a hand list, so a new such test is selected with no edit. In a wave, treat them as `importerTestsOf` treats a hub (`HUB_IMPORTERS`): leave them to the phase's `npm test`. Measure the selected tests' summed time in one shard and record it in the handoff; past about 60 s, select only the tests that count or list rows, and say in the handoff how they were chosen.
3. **Docs.** In `verify --help` (the `--changed` text) and `docs/meta/procedures/conducting.md#quiet-verification`, say that outside a unit worktree a scoped check fails on the stale blocks its change explains and names the `--write`. Keep the sentence that such a block counts as expected for a leaf.

## Definition of Done

- In an owner's checkout, `npm run verify -- --changed` fails on a stale read-by or grammar-rows block the change explains and prints the `--write` that refreshes it; in a unit worktree it passes them as before; a test covers each side.
- `changedScope` selects `src/interpret/solve-fns.test.ts` for a change to one row file under `src/grammar/`, with a test, and the handoff records the selected tests' summed time.
- `verify --help` and `conducting.md#quiet-verification` say what a scoped check does with stale blocks in each checkout.
- `npm run verify -- --since main` passes.
