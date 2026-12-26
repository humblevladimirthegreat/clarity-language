# Tips from solver-every-order

**Status:** IDEA, 2026-12-26 (retro of `solver-every-order.md`).
**Related:** [the laws](../../../meta/solver.md#laws), [the truth check](../../../meta/solver.md#truth-check), [conducting.md](../../../meta/procedures/conducting.md)

One phase, no subagents: 1.57M weighted tokens, $4.79, 35 minutes, all on the critical path. All calls are of the phase 1 owner (`a6b9accd`). Savings are estimates.

The effort (`high`) fitted by its results: no phase was redone, and the one failed full `verify` was a missed check, not a reasoning error. The table in `planning.md#choosing-effort` lists a solver encoding under `xhigh`, but nothing in this run shows that more was needed.

## Problem

1. **Code read in long ranges while mapping: about 75k tokens avoidable** (medium confidence on the cause, low on the amount).
   - Calls 20 to 23, 30 and 31 read about 650 lines of `src/interpret/translate.ts`, and long ranges of `solve-questions.ts`, `translate-body.ts`, `translate-facts.ts` and `match.ts`. Their carry was about 133k.
   - The change to `translate.ts` touched a few lines near 210, 360, 400, 900 and 920. `translate-body.ts` and `translate-facts.ts` were not changed.
   - The named declarations would have cost about 55k.
2. **A full `verify` failed on a stale section stamp: about 70k tokens and 2.8 minutes avoidable** (high confidence).
   - Call 50 added a sentence to a note of the row `slot.newMember` (`src/grammar/joins/clauses.ts`). The call refreshed the golden but did not run `grammar-rows -- --check --render`.
   - The full `verify` (call 58, 4.4 minutes) failed on `joins.md#everything-ua` alone. Calls 59 and 60 found the stamp, confirmed it and ran the `verify` again (2.3 minutes).
   - The `grammar-row-edit` warning had come at call 46. It puts the row check in front of `verify -- --changed` only, and this owner ran no scoped verify: its next check was the full one, as `phase-owner.md` allows for a last cluster.
3. **Wide greps and saved outputs read back while mapping: about 60k tokens avoidable** (medium confidence on the cause, low on the amount).
   - Calls 6, 15, 16, 19 and 28 carried about 107k. Call 16 printed up to 90 hits of `order` or `covers` over all of `src/interpret/`; calls 15 and 28 read back saved outputs of greps and outlines.
   - Counts per file first, then the files that matter, would have cost about 45k.
4. **The solver's long checks ran one after another in the foreground: about 5 minutes avoidable** (high confidence on the times, medium on the saving).
   - The full laws (call 51) took 5.1 minutes, the truth check (call 52) 2.7, and the word test, sweep and claims (call 53, one chain) 5.9. That is 13.7 minutes with nothing beside them.
   - The laws and the truth check in one background call, beside the other three, would have taken about 8 to 9 minutes, allowing for shared processors.
   - The `interpret-tests` warning already says to do this (OPT-233, OPT-234). It came at the first engine edit (call 39), 12 calls before the laws, as one of seven warnings in one message.

## Sketch

1. **For finding 1:** no new fix. The open opportunity holds the options.
   - **Confidence:** low
   - **Tier:** `opportunity: owner-reads-code-whole-while-mapping, about 75k weighted tokens`
2. **For finding 2:** in `scripts/hooks/procedure-at-edit.mjs`, change the `grammar-row-edit` warning so that the row check goes in front of whichever verify comes next: `verify -- --changed`, or the full `verify` when the last cluster takes no scoped one. Say that an edit of a row's note counts too. This tightens the sentence already there, with a case in `scripts/hooks/procedure-at-edit.test.ts`.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: edit src/grammar/**/*.ts` or `phase-owner: bash /src\/grammar\/[\s\S]*\.write\(/`
3. **For finding 3:** no new fix. The open opportunity holds the options.
   - **Confidence:** low
   - **Tier:** `opportunity: wide-greps-while-mapping, about 60k weighted tokens`
4. **For finding 4:** in `scripts/hooks/procedure-at-edit.mjs`, move the sentences on the sweep, the claims, the laws and the truth check out of `interpret-tests` into a warning of their own, such as `solver-long-checks`. It fires once per context, on a Bash call that runs `npm test` on files under `src/interpret/`, `src/solver-laws/` or `src/truth-check/`. Name the word test there too. In this run it would have come with call 43, about 3 minutes before the laws started, and close to the step it speaks of. It refines OPT-233 and OPT-234.
   - A warning on the long check itself would come too late, since its text arrives with that call's result.
   - **Confidence:** medium
   - **Tier:** `unattended`
   - **Probe:** `phase-owner: bash /npm run (?:-s )?solver-laws -- --jobs/` or `phase-owner: bash /npm run (?:-s )?truth-check(?! -- --(?:rows|sentences))/` or `phase-owner: bash /claims -- --solver/`

## Open questions

1. **How should the solver's long checks be made to run at once?**
   - (a) A warning at the first test run, as sketch 4 says.
   - (b) One script that starts all five and prints a line for each. It leaves nothing to remember, but it is a new script, and its memory use needs measuring.
   - **Recommendation:** (a), then (b) if a later run still runs them one after another (medium confidence).

## Ledger watch

OPT-051: not exercised, about 13 heredoc calls, none hung or timed out, and neither hook fired
OPT-152: not exercised, the pack has no *Machine stops* section, and running checks fill each of its four gaps
OPT-161: not exercised, trigger not met: the recording step (call 50) named no failing test, and the full `verify` failed on a section stamp
OPT-207: no effect, the warning came with call 50, and call 60 still followed `grammar-rows -- --check` with `;`, a commit and a full `verify`; the row check had passed, so nothing was lost
OPT-228: not exercised, trigger not met: the context ended at 296k, under the 300k threshold
OPT-230: helped, the warning came with the edit of `src/solver-laws/lists.ts` (call 43); `laws.test.ts` passed on its next run (call 44), `page-readers -- --write` ran after the edit (call 50, 2 blocks written), and no read-by block was stale in the full `verify`
OPT-232: not exercised, the row edit (call 50) changed a note and no `same` or `differ` pair
OPT-233: no effect, the warning came at call 39, but the sweep and the claims ran in the foreground in one chain with the word test (call 53, 5.9 minutes), with nothing beside them
OPT-234: no effect, the warning came at call 39, but the laws (call 51, 5.1 minutes) and the truth check (call 52, 2.7 minutes) ran in the foreground, one after the other, with nothing beside them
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
OPT-153: not exercised, probe matched nothing
OPT-154: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-195: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-203: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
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
OPT-231: not exercised, probe matched nothing
