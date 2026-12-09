# Tips from the run of `markup-next-index.md`

**Status:** `IDEA`, 2026-12-08.
**Related:** `.claude/agents/conductor.md`, `scripts/verify.ts`, `scripts/build.mjs`, `package.json`, `docs/backlog/follow-ups.md`

The run cost $2.57 over about 15 minutes: planning $1.26 (3 min, no revision), phase P1 $1.31 (12 min, two units, M1 and T1, run at once). No time cause reached 5 critical-path minutes. The gaps over 2 minutes were the conductor waiting on its two workers (04:00 to 04:05) and on the one `npm test` it needed. The conductor's 13k-token read of its saved `conducting.md` slices (call 3, 66k carried) is the reading `conductor.md` prescribes, so it is not a finding.

## Problem

1. **The full `verify` passed with no build again, and the conductor spent 9 calls finding out why.** The shared `node_modules` (`/workspaces/clarity-language/node_modules`) still has no `vue-tsc`, so the build dies with a spawn `ENOENT` before its tests. The baseline records that crash as its one key, and the phase's `verify -- --allow-generate` (conductor `f7cfb328`, call 21) printed PASS in 4 s. In calls 22 to 26 the conductor read the log and listed `node_modules` and `scripts/test.mjs` to learn why (about 38k weighted). At call 27 it ran `npm test` in place of the verify's test job (2 min). In calls 28 to 30 it found a `view-spell` failure in the test log and checked it on the fork commit in a temporary worktree (about 28k). That comes to about 76k weighted and 4 min. A verify that built would have cost the one call 21: its test job runs the suite, and the baseline would have kept the old `view-spell` failure out of its list. The cause is the one `tips-from_simplify-numbers-prefix-rule.md` #1 found (about 88k in that run). `docs/backlog/follow-ups.md` lists it three times (`runner-fixes.md` P1, `run-stats-schema.md` P1 twice), and this run's conductor added a fourth item. That retro chose no stopgap because one `npm ci` removes the cause. The cause is still there two runs later.

## Sketch

1. **The root fix, as in `tips-from_simplify-numbers-prefix-rule.md`:** run `npm ci` in the main checkout. Then make `scripts/verify.ts` treat a build that exits non-zero with no failed-job line as a failure: `--baseline` refuses to save it as a key, and a full verify reports FAIL with the log's first error line. Confidence: **high** for `npm ci`, **medium** for the `verify.ts` change.
   **Tier:** opportunity: verify-passes-on-build-crash, about 80k weighted per run that meets it (76k here, 88k in `simplify-numbers-prefix-rule.md`)
2. **A stopgap until then:** add one item to `.claude/agents/conductor.md`, after the *Workers run only the scoped* item. *A full verify that prints PASS in under a minute ran no build: the shared `node_modules` lacks `vue-tsc` (`docs/backlog/follow-ups.md`), and the build crashed before its tests, as the baseline did. Do not look for the cause, and add no follow-up for it. Run `npm test` in the foreground, and before you count a failing test file against the phase, run that file on the fork commit.* That would have saved calls 22 to 26 (about 38k), and the duplicate follow-up. Confidence: **medium**. The sentence names a failure in the conductor's agent file, about 4 lines. Remove it when the root fix lands.
   **Tier:** unattended
   **Probe:** `report /vue-tsc|ENOENT/` or `bash /node_modules\/\.bin/`

## Open questions

- **Should the workers' agent file get the same stopgap?** In `simplify-numbers-prefix-rule.md`, worker M2 spent about 25k weighted when its scoped verify failed on `tsc vitepress`. In this run no worker met the cause: M1's one `verify -- --last` was a real `noUncheckedIndexedAccess` error. **Recommendation:** not yet, confidence **medium**. Add it only if a later retro finds a worker that meets the cause.

## Ledger watch

- OPT-016: not exercised, no continuation ran; M1, a first-run worker, ran `engine-diff --save --reuse` once and `--diff` once
- OPT-025: not exercised, M1's one `verify -- --last` read a tsc error, not a `no verdict` line
- OPT-026: not exercised, `run-queue` ran the plan, so there was no runner session
- OPT-003: not exercised, probe matched nothing
- OPT-011: not exercised, probe matched nothing
- OPT-017: not exercised, probe matched nothing
- OPT-018: not exercised, probe matched nothing
- OPT-023: not exercised, probe matched nothing
- OPT-024: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-030: not exercised, probe matched nothing
- OPT-031: not exercised, probe matched nothing
- OPT-032: not exercised, probe matched nothing
- OPT-034: not exercised, probe matched nothing
- OPT-035: not exercised, probe matched nothing
- OPT-036: not exercised, probe matched nothing
- OPT-037: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-041: not exercised, probe matched nothing
