# Tips from the reader-fixes run

**Status:** IDEA, 2026-12-09. Written by the retro after `npm run run-queue` ran `reader-fixes.md` (planning 00:38 to 00:46 UTC, P1 00:46 to 01:11, P2 01:11 to 01:27, P3 01:27 to 01:45, 2026-12-09); $16.97 in all.
**Related:** [worker.md](../../../../.claude/agents/worker.md), [conducting.md, running with subagents](../../../meta/procedures/conducting.md#running-with-subagents), [sweep.ts](../../../../scripts/sweep.ts)

## Problem

The run cost about 5.6M weighted tokens: planning 1.43M (its 7 research units ran at once, and the plan check passed first time), P1 2.09M, P2 1.09M, P3 0.97M. No time finding reached 5 minutes on the critical path. The units' `engine-diff --diff` runs queued on the single heavy slot (A2's `verify --changed` waited about 3 min in P1, and B2's diff about 1.2 min in P2), about 4 min in all, which is the slot design working as intended. The full `npm test` each conductor added stands in for the tests `verify` skips while `vue-tsc` is missing, already listed in `follow-ups.md`.

1. **A stale `sweep` record, about 170k weighted tokens.** `npm run sweep -- --diff` compares against `tmp/state/sweep-accounting.json`, which has no commit stamp. Unlike the `engine-diff` record, no start-of-phase save refreshes it. In each worktree it was from an older tree, so `--diff` showed many unrelated moves (readings kept 4593 → 5210). Each worker then ran it again with other filters, read `scripts/sweep.ts` to learn where the record lives, set its edits aside, saved, restored them, and diffed again:
   - P1 A1, calls 47–52: ~38k
   - P1 A2, calls 80–84, three diffs with no edit between: ~29k
   - P1 A3, call 28: ~4k
   - P1 B1, call 62: ~8k
   - P2 B2, calls 46–51: ~46k
   - P2 B3, calls 33–38: ~26k
   - P3 conductor `76fc70a7`, calls 13–15, which found the cause and told B4 in its notes to save first: ~20k

   The fix works: B4 ran `npm run sweep -- --save` alongside its start-of-unit `engine-diff --save --reuse` (call 3), and its one `sweep --diff` (call 70) needed no rerun. It should have cost one shared call per unit, about 5k in all. Each extra run took ~12 s, so the critical-path time was under 2 min.

## Sketch

1. **Workers save `sweep` before their first edit.** Add this to the harness bullet of `.claude/agents/worker.md` (line 26, *For the solver, use `npm run sweep`…*): *When your checks name `npm run sweep -- --diff`, run `npm run sweep -- --save` in your worktree before your first edit, in the same call as `engine-diff --save --reuse`. The saved counts carry no commit and are often from an older tree, so a `--diff` with no save shows moves you did not make.* Mirror it with one sentence in the worker paragraph of `docs/meta/procedures/conducting.md` step 9 (about line 237, after the `engine-diff --save --reuse` sentence). That is 2 files and about 4 lines. Confidence **high**: P3's B4 did exactly this and had no reruns.
   **Tier:** unattended · **Probe:** `worker: bash /npm run (-s )?sweep -- --(diff|save)/`

## Open questions

- **A sentence, or a record that knows its commit?** The lasting fix gives `sweep` the `engine-diff` record's machinery: a commit stamp, a `--save --reuse` the conductor runs at the phase start, and a `--diff` in a unit worktree that reads the parent's record and refuses one not saved on the fork commit. `follow-ups.md` (the `reader-fixes.md` P1 item) already asks for that start-of-phase save. It is about one phase of script work and changes the saved file's shape, so it goes outside the unattended envelope. **Recommendation:** apply the worker sentence now and leave the stamp to that follow-up, which drops the sentence once it lands; **medium** confidence.

## Ledger watch

OPT-003: not exercised, rows units A3 (24 calls) and B2 (44 calls) ended within their cap with no continuation; trigger not met
OPT-016: not exercised, no continuation in the run; each worker's `engine-diff --save --reuse` was its unit's first save
OPT-025: not exercised, verify-log greps (A3 2 calls, B1 1, A2 1) looked for `new since the baseline` and `realizer files import only`, not a `no verdict` sentence
OPT-026: not exercised, a `run-queue` run has no runner transcript
OPT-030: not exercised, A1, B1 and B4 read `src/interpret/read.ts` (1,186 lines) and `read.test.ts` in targeted ranges of 1–90 lines, never whole or in a run of consecutive ranges
OPT-011: not exercised, probe matched nothing
OPT-017: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-031: not exercised, probe matched nothing
OPT-032: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-036: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
