---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [
    "effect-foundation"
  ],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Builds the lint list of `npm run verify -- --changed` from the build's own job table, so a job added to the build reaches the scoped check without a second edit, and adds the four jobs it misses today.

**Ideas:**

- `scoped-jobs-from-build-jobs.md`, *The scoped check's lints from the build's job table*:

  > `npm run verify -- --changed` runs `LINT_JOBS` (`scripts/lib/changed-scope.ts:52`), a hand copy of the lint jobs of the build's table `BUILD_JOBS` (`scripts/lib/build-jobs.ts:89`): same labels, same commands, written twice. Nothing ties the two, so a job added to the build reaches the scoped check only when its author remembers the second list, and the scoped check passes what the full verify then fails. Today the copy lacks four build jobs that need no site build and are not named in the help's list of what `--changed` skips (*no site build, `lint game`, eslint, flashcards or full test suite*, `scripts/verify.ts:159`):
  >
  > - `lint test git` (`build-jobs.ts:107`, since `6f87725d7`);
  > - `lint cli entries` (`build-jobs.ts:108`);
  > - `grammar exceptions` (`build-jobs.ts:126`, since `4f563ca53`);
  > - `unassigned rows` (`build-jobs.ts:128`, since `f66f44fc0`).
  >
  > Evidence, from follow-up items:
  >
  > - 2026-12-17 (`grammar-follow-ups-2026-12-16`, phase 1): a scoped check passed with `docs/meta/unassigned-reserved.md` stale after a change to reservation rows, since `unassigned rows` is not in `LINT_JOBS`; `npm run unassigned-rows` said the page was stale. (The item's second half, `src/grammar/render-reserved.test.ts`, is selected since `2bda7daff`: a row file selects the tests that import `src/grammar/index.ts`.)
  > - 2026-12-18 (retro of `grammar-rows-impact.md`): `lint cli entries` is missing, so a `package.json` entry that does work before its parse passed `verify --changed` and failed only the full verify, twice in one phase.
  >
  > Earlier fixes made one case at a time: `a40510b2c` (`forms-literal-lint` C3) added `lint form literals` to both lists by hand; `verify-worktree-fixes` added the `tsc -p` projects to `LINT_JOBS` after the scoped check missed a `tsc vitepress` error.

**State at the refill (2026-12-22):** holds. `LINT_JOBS` is `scripts/lib/changed-scope.ts:52` (27 labels) and `BUILD_JOBS` is `scripts/lib/build-jobs.ts:101` (34 jobs, 37 labels). The same four jobs are missing, and the help (`scripts/verify.ts:146-172`) still does not say so. The other seven build jobs outside the list are left out on purpose: `test` and `lint ageben` (run on the scope), `lint game`, `round-trip variants` (`--since` runs it), `eslint`, `docs:publish` and `flashcards`.

**Cases so far:** each new lint is one line in each list, written by hand.

- Late in the scoped list: `f860dc936` (`tsc vitepress`, `tsc runner-ui`).
- Added to both by hand: `d0e183bff`, `ec702283c`, `1af176306`, `e9f438c54`, `3fb3174f4`, `5981d87ce`, `1e0f6cf29`, `d89165be3`, `a40510b2c`, and since the idea was written `c646d13ef` (`lint inventory sides`).

**Cases still open:** `lint test git` (`6f87725d7`), `lint cli entries` (`70bf7697b`), `grammar exceptions` (`4f563ca53`) and `unassigned rows` (`f66f44fc0`). The runner's gate uses the same list, so a phase's gate misses them too. The cost is in what gets through: a stale `unassigned-reserved.md` once, and a full verify that failed twice in one phase.

**Open stories it would trim:** `effect-foundation` replaces `tsc` in both `scripts/lib/build-jobs.ts` and `scripts/lib/changed-scope.ts`; with one table, `tsc runner-ui` is one edit. Root `tsc` has no build job and stays in `changed-scope.ts`.

## Open decisions

1. **One table, or two lists.** Nothing ties the scoped list to the build's table.
   - (a) Build the scoped list from `BUILD_JOBS`, less a named list of the jobs it leaves out, each with its reason, which the help prints. A test fails when a build job is in neither. One phase.
   - (b) Keep the hand list and add only that test. Less than a phase; each new lint is still two edits, but none is forgotten.
   - (c) Carry on by hand, adding the four now. A few lines, and the next lint can be forgotten again.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The commands already match but for the path to `tsx`, and a list of what is left out, with reasons, tells you what a green scoped check did not look at.

   **User decision (2026-12-23):** (a). The commands already match but for the path to `tsx`, and a list of what is left out, with reasons, tells you what a green scoped check did not look at.

2. **When the four run.** Timed one at a time on 2026-12-22 under load: `lint test git` 1.2 to 1.4 s, `lint cli entries` 1.1 to 1.2 s, `grammar exceptions` and `unassigned rows` 0.5 to 0.6 s. The first run after a cold start took 5.6 to 9.1 s each, as two lints already in the list did.
   - (a) Always, as every other lint in the list.
   - (b) Only when their inputs changed (a row file, a test file, `package.json`).

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a). They run side by side with the rest and each is under the 2 s the idea set as its limit; a gate on inputs is one more list to forget.

   **User decision (2026-12-23):** (a). They run side by side with the rest and each is under the 2 s the idea set as its limit; a gate on inputs is one more list to forget.

