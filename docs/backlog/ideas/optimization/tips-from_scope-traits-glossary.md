# Tips from the scope-traits-glossary run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `scope-traits-glossary.md` (planner, phases 1 to 3, 2026-12-07 21:53 to 2026-12-08 00:51 UTC). The run cost about 6.8M weighted tokens over 86 minutes of steps (planning 10, phase 1 27, phase 2 22, phase 3 27). No revision and no trim.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [worker.md](../../../../.claude/agents/worker.md), [conductor.md](../../../../.claude/agents/conductor.md), [conducting.md](../../../meta/procedures/conducting.md)

## Problem

Token findings:

1. **A long paragraph found only by the scoped verify** (about 60k weighted tokens, and 1.7 critical-path minutes). Three workers that wrote prose ran `npm run verify -- --changed --allow-generate`, which failed the `lint prose style` job on `long-paragraph 0 → 1` (`0 → 2` for CS). Each then grepped the log, ran `npm run -s lint:prose -- --report` (1 to 3 s), split the paragraph and ran the verify again:
   - W1 (phase 2, calls 44 to 51): verify 61 s, then 59 s
   - W2 (phase 3, calls 23 to 30): verify 107 s, then 41 s
   - CS (phase 3, calls 35 to 40): verify 116 s, then 71 s

   About 2 calls per worker were avoidable, at about 10k each with 75k to 90k of context. W1 and W2 were the slowest workers of their phases, so their second verifies (59 s and 41 s) were on the critical path. It should have cost one 1 s lint before the first verify, and one verify each.
2. **A print check that cannot start, tried 6 times** (about 57k weighted tokens). `npm run lint:cheat-sheet-print` cannot launch Chromium on this machine (`libnspr4.so` and `libdbus-1` are missing). CS (phase 3, calls 30 to 33) ran it, searched the disk for the library (`find /`, 18 s), and ran it again with `LD_LIBRARY_PATH` set to a folder under `/tmp`: 42k, plus 6k of carry. The phase 3 conductor (calls 23 and 24) then ran it twice more: 21k. One run would have told as much, at about 12k. This is the third run in two days to meet it: `follow-ups.md` lists it for `ending-grades-principle.md`, `simplify-numbers-grid.md` and this plan.

Time findings:

3. **Heavy checks the procedure does not ask for** (6.6 critical-path minutes; they should have cost none):
   - Phase 1 conductor, call 47: `npm test`, 121 s, right before the full verify (call 49, 143 s) whose `test` job runs the same suite. `conductor.md` line 38 lists `npm test` in the steps after the merge, while its line 41 and `conducting.md` say to run none. The phase 2 and phase 3 reports named the mismatch and skipped it.
   - Phase 2 conductor, call 41: `npm run engine-diff -- --save` by hand, 181 s (96 s waiting for the heavy slot, 69 s running). The phase's `--diff --save` had shown only added rows, so it wrote no record. The hand-saved record was never used: the rebase before phase 3 brought in grammar pages from `main`, and phase 3's start save ran in full anyway (131 s).
   - Phase 3 conductor, call 40: `npm run -s verify -- --since HEAD~1`, 95 s, after the landing commit. That commit removed the plan and edited two files under `docs/backlog/`, folders no build job reads (`REUSABLE_ROOTS` in `scripts/lib/verify-reuse.ts`), and the full verify had passed 4 minutes before.
4. **Waiting for the shared heavy slot** (6.3 critical-path minutes, besides the 96 s counted in 3). The lines of `tmp/state/heavy-runs.jsonl` for this run's worktrees give the waits:
   - Phase 1's baseline (asked 23:35:44): waited 242 s, then ran 150 s. The start-of-phase `engine-diff` save queued behind it (call 12, 7.7 minutes in the foreground), and the workers started at 23:45:01.
   - Phase 2's full verify (asked 00:15:00): waited 117 s, then ran 112 s.
   - The other 10 heavy runs waited 17 s in all.

   This is the cause of the open opportunity `heavy-slot-wait`. With a free slot it costs nothing.

Not a finding: while its five research units ran, the planner made 36 calls of its own (13 to 48, about 500k weighted tokens), among them slices of `word-reach.md` and its cheat sheet, which the units' prompts name. OPT-021 targets this and landed two hours after this planner ran (see the watch line).

## Sketch

