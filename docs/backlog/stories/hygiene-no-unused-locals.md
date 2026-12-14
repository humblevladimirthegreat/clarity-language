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
2. Run `npm run typecheck` and fix each error at its cause: remove an unused import (the whole declaration for `TS6192`), local, function, constant or type. Never silence one: no `_` rename, no `void x`, no `@ts-ignore` or `@ts-expect-error`, no new export added only to keep a name alive.
3. A removal that leaves another declaration unused shows up on the next `npm run typecheck`; repeat until it reports nothing.
4. A declaration whose removal looks like it drops an intended use (a value computed and never read, a helper its neighbours suggest should be called) may be a bug. Delete it anyway, since output does not change, and list each one with its file and line in the final report for the user.

**Files:** `tsconfig.json` and the files the reproduction lists; nothing under `data/` or `docs/grammar/`.

## Definition of Done

- `tsconfig.json` sets `"noUnusedLocals": true` in `compilerOptions`.
- `npm run typecheck` passes, with no `@ts-ignore`, `@ts-expect-error`, `_` rename or `void` added to silence an unused-locals error (`git diff main` shows none).
- `npm run engine-diff -- --save --reuse` run before the first `src/` edit, and `npm run engine-diff -- --diff` after the last, shows no change.
- `npm run round-trip -- --check` passes.
- `npm test` passes.
- The final report lists each removal that looked like a dropped use, or says there were none.
- `npm run verify -- --changed` passes, run once, last.
