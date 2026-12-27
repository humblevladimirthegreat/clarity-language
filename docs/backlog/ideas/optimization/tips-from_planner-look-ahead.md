# Tips from planner-look-ahead

**Status:** IDEA, 2026-12-27 (retro of `planner-look-ahead.md`).
**Related:** [the plan planner](../../../meta/plan-planner.md), [action descriptions](../../../meta/interpreter.md#action-descriptions)

Four phases, no subagents: 8.3M weighted tokens, $25.40, 116 minutes. The effort (`xhigh`) fitted: a fact wrongly left in the copy makes false plans, and P3 and P4 each found such faults only by judgment and by comparing with the world. The story ran 4 phases against a first estimate of 2 and a map forecast of 3, but it was not case after case of one recipe: each phase built another part. Savings are estimates.

## Problem

Token findings:

4. **P2 looked for one section of a page in four calls** (high confidence on the cause, medium on the saving). Calls 48 to 50 cost 98k weighted tokens, about 68k avoidable.
   - It searched `docs/meta/interpreter.md` for `id="action-descriptions"`, since other pages link to `interpreter.md#action-descriptions`. The section has no `<a id>` line: the link goes by its heading. Two more searches missed it before a search for the heading's words.

Not findings: the full `verify` at each phase's end; P3's 332k of context at its commit, since C4 was half built when the hook warned; and P4's first two rounds on the rules for *at*, which found real gaps.

## Sketch

4. **For finding 4:** a flag on `scripts/outline.ts`, `--section PAGE#ID`, that prints one section of any page by its `<a id>` or its heading's own anchor.
   - **Confidence:** medium-low, on one run
   - **Tier:** `deferred: a later retro finds another agent that searched a page two or more times for a section it had the link to`
   - **Probe:** `phase-owner: bash /grep[^;&|]*id="[\w-]+"[^;&|]*docs\/meta/`

## Sizes

- `planner-search`: 2 to 4. It has 14 Done items, a new command, and a plain walk over at least 30 goals to agree with, on the same game, generic UI and solver code that cost each phase here 75k to 110k tokens to read.
- `planner-methods`: 2 to 3. The same code and the same proof by played worlds, but it extends the search and writes no new copy, so under the ratio's 4.
- `planner-unknowns`: 2 to 3. Each plan runs in two worlds, on a search that is there by then.
- `planner-standing`: 2 to 3. Its first phase settles wording, and the rest extends the planner.
- `planner-files`: 1 to 2. Descriptions that say what each act ends for a second application, and plans over sets of unknown size.
- Stories outside the epic: left alone. None of their part lines names a planner, a trial copy or descriptions held to a world.
