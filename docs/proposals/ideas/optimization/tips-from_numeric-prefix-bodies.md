# Tips from the numeric-prefix-bodies run

**Status:** IDEA, 2026-12-04. Written by the run reviewer after the second full run of `numeric-prefix-bodies.md` (phases 1 and 2, 2026-12-04 18:17 to 19:19).
**Related:** [guard-wait-loop.mjs](../../../../scripts/hooks/guard-wait-loop.mjs), [full-execution.md](../../../meta/procedures/full-execution.md#after-each-phase), [proposal-worker.md](../../../../.claude/agents/proposal-worker.md)

## Problem

The run cost about 5.2M weighted tokens (runner 0.8M, executors and workers 4.4M) over 59 minutes of phases. One cause passed the bar. It costs more in time than in tokens.

### Time

1. **Self-matching `pgrep -f` wait loops: about 8.4 min on the critical path, plus about 54k tokens.** Two workers started `npm run engine-diff -- --diff` in the background, next to `verify --changed`. They then waited on it with a shell loop on `pgrep -f "engine-diff"`. The Bash tool's own shell command line holds the pattern, so `pgrep` matched itself and each loop ran until it ran out.
   - Phase 1, S2 (agent `a3e41b1c`, tool call 34): `for i in $(seq 1 60); do pgrep -f … || break; sleep 5; done`, 18:25:25 to 18:30:25. The diff had started at 18:24:04 and takes 123 s, so it ended near 18:26:10, and about 4.3 min of the loop was wasted. S2 was the slowest worker in the wave: it ended at 18:30:48, while W1 and S1 ended by 18:28:03. So the loop held the wave about **2.75 min**.
   - Phase 2, G1 continuation (agent `a8ece93b`, tool call 44): `until ! pgrep -f "engine-diff"; do sleep 5; done`, 18:59:43 until its 400 s Bash timeout at 19:06:24. Tool call 45 then killed it. The diff had started at 18:58:39 and was done in about 2 min, so about **5.6 min** was wasted. All of it was on the critical path: N1 had ended at 18:52, and the merge and SG1 waited on G1. The 6.7 min gap also let the worker's 5-minute cache expire. Call 45 cost 59k against about 5k for a warm call, so about **54k tokens** went to the expiry.
   - Should have cost: nothing beyond the diff's own run time. That means the diff in the foreground (about 2 min), or a background run whose completion notice the worker acts on.
   - Why a fix already on `main` did not stop it: commit `a4c5e4b6` (18:31:38, between the two phases) added `scripts/hooks/guard-wait-loop.mjs` and the foreground rule in `proposal-worker.md`. The run branch was cut from `main` at 18:17:45 and was never refreshed before phase 2. The phase 2 executor (started 18:40:16) therefore loaded the old `.claude/settings.json` and agent files, and G1's `until` loop went through. The executors' in-phase rebase is onto `origin/main`, and `a4c5e4b6` was only on the local `main`, so that rebase could not bring the fix in either.
   - Even with the hook in place, S2's loop would still pass. The hook's `LOOP` pattern matches only `while`, `until` and `-c` shells, not `for`. `isSelfMatchingWait` returns `false` on S2's exact command.

## Sketch

1. **Hook: catch `for` loops.** In `scripts/hooks/guard-wait-loop.mjs`, widen `LOOP` to `(?:while|until|for)\s`. Add S2's command (`for i in $(seq 1 60); do pgrep -f "engine-diff" >/dev/null || break; sleep 5; done`) to the denied cases in `scripts/hooks/guard-wait-loop.test.ts`. The file's own allowed case `for f in a b; do echo $f; done` still passes, because it has no `pgrep -f`.
2. **Runner: bring tooling fixes from `main` in between phases.** In `docs/meta/procedures/full-execution.md`, *After each phase*, step 4 (`DONE` / `SPLIT`): before the usage gate, run `git log --oneline run/<name>..main -- .claude/ scripts/hooks/`. When that lists any commits, rebase the run branch onto the local `main`, with the conflict rules of *Running in a worktree* step 5.1. Then start the next executor. This gives the next executor the hooks and agent files that landed during the run. The end-of-run rebase stays as it is.

## Open questions

1. **When should the runner rebase between phases?** The options are: only when `main` changed `.claude/` or `scripts/hooks/` (sketch 2); after every phase; or never, and instead have `phase-exec` point the executor at the main checkout's settings and agent files.
   **Recommendation:** only when those paths changed. That keeps the rebase rare, and a mid-run rebase onto unrelated `main` work can bring conflicts or a full verify that the phase does not need. Pointing `phase-exec` elsewhere would split one session's config across two checkouts. Confidence **medium**.
2. **Should the hook deny any `pgrep -f` that comes with `sleep`, loop or not?** That would also catch a hand-unrolled poll, but a one-shot `pgrep -f x && sleep 1` check is harmless.
   **Recommendation:** no. Widen `LOOP` to `for` only. Confidence **medium**.
