# Tips from the run of `simplify-numbers-prefix-rule.md`

**Status:** `IDEA`, 2026-12-08.
**Related:** `scripts/verify.ts`, `scripts/build.mjs`, `package.json`, `docs/backlog/follow-ups.md`

The run cost $16.92 over about 48 minutes: planning $4.57 (9 min, no revision, the plan check passed first time), phase 1 $3.71 (9 min), phase 2 $4.63 (17 min), phase 3 $4.01 (13 min). No time cause reached 5 critical-path minutes. Each gap over 2 minutes was a conductor waiting on its units or on the one build it needed.

## Problem

1. **A missing `vue-tsc` makes the full `verify` pass with no build, and every agent that meets it has to work out why.** The main checkout's `node_modules`, which every run worktree symlinks, lacks `vue-tsc`, though `package.json` lists it. `scripts/build.mjs` (line 129, the `tsc vitepress` job) dies spawning `node_modules/.bin/vue-tsc` (ENOENT) before its test job runs. The phase's baseline (`verify -- --baseline --reuse`) records that crash as one key, *exit 1 with no failed job line* (`scripts/verify.ts` line 195), so the phase's full `verify -- --allow-generate` then reports *PASS … every job passed; 3s* without having run a test. Where it cost:
   - Phase 2 conductor (`b07c561e`), calls 45 to 50: it saw the 3 s pass, read the log, looked for `vue-tsc` in `node_modules`, `package.json` and `package-lock.json`, then read `scripts/build.mjs` to find a way to skip the job. That came to about 55k weighted. At call 51 it ran the build from a temporary copy of `build.mjs` with the `vue-tsc` line deleted.
   - M2 (`a778f925`), its last calls before its report: its scoped verify failed on `tsc vitepress`, and it spent two more calls on the log and `node_modules`, about 25k.
   - Phase 3 conductor (`0a0e46f0`), call 23: it confirmed the cause again (8k), then at call 24 repeated the temporary-copy build.

   In total that is about 88k weighted, and it should have cost nothing. With `vue-tsc` installed, the full `verify` runs the build and its tests in the usual 2 minutes. The false PASS also matters beyond its cost: a conductor that trusted it would have landed a phase that ran no test. The cause is already a follow-up (`docs/backlog/follow-ups.md`, the `runner-fixes.md` P1 item) and recurs every run until it is fixed: `runner-fixes.md` met it, and both phase reports of this run name it.

## Sketch

1. Run `npm ci` in the main checkout, so `node_modules/.bin/vue-tsc` exists. Then make `scripts/verify.ts` (near line 195) treat a build that exits non-zero with no failed job line as a failure of the run itself: `--baseline` refuses to save it as a key, and a full verify reports FAIL with the log's first error line rather than matching it against the baseline. Confidence: **high** for `npm ci`, **medium** for the verify change (the change has not been tried, but the code path is plain).
   **Tier:** needs-user: it runs `npm ci` in the main checkout, which is the user's environment, and it changes the verdict of `scripts/verify.ts`, a check.
   **Probe:** `bash /build-novue|bin\/vue-tsc/` or `report /vue-tsc/`

## Open questions

- **Should a stopgap go into the conductor's agent file until the fix lands?** The options are: (a) nothing; (b) one sentence in `.claude/agents/conductor.md`: *a full verify that passes in under a minute ran no build; read `tmp/logs/verify-last.log` before you trust it*. **Recommendation:** (a), confidence **medium**. `npm ci` is one command that removes the cause, and both conductors in this run already caught the 3 s pass on their own. (b) would save the diagnosis calls only if the fix waits for many runs.

## Ledger watch

- OPT-017: not exercised, no unit corrected a move target or anchor from its plan; the 13 `forward-links` calls were routine checks, and B2's 5 calls (11 to 15) went on the `--from/--to` page-key format (0 of 8 units)
- OPT-020: helped, B2 found its 1 no-verdict sentence with `grammar-rows --check`/`--prose` (calls 61, 68) and fixed it before its scoped verify, which passed first time in 44 s; none of the 7 grammar-page units' scoped verifies failed `grammar rows` on a no-verdict sentence (P2's failure was a cite, M2's a stale block)
- OPT-024: not exercised, no unit edited `data/`; the probe matched M2's `format-json` on `scripts/site-redirects.json` (0 of 8 units)
- OPT-025: not exercised, no unit looked for a no-verdict sentence in the verify log; the 5 matched calls looked for `read-by`, `tsc vitepress` and `--render` lines
- OPT-026: not exercised, a queue run has no runner session (4 sessions: the planner and 3 conductors)
- OPT-003: not exercised, probe matched nothing
- OPT-011: not exercised, probe matched nothing
- OPT-016: not exercised, probe matched nothing
- OPT-018: not exercised, probe matched nothing
- OPT-023: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-030: not exercised, probe matched nothing
- OPT-031: not exercised, probe matched nothing
- OPT-032: not exercised, probe matched nothing
- OPT-034: not exercised, probe matched nothing
- OPT-035: not exercised, probe matched nothing
- OPT-036: not exercised, probe matched nothing
- OPT-037: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
