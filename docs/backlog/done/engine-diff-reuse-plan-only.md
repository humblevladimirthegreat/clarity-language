---
{
  "status": "done",
  "epic": "optimization.md",
  "priority": 2,
  "after": [],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "other",
  "audit": "review"
}
---
Let `npm run engine-diff -- --save --reuse` keep its record across commits that touch only files the engines never read, so the start-of-phase save stops re-recording after every plan-only commit. Labeled `review`: kind `other`, and it lets a check keep an older record, which weakens the check if the path list is ever wrong.

**The change.** In `reusable()` (`scripts/lib/engine-diff-record.ts` lines 125-133), also keep the record when the record's head is an ancestor of HEAD, both trees are clean, and `git diff --name-only <record head> HEAD` lists only paths the engines never read. `scripts/engine-diff.ts` gathers that list and passes it in through `TreeState`, so `reusable` stays pure. When it reuses across commits it prints `engine-diff: record reused (<sha>, <n> plan-only commits since)`. Update the script's header sentence (about line 27) and the start-of-phase save sentence on `.claude/agents/conductor.md` line 40, which says the record is reused only when it *ran clean on `HEAD`*. The `--diff` and `--save` output is unchanged.

**Evidence.** `tips-from_grammar-tables-close-refactor.md` (under `docs/backlog/ideas/optimization/`; finding line 16, sketch 3 lines 22-23, open question line 27): in P2 to P11 of that run, every start-of-phase `--save --reuse` re-recorded, 0.7 to 0.8 minutes each, **about 7.3 critical-path minutes** in one run, though the only commits in between were under `docs/plans/`. It recurs in every phase of every plan whose units run `engine-diff` in worktrees. Still open: `reusable()` requires `saved.head === tree.head`, and `.claude/agents/conductor.md` line 40 runs the save *after the commit that opens the phase*, which always moves HEAD. A path test has a precedent: `--diff`'s `RecordOrigin.since` already counts the commits since the record that touch `docs/grammar`, `src` or `data` (`scripts/engine-diff.ts` near line 285).

**Files:** `scripts/lib/engine-diff-record.ts`, `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts` (it holds the record tests), `.claude/agents/conductor.md` (one sentence). `harness-diff-wait` runs after this story and changes the same files and the same `conductor.md` sentence.

**Open decisions:**

1. **The path list:** an allow-list of plan-only paths (`docs/plans/`, `docs/backlog/`, `tmp/`; the retro's option (a), which fails closed), or a deny-list of engine inputs shared with `since` (`docs/grammar`, `src`, `data`; option (b), one list, but it fails open when a new input folder appears). Recommended: (a), medium.

   **User decision (2026-12-07):** (a), an allow-list of plan-only paths (`docs/plans/`, `docs/backlog/`, `tmp/`), which fails closed.

2. **At all:** is a looser reuse rule acceptable for a check's record?

   **User decision (2026-12-07):** yes, with the allow-list of decision 1.

**Definition of Done:** `npm test -- scripts/engine-diff.test.ts` passes, with cases: a commit under `docs/plans/` reuses; one under `src/grammar/` re-records; a dirty tree re-records; a record head that is not an ancestor of HEAD re-records. Then, in a throwaway worktree on a throwaway branch (`git worktree add -b engine-diff-probe tmp/scratch/engine-diff-probe`), on a clean tree: `npm run engine-diff -- --save`, a commit touching only `docs/plans/`, and `npm run engine-diff -- --save --reuse` prints `reused`; then remove the worktree and delete the branch, so the probe commit never reaches the run branch. `npm run verify -- --changed` passes with no new errors.
