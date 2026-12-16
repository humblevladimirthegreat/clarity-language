# verify-records-and-move-decl-fixes: handoff

**Status:** IN PROGRESS, 2026-12-16, phase 1 preflight.

## Work map

- D1: C1, open (`npm test` of the four Part 1 test files)
- D2: C5, open (`test-times` after the full run; pack comparison recorded here)
- D3: C1, open (`not only this change` wording in `scripts/verify.ts`)
- D4: C4, open (`test-doc-reads` lists nothing)
- D5: C4, open (`build-job-reads` lists nothing)
- D6: C4, open (no `agent-decisions.md` in `scripts/lib/build-job-reads.json`)
- D7: C2, C3, open (`npm test` of `scripts/move-decl.test.ts` and `scripts/lib/deps.test.ts`)
- D8: C2, open (`deps --importers src/vowel-pitch.ts` names no `.vue` import as unused)
- D9: C3, open (`move-decl … --dry-run` of `scripts/backlog.ts cli` not refused, prints its `src/define-cli.mjs` import)
- D10: C5, open (`npm run verify -- --changed`)

## Done items that hold

none yet

## Closed files

none yet

## Clusters left

1. C1, Part 1 code: `scripts/test-times.ts`, `scripts/lib/test-shards.ts`, `scripts/lib/test-shards.test.ts`, `scripts/lib/verify.ts`, `scripts/lib/verify.test.ts`, `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/build-output.ts`, `scripts/lib/build-output.test.ts`, `scripts/test.mjs`. Settles D1, D3.
2. C2, deps alias: `scripts/lib/deps.ts`, `scripts/lib/deps.test.ts`, `scripts/deps.ts`. Settles D8, part of D7.
3. C3, move-decl: `scripts/move-decl.ts`, `scripts/move-decl.test.ts`. Settles D9, part of D7.
4. C4, records, after every test edit: `scripts/lib/test-doc-reads.json`, `scripts/lib/build-job-reads.json`. Settles D4, D5, D6.
5. C5, the full verify, then `npm run -s test-times` and its comparison written here. Settles D2, D10.

## Open files

none

## Facts

- `verify-job-speedups` has landed: `importersOf` in `scripts/lib/deps.ts` (about line 733) has the `/<stem>` prefilter that Part 3 step 5 says to extend.

## Decisions settled

none

## Decisions for the user

none