## The change

Written for the recommended picks.

1. In `scripts/lib/changed-scope.ts`, replace the hand list (lines 47-83) by `BUILD_JOBS` less `NOT_SCOPED`, a record from each left-out label to its reason: the seven named above. Put root `tsc`, which the build has no job for, first.
2. **The commands differ.** The build says `tsx`, `tsc` and `vue-tsc`; the scoped list runs them from `node_modules/.bin/`, while `node` stays bare. `sinceBuildJobs` (`scripts/verify.ts:523`) already turns a build job into a scoped one but prefixes every command, which would break `lint md balance` (`node`). Move that conversion into one function in `scripts/lib/build-jobs.ts` that leaves `node` and `npm` alone, and use it at both sites.
3. **`lint typed`** is one build job that reports four labels. Keep the scoped check's four scripts and labels, by a table from each part to its script; or run the one job and split its output with `splitParts`, if a timing shows that it is faster. `runJobs` (`scripts/verify.ts:531`) prints one status line a job, so the second needs a change there.
4. `scopedJobs` (`changed-scope.ts:95`) still runs `tsc` only on a code change and a `-p` project only when it is in scope; `READER_JOBS` (`scripts/lib/verify-reuse.ts`) still filters by label.
5. The help of `--changed` (`scripts/verify.ts:146-172`) prints the left-out jobs from `NOT_SCOPED`.
6. Tests: every label of `BUILD_JOBS` is in the scoped list or in `NOT_SCOPED` and never in both (`scripts/lib/changed-scope.test.ts`, beside lines 113-117 and 150-156); the converter keeps `node` bare.
7. Under 1 (b), only step 6's first test and the four jobs. Under 2 (b), each of the four runs when a path of its inputs is in the scope.

If `effect-foundation` has landed first, its `effect-tsgo tsc` commands are in both lists; keep them.

**Files:** `scripts/lib/changed-scope.ts`, `scripts/lib/changed-scope.test.ts`, `scripts/lib/build-jobs.ts`, `scripts/lib/build-jobs.test.ts`, `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/verify-reuse.test.ts`.

## Definition of Done

- `npm test -- scripts/lib/changed-scope.test.ts scripts/lib/build-jobs.test.ts scripts/lib/verify-reuse.test.ts scripts/verify.test.ts`
- `npm run verify -- --help` lists the jobs the scoped check leaves out, each with its reason
- With one entry of `docs/meta/unassigned-reserved.md` edited by hand and not committed, `npm run verify -- --changed` fails on `unassigned rows`; the edit is then undone
- `npm test`
- `npm run verify -- --changed`
