---
{
  "epic": "hygiene.md",
  "after": [
    "solver-taught-rows"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "engine"
  ],
  "kind": "split",
  "audit": "auto"
}
---
Split `src/interpret/translate.ts`, 4 lines over the 1500-line ceiling, so the `Translator` class's file falls well under it, with no change to what the solver translates.

**Findings:**

- `source-size: src/interpret/translate.ts:1501: 1504 lines, over the 1500-line ceiling; split it at a clean point (docs/meta/code-layout.md#splitting-a-file)`


**The change.**

1. Measure with `npm run -s deps -- src/interpret/translate.ts`. Its banner groups today: head 1-59, *The program* 60-242, *Terms* 243-488, *Rules* 489-526, *Readings* 527-1344, *After the readings* 1345-1468, *The entry* 1469-1504. Nearly every group is methods of the one class `Translator`, so the split is by methods to functions (`code-layout.md#methods-to-functions`).
2. Move the methods of *After the readings* (1345-1468), and of a part of *Readings* (527-1344) as well if the file would stay within 100 lines of the ceiling, to a new file beside it, `src/interpret/translate-after.ts` (name it by what it holds), with `npm run move-decl -- --method`. The new file imports `Translator` as a type only, and gets a leading doc comment of one or two lines. Check the mapping first with `npm run -s deps -- --split`, and that no load-time read crosses a cycle (`npm run lint:load-order`).
3. Only signature, call-site and `this` lines change; importers change only their import lines. Check the move with `npm run -s deps -- --check-move HEAD:src/interpret/translate.ts src/interpret/translate.ts src/interpret/translate-after.ts`.
4. Keep `Translator.reading()` and `term()` in `translate.ts`, since `docs/meta/solver.md:26` names them there; if either must move, update that line with it.

**Files:** `src/interpret/translate.ts`, `src/interpret/translate-after.ts` (new), and `docs/meta/solver.md` only if step 4 moves a method it names

## Definition of Done

- `npm run -s hygiene -- --check source-size` lists none of the story's files.
- `npm run engine-diff -- --save --reuse` before the first edit and `npm run engine-diff -- --diff` after the last show no change.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- `npm run verify -- --changed` passes, run once, last.
