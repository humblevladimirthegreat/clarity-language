# forms-trade-generators: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 preflight.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (C1): open. `grammar-sets -- --write` settles from data files whose spellings moved, `generate:word` runs after it in the retie, and a test holds the first.
- D2 (C1): open. The retie runs `unassigned-rows`, `page-readers`, the solver goldens and the row golden, the stamp stop comes last, and the last lines name each command left.
- D3 (C1): open. `retie.md#closed-forms` lists what `--write` runs and what is left.

- C1 (D1, D2, D3): landable. One cluster, about 85k by `outline --cluster`.

Forecast: one phase, as the story's size says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3): `scripts/grammar-sets.ts`, `scripts/grammar-sets.test.ts`, `scripts/lib/retie-forms.ts`, `scripts/lib/retie-forms.test.ts`, `scripts/lib/retie-steps.ts`, `scripts/lib/retie-steps.test.ts`, `scripts/retie-docs.ts`, `docs/meta/procedures/retie.md`. Its proof is a trial trade in a scratch worktree, `tmp/scratch/trial`, removed at the end.

## Open files

None.

## Facts

- The cause of D1: `sets.generated.ts` is read as rows expand, and rows expand as modules load. Both the row registry that `grammar-sets.ts` imports and the parser modules that `parserInventories` imports (`word-shape-rows.ts`, `scope-rows.ts`, `enforce-rows.ts`) do so, so a stale set file stops every run before it writes.

## Decisions settled

- How the sets settle (autonomous): the members of the data sets, form tables and job lists need no parser module, so `--write` writes them first, keeps the other sets as the file has them, and goes on in a new process. The other way, expanding rows lazily, would touch every module that reads rows as it loads.
- What the retie does with the goldens (autonomous): it rebuilds them, as the lexicon retie does, rather than only naming the commands.
