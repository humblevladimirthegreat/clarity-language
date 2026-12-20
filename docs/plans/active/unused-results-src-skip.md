**Status:** IN PROGRESS, 2026-12-20, phase 1 preflight.

**Landable cut:** none (C1 not yet committed).

## Work map

- D1 (byte-identical `lint-typed.ts` output and exit code): C1, open; the before output is saved in `tmp/scratch/typed-before.txt`.
- D2 (byte-identical `lint-unused-results.ts` output and exit code): C1, open; the before output is saved in `tmp/scratch/unused-before.txt`.
- D3 (`npm test -- scripts/lint-unused-results.test.ts scripts/lint-typed.test.ts` passes): C1, open.
- D4 (`npm run verify -- --changed` passes): C1, open.
- C1 (D1, D2, D3, D4): landable.

Forecast: one phase (C1 is one line of `scripts/lint-unused-results.ts`), matching `size` 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `scripts/lint-unused-results.ts:176-197` (`fileFindings`): compute `resultKind` only when `scriptRules`; drop `noGit`, which nothing else then reads. Settles D1, D2, D3, D4.

## Open files

None.

## Facts

- `fileFindings` line 195 calls `droppedPromise` whenever `scriptRules` is false, whatever `kind` is, so an `undefined` kind on the `src/` path changes no finding.

## Decisions settled

None: the story leaves no decision open.
