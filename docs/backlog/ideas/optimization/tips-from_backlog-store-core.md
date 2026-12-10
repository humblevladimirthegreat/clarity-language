# Tips from the backlog-store-core run

**Status:** IDEA, 2026-12-09. Written by the retro after `npm run run-queue` ran `backlog-store-core.md`: one planner on fable with five research units, no revision or trim, then phases P1 and P2. The runner skipped the retro (`skipRetro`); the user ran it by hand after the merge.
**Related:** [worker.md](../../../../.claude/agents/worker.md), [settings.json](../../../../.claude/settings.json), [guard-wait-loop.mjs](../../../../scripts/hooks/guard-wait-loop.mjs), [test.mjs](../../../../scripts/test.mjs), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run cost $34.85 and 6.1M weighted tokens over about 70 minutes: planning 14 minutes ($9.01), P1 24 minutes ($15.21), P2 32 minutes ($10.63). No phase waited on the heavy lock. Planning qualified for nothing. The planner ran `plan-check` and both `brief --phase` runs before its commit, which printed no warning. Its whole read of the previous story's plan (call 14, about 45k) is under the bar. M1-B's continuation and its second full `npm test` cost about 3 minutes in P1, also under the bar.

### Tokens

1. **`npm test`'s misleading shard count sent the P1 conductor into the logs.** After the full `npm test` (call 34), the summary said `1/1 passed` for shard 2, though 1,480 tests ran there. The conductor spent calls 35 to 39 (about 60k weighted, 2 minutes) reading `scripts/test.mjs`, `tmp/logs/test-times-*.json` and `tmp/logs/test-last.log` to clear it. A correct summary would have cost nothing. The cause is in `scripts/test.mjs` line 111, which takes the first `ℹ tests` line. `scripts/engine-diff.test.ts`'s child runs print their summaries first. P1 filed it in `follow-ups.md`, and every full `npm test` hits it until that is fixed.

### Time

2. **B2 hung on stdin, then waited twice on a check that never started.** This cost about 15 critical-path minutes and about 115k weighted tokens. B2 (P2, worker `a5bdc731`) was P2's slowest unit at 26 of the phase's 32 minutes. Its call 21 began with a stray `cat > /dev/null;` ahead of a `cat > … <<'EOF'` fix script and a scoped verify. The bare `cat` read stdin until the call's 400 s timeout (22:03 to 22:10), and the call moved to the background with an empty output file. `worker.md` line 28 says a backgrounded check "is still running" and should be waited on. So calls 22 and 23 each polled `until grep -qE "verify…: (PASS|FAIL)"` for the full 270 s (22:10 to 22:20), for a verify that had never started. Call 22 also paid an 81k cache rewrite after the 7-minute idle. Only call 24's `ps` showed the hang. The edit and the verify, rerun in calls 26 to 28, took about 2 minutes. The P2 conductor waited on B2 the whole time (its 15.9-minute gap, calls 26 to 27). The phase report counts 7 of these minutes; the two waits after the timeout add about 9 more. OPT-011 covers the same stdin hang for conductors only (an empty file variable). Nothing covers workers, and nothing covers a bare `cat`.

## Sketch

1. **Read the last shard summary in `scripts/test.mjs`.** Make the shard count come from the last `ℹ tests` and `ℹ pass` lines of the shard's output, as the `follow-ups.md` item of 2026-12-09 (`backlog-store-core.md` P1) says, with a test whose shard output holds a child run's summary first. Confidence: high.
   **Tier:** needs-user: a bug fix to `scripts/test.mjs`'s printed counts, outside the unattended kinds; it is already a `follow-ups.md` item **Probe:** `conductor: bash /test-last\.log|test-times-[0-9]\.json/`

2. **a. After a backgrounded check's first empty wait, see what runs.** Edit `.claude/agents/worker.md` line 28 (the backgrounded-check rule). After "…then read the verify line", add: "If the output file is still empty after one such wait, run `ps -eo pid,etime,args | grep -v grep | grep -E 'verify|test\.mjs'` before waiting again. When no check is running, the call is stuck ahead of it, most often on stdin (a bare `cat`, or a `grep` whose file variable is empty). Stop it with TaskStop by the ID in the timeout message, and run the rest again with `</dev/null`." With it, B2 would still have lost the 7-minute hang, but not the two 270 s waits after it. Confidence: high.
   **Tier:** unattended **Probe:** `worker: bash /until grep -qE? "verify/`

   **b. Close stdin for every agent's Bash command.** Add a PreToolUse hook on Bash, `scripts/hooks/close-stdin.mjs`, that returns `updatedInput` with the command prefixed by `exec </dev/null; `. Register it in `.claude/settings.json`, with a test that uses B2's call 21 command and checks that a heredoc still feeds its `cat`. Every stdin read then ends at once with EOF: this run's bare `cat`, and OPT-011's empty-variable `grep`. A narrower deny on a bare `cat` (see *Open questions*) would leave the `grep` case open. Confidence: medium.
   **Tier:** needs-user: a new hook that rewrites every Bash command, not a nudge or a wider deny pattern **Probe:** `bash /(^|[;&|(]\s*)cat\s*>\s*\S+\s*(;|&&|\|\||$)/`

## Open questions

- **How to close stdin (sketch 2b).**
  - **Option 1:** a rewrite hook that prefixes `exec </dev/null; ` to every command. It closes the whole class, but it changes every command an agent runs.
  - **Option 2:** a deny for a `cat` with an output redirect and no input. Its pattern is the probe above, and it could go in a new `guard-stdin-read` hook. It only catches the `cat` case.
  - **Option 3:** add the same pattern to `guard-wait-loop.mjs`. That hook is about loops, so this mixes two purposes.

  **Recommendation:** option 1, medium confidence. Nothing in this repo feeds a Bash command stdin, and a heredoc or a pipe still sets stdin for its own command.

## Ledger watch

- OPT-011: not exercised, no conductor Bash call ran to its timeout, and the 24 matched `$wt`/`$W` calls had their variable set; the run's one stdin hang was in worker B2, outside the entry's watch (finding 2)
- OPT-023: not exercised, the planner's and both conductors' `brief --phase` runs briefed 5 and 3 units and printed no *no units* line
- OPT-025: not exercised, no `grammar rows` job ran; the 4 matched worker calls (S1, G1, M2) grepped `verify-last.log` for skipped or typecheck lines
- OPT-026: not exercised, a queue run with no runner session
- OPT-030: not exercised, no worker read a code file of over 1,000 lines whole; R1 read 3 short ranges (about 50 lines) of `scripts/run-queue.ts`
- OPT-032: not exercised, the planner's 2 `brief --phase` runs printed no `split` warning
- OPT-035: not exercised, the planner's 2 `brief --phase` runs printed no large-tag advice
- OPT-046: not exercised, applied after this run's worktree was cut (`52f39b8f2` is not an ancestor of the run's first commit), so no verify printed its note; S1, G1 and M2 still searched `verify-last.log` in 4 calls
- OPT-003: not exercised, probe matched nothing
- OPT-016: not exercised, probe matched nothing
- OPT-017: not exercised, probe matched nothing
- OPT-018: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-034: not exercised, probe matched nothing
- OPT-037: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-041: not exercised, probe matched nothing
- OPT-043: not exercised, probe matched nothing
- OPT-044: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-047: not exercised, probe matched nothing
