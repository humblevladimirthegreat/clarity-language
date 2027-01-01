---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "language"
  ],
  "kind": "split",
  "audit": "review"
}
---
Split the types of the grammar rows, the one file over the 1500-line ceiling, by moves alone, output unchanged.

**Why `review`:** the grammar-literal lint holds every file directly under `src/grammar/` to literals unless its `EXEMPT` list names it, so the two new files need an entry each there (step 4). The lines it leaves out are the ones it leaves out today as `types.ts`.

**Findings:**

- `source-size: src/grammar/types.ts:1501: 1629 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

**The change.** Line numbers are this refill's commit.

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. Move every declaration under the banner *claims* (1405-1629, 31 names from `Frame` to `DimensionTable`) to `src/grammar/claim-types.ts` with `npm run move-decl`, then the banner by hand.
3. Move every declaration under the banners *solver* and *family rows* (1041-1371, 22 names from `PLACEHOLDERS` to `DerivedFamilyRow`) to `src/grammar/solver-types.ts` the same way. That leaves about 1070 lines in `types.ts`. A dry run of each move alone passes, and `npm run -s deps -- --split src/grammar/types.ts "src/grammar/claim-types.ts:1405-1629;src/grammar/solver-types.ts:1041-1371"` prints only type imports between the three files, no cycle and no load-time read.
4. Add `claim-types.ts` and `solver-types.ts` to `EXEMPT` in `src/lint/grammar-literals.ts`, to the list in its header comment, and to the names its test checks. If a file under `src/realize/` comes to import one of them, give it a `typeOnly` entry beside that of `types.ts` in `src/realize/meaning.test.ts`.
5. Point each mention of a moved name at its new file: `docs/meta/form-tables.md:11` and `:13` (`FormTable`, `JobList`), `docs/meta/grammar-tables.md:151` and `:204` (`NOISE_KINDS`, `Claim`), `docs/meta/design-search.md:115` (`DimensionTable`), and the comments that `grep -rn 'grammar/types.ts' src scripts` shows beside one, such as `src/forms/map.ts:75`.
6. Each new file opens with a doc comment of one or two lines on what it holds. Check the moves with `npm run -s deps -- --check-move HEAD:src/grammar/types.ts src/grammar/types.ts src/grammar/claim-types.ts src/grammar/solver-types.ts`.

**Files:** `src/grammar/types.ts`, `src/grammar/claim-types.ts` and `src/grammar/solver-types.ts` (new), `src/lint/grammar-literals.ts` and its test, `docs/meta/form-tables.md`, `docs/meta/grammar-tables.md`, `docs/meta/design-search.md`; elsewhere only import lines and comments that name the file

## Definition of Done

- `npm run -s hygiene -- --check source-size` lists none of the story's files.
- `npm run -s deps -- --check-move` shows no change to a moved body.
- `npm run grammar-rows -- --lint` and `npm run lint:meta-docs` pass.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
