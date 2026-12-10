# Tips from the simplify-numbers-magnitude-and-spelling run

**Status:** IDEA, 2026-12-10. Written by the retro after `npm run run-queue` ran `simplify-numbers-magnitude-and-spelling.md`: one planner on fable with six research units, no revision or trim, then phases P1 to P3. The runner skipped the retro (`skipRetro`); the user ran it by hand after the merge.
**Related:** [verify.ts](../../../../scripts/verify.ts), [brief.ts](../../../../scripts/brief.ts), [brief-procedure.ts](../../../../scripts/lib/brief-procedure.ts), [planner.md](../../../../.claude/agents/planner.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run cost $25.09 and 6.5M weighted tokens over about 74 minutes: planning 19 minutes and 2.66M ($12.49), then phases of 19, 18 and 16 minutes. No phase waited on the heavy lock. No time cause reached 5 critical-path minutes. Z1's `word.test.ts` miss cost about 4 minutes in P2, and the time rows below are under that bar.

Findings 1 and 2 (the verify note cut off by `| tail`, the planner trimming cites for a 3% procedure overrun) were applied as OPT-046 and OPT-047.

## Sketch

3. **Install `vue-tsc` in the main checkout.** Run `npm install` there, as the three `follow-ups.md` lines ask. This removes the root of the old `lint ageben` keys every scoped verify counts as new (OPT-042, OPT-046). It also removes the scratch `tmp/scratch/build-novue.mjs` that every conductor ran (five runs, about 2.5 to 3.8 minutes each) and a full `verify` that reports PASS with no test run. It is not a tooling change.
   **Tier:** needs-user: an environment change in the shared `node_modules`, outside any agent's edit scope.
