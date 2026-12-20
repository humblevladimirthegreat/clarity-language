---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "script-speed",
  "audit": "auto"
}
---
A story of standing epic `optimization.md` (kind `script-speed`, audit `auto`), from the 2026-12-20 refill (scout S1): in the unused-results lint, compute an expression statement's result kind only for script files, where it is used, so the `lint typed` job does less type-checker work on `src/`. The lint's findings, output and exit code stay byte-identical.

## The change

In `scripts/lint-unused-results.ts`, `fileFindings` (`:193`) calls `resultKind(e, checker, scriptRules ? gitTypes : noGit)` on every expression statement, `src/` files included. For a `src/` file (`scriptRules` false) the result is never used: line 194 pushes a finding only when `scriptRules`, and line 195 calls `droppedPromise` whenever `scriptRules` is false. Each wasted call still runs `getAwaitedType(getTypeAtLocation(e))` and `callsDepsNpm` → `getResolvedSignature` (`:68`).

1. Line 193: call `resultKind` only when `scriptRules` (`const kind = scriptRules ? resultKind(e, checker, gitTypes) : undefined;`), and check that every later use of `kind` on the `src/` path tolerates `undefined` (lines 194 and 195 as they stand do).
2. Change nothing else: the rules, the messages, and the `void` branch at `:190`, which already skips `src/`.

**Files:** `scripts/lint-unused-results.ts`.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-20/S1.md`, `## unused-results-src-skip`. `lint typed` (`scripts/lint-typed.ts`, `scripts/lib/build-jobs.ts:117`) is the slowest lint of the last verify (`lint fallbacks` 12.0 s, `lint unused results` 18.9 s, `lint load order` 9.8 s); `time npx --no-install tsx scripts/lint-typed.ts` 30.0 s wall, 39.3 s user. Its CPU profile: `unusedResults` 8.71 s inclusive, of it `resultKind` (`scripts/lint-unused-results.ts:77`) 6.06 s. A probe running the three lints as `typedLints` does, the unused-results lint timed with `process.cpuUsage`: 15.1 to 16.5 s CPU as it is, 13.3 to 13.5 s with the change, the same findings hash (`ba506db76c606810`); about 2 s CPU and 1.5 s wall off every build and verify that runs the job.

## Definition of Done

- Before the change, `npx --no-install tsx scripts/lint-typed.ts > tmp/scratch/typed-before.txt 2>&1; echo $? >> tmp/scratch/typed-before.txt` is saved; after it, the same into `typed-after.txt`, and `cmp` finds the two byte-identical.
- The same for `npx --no-install tsx scripts/lint-unused-results.ts`.
- `npm test -- scripts/lint-unused-results.test.ts scripts/lint-typed.test.ts` passes.
- `npm run verify -- --changed` passes.
