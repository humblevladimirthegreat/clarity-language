# Tips from plan-run

**Status:** IDEA, 2026-12-26 (retro of `plan-run.md`).
**Related:** [the handoff](../../../../.runner/node_modules/story-runner/docs/conducting.md#consolidate), [dependency sync](../../../../.runner/node_modules/story-runner/docs/queues.md#dependency-sync)

Three phases, no subagents: 5.6M weighted tokens, $17.27, 78 minutes. The effort (`xhigh`) fitted: a ban that a plan slips past would pass every check unseen, and phases 2 and 3 each found one. Savings are estimates.

## Problem

Token findings:

4. **`npm install` fails in a phase owner's session, and the owner works out why** (high confidence). About 50k weighted avoidable. `tips-from_generic-ui-filesystem.md` found the same cause at the same cost, and its fix was never made.
   - P1's install of XState (call 40) stopped with `EALLOWSCRIPTS`. Calls 41 and 42 (51k) read npm's settings, grepped the pages and read `scripts/npm-ci.mjs`; call 43 installed with `env -u npm_config_allow_scripts`.
   - `childEnv` in `runner/src/lib/run-queue-procs.ts` drops the variable, but `claudeEnv` in `runner/src/conduct.ts` still passes on the one that `npx` sets again.

Not findings: P2 ended at 348k of context against a threshold of 300k, but C3 was its only cluster and it stopped after it; the other gaps over 2 minutes were verifies the phases needed, or the owner's own thinking and writing.

## Sketch

4. **For finding 4:** in `claudeEnv` (`runner/src/conduct.ts`), leave `npm_config_allow_scripts` out of the environment it returns, beside the two variables it already drops, with a case in its test.
   - **Confidence:** high
   - **Tier:** `needs-user: runner/src/conduct.ts is the runner's machinery`
   - **Probe:** `phase-owner: bash /npm (?:install|i) |npm_config_allow_scripts/`
