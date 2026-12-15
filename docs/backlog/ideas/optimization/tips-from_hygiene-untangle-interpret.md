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
