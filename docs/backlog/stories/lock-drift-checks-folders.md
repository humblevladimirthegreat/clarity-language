---
{
  "epic": "optimization.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
A story of standing epic `optimization.md` (kind `other`, audit `review`), from the 2026-12-26 refill (scout S4): the check that keeps a checkout's packages in step looks for the packages themselves, not only for npm's record of them, so a missing one is installed before a phase starts. With every package in place, no output changes.

It takes sketch 1 of `tips-from_hygiene-dead-exports-2.md`, which seven later retros ask for too: `tips-from_build-jobs-seed-by-field.md` 1, `tips-from_forms-trade-compound-joins.md` 2, `tips-from_forms-tree-trade-trial-3.md` 3, `tips-from_hygiene-refill-2026-12-25.md` 1, `tips-from_hygiene-reword-editor-pages.md` 1, `tips-from_hygiene-split-translate-read.md` 1 and `tips-from_agent-ideas-refill-2026-12-25.md` 2. It also takes sketch 3 of `tips-from_forms-trade-compound-joins.md`, which builds on it.

## The change

1. **The check.** `lockDrift` (`scripts/lib/node-modules-sync.ts:54`) compares `package-lock.json` with npm's hidden lockfile, `node_modules/.package-lock.json`. Have it also count an entry as changed when the hidden lockfile lists it and its folder is missing. Look under the real `node_modules`, through the link, as `hiddenLockFile` does, and only for keys that start with `node_modules/`. An optional entry that the hidden lockfile lacks stays in step, as today. Its callers then repair what they repair now: the main checkout at a launch or reload (`launchSync`, `reloadSync`) and a run worktree when the runner makes or rebases it (`syncCheckout`). `needsInstall` (`scripts/lib/run-story-deps.ts:84`) and the runner UI's launch message (`scripts/lib/runner-launch.ts:80`) read the same function.
2. **The baseline.** Have `verify -- --baseline` ask `lockDrift` before it takes the heavy slot. When a package is missing, it exits 1, names the package, and prints the repair that `missingPackageHint` (`scripts/verify.ts:436`) prints. So no baseline built without a package is saved, or filed in the clone's shared store for others to reuse. Keep `missingPackageHint` for a fault the check does not see.
3. **The import.** `node-modules-sync.ts` imports `run-queue-procs.ts`, which `verify.ts` should not load: move `lockDrift` and its helpers to a module of their own if it does.
4. **The words.** Correct *it reads files only* in the header of `node-modules-sync.ts` and in `docs/meta/procedures/queues.md#dependency-sync`, and the doc comment of `lockDrift`.

**For the review:**

- The runner installs packages by this check, so it is runner machinery in effect, though `node-modules-sync.ts` is not on the always-review list by name. The retros' reason: "it changes the check the runner installs packages by, which is no unattended kind".
- Step 2 makes a command refuse where it now runs. The retro recommends refusing (medium confidence). The other way is to run and file nothing.
- Two urgent items of `docs/backlog/follow-ups.md`, from the retros of `hygiene-dead-exports-2` and `forms-trade-compound-joins`, repair the main checkout and the shared store as they are now. This story does not replace them.

**Files:** `scripts/lib/node-modules-sync.ts` and its test, whose fixtures write a hidden lockfile with no folders and so need some; `scripts/verify.ts`, `scripts/verify.test.ts`, `docs/meta/procedures/queues.md`, and a new module if step 3 needs it.

## Evidence

Scout file `docs/plans/run-state/optimization-refill-2026-12-25/S4.md`, `## lock-drift-checks-folders`.

- Eight runs of 2026-12-26 paid for one missing package, `xstate`: about 610k weighted tokens and 19 critical-path minutes by their retros. The cause is certain, the amounts less so. The refill that wrote this story met it as a ninth.
- In the main checkout, of the 440 entries of the hidden lockfile one has no folder, `node_modules/xstate`. Looking for all of them took 8 ms with the read.
- `tmp/state/heavy-runs.jsonl` holds 19 `npm-ci.mjs` runs on 2026-12-26, in 19 checkouts. They waited 757 s and ran 156 s in all.
- How the folder went missing is not known.

## Definition of Done

- `npm test -- scripts/lib/node-modules-sync.test.ts` passes, with new cases: a listed package with no folder is stale and named; the same through a linked `node_modules`; a scoped package (`@s/c`); an optional entry that the hidden lockfile lacks stays in step.
- `npm test -- scripts/verify.test.ts scripts/lib/run-story-deps.test.ts scripts/lib/runner-launch.test.ts` passes, with a case where `--baseline` refuses a checkout that lacks a package: exit 1, the package named, the repair printed, no baseline saved and none filed.
- In a checkout with every package, `lockDrift` finds nothing, and a `verify -- --baseline` prints and saves what it did before.
- `docs/meta/procedures/queues.md#dependency-sync` says what the check reads.
- `npm run verify` passes.
