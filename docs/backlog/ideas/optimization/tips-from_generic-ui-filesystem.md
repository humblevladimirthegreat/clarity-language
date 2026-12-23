# Tips from generic-ui-filesystem

**Status:** IDEA, 2026-12-22 (retro of `generic-ui-filesystem.md`).

One phase, one phase owner (`78e5ec97`), no subagents: 35 tool calls, 24 API calls, 881k weighted, $2.93, 14 min. No finding is on time: the one gap over 2 min with nothing running (4.6 min) was the full verify the landing needs, and the other (2.3 min) waited on the baseline.

## Problem

1. **`npm install` fails in a phase owner's session, and the owner works out why** (tokens). The first install of the server package (call 11) stopped with `EALLOWSCRIPTS`. The owner read npm's config and grepped the repo for the setting (call 13, 25k), read `scripts/npm-ci.mjs` (call 14, 15k), then installed again with `env -u npm_config_allow_scripts` (call 15, 16k). Those three turns cost 56k; had call 11 worked, its output would have cost a few thousand: **about 50k weighted avoidable**, at the bar.

   The cause: `~/.npmrc` holds `allow-scripts=@anthropic-ai/claude-code`, and npm and npx export it to their children as `npm_config_allow_scripts`, which a project install refuses. The runner's `childEnv` (`scripts/lib/run-queue-procs.ts`) drops the variable, but the runner starts `scripts/conduct.ts` through `npx`, which sets it again, and `claudeEnv` in `conduct.ts` passes it on to `claude`. In a phase owner running during this retro, the runner's process lacked the variable, and `conduct` and `claude` both had it. `runner-and-cloud-fixes.md` made the `childEnv` fix for this failure, and it does not reach phase owners.

The *Inefficient* line's cause (`host.ts` read nearly whole, calls 17 and 18) carried about 32k, under the bar, so it is no finding.

## Sketch

1. In `claudeEnv` (`scripts/conduct.ts`), leave `npm_config_allow_scripts` out of the environment it returns, beside the two variables it already drops, with a case in its test that sets the variable and finds it gone. Confidence: high. **Tier:** `needs-user: scripts/conduct.ts is the runner's machinery` **Probe:** `phase-owner: bash /npm (install|i) |npm_config_allow_scripts/`

## Open questions

None.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; 9 heredoc calls matched, none ran to its timeout
OPT-060: not exercised, no follow-ups refill; the owner read `follow-ups.md` to add three items
OPT-065: helped, 1 fire in P1 after call 15 (three one-lookup turns, calls 13 to 15); the next lookups came as parallel calls (16 and 17, 18 and 19, 20 to 22), and no one-lookup chain followed
OPT-071: not exercised, 1 fire in P1 and no later chain for a second fire to catch
OPT-123: not exercised, P1 passed 150k context at call 24 and made no run of one-search turns after it
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-138: not exercised, probe matched nothing
