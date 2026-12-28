# Tips from generic-ui-filesystem

**Status:** IDEA, 2026-12-22 (retro of `generic-ui-filesystem.md`).

One phase, one phase owner (`78e5ec97`), no subagents: 35 tool calls, 24 API calls, 881k weighted, $2.93, 14 min. No finding is on time: the one gap over 2 min with nothing running (4.6 min) was the full verify the landing needs, and the other (2.3 min) waited on the baseline.

## Problem

1. **`npm install` fails in a phase owner's session, and the owner works out why** (tokens). The first install of the server package (call 11) stopped with `EALLOWSCRIPTS`. The owner read npm's config and grepped the repo for the setting (call 13, 25k), read `scripts/npm-ci.mjs` (call 14, 15k), then installed again with `env -u npm_config_allow_scripts` (call 15, 16k). Those three turns cost 56k; had call 11 worked, its output would have cost a few thousand: **about 50k weighted avoidable**, at the bar.

   The cause: `~/.npmrc` holds `allow-scripts=@anthropic-ai/claude-code`, and npm and npx export it to their children as `npm_config_allow_scripts`, which a project install refuses. The runner's `childEnv` (`runner/src/lib/run-queue-procs.ts`) drops the variable, but the runner starts `runner/src/conduct.ts` through `npx`, which sets it again, and `claudeEnv` in `conduct.ts` passes it on to `claude`. In a phase owner running during this retro, the runner's process lacked the variable, and `conduct` and `claude` both had it. `runner-and-cloud-fixes.md` made the `childEnv` fix for this failure, and it does not reach phase owners.

The *Inefficient* line's cause (`host.ts` read nearly whole, calls 17 and 18) carried about 32k, under the bar, so it is no finding.

## Sketch

1. In `claudeEnv` (`runner/src/conduct.ts`), leave `npm_config_allow_scripts` out of the environment it returns, beside the two variables it already drops, with a case in its test that sets the variable and finds it gone. Confidence: high. **Tier:** `needs-user: runner/src/conduct.ts is the runner's machinery` **Probe:** `phase-owner: bash /npm (install|i) |npm_config_allow_scripts/`

## Open questions

None.
