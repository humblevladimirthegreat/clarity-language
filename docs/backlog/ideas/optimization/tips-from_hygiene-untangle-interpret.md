# Tips from the run of hygiene-untangle-interpret

**Status:** IDEA, 2026-12-15.

**Related:** [planning.md#choosing-effort](../../../meta/procedures/planning.md#choosing-effort), `hygiene.md` (its `## Kinds` table and the *Write* step).

The run was one phase: one phase owner, no subagents, 59 tool calls, 1.48M weighted tokens, $4.66 and 20 minutes. The owner did all three clusters (C1 `translate.ts`, C2 `read.ts`, C3 `solve.ts`) with no redo, and its gaps all stayed under 2 minutes. Several costs were too small to count as findings: four whole-repo `smells` runs of ~33 s each (about 2 min, since `hygiene --check smells` has no per-file option), the garbled splice script rewritten once (calls 33 to 35, ~7k), and two `conducting` sections that `own-phase` left out and the owner fetched itself (call 4, ~30k carry).

## Problem

1. **The story ran at `xhigh` when its hardest item called for `high`** (P1, phase owner 2a9321b6, every call). Each item splits a named function into steps beside it and keeps its order and early returns. `engine-diff`, the module tests, `round-trip` and `smells` decide whether the split holds, so a mistake would not slip past every check. The design is settled, and the owner picks only where each step starts and ends, which is the `high` row of *Choosing effort*. The story body also never says why it goes above `high`, though the page asks for that sentence. Output, which includes the reasoning, was 31% of the run's spend (~460k weighted). At `high` it should have cost roughly a third less, which saves **~150k weighted tokens** (low confidence on that amount). The run showed no sign that the effort was too low: no phase was redone, no verify failed twice, and nothing was overturned. The effort was added by commit `f3ccbd1c6` ("hygiene stories: set each story's effort"). The other untangle story it set, `hygiene-untangle-parse.md`, is also at `xhigh`.

## Sketch

1. Have the hygiene epic's *Write* step give each kind a default effort in `docs/backlog/epics/hygiene.md`: add an effort column to its `## Kinds` table, with `untangle`, `split` and `dedupe` at `high` and the mechanical kinds (`banners`, `trim`, `smell`) at `medium`. A story above its kind's default must name, in one sentence of its body, the item that needs it. Then lower `hygiene-untangle-parse.md` to `high` unless the user wants `xhigh` for a reason it states. Confidence: medium.
   **Tier:** needs-user: spending (story efforts), and the effort was set in the user's own commit.

## Open questions

- Should the `untangle` kind's default be `high` or `medium`? Each step names its function and a script decides when it holds, which fits `medium`. But choosing where to cut a 199-complexity function is a judgment about how to build it. **Recommendation:** `high`, with medium confidence.

## Ledger watch

OPT-011: not exercised, no Bash call ran to a timeout (its `$f` was set) and no background task was left over after the final report
OPT-051: no effect, 1 diagnose-background fire on the baseline verify (call 3), which finished, and the owner went on without rerunning it; 0 deny-stdin-read fires; none of 6 heredocs ran to a timeout
OPT-064: no effect, mean ratio 2.92 over 3 spans in 1 phase (C1 4.1, C2 4.0, C3 0.7) against `CLUSTER_FACTOR` 2.5; 1 of 3 spans under half the mean; context-threshold fired 4 times from 165k during C1's finish and C2 to C3, and the owner finished at 194k with no handoff
OPT-065: helped, 1 fire near call 18; afterwards lookups came in parallel calls (21+22, 23+24) or chained commands (25, 27), leaving only single one-lookup turns (26, 47, 49) at under 5k carry
OPT-071: not exercised, no one-lookup chain of three or more turns after the lookup-chain fire (trigger not met)
OPT-092: not exercised, the owner ran a full `npm run verify` (call 54), not `verify --changed`; the probe matched only a follow-up's text
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
