---
{
  "epic": "follow-ups.md",
  "after": [
    "registry-leaf-entries",
    "backlog-store-folders",
    "backlog-store-types"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Make the optimize launcher's and the runner's help and comments say what the code does, and have the applier look up a deferred entry's commit on the branch it runs on.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-08 (`runner-fable-override.md` P2): the doc comment above the optimize step in `scripts/lib/run-queue-phases.ts` (about line 748) still names `npm run optimize -- --in-place`; the call now passes `--model <model>` first.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run optimize -- --help` leaves out four exit-1 cases: the main checkout off `main`, the tips file not on `main`, `git worktree add` refused, and a tips file outside the main checkout.
- 2026-12-09 (`meta-docs-procedures.md` P2): `npm run run-queue -- --help` names only part of what `--status` prints.
- 2026-12-09 (`meta-docs-always-loaded.md` P3): under the queue's `--in-place`, the optimization applier runs in the run worktree rather than its own from `main`, and a deferred entry's **Applied:** lookup (`git log … main -- <tips file>`) then finds no commit; look the commit up on the branch the applier ran on.
- 2026-12-09 (`meta-docs-procedures-by-task.md` P2): the comment at line 71 of `scripts/optimize.ts` names step 6 of *The applier* (`docs/meta/procedures/optimizations.md`) for the result file, which is step 7.

**The change.**

1. `scripts/lib/run-queue-phases.ts`, the doc comment above the optimize step (line 851): name the command as the call at line 872 runs it, `npm run optimize -- --model <model> --in-place <id>`.
2. `scripts/optimize.ts` line 71: the result file is step 7 of *The applier* in `docs/meta/procedures/optimizations.md` (line 271); change *step 6* to *step 7*.
3. `scripts/optimize.ts`, the header's exit paragraph (line 26): add the four exit-1 cases `apply` returns (lines 189-208, 224): a tips file outside the main checkout, `git worktree add` refused, the tips file not on `main`, and the main checkout off `main`. `--help` prints this header, so nothing else changes.
4. `scripts/run-queue.ts` line 13: make the `--status` line name all it prints (`main`, line 1131): the backlog by top-level item with each story's stage and stop and each park's decisions (`statusLines`, `scripts/lib/run-queue-status.ts`), the standing settings and the limits (`settingsStatusLines`), and the runner's line (`runnerLine`, `scripts/lib/runner-status.ts`: whether it runs, its stories and any stale-code note).
5. The deferred entry's commit under `--in-place`: in `docs/meta/procedures/optimizations.md`, step 3 of *The applier* (line 250) and the sentence at line 167, look the tips file's commit up on the branch the applier works on, `git log --diff-filter=A -1 --format=%h HEAD -- <tips file>`, not on `main`: from `main` it is the launcher's worktree branch made from `main`, which holds the same commit, and under `--in-place` it is the run branch, which holds the retro's commit while `main` does not yet. If the applier's agent file or its prompt in `scripts/optimize.ts` quotes the `main` form, change it the same way.

**Files:** `scripts/lib/run-queue-phases.ts`, `scripts/optimize.ts`, `scripts/run-queue.ts` (header), `docs/meta/procedures/optimizations.md`.

## Definition of Done

- `npm run optimize -- --help` names the four exit-1 cases.
- `npm run run-queue -- --help` names each part `--status` prints.
- `grep -n 'main -- <tips file>' docs/meta/procedures/optimizations.md` prints nothing.
- `npm run verify -- --changed`
