# Tips from lint-ageben-seed-lookahead

**Status:** IDEA, 2026-12-25 (retro of `lint-ageben-seed-lookahead.md`).
**Related:** [optimizations.md](../../../meta/procedures/optimizations.md#tiers), [conducting.md](../../../meta/procedures/conducting.md#quiet-verification), [parser-pipeline.md](../../../meta/parser-pipeline.md#lookahead-cache)

One phase, one phase owner (`a0d30537`), no subagents: 538k weighted tokens, $1.71, 30 min. The effort (`medium`) fitted: each Definition of Done item names its exact change, and a command decides when it holds. "Avoidable" below is an estimate; the costs beside it are measured.

## Problem

Tokens:

1. **Five tries to read one number from the lookahead cache**: **about 67k avoidable** (medium confidence).
   - The seeded lint saved less CPU than the story said, so the owner asked whether the saved file fits the grammar and how many states the lint still learned. Calls 27 to 31 did not answer (16k, 13k, 13k, 13k and 12k): a wrong import path (27), a script that never built the parser (28 and 29), and a preload whose hook the lint's own `useLookaheadCache` replaced, since `whenSentenceParserBuilt` keeps one hook (30, and 31 to find that out). Call 32 answered: 1107 of 1276 states still learned.
   - It should have cost one call, about 14k. Nothing prints these figures today.

Time:

2. **The owner waited idle for the start baseline with work left that did not need it**: **about 6.6 critical-path minutes avoidable** (medium confidence).
   - With C1's edits made, call 23 ran `verify -- --wait` and blocked for 10.4 min. The job's read record, the output comparison, the timings, the four named test files, the probes, the typecheck and the commit came after it (calls 24 to 34, 07:17:26 to 07:24:00), and then the full `verify`. The baseline builds a snapshot, so all of that could have run during the wait, with the full `verify` starting when the baseline ended.
   - About 3.4 of those minutes were the two timing batches (calls 24 and 33), which another build disturbs. They compare user CPU in pairs run in turn, so they bear it better than wall time would; if they had to wait, about 3 minutes are left.
   - `conducting.md#quiet-verification` already says that only a scoped check and `engine-diff -- --diff` wait for the baseline (OPT-178, `kept`). The owner did not follow it here.
3. **The start baseline waited for another story's baseline**: **5.9 critical-path minutes**. It asked for the heavy slot at 07:05:08 and waited 351 s behind the baseline of `solver-wrong-answers`, then built for 386 s. The owner's full `verify` could not start before it ended.

Below the threshold, so not findings: the full build that the job-cache item asks for (1.6 min; `verify` does not take that path), and the reads after the `flashcards` job failed in it (about 70k for calls 37 to 41, most of it needed to log the fault, which is in `docs/backlog/follow-ups.md`).

## Sketch

1. **For finding 1:** have the lookahead cache report itself. With an environment variable set, `useLookaheadCache` in `src/parse/lookahead-cache.ts` prints one line on stderr at exit: whether the file fits the grammar, the states it held, and the states learned beyond it. It works in any script that opts in, with no preload. (medium confidence)
   - **Tier:** opportunity: scratch-lookahead-probe-harness, about 67k weighted tokens per run that measures what a seeded parser gains
2. **For finding 2:** add a command warning, `start-baseline`, to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`, on a call that runs `verify` with `--baseline` and `--snapshot`: the baseline builds a snapshot, so edit, commit, run scripts, `build-job-reads`, `npm run typecheck`, `npm test -- FILE` and timings in turn while it builds, and run `verify -- --wait` only when the next call is a scoped check, `engine-diff -- --diff` or the full `verify`. That call returns at once, so the text arrives before the wait; on `--wait` itself it would arrive after it. Add a case to `scripts/hooks/procedure-at-edit.test.ts`. (medium confidence)
   - **Tier:** unattended
   - **Probe:** `phase-owner: bash /verify -- --wait/`
3. **For finding 3:** the open opportunity's fix.
   - **Tier:** opportunity: heavy-slot-wait, 5.9 critical-path minutes

## Open questions

- **Should the warning of sketch 2 tell the owner to hold timings until the baseline ends?** Either it lists them as work to do during the wait, or it holds them back. **Recommendation:** list them when they compare user CPU in pairs run in turn, and hold back a comparison of wall time (medium confidence; nobody measured how much a build beside them moves the figures).

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires, and no heredoc call ran to its timeout
OPT-152: not exercised, no *Machine stops* section; the one long lock wait (351 s) matches the baseline of `solver-wrong-answers` in `heavy-runs.jsonl`
OPT-154: not exercised, no scoped check failed on a lint job: C1 went straight to the full `verify`, and the one `verify -- --changed` (call 45, 86 s) passed
OPT-185: helped, 1 `timed-pairs` fire (call 24): that batch and the one after it (call 33) each ran cold and seeded in turn in one script after the edits, three pairs each; no timing batch ran before the first edit
OPT-195: not exercised, trigger not met: no list of examples was sorted
OPT-201: not exercised, no other cluster was left when the owner waited (finding 2 is about the same cluster's own work)
OPT-203: not exercised, `build-job-reads -- --write "lint ageben"` passed (call 25)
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
OPT-161: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-188: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-193: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-202: not exercised, probe matched nothing
OPT-204: not exercised, probe matched nothing
OPT-205: not exercised, probe matched nothing
OPT-206: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-208: not exercised, probe matched nothing
OPT-209: not exercised, probe matched nothing
