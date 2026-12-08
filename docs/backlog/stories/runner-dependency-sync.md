---
{
  "status": "merging",
  "epic": null,
  "priority": 0.2,
  "after": [],
  "related": [
    "runner-hardening"
  ],
  "size": 2,
  "defer_until": null,
  "reload": true
}
---
Keep every checkout the queue runner builds in matched to its own `package-lock.json`. When the installed packages are out of date, the runner runs `npm ci` by itself, so a stale `node_modules` never shows up as a failed verify.

**Design authority:** none. This is runner tooling only. [queues.md](../../meta/procedures/queues.md) and [runs.md](../../meta/procedures/runs.md) change in the same commit as the code (see **Docs**).

## Why

On 2026-12-07 the runner stopped at `scope-traits-glossary (merging)` with *the full verify failed after the rebase onto main*. The story itself was fine. Commit `b83a61467` on `main` had added `d3-hierarchy` and `@types/d3-hierarchy` to `package.json` and `package-lock.json`, but nobody ran `npm install`. Every run worktree's `node_modules` is a symlink to the main checkout's (`makeWorktree` in `scripts/lib/run-queue-procs.ts`, and `scripts/unit-worktree.ts` for unit worktrees). So once the branch was rebased onto that `main`, `tsc` and the vitepress bundle could not find the package. The log showed a page of TS2307 and vite errors, none of which named the cause. `npm ci` from the lockfile would have fixed it. The local runner never installs anything; only the cloud path runs `npm ci`, and only when `node_modules` is missing (`scripts/lib/run-story-deps.ts`).

The user settled the one trade-off: the runner may install unattended, install scripts included, whoever made the lockfile change (the user on `main`, or a run's own branch).

## The change

1. **Staleness check.** Add a function that says whether a checkout's `node_modules` is out of step with its `package-lock.json`. Compare it with npm's own record of what is installed, `node_modules/.package-lock.json`. It is stale when that file is missing, or when an entry of the lockfile's `packages` (leaving out the root `""` entry) is missing from it or differs in `version`, `resolved` or `integrity`. A lockfile entry marked `"optional": true` that npm skipped on this platform is not stale; the lockfile has about 150 of them, so the check must not report stale right after a clean `npm ci`. For a checkout whose `node_modules` is a symlink, check what the link points to. It reads files only and takes milliseconds.
2. **One rule for every checkout.** Before anything builds or tests in a checkout, the `node_modules` it uses must pass the check against that checkout's own lockfile:
   - **The main checkout.** At launch and at `--resume`, before any slot starts, the runner checks the main checkout. If it is stale, it runs `npm ci` there and then starts. During a run the runner never runs `npm ci` in the main checkout, because every worktree linked to it would lose its packages in the middle of a phase. The next launch or resume fixes it. Worktrees fall back to the rule below in the meantime.
   - **A run worktree.** When `makeWorktree` makes it, after each rebase onto `main` (the rebase between phases and the merge rebase in `scripts/lib/run-queue-phases.ts`, before its `npm run verify`), and after the run merger finishes, the runner checks the worktree against its own lockfile. If the linked `node_modules` is stale for that lockfile, the runner removes the symlink and runs `npm ci` in the worktree, so the worktree gets a `node_modules` of its own. If the worktree already has its own directory and that one is stale, `npm ci` runs again in place. If the lockfile matches the main checkout's again and the main checkout's `node_modules` passes, the worktree may keep its own directory; it need not go back to the link. No unit runs in a run worktree at any of these points, so nothing is pulled from under a running check.
   - **A unit worktree.** No change: `scripts/unit-worktree.ts` already links to the real directory of the checkout it runs from, so it picks up a run worktree's own `node_modules`. Add a test that proves it.
3. **Heavy lock.** `npm ci` counts as a heavy run in `scripts/lib/heavy-lock.mjs` for the checkout it runs in: it takes that checkout's heavy lock and one of `HEAVY_SLOTS`, and appends its line to the heavy-run log. A scoped check in that checkout waits for it, as for a full verify.
4. **Log and failure.** Before `npm ci` the runner logs one line, `run-queue: <id> node_modules out of step with package-lock.json (<first 3 changed packages>, +N more); running npm ci in <checkout>`, without `<id>` for the main checkout at launch. It logs the time it took when it ends. The full npm output goes to `tmp/logs/queue/<id>-npm-ci.log` (`npm-ci.log` for the main checkout). If `npm ci` fails, the story stops with the reason `npm ci failed in <checkout> (package.json and package-lock.json may disagree); see <log>`. At launch, the runner refuses to start with the same message. A resume tries again.
5. **Cleanup.** The worktree's own `node_modules` is ignored by git (`.gitignore` matches `node_modules` at any depth) and goes when the run worktree is removed after the merge. Check that the removal path deletes a real directory as well as a link.

**Out of scope.** `.venv`, which is linked the same way. Running `npm install` or changing `package.json` or the lockfile. Installing in the main checkout while a run is going. The cloud path (`scripts/lib/run-story-deps.ts`) keeps its missing-`node_modules` check, but it may call the new staleness check if that is a one-line change.

## Docs

- `docs/meta/procedures/queues.md`, [starting, stopping, resuming](../../meta/procedures/queues.md#starting-stopping-resuming): the launch and resume check and its `npm ci` in the main checkout, and the refusal when it fails.
- The same page, [the loop](../../meta/procedures/queues.md#the-loop): the check after each rebase and the worktree's own `node_modules`. In the [slots](../../meta/procedures/queues.md#slots) paragraph, `npm ci` is one of the heavy runs.
- The same page, [stops](../../meta/procedures/queues.md#stops): the `npm ci` stop and its log.
- `docs/meta/procedures/runs.md`, [running in a worktree](../../meta/procedures/runs.md#running-in-a-worktree): `node_modules` is linked unless the worktree's lockfile needs its own.
- The `AGENTS.md` **Quiet verification** bullet lists the heavy builds; add `npm ci` run by the runner.
- The doc comments of `makeWorktree`, the merge step in `scripts/lib/run-queue-phases.ts`, and the header of `scripts/lib/heavy-lock.mjs`.

## Definition of Done

Each item below is a test that fails before the change, apart from the last two.

- The staleness check, on temp folders: in step when the hidden lockfile matches; stale on a missing hidden lockfile, an added package, and a changed `version` or `integrity`; in step when only skipped `optional` entries are missing; a symlinked `node_modules` is read through the link.
- The staleness check on the repo's real `package-lock.json` and `node_modules` after `npm ci` reports in step.
- `scripts/run-queue.test.ts` with the fake world:
  - A merge rebase that brings in a lockfile change: the run worktree's link is replaced, `npm ci` runs in the worktree before `verify`, the log has the line, and the merge goes on.
  - The same rebase with `npm ci` failing: the story stops with the `npm ci` reason, and `verify` never runs.
  - A rebase between phases with no lockfile change: no `npm ci`, and the link stays.
  - Launch with a stale main checkout: `npm ci` runs there before any slot starts. If it fails, the launch is refused.
- `scripts/unit-worktree.test.ts`: a unit worktree made from a run worktree that has its own `node_modules` links to that directory.
- `scripts/lib/heavy-lock.test.ts`: `npm ci` takes the checkout's heavy lock and a slot, and writes its heavy-run line.
- `npm run verify` passes.
- A hand check, noted in the phase report: in a scratch run worktree, add a package to the lockfile only, run the check, and see it report stale.
