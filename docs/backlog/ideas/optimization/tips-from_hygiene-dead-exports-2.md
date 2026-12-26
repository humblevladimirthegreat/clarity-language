# Tips from hygiene-dead-exports-2

**Status:** IDEA, 2026-12-26 (retro of `hygiene-dead-exports-2.md`).
**Related:** [dependency sync](../../../meta/procedures/queues.md#dependency-sync), [`scripts/lib/node-modules-sync.ts`](../../../../scripts/lib/node-modules-sync.ts)

One phase, no subagents: 309k weighted tokens, $1.00, 13 minutes. The effort (`medium`) fitted: each item named its exact change, and a check decided each one.

## Problem

1. **The runner's package check called a worktree in step when a package was missing** (high confidence on the cause, medium on the saving). About 55k weighted avoidable, and about 1.5 critical-path minutes. It should have cost the owner nothing: the runner's own `npm ci` takes about 7 seconds.
   - In P1, `typecheck` (call 13) failed in `src/plan/xstate.ts`, since the linked `node_modules` had no `xstate`. Calls 14 to 17 (56k) looked for the reason, read the dependency sync section and `scripts/npm-ci.mjs`, installed the packages and ran `typecheck` again.
   - `lockDrift` compares `package-lock.json` with the hidden lockfile, `node_modules/.package-lock.json`, and never looks for the packages. The main checkout's hidden lockfile lists `xstate`, but `node_modules/xstate` is not there.
   - `plan-run` P1 caused the mismatch. It ran `npm install --package-lock-only --save-exact xstate@5.33.5` while its `node_modules` was still a link, and npm wrote the hidden lockfile through the link. The file's time (10:38:09 ET) falls between that command's start and the `npm ci` after it. The same command in a temporary folder with a linked `node_modules` did the same: a hidden lockfile that names `xstate`, and no package.
   - Two other sessions hit it the same day and ran `npm ci` by hand: the applier of `plan-run` (17:06 UTC) and the owner of `forms-trade-compound-joins` (17:18 UTC). Their cost is not in the total.
   - Until the main checkout is repaired, each new worktree starts without the package. A reload does not repair it, since it asks `lockDrift` too.

Below the threshold: the preflight handoff took three tries at `handoff-check` (calls 8 to 10, about 17k beyond the first call). The first try left out the story argument, and the second named no Done item under *Clusters left*.

## Sketch

1. **Look for the packages, not only their record.** In `lockDrift` (`scripts/lib/node-modules-sync.ts`), also count an entry as changed when the hidden lockfile lists it but its folder is missing from the `node_modules` the checkout uses, through the link when it is one. An optional package missing from the hidden lockfile stays in step. Add a case to `scripts/lib/node-modules-sync.test.ts`, whose fixtures write a hidden lockfile with no package folders and so need them, and change *reads files only* in `queues.md#dependency-sync` if it no longer fits.
   - **Confidence:** high
   - **Tier:** `needs-user: it changes the check the runner installs packages by, which is no unattended kind`
   - **Probe:** `phase-owner: bash /npm-ci\.mjs/`
