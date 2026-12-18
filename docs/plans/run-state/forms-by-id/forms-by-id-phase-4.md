HANDOFF
- Incidents: C4 was larger than its handoff entry showed (the series sets reach mark-context, sentence-build and resolve, none of which had the tables), so phase 4 finished only C4a (series, channel and directive-act sets) and the C5c part of joinMarkerLabel. Closed files reopened to pass an inventory, as the handoff allowed: enforce.ts, parse-core.ts, sentence-parser.ts, enforce-failure.test.ts, grammar-check.ts, read-context.ts, sentence-build.ts. engine-diff still shows the 1 known difference from phase 3.
- Checks: verify: PASS, 0 new, 0 resolved, 0 baseline still open (every job passed; 106s)
- Inefficient: the handoff gave C4 as ~144k read, about 500 uses, so mapping its call chains (which functions lack tables) took many small greps before the first edit.
- Same fix again: none
