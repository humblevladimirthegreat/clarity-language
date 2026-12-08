# Tips from the simplify-numbers-grid run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `simplify-numbers-grid.md` (planning 21:57 to 22:05 UTC, phase 1 23:35 to 00:07 UTC, 2026-12-07), beside other stories.
**Related:** [worker.md](../../../../.claude/agents/worker.md), [brief.ts](../../../../scripts/brief.ts), [conducting.md, commits](../../../meta/procedures/conducting.md#commits), [planning.md](../../../meta/procedures/planning.md)

## Problem

The run cost about 3.8M weighted tokens: the planner 0.75M and its six research units 0.97M, the conductor 0.5M, the three workers 1.2M, and the style tail 0.34M. Planning took 7.6 minutes and phase 1 took 31.8. The plan check passed with no revision, and the phase came back `DONE`.

**Tokens**

1. **Two new example blocks could not round-trip, and only the conductor's check after the merge showed it (about 105k weighted tokens and 2.5 critical-path minutes; about 70k and 2 minutes avoidable).** S1's item told it to turn tables into `>` example blocks. It wrote two `/y/` number interjections that way (`yrowal. zazozon vehohel.` and `yramowal. zalazun degewam vramowal.`). The realizer has no rule for a number interjection (`gap:noRule edge:interjection`).
   - S1 checked the forms with `parse.mjs --check-lexicon` (calls 33 to 36), which passes them. Its brief named no round-trip check, and its scoped verify did not show the gap.
   - After the merge, `round-trip -- --check` reported that the ratchet rose. The conductor spent calls 26 to 36 on it (23:49:03 to 23:51:35): it read the log, tried `--lower --accept`, which refuses a key stored at 0, probed four sentences with `realize -- view`, rewrote the two examples inline, and made a second S1 commit.
   - It should have cost about 35k and half a minute: one `npm run -s realize -- view` call in S1 over its new sentences (2 seconds; its `trip:` line names the gap), then the `--lower` and its commit, which the phase needed anyway.
   - The gap was known: `follow-ups.md` has listed `edge:interjection` since 2026-12-02, with the same inline workaround on `spans.md`.
   - `planning.md` (the plan section) says the digest of a unit that adds doc examples names `npm run round-trip -- --check`. The plan's digest did not, and `npm run brief` printed no warning to the planner or the conductor.

**Time**

No time cause reached 5 critical-path minutes. The phase's critical path was: the baseline (226 s) and `unit-worktree add`, 4.5 minutes; the workers, 7.4 (S1; R1 took 5.8 and C1 5.2); commits, merge and the checks after it, 1.7; the round-trip detour above, 2.5; the tail, 7.9; `npm test`, 3.1; the full verify, 4.0; landing the plan, 0.5.

Measured and under the threshold: the conductor ran `npm test` before the full verify (3.1 minutes, 1.4 of them waiting for the heavy-build slot), because the plan's checks said *one `npm test`, then one full verify*. The planner copied that from `planning.md` line 195, which `conducting.md` (lines 251 and 284) and `conductor.md` (line 41) contradict. `follow-ups.md` already lists the stale line (retro of `blockers-on-main.md`); this run is one more that paid for it.

## Sketch

1. **A worker probes new example sentences before it writes them as blocks.** Add to [worker.md](../../../../.claude/agents/worker.md), beside the `parse.mjs --check-lexicon` line: *`--check-lexicon` does not show whether a sentence round-trips. Before you write new example sentences as `>` blocks on a grammar page, run `npm run -s realize -- view '<a>' '<b>' …` over them in one call. A sentence whose `trip:` line names a gap (`gap:noRule …`) would raise the round-trip ratchet after the merge, and `--lower --accept` refuses a key stored at 0: write that example inline in the prose, and name it and its gap under Follow-ups in your report.* Inline is what `spans.md` does for `y<Wow>.` and what this run's conductor did. About 70k weighted tokens and 2 critical-path minutes for each unit that would hit it. Confidence: medium.
   **Tier:** unattended

## Open questions

1. **Where should the round-trip gap of a new example be caught?**
   - (a) In the worker, with a `realize -- view` probe before it writes the block (the sketch). One call of about 2 seconds, and the worker fixes it at once.
   - (b) In the worker, with `npm run round-trip -- --check` before its report, as `conducting.md` (*Commits*, step 3) already says for a unit that adds doc examples. It takes about a minute, on the slowest worker's path here, and the worker learns of the gap only after writing.
   - (c) In `scripts/brief.ts`, as an advisory `round-trip` warning on the summary line when a unit may edit a page under `docs/grammar/`, its paragraph says *example*, and its brief does not name `round-trip`. It enforces the digest rule of `planning.md` at the planner's and the conductor's `brief` call, but it matches on a word and may fire on units that add no sentence.

   **Recommendation:** (a), with **medium** confidence: it is the cheapest and comes before the edit. Add (c) only if a later retro finds the cause again in a unit whose worker did not probe.

## Ledger watch

- OPT-003: not exercised, R1 and S1 made their first Edit at tool calls 14 and 19 of 49 and 48, and the 4 brief summary lines carried no `probe` warning
- OPT-011: not exercised, no Bash call ran to its timeout (the longest, the full verify, took 239 s of 600 s), and the conductor's process ended 7 s after its last call
- OPT-016: not exercised, no continuation, and 0 `engine-diff` calls in the 3 workers and the tail
- OPT-017: not exercised, no unit corrected a move target or an anchor; S1's two failing scoped verifies named `#role-marker-grid`, the dead anchor its plan told it to expect until R1 merged
- OPT-018: not exercised, the planner (37 calls) wrote only the plan and trial briefs under `tmp/scratch/`, and the plan gives no count from a trial
- OPT-019: helped, 0 tool results with *modified since read* or *has not been read yet* in 3 workers over 40 Edit calls (22, 16, 2); S1 ran `sed -i` on special-values.md (call 38), read one line of it with Read (call 39), and its next Edit (call 40) went through
- OPT-020: helped, R1 (calls 36 to 38) and S1 (calls 38 to 41) each ran `grammar-rows --prose` on their own page before the scoped verify, each found 1 sentence with no verdict and reworded it, and 0 of their 4 scoped verifies failed the `grammar rows` job (R1's one failure was `lint prose style`; S1's two were forward links, anchors and `lint ageben`)
