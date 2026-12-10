# Tips from the simplify-numbers-magnitude-and-spelling run

**Status:** IDEA, 2026-12-10. Written by the retro after `npm run run-queue` ran `simplify-numbers-magnitude-and-spelling.md`: one planner on fable with six research units, no revision or trim, then phases P1 to P3. The runner skipped the retro (`skipRetro`); the user ran it by hand after the merge.
**Related:** [verify.ts](../../../../scripts/verify.ts), [brief.ts](../../../../scripts/brief.ts), [brief-procedure.ts](../../../../scripts/lib/brief-procedure.ts), [planner.md](../../../../.claude/agents/planner.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run cost $25.09 and 6.5M weighted tokens over about 74 minutes: planning 19 minutes and 2.66M ($12.49), then phases of 19, 18 and 16 minutes. No phase waited on the heavy lock. No time cause reached 5 critical-path minutes. Z1's `word.test.ts` miss cost about 4 minutes in P2, and the time rows below are under that bar.

**Token findings**

1. **The verify note on unbaselined keys is cut off by `| tail`.** The shared `node_modules` still has no `vue-tsc`, so the start baseline's build dies before `lint ageben` runs (`follow-ups.md` lists this three times). Every scoped verify then counts the 16 old `resolve.carry.*` keys as new. OPT-042 added the note that says so, but `verify.ts` prints it right after the summary line, ahead of up to 22 key lines. It also never writes it to `verify-last.log`. Every worker piped `verify -- --changed` through `tail -15` or `tail -25`, which drops both the summary and the note, so five of them searched the log to learn whether the keys were theirs:
   - E1 (P1): calls 25 to 34, about 67k. It ended by setting its edits aside and rerunning (call 34).
   - S2 (P1): calls 26 to 28, about 17k.
   - K1 (P1 tail): calls 23 and 25 to 27, about 23k, one of them a flagged rerun.
   - Z2 (P3): calls 37 and 38, about 18k.
   - Y9 (P3 tail): call 30, about 11k.

   The total is about **136k** weighted tokens. It should have cost about 10k, one look at the note in each. This is the same loss OPT-042 targeted (about 135k across 5 agents before it), so it had no effect this run. P3's conductor notes named the old keys, and its workers spent less.
2. **The planner trimmed cites for a 3% procedure overrun.** `brief --phase` tagged S2 and Z2 `[procedure ~4136t]`, which is 136 tokens over `PROCEDURE_WARN_TOKENS` (4000). `planner.md` says a `procedure` warning is a cite to fix. The planner, on fable at a 212k–221k context, spent planner calls 28 to 34 on it, about **162k** weighted:
   - calls 28 and 29: working out which cites were large, by awk and grep over the briefs
   - call 30: a scratch script that dropped one cite from each unit
   - calls 31 to 34: a second round, because Z2's part did not shrink (its sections are also *matched* through its **May edit** files)

   Leaving the 3% overrun alone would have cost nothing. If a trim was wanted, one edit and one rerun would have cost about 50k.

## Sketch

1. **Print the unbaselined note where `tail` keeps it.** In `scripts/verify.ts`, move the `N of the new keys come from <job>, which the baseline did not run …` lines from after the summary line to after the key lines, just before `full log:`. Also add them to the new-keys block that closes `verify-last.log`, so a worker that greps the log finds them. No other script reads these lines. The only other mention of `unbaselined` is `compare()`'s test in `scripts/lib/verify.test.ts`. This refines OPT-042 (its **Cause:** should name it). Confidence: high.
   **Tier:** unattended
   **Probe:** `worker: bash /verify-last\.log/` or `report /lint ageben.*(baseline|new)/i`
2. **Make the `procedure` warning say what to cut and by how much.** In `scripts/lib/brief-procedure.ts`, have `procedurePart()` return each page block's tokens and whether it was cited or matched. In `scripts/brief.ts`, write the warning as `procedure ~4136t, 3% over (grammar-docs ~1900t cited, cheat-sheets ~800t matched, …)`. When the part is less than 10% over, add *leave it unless a cite is unneeded*. A planner can then trim in one edit, or skip the trim. A matched block also shows that dropping its cite will not shrink it. Confidence: medium.
   **Tier:** unattended
   **Probe:** `planner: bash /Procedure: /`
3. **Install `vue-tsc` in the main checkout.** Run `npm install` there, as the three `follow-ups.md` lines ask. This removes the root of finding 1. It also removes the scratch `tmp/scratch/build-novue.mjs` that every conductor ran (five runs, about 2.5 to 3.8 minutes each) and a full `verify` that reports PASS with no test run. It is not a tooling change.
   **Tier:** needs-user: an environment change in the shared `node_modules`, outside any agent's edit scope.

## Open questions

- **Where the unbaselined note goes (Sketch 1).** The options are:
  - (a) after the key lines and in the log
  - (b) a `worker.md` sentence telling workers not to `tail` a scoped verify
  - (c) both

  (a) works without any agent's cooperation. A sentence in (b) would compete with the many `| tail` habits it has to override. **Recommendation:** (a). Confidence: high.
- **Should a small overrun warn at all (Sketch 2)?** Raising `PROCEDURE_WARN_TOKENS` to 4500 (a 12.5% move) would have kept this warning silent, but it also hides the parts that are truly too large by that margin. **Recommendation:** keep 4000 and add the sizes and the *leave it* advice. Confidence: medium.

## Ledger watch

OPT-003: not exercised, no rows unit read engine code: Z2 (31 calls) and E1 (35 calls) read only their pages and row files
OPT-011: not exercised, no Bash call ran to its timeout in the 3 conductors, and their 2 `$f` commands guarded the empty case with `[ -n "$f" ]`
OPT-016: not exercised, no continuation: S1, Z1 and V2 ran `engine-diff --save --reuse` once each in their first worker
OPT-017: not exercised, no unit spent 5 or more calls correcting a move target or anchor; E1 used about 4 calls on the `hash-redirect.ts` rows its item asked for
OPT-023: not exercised, the planner's 2 `brief --phase` loops and the conductors' briefs never printed *no units to brief*
OPT-025: not exercised, the workers' log searches (E1, S2, K1, Z2) were for old `lint ageben` keys, not a `no verdict` sentence
OPT-026: not exercised, a queue run with no runner session
OPT-031: helped, the P1 and P2 conductors ran their start `engine-diff --save --reuse` after the baseline, with `git status --short` first, and launched workers about 3 and 2 minutes in
OPT-032: not exercised, the planner's brief lines had no `split` warning
OPT-035: not exercised, no brief line was `large` and no advice line printed
OPT-036: helped, P1 ran `plan-check` on the consolidated plan (call 59) before its commit; P2 committed its consolidation without it (calls 42 to 44), and the P2 and P3 conductors briefed every unit
OPT-037: not exercised, the conductor's post-merge fixes (P1 `roles.ts` quote, P2 `word.test.ts`, P3 U3's line) reconciled no shared mapping that two units built
OPT-042: no effect, 5 of 9 unit verifies (E1, S2, K1, Z2, Y9) spent about 136k over 20 calls learning the `lint ageben` keys predated them; every unit piped through `tail -15` or `tail -25`, which cuts the note (Sketch 1)
OPT-043: not exercised, no `checks` warning printed; the probe matched only plan text inside P2's consolidation script
OPT-018: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-030: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-041: not exercised, probe matched nothing
OPT-044: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
