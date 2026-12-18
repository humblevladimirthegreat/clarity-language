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
    "language",
    "engine"
  ],
  "kind": "split",
  "audit": "review"
}
---
Split the two hand-written files over the 1500-line ceiling, `src/parse/resolve.ts` and `src/interpret/read.test.ts`, at clean points, by [splitting a file](../../meta/code-layout.md#splitting-a-file).

**Findings:**

- `source-size: src/parse/resolve.ts:1501: 1561 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`
- `source-size: src/interpret/read.test.ts:1501: 1523 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`

**The change.**

1. Run `npm run engine-diff -- --save --reuse` before the first edit.
2. `src/parse/resolve.ts` (1561 lines) has six banner groups today: the head 1-527, *Role pointers* 528-875, *Tag pronouns* 876-944, *Asides* 945-1091, *Hooked-join point-back* 1092-1196 and *As-of resume* 1197-1561. Measure with `npm run -s deps -- src/parse/resolve.ts`, then move the last two groups (1092-1561, about 470 lines, the landmark resumes) to a new `src/parse/resolve-landmarks.ts` with `npm run move-decl`, after `npm run -s deps -- --split` shows no load-time read across a cycle; take another tail group instead when `deps` shows these two too tied to the head. Each banner moves by hand with the code under it, and the new file opens with a one- or two-line doc comment. Importers change only their import lines.
3. `src/interpret/read.test.ts` (1523 lines) is shared helpers (lines 14-171: `tables`, `index`, `read`, the list helpers `stanceList` and `asList`) and then top-level `test(…)` calls. Move a run of tests on one topic (about a third of the file, found with `grep -n '^test(' src/interpret/read.test.ts`) to a new `src/interpret/read-<topic>.test.ts`, the helpers both files then need going to a helper module they both import (`move-decl`), never copied. Record the new test file with `npm run test-doc-reads -- --write FILE…`.
4. Check each move with `npm run -s deps -- --check-move REV:FILE NEWFILES…`, and run `npm run grammar-check` for the parser file.

**Files:** `src/parse/resolve.ts`, `src/interpret/read.test.ts`, `src/parse/resolve-landmarks.ts`, `src/interpret/read-<topic>.test.ts`, plus the import lines of the moved names' importers.

## Definition of Done

- `npm run -s hygiene -- --check source-size` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` ran before the first edit, and `npm run engine-diff -- --diff` shows no change after the last.
- `npm run round-trip -- --check` passes.
- `npm run grammar-check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.

**Audit:** moved to review: step 3's account of `src/interpret/read.test.ts` does not reproduce: `grep -n '^test(' src/interpret/read.test.ts` finds 0 lines (the tests sit in `describe(…)` blocks, at 26, 123, 138, 173, 611, …), and lines 14-171 are not only helpers (three `describe` blocks start at 26, 123 and 138, the helpers being 14-24 and 160-171); the line counts and `resolve.ts`'s banner lines do reproduce.
