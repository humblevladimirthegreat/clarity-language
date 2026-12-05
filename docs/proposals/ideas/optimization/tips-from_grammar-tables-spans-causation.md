# Tips from the grammar-tables-spans-causation run

**Status:** IDEA, 2026-12-05. Written by the run reviewer after the queued run of `grammar-tables-spans-causation.md` (planning and phases P1 to P4, 2026-12-05 05:47 to 07:08).
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md#rebase-before-the-final-check)

## Problem

The run cost about 8.8M weighted tokens: the planner 0.8M, the two plan checkers 0.7M, and the four conductors with their 13 workers 7.2M (P1 2.5M, P2 2.2M, P3 1.3M, P4 1.2M). It took 81 minutes: planning 13, P1 16, P2 23.5, P3 14 and P4 15. The workers in each phase ran at once and finished within about 2 minutes of each other. Their costs are spread over many small calls, with no large reads. One of the given session ids (`ddb22582…`) has no transcript.

**Tokens**

1. **A rebase that always runs, and flattens the branch** (cause key `ungated-rebase-flattens-merges`). The P2, P3 and P4 conductors each ran the same command: `git fetch -q origin main && git log --oneline HEAD..origin/main | wc -l && git rebase origin/main` (P2 call 40, P3 call 45, P4 call 49). `wc -l` exits 0 even when it prints `0`, so the rebase always ran. On a branch with merge commits, a plain `git rebase` replays every commit as a linear one even when `origin/main` is already an ancestor: P2 flattened 200 commits, P3 212, and P4 4 merges. The trees did not change. Each conductor then spent two calls proving that and restoring the branch with `reset --keep` or `reset --hard ORIG_HEAD` (P2 calls 41 and 42, 28k; P3 calls 46 and 47, 31k; P4 calls 50 and 51, 32k). That is **about 91k weighted tokens**, against 0 had the count gated the rebase. `conducting.md` already says to rebase only "when `origin/main` has commits the branch lacks", but no conductor turned that into a gate. Missing it is also a risk: a conductor that did not notice would push a rewritten history.

**Time**

2. **A grep on an empty file variable hung, then kept the process alive** (cause key `stdin-hang-keeps-conductor-alive`). P2 conductor call 48 ran `f=$(grep -l '…' scripts/*.ts scripts/lib/*.ts …); grep -n '…' $f`. The text was in a `.mjs` file, so `$f` was empty and the second grep read stdin. It ran to the 120 s Bash timeout (06:27:24 to 06:29:27) and was moved to the background. The `pkill -f "grep -n comment"` at call 50 did not stop it. The conductor gave its final report at 06:33:28, and its `claude -p` process then sat idle until the background task was killed at 06:39:40, which started one more turn only to repeat the report. That is **about 8.3 critical-path minutes** (2.1 waiting on the timeout and 6.2 idle), against a few seconds.
3. **Tests run twice at each phase end** (cause key `tests-run-twice-at-phase-end`). Each conductor ran `npm test` (74 s, 75 s, 74 s and 73 s in P1 to P4) and then the full `npm run verify -- --allow-generate` (109 to 114 s), whose `test` job runs the same suite again. In P2, `npm test` failed only on the known `optimization-ledger` baseline failure. That is **about 4.9 critical-path minutes**, against about 0. This is the sixth retro to find it.

## Sketch

1. **Gate the rebase in `.claude/agents/conductor.md`.** Add one sentence: *Gate the rebase before the final check on a real count, as in `git fetch -q origin main && [ -n "$(git rev-list -1 HEAD..origin/main)" ] && git rebase origin/main`. Chaining `… | wc -l && git rebase` always rebases, and a plain rebase flattens the branch's merge commits even when `main` is already an ancestor.* Confidence: high.
   **Tier:** unattended
2. **Name the stdin hang and the leftover background task in `.claude/agents/conductor.md`.** Add two sentences:
   - *A command whose file list is a variable (`grep … $f`) reads stdin when the variable is empty, and hangs until the Bash timeout: guard it with `[ -n "$f" ] &&`, or add `</dev/null`.*
   - *When a call times out and is moved to the background, stop that task by the ID in the timeout message before you go on. Otherwise it keeps your `claude -p` process alive after your final report until it is killed.*

   Confidence: medium.
   **Tier:** unattended
3. **Run the tests once at phase end.** This is the same fix as the earlier retros: `verify` skips its `test` job when `tmp/logs/test-last.log` passed on the same tree, or the conductor drops the separate `npm test`. It changes `conducting.md` *Commits* step 6, *Running with workers* step 11 and `.claude/agents/conductor.md`. Confidence: medium.
   **Tier:** opportunity: tests-run-twice-at-phase-end, about 4.9 critical-path minutes per run

## Open questions

- **When `main` has moved, should the rebase keep the merge commits?** Even a needed rebase flattens the `unit-worktree merge` commits. The options are: (a) `git rebase --rebase-merges origin/main` in `conducting.md` *Rebase before the final check*; (b) `git merge origin/main` instead of a rebase; (c) leave it as it is, since the trees match and the flattening only loses history. **Recommendation:** (a), as a `needs-user` change to the procedure, since it keeps the history and the force-with-lease push as they are. Confidence: low. No run has yet needed a real rebase.
- **Should the runner end a conductor whose final report is in?** `scripts/conduct.ts` could kill leftover background tasks once the final result arrives. That covers every cause of a lingering task, not just this one. It is runner machinery, so it would be `needs-user`. Also, `conductor.md` says a `claude -p` process exits when its turn ends with only a background call running, and this run showed a timed-out call keeping the process alive instead; that sentence may need a qualifier. **Recommendation:** sketch 2 first, and the runner change only if a later retro finds another idle tail. Confidence: medium.

## Ledger watch

- OPT-003: not exercised, no rows unit spent its cap on engine code: R1 to R5 made 0 to 6 reads under `src/parse/` or `src/interpret/` each
- OPT-004: not exercised, 0 `guard-wait-loop` fires and 0 `pgrep` calls in 20 transcripts
- OPT-006: helped, R2 and R5 hit `verify --changed` FAILs of 78 and 84 new lines; each spent 2 log calls (about 17k) filtering the `(judged)` lines, then reported without digging into source
- OPT-007: helped, at most 5 `no matches found` results across 4 of 13 workers (S2, R1, R5, E1), against 30 in workers in the run that set it
- OPT-008: helped, every `grammar-rows --page` call in the run used the `.md` form; the only `0 ids` lines were for `quote-contents.md`, a page with no rows, and no worker spent calls finding the form
- OPT-009: helped, all four conductors read *Running with workers* by its step lines (200, 225 to 233, 237 to 239, 243 to 258), not whole; the largest opening procedure read carried about 8k tokens
