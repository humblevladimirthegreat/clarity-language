# Harness diff wait: block on a background engine-diff or sweep run

**Status:** READY, 2026-12-07, planned by the run queue. No phase started.

**Epic:** `optimization.md`, story `harness-diff-wait.md`: `npm run engine-diff -- --wait` and `npm run sweep -- --wait`, a lock the running harness diff holds, and the conductor's harness-diff sentence naming `--wait`. Per the user's decisions of 2026-12-07 on the story: `--wait` on the script, and no `tail -f` deny pattern in `scripts/hooks/guard-wait-loop.mjs`.

**Related:** `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`, `scripts/sweep.ts`, `scripts/lib/heavy-lock.mjs`, `.claude/agents/conductor.md`, [conducting.md, harness diff](../../meta/procedures/conducting.md#phases).

## Implementation plan

One phase, run with subagents ([running with subagents](../../meta/procedures/conducting.md#running-with-subagents), step 9): unit W1 in its own worktree. At the end of the phase, and if the run stops partway, the conductor [consolidates this plan](../../meta/procedures/conducting.md#consolidate) before the session ends.

What the code holds now (read on this tree):

- `scripts/engine-diff.ts` (481 lines): `main` at lines 411-478 parses `--save`, `--diff`, `--reuse` and exits 2 with `USAGE` (line 403) when neither `--save` nor `--diff` is given (line 416). A run of the engines calls `holdHeavyLock(ROOT)` (line 452), which re-runs the script under the checkout's heavy lock and a heavy slot. The `--diff` summary ends with `engine-diff: … full list in …` (line 465), and on a difference with `process.exit(1)` (line 469). `SAVED` and `LOG` are `tmpPath("state", "engine-diff.json")` and `tmpPath("logs", "engine-diff.txt")` (lines 101, 103). The `--reuse` branch (lines 425-437) returns before any engine runs.
- `scripts/lib/heavy-lock.mjs`: `holdLock(lock, held, shared, waitingFor)` (lines 208-224) re-runs the script under `flock` (`-s` when shared) with `held`=1 in the environment, printing one *waiting for …* line on stderr when the lock is taken. `holdRecallLock` (lines 202-205) and `recallLockPath` (lines 96-100, `RECALL_LOCK_PATH` overrides it) are the precedent: `english-helper-recall --check` holds it exclusive, `english-helper-recall --wait` takes it shared and exits 0 (`scripts/english-helper-recall.ts` lines 120-122). Types are in `scripts/lib/heavy-lock.d.mts`. The file's header comment (lines 1-30) describes each lock.
- `scripts/sweep.ts` (54 lines): `--save`, `--diff`, `--texts`; it takes no lock. Its tests are `scripts/lib/sweep.test.ts`.
- `.claude/agents/conductor.md` line 40: the harness-diff bullet (*When the plan has a per-phase harness diff …*), which already says *Never wait on any background run with a loop: `pgrep -f` inside …*. `docs/meta/procedures/conducting.md` line 288 is the same rule for an interactive conductor (*It never waits on a background save with a loop.*).

### Phases

- **P1, the wait (units: W1).** W1 adds the lock and `--wait` to both scripts, their tests, and the sentence on `conducting.md`, and drafts the `conductor.md` sentence as exact old and new text, which the conductor applies after the merge (workers never edit `.claude/`). One unit: the two scripts share the lock helper in `scripts/lib/heavy-lock.mjs`, so splitting them would put an order inside the phase.

### Units

**W1 Harness lock and `--wait`.**
Agent `worker`, `model: opus`, effort `high`; no procedure.
(1) **The lock and `engine-diff --wait`.** In `scripts/lib/heavy-lock.mjs`, add a harness lock beside the recall lock, built on `holdLock`: `harnessLockPath(root, name, env)` gives `<name>.lock` in the checkout's **own** git directory (`git rev-parse --absolute-git-dir`, not the unit owner's lock directory, so a unit worktree's run and its conductor's never block each other, and the lock pairs with the checkout's own `tmp/state/`), with `HARNESS_LOCK_DIR` overriding the directory (tests); `holdHarnessLock(root, name, { shared })` takes it as `holdRecallLock` takes the recall lock (its re-run gets `HARNESS_LOCK_HELD`=1, and a process that sees it takes none). Add both to `heavy-lock.d.mts` and a paragraph to the header comment. In `scripts/engine-diff.ts`, a run that reaches the engines (`--diff`, `--diff --save`, and a `--save` the `--reuse` branch did not satisfy) takes `holdHarnessLock(ROOT, "engine-diff")` exclusive right before `holdHeavyLock`, so a `--wait` blocks while the run waits for a heavy slot too. Under the lock the run writes a run file, `tmpPath("state", "engine-diff-run.json")` (an `ENGINE_DIFF_RUN_PATH` override for tests): at its start `{ args, started }`, and on every exit path (the zero-diff end, the `process.exit(1)` on a difference, a thrown error) the same with `ended`, `code` and `last`, the last line the run printed on stdout. `npm run engine-diff -- --wait` (accepted alone, before the `USAGE` check, and never taking the heavy lock) takes the harness lock shared, which returns at once when no run holds it and otherwise blocks until the run ends, then prints one line from the run file and exits 0: `engine-diff exit <code> (<args>, ended <time>): <last>`, or, when the file has no `ended` (a run killed mid-way), a line saying the last run started at `<time>` and recorded no exit, or `engine-diff: no run recorded` when there is no file. Add `--wait` to `USAGE` and to the header comment's usage lines. The stdout of `--diff`, `--diff --save`, `--save` and `--save --reuse` stays byte-identical. Tests in `scripts/engine-diff.test.ts`, in a new `describe`, spawning the script with `npx --no-install tsx` and temp `HARNESS_LOCK_DIR` and `ENGINE_DIFF_RUN_PATH`, skipped where `flock` is missing: `--wait` with no run returns at once (exit 0, `no run recorded`); with a run file written and no holder it prints that run's exit line; with the lock held by a child (`flock` on the temp lock file over a command that waits on its stdin, as `scripts/lib/heavy-lock.test.ts` lines 28-35 hold a lock) it has not exited when the holder is known to hold the lock, and exits with the exit line once the holder writes the run file and is released. Wait on events (output, exit), never on a set time, as `scripts/lib/heavy-lock.test.ts` line 59 says.
(2) **`sweep --wait`, and the procedure sentence.** In `scripts/sweep.ts`, `--diff` (with or without `--save`) takes `holdHarnessLock(ROOT, "sweep")` exclusive before its walk and writes `tmpPath("state", "sweep-run.json")` as item 1's run file does (a `SWEEP_RUN_PATH` override); `npm run sweep -- --wait` behaves as `engine-diff --wait` does, its line starting `sweep exit`; add it to the header and `USAGE`; `--save`, `--diff` and `--texts` print the same as before. One test in `scripts/lib/sweep.test.ts` that `--wait` with no run returns at once with `sweep: no run recorded`, if the script's import cost allows a spawn there, else reported. In `docs/meta/procedures/conducting.md` line 288, after *It never waits on a background save with a loop.*, add one sentence: to block until a background harness diff ends, the conductor runs `npm run engine-diff -- --wait` (or `npm run sweep -- --wait`) in the foreground, which returns at once when no run is going and prints the run's exit line. Then draft, for the conductor, the edit to `.claude/agents/conductor.md` line 40 as exact old and new text under *Edited beyond the brief* or a **Conductor edits** heading of the report: keep the line's sentences as they stand and extend *Never wait on any background run with a loop: …* with a sentence naming `npm run engine-diff -- --wait` (or `npm run sweep -- --wait`) as the way to block on the background harness diff after the full verify, in the foreground with a 600000 ms Bash timeout, never `tail -f … | grep`. Do not edit `scripts/hooks/guard-wait-loop.mjs` (the user's decision: no deny pattern).
**May edit:** `scripts/lib/heavy-lock.mjs`, `scripts/lib/heavy-lock.d.mts`, `scripts/lib/heavy-lock.test.ts`, `scripts/engine-diff.ts`, `scripts/engine-diff.test.ts`, `scripts/sweep.ts`, `scripts/lib/sweep.test.ts`, `docs/meta/procedures/conducting.md`.

### Rule digest

> - Output never changes (`optimization.md#charter`): the stdout of `engine-diff --save`, `--save --reuse`, `--diff`, `--diff --save` and of `sweep --save`, `--diff`, `--texts` is byte-identical before and after; the new run files and lock files are side files only. The *waiting for …* line `holdLock` prints goes to stderr, as it does now.
> - No wait loop anywhere, in the code or in a test: `--wait` blocks on `flock`, and a test waits on a child's output or exit, never `sleep` or a poll of a file.
> - Tests use temp lock and run-file paths through the environment overrides, so they never contend with a real build or overwrite `tmp/state/`.
> - Do not run `engine-diff` or `sweep` on the corpus: the tests cover the change, and the conductor's checks run the rest.
> - Check: `npm test -- scripts/engine-diff.test.ts scripts/lib/heavy-lock.test.ts scripts/lib/sweep.test.ts`, then `npm run verify -- --changed`.
> - Never edit `.claude/`, `AGENTS.md`, or `scripts/hooks/`; the `conductor.md` text goes in the report as exact old and new text.
> - Stop and report when a lock you add could deadlock with the heavy lock or the recall lock (the order is fixed: harness lock, then the checkout's heavy lock, then a slot), or when keeping an output byte-identical is not possible.
> - Report: what changed per file, the test names added and their result, the scoped check's PASS/FAIL line, the `conductor.md` old and new text, and anything **Edited beyond the brief**.
>
> *Reserved:* `.claude/agents/conductor.md` (the conductor's), `scripts/hooks/guard-wait-loop.mjs`, `scripts/lib/test-doc-reads.json`.

### Checks

- W1: `npm test -- scripts/engine-diff.test.ts scripts/lib/heavy-lock.test.ts scripts/lib/sweep.test.ts` and `npm run verify -- --changed` in its worktree.
- After the merge: the conductor applies W1's `conductor.md` edit, then runs one full `npm run verify` against the phase's baseline in the foreground; it is the final check (no `npm run build` or `npm test` after it).
- The story's Definition of Done: `npm test -- scripts/engine-diff.test.ts` passes with the `--wait` cases (no run: returns at once; a run in progress: blocks until it ends); the `--diff` and `--save` output is unchanged (W1's report states it, from the unchanged print sites); `npm run verify -- --changed` passes with no new errors. No `guard-wait-loop` test, since no pattern is added.

### Commits

1. W1, committed in its worktree: `harness-diff-wait: engine-diff and sweep --wait on a harness lock`.
2. The conductor's edit: `harness-diff-wait: conductor.md names --wait for the background harness diff`.
3. Consolidation of this plan and the epic's Status line, as the phase's end commit.

## Open decisions

1. **What holds the lock.** The story names a running `--diff`; the conductor also starts the start-of-phase `--save --reuse` in the background, and may want to wait on it. **Recommendation:** every `engine-diff` run that reaches the engines holds it (`--save` included), since a `--wait` then covers both background forms at no cost to output; a `--reuse` that returns at once takes none. Class: autonomous.
2. **`--wait`'s exit code.** **Recommendation:** exit 0 and carry the run's code in the printed line, as `english-helper-recall --wait` exits 0, so a wait after an earlier failed run never reads as a failure of its own. Class: autonomous.
