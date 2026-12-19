# The scoped check's lints from the build's job table

**Status:** IDEA (2026-12-18). Written by the follow-ups refill `follow-ups-refill-2026-12-17` (area 4) from a cluster of follow-up items on `scripts/lib/changed-scope.ts`.

**Related:** [`scripts/lib/changed-scope.ts`](../../../../scripts/lib/changed-scope.ts) (`LINT_JOBS`), [`scripts/lib/build-jobs.ts`](../../../../scripts/lib/build-jobs.ts) (`BUILD_JOBS`), [`scripts/verify.ts`](../../../../scripts/verify.ts) (the `--changed` help), [`scripts/lib/verify-reuse.ts`](../../../../scripts/lib/verify-reuse.ts) (`READER_JOBS`), [testing](../../../meta/testing.md).

## Problem

`npm run verify -- --changed` runs `LINT_JOBS` (`scripts/lib/changed-scope.ts:52`), a hand copy of the lint jobs of the build's table `BUILD_JOBS` (`scripts/lib/build-jobs.ts:89`): same labels, same commands, written twice. Nothing ties the two, so a job added to the build reaches the scoped check only when its author remembers the second list, and the scoped check passes what the full verify then fails. Today the copy lacks four build jobs that need no site build and are not named in the help's list of what `--changed` skips (*no site build, `lint game`, eslint, flashcards or full test suite*, `scripts/verify.ts:159`):

- `lint test git` (`build-jobs.ts:107`, since `6f87725d7`);
- `lint cli entries` (`build-jobs.ts:108`);
- `grammar exceptions` (`build-jobs.ts:126`, since `4f563ca53`);
- `unassigned rows` (`build-jobs.ts:128`, since `f66f44fc0`).

Evidence, from follow-up items:

- 2026-12-17 (`grammar-follow-ups-2026-12-16`, phase 1): a scoped check passed with `docs/meta/unassigned-reserved.md` stale after a change to reservation rows, since `unassigned rows` is not in `LINT_JOBS`; `npm run unassigned-rows` said the page was stale. (The item's second half, `src/grammar/render-reserved.test.ts`, is selected since `2bda7daff`: a row file selects the tests that import `src/grammar/index.ts`.)
- 2026-12-18 (retro of `grammar-rows-impact.md`): `lint cli entries` is missing, so a `package.json` entry that does work before its parse passed `verify --changed` and failed only the full verify, twice in one phase.

Earlier fixes made one case at a time: `a40510b2c` (`forms-literal-lint` C3) added `lint form literals` to both lists by hand; `verify-worktree-fixes` added the `tsc -p` projects to `LINT_JOBS` after the scoped check missed a `tsc vitepress` error.

## Sketch

Build the scoped list from the table: `LINT_JOBS` becomes `BUILD_JOBS` less a named list of jobs the scoped check leaves out, each with its reason, and with the two jobs it runs differently:

```ts
/** Build jobs the scoped check leaves out, and why (the `--changed` help prints these). */
const NOT_SCOPED: Record<string, string> = {
  test: "run on the scoped test files instead",
  "lint ageben": "run on the changed pages instead",
  "lint game": "left out today, as the help says",
  "round-trip variants": "verify --since runs it when its key holds no pass",
  eslint: "left out today, as the help says",
  "docs:publish": "the site build",
  flashcards: "the flashcard decks, after the site build",
};
```

`lint typed` splits back into its three parts (or the scoped check runs `lint typed` as the build does and reads its parts with `splitParts`, `build-jobs.ts`), and root `tsc` stays conditional on a code change. A test in `scripts/lib/changed-scope.test.ts` asserts that every `BUILD_JOBS` label is either in `LINT_JOBS` or in `NOT_SCOPED`, so a new build job fails a test until someone places it. The help's list of skipped jobs is printed from `NOT_SCOPED`.

## Open questions

1. **Derive or only test.** (a) Derive `LINT_JOBS` from `BUILD_JOBS` as sketched; (b) keep the hand list and add only the test that every build job is in one list or the other. **Recommendation:** (a): one table, and the test still catches a job nobody placed (confidence: medium; (b) is the smaller change if the scoped commands must differ from the build's).
2. **Which of the four missing jobs the scoped check runs.** `grammar exceptions` and `unassigned rows` read the row files and are cheap; `lint test git` and `lint cli entries` read every test file and `package.json`. Each could also run only when its inputs changed (a row file, a test file, `package.json`), as `tsc` runs only on a code change. **Recommendation:** run all four always unless a measured run shows one over about 2 s, then gate that one on its inputs (confidence: low; no timings taken).
3. **Open stories it would trim.** `effect-foundation.md` replaces `tsc` with `effect-tsgo tsc` in both `scripts/lib/build-jobs.ts` and `scripts/lib/changed-scope.ts`; with one table it edits one. No other open story edits either list.
