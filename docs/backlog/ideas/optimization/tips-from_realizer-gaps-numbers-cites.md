# Tips from the run of `realizer-gaps-numbers-cites.md`

**Status:** IDEA, 2026-12-09

**Related:** [verify.ts](../../../../scripts/verify.ts), [lib/verify.ts](../../../../scripts/lib/verify.ts), [lib/verify.test.ts](../../../../scripts/lib/verify.test.ts)

A queue run: planning took 5 min and $2.96, and phase P1 took 18 min and $4.03 (2.1M weighted tokens in all). One cause reaches the threshold. No time cause reaches 5 critical-path minutes. The longest gaps were waits on running workers or on the phase's full `npm test`. The one rerun was call 55's second `verify --since`, about 1.4 min and 11k.

## Problem

1. **New keys from a job the start baseline never ran were reported as new, and five agents looked into them (about 135k weighted tokens).** The shared `node_modules` lacks `vue-tsc`, so the start baseline's build stopped early (conductor call 8, `verify --baseline --reuse`), and `lint ageben` never ran in it. `verify --baseline` printed one error key and no list of the jobs it did not reach. Every scoped `verify --changed` then ran whole-corpus `lint ageben`, and `compare()` in `scripts/lib/verify.ts` counted its 16 old keys (`resolve.carry.*`, `resolve.supposition`) as new. The conductor's brief told the workers that the build stopped early and not to chase it, but it could not tell them which jobs that left out. Each agent spent calls finding out whether the 16 keys were its own:
   - U1 calls 30 to 37: about 42k, including setting its edits aside to run `lint:ageben` on the unchanged tree
   - U3 calls 16 to 22: about 35k
   - conductor calls 16 to 18: about 27k, including running `scripts/lint-ageben-docs.ts` in the parent
   - U4 calls 15 to 18: about 18k
   - U2 calls 20 to 22: about 13k

   S1 spent nothing on it, because the conductor's brief by then named the 16 keys. One line in the `verify` output naming the job the baseline did not run would have cost about 10k across all five. The phase report's *Inefficient* line names the same cause. On time, the chase cost about 1 to 2 min of U1's tail, under the threshold.

## Sketch

1. **Make the baseline record which jobs it ran, and label new keys from any job it did not run.** In `scripts/verify.ts`, `--baseline` saves `ran: [...]` (the `Run.ran` set) in `verify-baseline.json`, and its summary line adds `did not run: <jobs>` when the build stopped before some of them. In `scripts/lib/verify.ts`, `compare()` takes the baseline's `ran` (when present) and returns the new keys whose job is not in it as `unbaselined`. The `verify --changed`/`--since` summary then prints an indented note: `N of the new keys come from <job>, which the baseline did not run (build stopped early): they may predate this change`. PASS and FAIL stay as they are; this check is not weakened. A baseline reused from `verify-last-full.json`, or one with no `ran`, prints no note. Add a case to `scripts/lib/verify.test.ts`. That is about 3 files and 40 lines. Confidence: medium. The new field is optional, and `unit-baseline.ts`, `unit-worktree.ts` and `checkpoint-pack.mjs` read the file without depending on its fields beyond `keys`.
   **Tier:** unattended. **Probe:** `worker: bash /lint.ageben/` or `report /lint ageben.*(baseline|new)/i`

## Open questions

1. **Label the keys, or count them as baseline?** (a) Print the note and keep FAIL, as in the Sketch. (b) Treat keys from a job the baseline did not run as not new, so the verify passes. (b) saves the most calls, but it lets a real new key in that job through, so it weakens a check and would need the user. **Recommendation:** (a), **medium** confidence.
2. **Fix the cause.** The missing `vue-tsc` in the main checkout's `node_modules` has now cost three runs, and `follow-ups.md` lists it twice (from `runner-fixes.md` and `markup-next-index.md`). Running `npm install` in the main checkout removes this finding's cause entirely. Making `verify --baseline` refuse a baseline whose build exited before its test job is needs-user. **Recommendation:** run `npm install` in the main checkout, **high** confidence.

## Ledger watch

OPT-025: not exercised, the matched verify-log greps (U1 6, U2 3, U3 6, U4 3) looked for the 16 `lint ageben` keys, not a `no verdict` sentence
OPT-026: not exercised, a queue run with no runner session
OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-017: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-030: not exercised, probe matched nothing
OPT-031: not exercised, probe matched nothing
OPT-032: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-036: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-041: not exercised, probe matched nothing
