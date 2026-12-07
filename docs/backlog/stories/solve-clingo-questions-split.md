---
{
  "status": "todo",
  "epic": "optimization.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "kind": "move",
  "audit": "auto"
}
---
Split two of the six banner sections of `src/interpret/solve.ts` (1340 lines) into their own files, `src/interpret/solve-clingo.ts` and `src/interpret/solve-questions.ts`, leaving `solve.ts` at about 830 lines. No output changes.

**The change.** `solve.ts` already has banners: *Clingo* (lines 84-196), *Explaining* (197-293), *Questions* (294-691, 398 lines), *Filling* (692-925), *Clashes* (926-1166), *What stands* (1167-1340). With `npm run -s move-decl`:

1. Move the *Clingo* section (every top-level declaration from line 84 to 196: `Run`, `bytes`, `tooLarge`, `Raw`, `call`, `consequences`, `worlds`, `splitAtom`, `Model` and the short helpers between them) plus the const `MAX_PROGRAM_BYTES` (line 37, imported by no other file) to a new `src/interpret/solve-clingo.ts`. `solve-clingo.ts` is then left with a type-only import of `SolveOptions` from `solve.ts`.
2. Move the *Questions* section (lines 294-691, from `isQuestionForce` through `couldBe`) to a new `src/interpret/solve-questions.ts`. It and `solve.ts` call each other's functions (`prepare`, `questionMay` one way; `explain`, `openReadings` the other): a function-only cycle, which the code layout page allows.

Take each name list from `npm run -s outline -- src/interpret/solve.ts` at the time. Move each banner by hand with the code under it, and give each new file a one- or two-line header. `solve.ts` keeps its path and the rest. Importers change their import lines only, and `solve.ts` re-exports nothing: `splitAtom` (1 file), `hits` (`src/interpret/solve-fns.ts`), `follows` (14 files, mostly tests), `couldBe` (4 files); `npm run -s deps -- --importers src/interpret/solve.ts` lists them. If the planner prefers smaller steps, the Clingo part first, then the Questions part, as two items of one phase.

**Evidence.**

- `src/interpret/solve.ts` is 1340 lines (`wc -l`), the fourth-largest hand-written file (`npm run -s deps -- --over 800`), past the 800-line soft target of the code layout page.
- `npm run -s deps -- --split src/interpret/solve.ts "src/interpret/solve-clingo.ts:84-196;src/interpret/solve-questions.ts:294-691"` reports no load-time read across files; the only value back-edge from the Clingo part into `solve.ts` is `MAX_PROGRAM_BYTES`, which moves with it.
- `src/interpret/solve-browser.ts` is a browser entry: nothing the new files reach may import `node:*` or `src/repo-paths.ts`; `src/browser-entries.test.ts` checks it.

**Files:** `src/interpret/solve.ts`, `src/interpret/solve-clingo.ts` (new), `src/interpret/solve-questions.ts` (new), and the importers of `splitAtom`, `hits`, `follows`, `couldBe` (import lines only).

**Definition of Done:** `npm run engine-diff -- --save --reuse` before the move; after it, `npm run -s deps -- --check-move HEAD:src/interpret/solve.ts src/interpret/solve.ts src/interpret/solve-clingo.ts src/interpret/solve-questions.ts` prints nothing; `npm run engine-diff -- --diff` (no difference); `npm run round-trip -- --check` (no change); `npm test` (it includes `src/browser-entries.test.ts`, which bundles `solve-browser.ts`).
