---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes 7 follow-ups in this repo's checks: what the result cache and the tests' environment see, the checks run by hand and the start baseline, and the role letters that scripts and lints write by hand.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

Take first the three items tagged urgent: the import scan that misses a `createRequire` call, so that the cache can skip a test (Part 1); `npm run solver-laws`, which exits 1 on `main`; and the baseline that a machine of 16 GB can't finish (Part 2).

The item on `src/truth-check/pairs.ts` corrects one comment. `pair-truth-by-reach` rewrites the code around it and has no priority yet; the one built second rebases.

Parts, in order: Part 1, What the result cache and the tests' environment see; Part 2, The checks run by hand, and the start baseline; Part 3, Role letters written by hand.

## Part 1: What the result cache and the tests' environment see

**Items:**

- 2026-12-28 (`cache-unread-marks`, phase 1): **urgent:** it makes a check pass when it should fail. The import scan (`scanImports` in `scripts/lib/test-imports.ts`) does not follow `createRequire(import.meta.url)("../lib/x.ts")`, which loads a module as an import does. The result cache's key then holds that module by its name, and none of what it imports, until the test is recorded again. The one site is `mainBranch` in `.runner/node_modules/story-runner/src/hooks/deny-merge-main.mjs`, whose test's record lacked three modules of `.runner/node_modules/story-runner/src/lib/` and is made again. Have the scan follow such a call of a relative path, raise the number in `scanKey`, and test it in `scripts/lib/test-imports.test.ts`.
- 2026-12-28 (retro of `runner-machine-limits.md`): a test that `npm run test-doc-reads` starts can write in the machine's real folder. `scripts/test.mjs` (line 300) gives each test a throwaway one with `STORY_RUNNER_MACHINE`, but the environment that `scripts/test-doc-reads.ts` (line 38) builds does not, so `live-stats.test.ts` left a made-up load sample in `~/.local/state/story-runner/machine-load/`. Only that test and `machine-load.test.ts` were changed to name a folder of their own. Set the variable there too, best in one shared function that both scripts call, with a test.

**Files:** `scripts/lib/test-imports.ts`, `scripts/lib/test-imports.test.ts`, `.runner/node_modules/story-runner/src/hooks/deny-merge-main.mjs`, `scripts/test.mjs`, `scripts/test-doc-reads.ts`

## Part 2: The checks run by hand, and the start baseline

**Items:**

- 2026-12-29 (`solver-unread-sentences-2026-12-28`, C7): **urgent:** `npm run solver-laws` exits 1 on `main`. Two entries of `LAW_EXCEPTIONS` in `src/solver-laws/lists.ts` cover nothing any more, *the channel says what the claim rests on* (line 16) and *the ending says what the imagining is for* (line 22): most likely since `846011a64` gave those words marks of their own, a question with one asks for it (the probe gives the same answers on `main` and on this branch). Take both off, with any quote only they use, and run the laws again. No law breaks (128,606 questions asked).
- 2026-12-28 (`solver-unread-sentences-2026-12-28`, phase 1): **urgent:** it blocks the start baseline on a machine with 16 GB. `verify --baseline` runs every build job with no cache and holds 12.1 GB, so `.runner/node_modules/story-runner/src/lib/mem-guard.mjs` stops it at its limit (60% of the memory, 9.4 GB) and, with `MEM_GUARD_MAX_MB` raised, at its 2 GB floor. `BUILD_JOBS_AT_ONCE` limits the jobs at once: with 1 a full `verify` stays under the 9.4 GB limit there (642 s), and with 3, the number the build's help names for 16 GB, it does not. The baseline has not been tried with it. `TEST_SHARDS=2` runs a test shard out of heap.
- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 1): `finds` of the word-diff pass in `scripts/full-check.ts` (line 30) doesn't say that the pass also finds a choice listed as free whose order matters (`src/forms/word-diff.test.ts`).
- 2026-12-28 (retro of `truth-check-count-lists-and-same-role.md`): a comment in `src/truth-check/pairs.ts` (line 283, on an adverb of how or how much) cites `word-reach.md#order`, an anchor that page does not have. The section on the order of words is `word-reach.md#earlier-covers-later`, which line 32 of the same file cites. Correct the citation.

**Files:** `src/solver-laws/lists.ts`, `.runner/node_modules/story-runner/src/lib/mem-guard.mjs`, `scripts/full-check.ts`, `src/truth-check/pairs.ts`

## Part 3: Role letters written by hand

**Items:**

- 2026-12-28 (`engine-follow-ups-2026-12-28`, phase 1): role letters are still written by hand in a template in `scripts/cheat-sheet-blocks.ts` (lines 126, 168, 453, 456), `src/lint/template-trace.ts` (53, 132, 147), `src/lint/ageben-docs.ts` (226), `src/forms/respell.ts` (425, 459) and `NameRespell.vue` (37): `memberText("form.roleLetter", …)` writes one by its job.

**Files:** `scripts/cheat-sheet-blocks.ts`, `src/lint/template-trace.ts`, `src/lint/ageben-docs.ts`, `src/forms/respell.ts`, `docs/grammar/.vitepress/components/NameRespell.vue`

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix has a test that shows it
- Part 1: `npm test -- scripts/lib/test-imports.test.ts` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: `npm run solver-laws` exits 0
- Part 2: `npm run verify -- --baseline` stays under the memory guard's limit for a machine of 16 GB, shown by a run with that limit set
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: none of the lines the item names writes a role letter by hand, and what each file prints is unchanged
- Part 3: `npm test -- scripts/cheat-sheet-blocks.test.ts src/lint/ageben-docs.test.ts src/forms/respell.test.ts` passes
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
