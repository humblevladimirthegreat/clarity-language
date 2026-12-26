# Tips from plan-run

**Status:** IDEA, 2026-12-26 (retro of `plan-run.md`).
**Related:** [the handoff](../../../meta/procedures/conducting.md#consolidate), [dependency sync](../../../meta/procedures/queues.md#dependency-sync)

Three phases, no subagents: 5.6M weighted tokens, $17.27, 78 minutes. The effort (`xhigh`) fitted: a ban that a plan slips past would pass every check unseen, and phases 2 and 3 each found one. Savings are estimates.

## Problem

Token findings:

3. **P3 probed one fault in a chain of five scratch scripts** (medium confidence). 117k weighted in calls 29 to 33; one script over every role and place would have cost about 45k: about 70k avoidable.
   - `seenGloss` gave no line for a thing known only by its label. Calls 29 to 32 each wrote a new `seen-probe*.ts` with the same imports, each asking one more question (the reading, the realizer, each role, a landmark), and call 33 edited the last one after a sentence the parser refuses. P3's *Inefficient* line names it.
4. **`npm install` fails in a phase owner's session, and the owner works out why** (high confidence). About 50k weighted avoidable. `tips-from_generic-ui-filesystem.md` found the same cause at the same cost, and its fix was never made.
   - P1's install of XState (call 40) stopped with `EALLOWSCRIPTS`. Calls 41 and 42 (51k) read npm's settings, grepped the pages and read `scripts/npm-ci.mjs`; call 43 installed with `env -u npm_config_allow_scripts`.
   - `childEnv` in `scripts/lib/run-queue-procs.ts` drops the variable, but `claudeEnv` in `scripts/conduct.ts` still passes on the one that `npx` sets again.

Not findings: P2 ended at 348k of context against a threshold of 300k, but C3 was its only cluster and it stopped after it; the other gaps over 2 minutes were verifies the phases needed, or the owner's own thinking and writing.

## Sketch

3. **For finding 3:** a sentence in `.claude/agents/phase-owner.md`: when a function gives nothing for one input, write one probe that prints every stage for every role or shape it may meet, and extend that file instead of writing another.
   - **Confidence:** low, on one run
   - **Tier:** `deferred: a later retro finds another owner that wrote four or more scratch probes in a row for one fault, for 50k weighted or more avoidable`
   - **Probe:** `phase-owner: bash /tmp\/scratch\/\S*probe\S*\.(?:ts|mjs)/`
4. **For finding 4:** in `claudeEnv` (`scripts/conduct.ts`), leave `npm_config_allow_scripts` out of the environment it returns, beside the two variables it already drops, with a case in its test.
   - **Confidence:** high
   - **Tier:** `needs-user: scripts/conduct.ts is the runner's machinery`
   - **Probe:** `phase-owner: bash /npm (?:install|i) |npm_config_allow_scripts/`
