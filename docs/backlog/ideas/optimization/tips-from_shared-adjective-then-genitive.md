# Tips from shared-adjective-then-genitive

**Status:** IDEA, 2026-12-26 (retro of `shared-adjective-then-genitive.md`).
**Related:** [the edit-time hook](../../../meta/procedures/queues.md#the-edit-time-hook), [tiers](../../../meta/procedures/optimizations.md#tiers)

One phase, no subagents: 1.0M weighted tokens, $3.22, 32 minutes, all on the critical path. All calls are of the phase 1 owner (`cee3bc86`). Savings are estimates; the costs and times beside them are measured.

The effort (`high`) fitted: the story had settled both decisions, and the one failed full `verify` was a test not run, not a reasoning error.

## Problem

Tokens:

1. **Code and pages read in long ranges while mapping: about 55k tokens avoidable** (medium confidence on the cause, low on the amount).
   - Calls 11, 14, 15, 17 and 18, all before the first edit, carried about 92k. They read long ranges of `src/realize/lists.ts`, `src/realize/terms-list.ts`, `src/interpret/translate.ts`, `translate-helpers.ts`, `translate-members.ts`, `match.ts`, `src/grammar/relations/core.ts` and `social-ties.md`.
   - None of those files was changed. The parser change itself was a few lines of `src/parse/scope.ts`. Call 22 then ran `npm run realize` on the sample sentences, which showed that the realizer needed no change.
   - The named declarations, and that run before the realizer was read, would have cost about 35k.

Time:

2. **A solver test failed only in the full `verify`: about 5 minutes avoidable** (high confidence on the cause, medium on the time).
   - C1 changed `src/parse/scope.ts`, which changed what the solver reads. `src/interpret/translate-universals.test.ts` held the old reading. C1's scoped check (call 32, 299 s) passed: its summary said that 378 more test files reach the change and did not run. The full `verify` (call 38, 339 s) failed on that test alone.
   - From that failure to the passing `npm test` (calls 39 to 44) took 4.6 minutes, with a second scoped check (109 s and a memory wait) and a full `npm test` (50 s, 30 s of it a lock wait). The same fix before call 32 would have taken about a minute. The full `verify` was not run again, so no passing record is left for the runner's gate to reuse; that adds an estimated minute or more.
   - The `interpret-tests` warning names this test's group, but fires only on edits under `src/interpret/` and `src/truth-check/`. It came with call 43, after the failure. The phase report reads as if the owner had been told in time; it had not.
   - The `pinned-lines` warning does fire on `src/parse/`, but names only the round-trip and wizard-pack tests. The owner ran both in call 31.
   - The open opportunity `scoped-verify-misses-indirect-tests` records the same failure in `stance-word-b-jobs` P2: a parser change that broke `src/interpret/translate-although.test.ts`, which the same group holds.

## Sketch

1. **For finding 1:** no new fix. The open opportunity holds the options.
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 55k weighted tokens`
2. **For finding 2:** in `scripts/hooks/procedure-at-edit.mjs`, have the `pinned-lines` warning also say: after an edit under `src/parse/`, run `npm test -- src/interpret/translate*.test.ts src/interpret/read*.test.ts` before the cluster's first scoped verify, since the solver's tests pin what the parser gives it. Those two groups with `solve-fns` and `word-test` took 14 s in this worktree. Leave the globs unquoted: `npm test` refuses a quoted one. Add a case to `scripts/hooks/procedure-at-edit.test.ts`.
   - **Confidence:** high on the cause, medium on the saving
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: edit src/parse/**/*.ts` or `phase-owner: bash /src\/parse\/[\s\S]*(?:\.write|writeFileSync)\(/`

## Open questions

1. **Which warning should name the solver's tests at a parser edit?**
   - (a) `pinned-lines`, which already fires there and which this owner followed.
   - (b) `interpret-tests`, with `src/parse/` added to its paths. It would also bring its lines on the translation table, `SOLVE_FNS` and the truth check, which a parser edit seldom needs.
   - **Recommendation:** (a) (medium confidence).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 15 heredoc calls, none hung or timed out
OPT-152: not exercised, no *Machine stops* section, and the 2.2 min of lock waits were another checkout's `verify`
OPT-153: not exercised, no foreign-word fence was written; `lint-md-balance.mjs` ran once (call 30) among other quick lints and found nothing
OPT-154: not exercised, C1 edited a page and ran no `--lints` (call 32), but its scoped check passed the first time, and no check failed on a lint job
OPT-161: not exercised, trigger not met: the full `verify` failed on `translate-universals.test.ts`, which no recording step had run
OPT-195: not exercised, trigger not met: the matched scratch scripts are edits and probes, and no list of over 100 examples was sorted by hand
OPT-207: no effect, the warning came with call 27, and calls 38 and 43 still ran a piped `npm test` with a `verify` after it that did not depend on it; those tests had passed, so nothing was lost
OPT-209: not exercised, trigger not met: the piped named test before a commit (call 38) passed
OPT-228: not exercised, trigger not met: the context ended at 226k, under the 300k threshold
OPT-232: helped, `solver-laws -- --sentences` ran on C1's new pair before its commit (call 31) and on C2's just after its commit (call 36), about 30 s each, with no new break
OPT-235: helped, `grammar-rows -- --check --render` ran after the row edits of both clusters (calls 30 and 34) before the next verify, and the full `verify` failed on no stale stamp
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
OPT-214: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-218: not exercised, probe matched nothing
OPT-219: not exercised, probe matched nothing
OPT-221: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-223: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-225: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-227: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-230: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-236: not exercised, probe matched nothing
OPT-237: not exercised, probe matched nothing
