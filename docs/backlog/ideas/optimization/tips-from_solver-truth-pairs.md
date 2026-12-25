# Tips from solver-truth-pairs

**Status:** IDEA, 2026-12-25 (retro of `solver-truth-pairs.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [the truth check](../../../meta/solver.md#truth-check), [conducting.md](../../../meta/procedures/conducting.md)

Three phases, no subagents: 3.8M weighted tokens, $11.69, 89 minutes, all on the critical path (P1 `aff29e04`, P2 `a363cf88`, P3 `ac29f129`). The effort (`high`) fitted: no phase was redone and no full `verify` failed. Savings are estimates.

## Problem

Tokens:

1. **A third phase for one epic paragraph and the landing: about 200k weighted and 16 critical-path minutes avoidable** (medium confidence).
   - P1's map made C4 a cluster of its own, holding only the epic's text, the last checks and the landing. P2 passed the context threshold as C3 ended (09:43:59, 306k), and the warning allows no new cluster, so it handed C4 on.
   - P3 cost 202k. Its 16 minutes were a wait for the start baseline (5.6), a lint round (1.2), a truth check (2.8) and a full `verify` (5.2), for an edit of 3 added lines.
   - P2 also wrote and corrected a handoff for it (calls 64 and 66, 85k). The epic's paragraph and the landing in P2, before the full `verify` it ran anyway, would have cost about 90k.
3. **Page summaries printed whole to find a few sections** (P1, calls 20, 22 and 23): 78k of carry, **about 55k avoidable** (medium confidence). The owner wanted the sections on what covers what, and dumped the summaries of the word-reach, join, list, universals and restrictor pages. The few sections would have cost about 20k.

## Sketch

2. **For finding 1, when such a phase runs anyway:** `conducting.md#quiet-verification` lets a phase whose clusters left change only Markdown outside `docs/grammar/` start no baseline, as a docs-only story does. That would have saved P3 5.6 minutes.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds a phase with only docs edits left that waited on its start baseline`
   - **Probe:** `phase-owner: report /only the landing/i`
4. **For finding 3:** `scripts/outline.ts` takes `--grep REGEX` with `--summaries` too, as it does with `--prose`: it prints only the headings whose summary matches, each with its summary.
   - **Confidence:** medium
   - **Tier:** `deferred: a later retro finds another agent that dumped the summaries of three or more pages to find a few sections`
   - **Probe:** `phase-owner: bash /outline -- --summaries/`
