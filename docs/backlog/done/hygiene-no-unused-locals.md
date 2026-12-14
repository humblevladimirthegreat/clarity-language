---
{
  "epic": "hygiene.md",
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "areas": [
    "engine",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Turn on `noUnusedLocals` in the root `tsconfig.json` and clear every error it reports, so an unused import, local, function or type fails `npm run typecheck` from then on.

**Reproduction:** `npx --no-install tsc --noEmit --noUnusedLocals --incremental false` → 76 errors in 60 files (68 `TS6133`, 7 `TS6196`, 1 `TS6192`), about half in test files: `src/parse/` 12, `src/interpret/` 11, `scripts/lib/` 26, the rest spread over `scripts/` and `src/`. `scripts/runner-ui/tsconfig.json` and `docs/grammar/.vitepress/tsconfig.json` both extend the root config, so the flag reaches them too: `vue-tsc --noEmit --noUnusedLocals -p docs/grammar/.vitepress` reports 14 errors, all in `src/parse/` and `src/interpret/` files, and `scripts/runner-ui` none.

**Kind `other`, audit `review`:** `noUnusedLocals` is not a check `npm run hygiene` runs, and four errors are in the runner's machinery (`scripts/run-queue.ts` line 54, `scripts/lib/run-queue-life.ts` line 34, `scripts/lib/run-queue-world.ts` lines 3 and 4), all unused imports.

**The change.**

1. Add `"noUnusedLocals": true` to `compilerOptions` in `tsconfig.json`, beside the other strictness flags.
2. **Unused imports, by tool (about 66 of the errors).** A one-off probe in `tmp/scratch/` builds a TypeScript language service over `tsconfig.json` (the installed `typescript`, no new dependency), and for each unused-locals diagnostic that falls inside an `import` declaration applies the `unusedIdentifier` code fix from `getCodeFixesAtPosition`, which drops the name, or the whole declaration for `TS6192`. Never `organizeImports`: it also reorders and merges imports, so its diff is not removals alone. Commit the result on its own before any hand edit, so its diff stands alone.
3. **Unused declarations, by hand (about 10).** Never by the `unusedIdentifier_delete` fix-all: read each one in its context first, since a value computed and never read, or a helper never called, may be a use that was meant and lost. Today's list:
   - `scripts/lib/backlog-doctor.ts:68`: `const BEFORE_MERGE`
   - `src/english-helper/analyze.test.ts:250`: `const listed`, a helper no test calls
   - `src/interpret/equal.ts:330`: `const none`
   - `src/lexicon-search.test.ts:150`: `const attached = attachOverlays(rows, overlays)`, computed and never asserted
   - `src/parse/classify.ts:807`: `const family = word.family`
   - `src/parse/scope.ts:225`: `const TONE`
   - `src/retie/verify.ts:144`: `const was = before.shape.roots[i]!`, which reads like a dropped comparison
   - `src/word-converter.ts:19`, `:23`, `:27`: functions `phonemeWords`, `isConsonantPhone`, `letterOf`, never called

   Delete each one, since output does not change, and give it a verdict for the final report: *dead* (nothing was meant to use it) or *possible bug* (what it looks meant for). Wiring one in is a behaviour change, so it is left to a follow-up the user decides on.
4. Never silence an error: no `_` rename, no `void x`, no `@ts-ignore` or `@ts-expect-error`, no new export added only to keep a name alive. A removal that leaves another declaration unused shows up on the next `npm run typecheck`; repeat until it reports nothing.

**Files:** `tsconfig.json` and the files the reproduction lists; nothing under `data/` or `docs/grammar/`.

## Definition of Done

- `tsconfig.json` sets `"noUnusedLocals": true` in `compilerOptions`.
- `npm run typecheck` passes, with no `@ts-ignore`, `@ts-expect-error`, `_` rename or `void` added to silence an unused-locals error (`git diff main` shows none).
- `npm run engine-diff -- --save --reuse` run before the first `src/` edit, and `npm run engine-diff -- --diff` after the last, shows no change.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- The unused imports were removed by the code-fix probe in a commit of their own, with no hand edit in it.
- The final report lists every unused declaration removed by hand, with its file, line and verdict (*dead* or *possible bug*, and what it looks meant for).
- `npm run verify -- --changed` passes, run once, last.