1. In `.claude/agents/worker.md`, after the sentence on `grammar-rows -- --prose` (line 18), add: after writing prose on a page, run `npm run -s lint:prose -- --report 2>&1 | grep -A2 <page>` (1 s) before the scoped verify; a `long-paragraph` count the page did not have fails the `lint prose style` job, so split the paragraph first. Confidence: high. It has the shape of OPT-020, which helped in this run.
   **Tier:** unattended
2. In `.claude/agents/worker.md`, add: when `npm run lint:cheat-sheet-print` ends with `browserType.launch` (Chromium cannot start for a missing system library such as `libnspr4.so`), stop after that one run; search for no library, set no `LD_LIBRARY_PATH`, and say in the report that the print check did not run. In `.claude/agents/conductor.md`, add: do not rerun a print check that a worker reported as unable to start; log it as a follow-up. Confidence: high. The lasting fix, Chromium's system libraries in the dev container, is already on `follow-ups.md` three times.
   **Tier:** unattended
3. Two parts:
   - (a) In `.claude/agents/conductor.md`, add two sentences. After a harness diff whose differences are all expected, run no `engine-diff -- --save` by hand: the next phase's start-of-phase save writes the record, and the last phase needs none. After the landing commit, run no verify: it touches only `docs/backlog/` and `docs/plans/`, which no build job reads. Add the first sentence to the harness-diff paragraph of `docs/meta/procedures/conducting.md` (line 288) too. Confidence: medium.
     **Tier:** unattended
   - (b) In `.claude/agents/conductor.md` line 38, drop *`npm test` in the foreground (about 1 min; …)* from the steps after the merge, so the line agrees with line 41 and with `conducting.md`. Confidence: high.
     **Tier:** needs-user: it removes a step from an agent file
4. No new fix: the opportunity's own (a second slot gated on free memory, in `scripts/lib/heavy-lock.mjs`) stands.
   **Tier:** opportunity: heavy-slot-wait, 6.3 critical-path minutes

## Open questions

- **A cheaper save after expected differences (3a).** Options: the wording alone; or `engine-diff -- --diff --save` keeps the differing run's records in a side file, and a new flag on `--save` promotes them in seconds instead of running the engine again (about 1.1 minutes plus any slot wait). **Recommendation:** the wording alone for now (**medium**); add the flag if a later retro finds a phase that paid a foreground start save after expected differences.
- **The print check's failure output (2).** Options: the agent-file wording alone; or `lint:cheat-sheet-print` also catches the launch failure and prints one line (*Chromium cannot start, the print check did not run, do not retry*) in place of Playwright's launch log, which filled about 5k tokens of the conductor's context. **Recommendation:** the wording now (**high**), and the one-line message together with the dev-container fix that `follow-ups.md` lists.

## Ledger watch

- OPT-003: not exercised, C1, the one rows unit that touched engine code, ended `DONE` in 53 API calls, and no brief showed a `probe` warning
- OPT-011: not exercised, no conductor call hung on stdin; the one call that reached its 120 s timeout (phase 3, call 9) was the `engine-diff` save, and the three conductors' processes exited 3 to 8 s after their reports
- OPT-016: not exercised, no continuation
- OPT-017: not exercised, no move target or anchor corrected in the costly calls of C1, W1, W2, CS and S9
- OPT-018: not exercised, the planner edited only the plan (calls 53 to 60) and made no trial in the worktree
- OPT-020: helped, 6 of 6 workers that wrote grammar prose (C1, R2, R3, K1, W1, W2) ran `grammar-rows -- --prose <page>` before the scoped verify; K1 (calls 16 to 22) and C1 (calls 36 to 40) each caught a sentence with no verdict in runs of 2 to 8 s, and none of the 12 scoped verifies failed the `grammar rows` job on a sentence with no verdict (C1's, call 54, failed it on a stale generated block)
- OPT-021: not exercised, the planner ran at 21:53 UTC and the change landed at 00:04 UTC (`898e8f31e`); without it the planner made 36 calls (about 500k weighted tokens) while its 5 units ran, the cost the entry targets
- OPT-022: not exercised, the change landed at 00:04 UTC; C1's three `npm test -- FILE` calls (2, 17 and 5 s, no `timeout`) ran before it, and no later worker ran one
- OPT-023: not exercised, the planner's `brief --phase` runs for phases 1 to 3 (calls 54 to 56) all had units
