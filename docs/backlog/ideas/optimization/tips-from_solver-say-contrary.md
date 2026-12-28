# Tips from the run of `solver-say-contrary.md`

**Status:** IDEA, 2026-12-26

**Related:** [`conducting.md`](../../../../.runner/rules/conducting.md#docs-only)

The run took one phase with no subagents: $1.39, 418k weighted tokens, 13 minutes. `solver-every-order` had already fixed the story's case, so the phase changed no code. The effort was `high`; `medium` would have done for the proof runs left, but nobody could know that when the story was written. All savings below are estimates.

## Problem

Time finding:

2. **Full verifies in a phase that changed only Markdown: about 5 critical-path minutes avoidable** (medium confidence, at the bar).
   - By call 10 the owner knew that the fix and its test were on `main`. From then on the story was docs-only as `conducting.md#docs-only` defines it: it changed the story file and the handoff.
   - It still ran the full `verify` twice: call 20 (2.8 minutes, of which about 0.9 after `engine-diff` and `round-trip` had ended) and call 26 (5.2 minutes). `npm run verify -- --since main` should take about 1 minute.
   - The Definition of Done names `npm test`, and the docs-only section does not say what becomes of such an item when the code is `main`'s own.

## Sketch

2. **Say that a story whose fix is already on `main` is docs-only.** In `docs/meta/procedures/conducting.md#docs-only`, one sentence: when the map shows that `main` already holds the fix and its test, the story becomes docs-only; the owner proves the items about behavior with their own commands, and `npm run verify -- --since main` stands for its `npm test` and full `verify` items. Confidence: medium.
   - **Tier:** needs-user: it lets a phase skip a full check that its Definition of Done names
   - **Probe:** `phase-owner: report /^No code changed/`

## Open questions

- **What proves an `npm test` item in such a story?** Either `verify -- --since main` alone, or the one full run as now. **Recommendation:** `verify -- --since main` alone (medium confidence), since the code is the same as `main`'s, and the runner's gate and merge checks still follow.
