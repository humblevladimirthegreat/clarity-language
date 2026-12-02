# Tips from realizer-gaps: token spend and wall clock

**Status:** IDEA, 2026-12-02.  
**Related:** [full-execution.md](../../../meta/procedures/full-execution.md#running-in-a-worktree), [proposals.md](../../../meta/procedures/proposals.md#rebase-before-the-final-check), `.claude/agents/proposal-worker.md`, `.claude/agents/phase-executor.md`, `scripts/round-trip.ts`, `scripts/lib/trip-triage.ts`

Not design authority. Tooling and procedure only.

## Problem

The run had 4 phases (39, 26, 38 and 46 min), 17 workers and 10.2M weighted tokens. Minutes below count only time on the run's critical path. No token cause reached 30k avoidable. The executors' full reads of `proposals.md` (about 110k carry a phase) are what `phase-executor.md` asks for, and the extra cold starts in phase 3 (GC-2, PX-NUM-2) cost no more than continuing the first workers' larger contexts would have.

### Time

1. **The runner stopped on a ratchet conflict that the procedures already know how to settle (13.6 min).** At the end of the run, `git rebase main` conflicted on `src/round-trip/round-trip-ratchet.json`. Each phase's `round-trip --lower` commit clashed with `main`'s own ratchet commits (runner calls 19 and 20). Step 5.1 of `full-execution.md` says to abort, stop and tell the user. The runner stopped at 21:18:59, and the user answered at 21:32:32 with exactly the rule in `proposals.md` *Rebase before the final check*: take `main`'s side for a file a tool writes, then rerun the tool. The fix itself, a checkout loop and `round-trip --lower`, took about 1 min. The verify after it was one that step 5.2 runs anyway, since `main` had changed `src/`. It should have cost about 1 min. The 13.6 min of waiting came from the two pages disagreeing about tool-written files.

2. **`round-trip --check` and `--texts` save nothing, so agents reran a 0.5 to 2 min query, with no edit in between, to see another slice of it (about 11 min on the critical path, 26 worker-minutes in all).** The usual sequence was `--variants --check | tail -8`, then the same command with `| head -30`, then again with `| grep …`. With `--texts KEY` it was `| tail`, then `| grep`. The places, by phase:
   - P1: the executor at calls 54 and 56 (1.4 min); RD-1 at 13 (1.3); GA at 6 and 46 (1.9); LX at 34 (1.9); PX-TH at 27 (1.2)
   - P2: GB at 40 (0.5); RD-2 at 48 (0.9)
   - P3: PX-NUM at 40 and 43 (2.0); PX-NUM-2 at 17 (1.5); GC at 48 and 51 (1.7); GC-2 at 39, 40 and 42 (2.1); RD-3 at 30 and 33 (2.5)
   - P4: GD at 51 and 52 (3.0); RD-4 at 48 and 51 (1.9); GR at 9, 12 and 29 (2.2)

   The critical path paid for them in the slowest worker of each wave: RD-1 and the P1 executor (2.5 min), GB (0.5), the PX-NUM chain (3.5), RD-4 and GD (1.9) and GR (2.2). A grep of a saved log takes seconds. Only the default run writes `tmp/logs/round-trip[-variants]-last.log`. `--check` and `--texts` exit before that line in `scripts/round-trip.ts`. `--check` even ends with "see the rises above (npm run round-trip -- --texts KEY)", which sends the agent into another full run for each key that rose. GD 49 and 50, RD-4 47, GR 7 and GC 49 are more full runs on top of the reruns counted above.

## Sketch

1. **Let the runner settle tool-written conflicts at the end of a run.** In `full-execution.md` step 5.1, replace "it never resolves a conflict itself" with the rule from [proposals.md](../../../meta/procedures/proposals.md#rebase-before-the-final-check). At each conflict, take `main`'s side of a file a tool writes (`git checkout --ours FILE`, then `git add` and `git rebase --continue`). After the rebase, rerun each such tool and commit its output alone: `round-trip --lower` and `--variants --lower`, `test-doc-reads --write`, `realizer-tables --write`, `cheat-sheet-blocks --write`. Abort and stop only when a conflict is in a file written by hand. Step 5.2's verify then covers the result. Applied here, the run would have merged at about 21:20 without waiting for the user.

2. **Save every round-trip query's output, and point agents at the log.**
   - `scripts/round-trip.ts`: `--check`, `--texts` and `--detail` write their whole stdout with `writeLog` (already imported) to `tmp/logs/round-trip[-variants]-check.log` and `-texts.log`, and end with `Output saved to …`, as the default run does.
   - `--check` also writes, for each key that rose or is new, the texts behind it (`tripTexts(trips, risen)`) into the same log. Its last line then names the log instead of suggesting `--texts`. This removes the follow-up full run for each key that rose.
   - `.claude/agents/proposal-worker.md` and `.claude/agents/phase-executor.md`: next to the failure-footer rule, add "round-trip names its saved log on its last line; grep that log, and never rerun round-trip with no edit to see another part of its output."

   Example: GD's calls 48 to 52 would be one `--variants --check` (1.0 min) and then greps of `round-trip-variants-check.log`, instead of four more runs (5.7 min).

## Open questions

- **Sketch 1: a procedure line, or a `rebase-run` script?** A script (`scripts/rebase-run.ts`) would rebase, settle the tool-written files, rerun the tools, commit, and list any conflict in a hand-written file. Then no agent writes the checkout loop the runner wrote here. **Recommendation:** the procedure line now, and the script if a second run hits this; **medium** confidence. The procedure line alone is cheap and removes the stop.
- **Sketch 2: saved logs, or a trip cache?** A cache could save every trip to `tmp/state/round-trip[-variants]-trips.json`, stamped with a hash of `git diff HEAD` over `src/`, `data/` and `docs/grammar/`. Then `--texts`, `--detail` and `--check` on an unchanged tree would answer in seconds. That would also cover a `--texts` run right after `--check`, and the start-of-unit baseline that every worker reruns on a tree the executor has already measured with `--save`. It needs a staleness key that cannot miss an input. **Recommendation:** logs first (**high**), and the cache only if reruns still show up in reviews (**low**).
- **Sketch 2: also a hook that refuses an identical round-trip command with no edit since the last one?** It would catch agents that ignore the rule, but it needs edit tracking per transcript. **Recommendation:** not now; **medium** confidence.
