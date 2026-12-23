# Tips from forms-vowel-series-codes

**Status:** IDEA, 2026-12-23 (retro of `forms-vowel-series-codes.md`).
**Related:** `scripts/forms.ts`, `scripts/test.mjs`, `scripts/lib/test-files.ts`, `scripts/lib/changed-scope.ts`, [phase-owner.md](../../../../.claude/agents/phase-owner.md)

Four phases, one owner each (P1 `89db1a2b`, P2 `8fabd25b`, P3 `224cbea8`, P4 `d52ef9d9`), no subagents: 6.4M weighted tokens, $19.11, about 127 min of owner time. Costs are weighted tokens from the token report; "avoidable" figures are estimates.

## Problem

Token findings:

4. **`npm test` found out late that a named file does not exist.** About 65k avoidable, and about 2 minutes. The run crashes in the import scan with a stack trace.
   - P2 call 59 (`src/flashcards-letters.test.ts`) returned after 2.2 min; the pack shows that phase waiting 2.2 min on shared holds. Call 60 ran the rest again.
   - P4 call 52 named `scripts/lib/spelling-boundary.test.ts`, and its retry (call 53) named `src/grammar/check-word-shape.test.ts`. The tests ran at call 55.

   A refusal naming every missing path would have cost one short retry.

Below the threshold: P4 call 69 passed `npm test` a `$(ls …)` list whose glob matched nothing, so the whole suite ran (1.6 min).

## Sketch

4. `scripts/test.mjs`, before `holdTestSlot`: refuse a run when a named path is not on disk, listing every missing path and, for each, test files with a like name. `expandTestArgs` (`scripts/lib/test-files.ts`) now passes such a path on for the runner to report. Confidence: high. **Tier:** `needs-user: it changes what an existing script does by default, which the Unattended kinds do not include`. **Probe:** `phase-owner: report /named (a )?files? that do(es)? not exist/`

## Sizes

The story was first sized at 2, raised to 3 by the last story's retro, forecast at 3 by phase 1's map, and ran 4. The map came close, so the miss was the first estimate's. The cost was turning letter sites into jobs across the parser, the rows, the solver, the reader and the realizer, at about one phase a cluster. Mapping filled most of phase 1, which built only C2.

- `forms-composed-members`: 3 to 4. It rebuilds the hook readers and form tables on members' parts, partly the same rewrite, and adds a member kind. It touches few solver or reader sites (its hook names are in 8 files), so it needs less than the ratio's 6.
- `forms-drill-moves-by-parts`: 2 to 3. Beside the drill's move rule, it renames the join series' jobs and turns subset tables that about 19 files read into job lists. Less than the ratio's 4.
- `forms-drill-at-boundary`: left at 1. It changes when the merge runs the drill, with a test and docs.
- `forms-tree-trade-trial`: left at 1. It is a trial in a scratch worktree.
- The open stories outside the epic: left alone. By their part lines, and the Definition of Done of the four engine stories nearest in kind, none turns letter sites into jobs.
