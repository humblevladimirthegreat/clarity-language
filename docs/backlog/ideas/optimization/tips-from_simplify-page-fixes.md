# Tips from the simplify-page-fixes run

**Status:** IDEA, 2026-12-07. Written by the retro after the `npm run run-queue` run of `simplify-page-fixes.md` (planning and phases P1 and P2, 2026-12-07 23:11 to 23:49 UTC).
**Related:** [worker.md](../../../../.claude/agents/worker.md), [style-editor.md](../../../../.claude/agents/style-editor.md), [brief.ts](../../../../scripts/brief.ts), [brief-plan.ts](../../../../scripts/lib/brief-plan.ts), [changed-scope.ts](../../../../scripts/lib/changed-scope.ts), [verify.ts](../../../../scripts/verify.ts)

## Problem

The run took 38 minutes of wall-clock time and about 3.5M weighted tokens. Planning took 7 minutes in one launch, with no revision and no trim. P1 took 14 minutes and P2 took 16. Three causes pass the token bar; findings 2 and 3 are applied as OPT-023 (extended) and OPT-024, and only finding 1 is left here. No cause reaches 5 minutes on the critical path; the largest time costs are listed after the findings.

1. **A failed prose check is found late and is hard to read** (about 134k weighted tokens, about 95k avoidable, and about 2.7 critical-path minutes). Four agents added or reworded a sentence with an absolute (*only*, *no*, *always*) on a judged page, or changed a sentence that a noise entry quotes. Each found out from a failed `verify --changed` (40 to 92 s), whose summary lists about 130 passing `grammar-rows --prose <page> (judged)` lines as new and hides the one `no verdict` line. Each then spent 2 to 4 calls on the verify log before the fix and a second verify.
   - P1 unit D: calls 14 to 19, 22k
   - P2 unit F: calls 9 to 15, 30k
   - P2 unit H: calls 8 to 12, 26k; H was the slowest unit of its wave, so about 1.3 minutes of this was on the critical path
   - P2 style tail S: calls 18 to 21, 56k and about 1.4 minutes, though its brief warned of this check

   It should have cost about 40k: `npm run -s grammar-rows -- --prose <page>…` runs in 2 seconds and prints one line per page with its `no verdict` count, so a worker can run it before the scoped verify.

Time costs under the bar, for the record:

- P1 waited 2.0 minutes on its first full baseline before it launched its units.
- P1 ran `npm test` (87 s) before the full verify, because the plan named it; this is the follow-up below.
- Unit B (59 calls, 456k) ran 2.6 minutes longer than the next slowest unit of P1; its reads matched its three-page task.
- The style tail ran 5.9 minutes, which its 18 pages needed apart from finding 1.

## Sketch

1. Finding 1, two parts left; its worker part is OPT-020.
   - The sentence of OPT-020, in `.claude/agents/style-editor.md`. Confidence: medium.
     **Tier:** needs-user: the style editor's agent file is outside the applier's envelope
   - In `scripts/verify.ts`, a failed `grammar rows` job in `--changed` lists only its `no verdict` lines as new. Confidence: low, since other code may read those keys. In the ledger as OPT-025.
     **Tier:** deferred: a later retro finds another worker that spent 3 or more calls finding a `no verdict` sentence in the verify log

## Open questions

- **Should planners name those tests?** A planner that gives a unit a data file could grep for the tests that read it and put the paired pages on the unit's list, so that the unit can make the whole fix (finding 3 of the run, now OPT-024: unit H's cue edit to `data/closed-words.csv` broke `src/closed-words.test.ts`). It is a rule on what a plan holds, in `.claude/agents/planner.md`, so it is for the user. **Recommendation:** leave it until OPT-024 (workers run the tests of a changed data file) has run (low).
