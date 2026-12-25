# Tips from forms-trade-ending-tests

**Status:** IDEA, 2026-12-25 (retro of `forms-trade-ending-tests.md`).
**Related:** [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

One phase, no subagents: 1.36M weighted tokens, $4.26, 31 minutes, all on the critical path. The effort (`high`) fitted: the design was settled, and the owner chose how to build it. Savings are estimates.

## Problem

Tokens:

1. **Mapping reads wider than their use: about 80k avoidable** (medium confidence on the cause, low on the amount). Before its first code edit (call 34, at 217k of context) the owner printed long ranges of code and one page through `sed -n` and `cat`. Calls 11, 13, 16, 20, 21, 24, 26 and 30 carried about 165k, where the named declarations would have cost about 85k.
   - Call 16 (37k) printed lines 200 to 285 of `docs/meta/grammar-tables.md`, about 6k tokens. The phase edited only *Naming a form by its job*, about 500 tokens.
   - Call 20 (36k) read parts of seven files. Three of them (`src/flashcards-claritish.ts`, `src/forms/hook-compounds.ts`, `src/forms/set-jobs.ts`) were never edited.
   - Calls 24 and 26 read about 350 lines of `src/find/rewrite.ts` to see how a slot's value is made. That file was not edited either.

Time:

2. **A wait on the start baseline that nothing needed: about 7 critical-path minutes** (high confidence on the cause). Call 23 ran `verify -- --wait` and then `round-trip -- --variants --detail`, which does not use the baseline. It blocked 7.4 minutes, from 08:43:31 to 08:50:54. The owner then mapped C2, wrote the handoff, built C1 to C3, ran typechecks, named tests and the round trip, and committed (calls 24 to 43, 8.5 minutes). The first call that needed the baseline's record was `engine-diff -- --diff` (call 44, 08:59:27). The `start-baseline` warning (OPT-210) had reached the owner 87 seconds before the wait, and says to wait only before a scoped check, `engine-diff -- --diff` or the full `verify`.

## Sketch

1. **For finding 1:** the open opportunity's fix, a read hook that answers a long read of a code file before the preflight commit with its outline. This run adds one case for it: a meta page read by line range, where `outline` lists a 500-token section.
   - **Confidence:** medium
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 80k weighted tokens
2. **For finding 2:** a hook that denies a phase owner's `npm run verify -- --wait` once per agent, while the start baseline runs, when the same command goes on to something other than `verify` or `engine-diff -- --diff`. The reason says to run the rest of the command now and wait later. It would be a new file, `scripts/hooks/deny-early-wait.mjs`, registered in `.claude/settings.json`, with this run's call 23 as its test. A nudge on the wait itself comes too late, since the call is already blocking.
   - **Confidence:** medium
   - **Tier:** needs-user: a new deny hook
   - **Probe:** `hook deny-early-wait`

## Open questions

- **Deny now, or watch OPT-210 longer?** This is the first run to exercise OPT-210, and its warning was not followed. (a) Build the deny now. (b) Leave the warning on trial, and build the deny when a second run waits early. **Recommendation:** (b), since one miss does not show that the warning fails (medium confidence). Neither affects the learner.

## Ledger watch

OPT-051: not exercised, about 14 heredoc Bash calls by the owner, none hung or ran to its timeout; 0 `deny-stdin-read` and 0 `diagnose-background` fires
OPT-152: not exercised, no *Machine stops* section; the heavy lock waited 0.0 min, and both gaps over 2 minutes match runs in `heavy-runs.jsonl`
OPT-154: harm, by its **Harm:** line: `--changed --lints` (call 51, 92 s) passed after an edit to `follow-ups.md` alone, right before the full `verify`, which passed too, so it caught nothing; C1 to C3 were committed on typecheck and named tests, with no scoped check
OPT-161: not exercised, trigger not met: the recording step (call 42) named no failing test, and the full `verify` passed
OPT-169: no effect, 1 `cut-search` fire (call 11 printed 90 of 702 hits); the owner did not count hits per folder, and swept again with three narrower patterns (calls 17 to 19); the full `verify` passed first time
OPT-195: not exercised, trigger not met: no list of over 100 examples was printed to sort by hand
OPT-203: not exercised, `build-job-reads -- --write "lint form literals"` (call 42) named no failed job
OPT-210: no effect, 1 `start-baseline` fire (call 5), then `verify -- --wait` (call 23) blocked 7.4 min before a `round-trip` that needs no baseline; the next 8.5 min of work (calls 24 to 43) needed none either
OPT-211: not exercised, the one `verify -- --wait` (call 23) was on the start baseline; no scoped check went to the background, and none was polled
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
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-193: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-202: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
OPT-212: not exercised, probe matched nothing
OPT-213: not exercised, probe matched nothing
