# Tips from the bounded-evaluator run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `bounded-evaluator.md` (planning 19:33 to 19:44 UTC, phases P1 20:33 to 21:06, P2 21:10 to 21:35, P3 21:59 to 22:24 and P4 22:28 to 23:01 UTC, 2026-12-07), in one of three or four slots.
**Related:** [worker.md](../../../../.claude/agents/worker.md), [heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), [queues.md, slots](../../../meta/procedures/queues.md#slots)

## Problem

The run cost about 10.6M weighted tokens: the planner 0.8M and its seven research units 0.6M, the four conductors and the run merger 3.2M, and the eighteen workers 6.0M. Planning took 11.0 minutes, P1 33.1, P2 25.1, P3 25.2 and P4 33.6.

**Tokens**

1. **Workers' scoped verifies waited behind the conductor's wait for the heavy slot, ran past their Bash timeout, and the wait outlived their prompt cache (about 210k weighted tokens, about 180k avoidable, and 2.2 critical-path minutes in P1).** A heavy run takes its checkout's lock exclusive and then waits for the machine's slot (`scripts/lib/heavy-lock.mjs`, *the order is fixed*). A unit worktree shares that lock, so every worker's `verify --changed` waits through the slot wait, while nothing runs in the checkout. The conductor's start-of-phase `engine-diff -- --save --reuse` held the lock this way three times:
   - P1 (conductor call 21): waited 221 s for the slot and ran 95 s, to 20:44:56. Five workers asked for their verify between 20:41:13 and 20:42:27. G3 (call 16), G2 (call 17) and G4 (call 10) hit the 300 s timeout at 328 to 329 s; G1 (call 14) took 319 s and F1 (call 29) 296 s. Alone, the same check took 84 to 128 s.
   - P4 (conductor call 39): waited 302 s and ran 132 s, to 22:40:30. X1 (call 33) and N3 (call 18) hit the timeout at 328 s. W3 (call 23) gave no timeout and hit the default 120 s.
   - P3: waited 191 s and ran 78 s; N2's longest gap was 4.7 minutes, just under the cache's life.

   The call after each long wait wrote the worker's whole context again: G2 calls 18 and 19 (35k each), G4 call 11 (23k), G1 call 15 (26k), X1 call 34 (56k), N3 call 19 (35k), against about 5k for a call on a warm cache. The six workers handled the timeout in four ways. G2 ran `timeout 290 tail -f` on the output file, which waited its full 318 s after the check had ended, then ran the verify again (84 s). G3 ran it again twice (133 s, 97 s) and G4 once (128 s). N3 and W3 waited with an `until grep` loop (94 s, 240 s), which was the cheap way. G3 and G2 handed back 1.4 and 2.2 minutes after E1, P1's longest unit.

**Time**

2. **Waits for the machine's one heavy slot took 19.0 minutes of the critical path.** This is the cause `tips-from_word-shape-leftovers.md` and `tips-from_who-knows-what.md` measured in the same window, under the key `heavy-slot-wait`. From the main checkout's `tmp/state/heavy-runs.jsonl`:
   - P1's start baseline: waited 182 s, ran 118 s. `unit-worktree add` (call 22) waited 274 s for it; the conductor was ready when it called.
   - P2's start baseline: waited 361 s, ran 120 s. `unit-worktree add` (call 21) took 362 s, so the workers started 8.9 minutes into the phase.
   - P1's end: `npm test` waited 92 s, and the full verify's `engine-diff -- --diff --save` 90 s.
   - P4's end: `engine-diff -- --diff --save` waited 412 s, so the full verify (call 65) took 625 s against 193 to 275 s in the other phases.

   With a free slot each time, P1 would have taken about 27 minutes, P2 about 19 and P4 about 27. The three start-of-phase `engine-diff` saves waited another 714 s off the critical path, which is finding 1.

**Not proposed**

- A first P1 launch (session `fd02cd3b`, 30 conductor calls and six workers, 1.3M weighted tokens, not in the totals above) ended at 20:26 UTC, and P1 started again at 20:33: 19.1 minutes. `machine-load.jsonl` shows why: with two heavy slots held beside four phases, `MemAvailable` fell to 0.1 GB and free swap to 0 at 20:22, the load reached 223, the samples stop at 20:26:23, and the next one at 20:33:11 has all 8.4 GB of swap free. So the machine went down; nobody stopped the runner. That answers open question 1 of `tips-from_ageben-spec.md`. `190ce4210` made one slot the default, and `parallel` went from 4 to 3 at 20:43. The second conductor saved the six worktrees' diffs as patches and applied them in the new worktrees (calls 16 and 23), so most of the work was kept.
- The run spanned 208 minutes and its steps took 129. The rest, beside that relaunch, was holds by design or by hand: 29.8 minutes after planning for `ageben-spec`'s footprint (`src/interpret/`); 4.2 before P2 for a reload that waited on `word-shape-leftovers` (key `reload-waits-on-other-slots` of `tips-from_ageben-spec.md`, under the bar here); 23.4 before P3, a stop in the settings file and two relaunches, then a drift hold for `ageben-spec`'s merge over `AGENTS.md`, `docs/backlog/follow-ups.md` and `scripts/lib/test-doc-reads.json`, all merge-safe on `main` since; and 3.7 before P4.
- The four engine units ran 39 to 55 calls at peaks of 87k to 133k, and S1 stopped at the cap and needed a continuation (334k weighted tokens, 4.9 minutes). It handed back a green tree, and the second worker only wrote the tests. Splitting the unit would have cost a phase more.
- Each conductor printed its sections of `conducting.md` with one `sed` of 37 to 38 KB, which was saved to a file and read again: about 10k per conductor, under the bar.
- P1's conductor ran `npm test` before the full verify (178 s, 92 of them the slot wait counted above), and P4's pass-through probe took about ten calls, part of which found the X1 bug. Both are under the bar.
- Planning was one launch with no revision and no trim. The planner started its seven research units in one message; the longest ran 171 s.

## Sketch

1. **Tell workers what to do when the scoped verify outlasts its call.** In `.claude/agents/worker.md`, where it gives the scoped verify's Bash timeout: lower it from 300000 ms to 270000 ms, since a call that runs to 300 s has already outlived the cache. Add that the check may wait several minutes behind the conductor's heavy run; when the call is moved to the background the check is still running, so do not run it again and do not `tail -f` its output. Wait in calls of at most 270 s with W3's loop, `timeout 270 bash -c 'until grep -qE "verify: (PASS|FAIL)" <output file>; do sleep 5; done'`, then read the verify line. Each wait call costs about 5k against 23k to 56k for a cold cache. Confidence: medium. It removes the reruns and most of the cache writes, but not the wait.
   **Tier:** unattended

2. **Fit the heavy slot to the stories run at once.** The fix is the user's choice among shapes (a) to (f) of `tips-from_word-shape-leftovers.md` and `tips-from_who-knows-what.md`. This run adds (g) under *Open questions*, which removes the cause of finding 1. Confidence: medium that (a) or (e) would remove most of the 19 minutes; (e) alone would have saved the 10.6 minutes that `unit-worktree add` waited at the starts of P1 and P2.
   **Tier:** opportunity: heavy-slot-wait, 19 critical-path minutes

## Open questions

- **Should a heavy run hold its checkout's lock while it waits for a slot?** This adds to (a) to (f) of the two files above.
  - (g) Wait for the slot first, then take the checkout lock. Scoped checks in the checkout run during the slot wait and stop only for the heavy run itself, 78 to 132 s here, which is under the workers' timeout. Every heavy run would take the slot before its checkout lock, so the order still cannot deadlock; the cost is a slot held idle while the checkout's scoped checks end, up to about 2 minutes. It touches `holdHeavyLock` and `holdHeavySlot` in `scripts/lib/heavy-lock.mjs` and their tests.
  - (h) Keep the order, and let sketch 1 make the wait cheap.

  **Recommendation:** (g), with **medium** confidence. It takes 221 to 302 s off each phase's first worker checks at any number of slots, and the slot it holds idle is one that a second slot, shape (a), would free again.

## Ledger watch

- OPT-003: not exercised, the plan has no rows unit; S1, the one unit that stopped at its cap, is an engine unit and wrote from call 24 of 43
- OPT-011: not exercised, no conductor Bash call hit its timeout (the longest, P4's full verify, returned after 625 s), and the 4 conductors' processes ended within 1 s of their last transcript entry
- OPT-016: not exercised, the one continuation (S1, P3) belongs to a unit that runs no `engine-diff`: 0 calls in either worker
- OPT-017: not exercised, none of the 18 hand-backs names a corrected move target or anchor
- OPT-018: not exercised, the planner wrote only the plan (1 Write and 4 Edits in 36 calls) and applied nothing under `src/` or `scripts/`
- OPT-019: helped, 5 refused Edits in 3 of 18 workers (G1 2 and E2 2, *has not been read yet* after an `outline` or `cat`; X1 1, *modified since read* after a scratch edit script), 0.28 per worker against 0.85 in the run that raised it
