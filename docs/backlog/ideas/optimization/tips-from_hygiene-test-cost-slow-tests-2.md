# Tips from hygiene-test-cost-slow-tests-2

**Status:** IDEA, 2026-12-25 (retro of `hygiene-test-cost-slow-tests-2.md`).
**Related:** [testing.md](../../../meta/testing.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

One phase, one phase owner, no subagents: 0.76M weighted tokens, $2.55, 33 minutes, against a size of 1. The effort (`high`) fitted. No token cause reached 50k: the wrong assertion in the sweep test (call 31) cost about 35k.

## Problem

Time:

1. **The Definition of Done's checks repeat each other and the full `verify`**: **about 5 critical-path minutes avoidable** (high confidence on the times). The parts are two repeats, each under 5 minutes alone:
   - Call 35, about 2.4 minutes: `npm test -- --budgets` timed each likely new slow file again by itself (`claims-solved.test.ts` 94.1 s), then `npm run -s hygiene -- --check test-cost` did the same on the same run's times (97.1 s, and `translate.test.ts` 8.2 s). The hygiene check took 2.5 minutes in all. Neither file is one of the story's five. The story asked for a full `npm test`; the owner added `--budgets`, whose warnings are the findings the hygiene check prints.
   - Call 37, 2.7 minutes: `verify -- --changed` (160 s) on the phase's only cluster, 5 seconds before call 38 started the full `verify` (155 s), with only commits between. `phase-owner.md` says that such a cluster takes no `--changed`, but the story's last item asks for it, "run once, last". 30 open and done stories carry that phrase.
   - It should have cost one full `npm test`, one hygiene check and one full `verify`.

## Sketch

1. **For finding 1**, two small changes (medium confidence):
   - In `docs/meta/testing.md` (*The check*): when the hygiene check follows a full `npm test`, run that test without `--budgets`, since both time the same files alone. Or have `lastRunCost` in `scripts/lib/test-cost.ts` keep the alone seconds beside the run's times, so that the second reader takes them.
   - In `docs/meta/procedures/planning.md#what-a-plan-holds`: a Definition of Done names no `verify -- --changed` for a story whose phase ends with the full `verify`.
   - **Tier:** opportunity: done-item-repeats-full-build, 5 critical-path minutes

## Open questions

1. **A sentence or a kept time for the double timing?** The sentence costs nothing to build but has to be remembered. The kept time also serves an owner who passes `--budgets` anyway, but must be dropped when a new full run starts. **Recommendation:** the kept time, if the cause comes back (medium confidence).

## Ledger watch

- OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; about 11 heredoc calls, none hung
- OPT-073: helped, the owner timed old against new with `test-times -- --compare` (call 28 on all five files, call 33 on `sweep.test.ts` again), with no copy made by hand and none left in the tree
- OPT-083: not exercised, the guard stopped no job; the one crash, a mutation of `src/retie/tokens.ts`, ran into the test shard's own heap cap after 49 s
- OPT-152: not exercised, no *Machine stops* section, and each gap over 2 minutes was a check or the owner's own `--compare` run
- OPT-154: not exercised, the one cluster added no source file and edited no docs page; its scoped check (call 37, 160 s) passed at once
- OPT-158: not exercised, the story's findings were single tests over the test budget, which it had already timed alone, not a file over its budget only in a full run
- OPT-161: not exercised, trigger not met: the recording step (call 34) named no failing test, and the full `verify` passed
- OPT-187: not exercised, trigger not met: the owner added the allow row for `moves.test.ts` in the same edit as its set-up change, with no tuning round after it
- OPT-190: not exercised, trigger not met: four short profiling scripts (calls 19 to 25), none that timed solver code for over 2 minutes
- OPT-195: not exercised, trigger not met: no list of over 100 examples was sorted
- OPT-215: no effect, the warning fired at 13:30 (call 35), and call 37 still ran `verify -- --changed` (160 s) right before the full `verify` (155 s); the story's Definition of Done asked for it
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-065: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-071: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-085: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
- OPT-123: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-130: not exercised, probe matched nothing
- OPT-131: not exercised, probe matched nothing
- OPT-132: not exercised, probe matched nothing
- OPT-136: not exercised, probe matched nothing
- OPT-137: not exercised, probe matched nothing
- OPT-143: not exercised, probe matched nothing
- OPT-145: not exercised, probe matched nothing
- OPT-150: not exercised, probe matched nothing
- OPT-151: not exercised, probe matched nothing
- OPT-153: not exercised, probe matched nothing
- OPT-162: not exercised, probe matched nothing
- OPT-169: not exercised, probe matched nothing
- OPT-173: not exercised, probe matched nothing
- OPT-174: not exercised, probe matched nothing
- OPT-176: not exercised, probe matched nothing
- OPT-179: not exercised, probe matched nothing
- OPT-180: not exercised, probe matched nothing
- OPT-182: not exercised, probe matched nothing
- OPT-183: not exercised, probe matched nothing
- OPT-184: not exercised, probe matched nothing
- OPT-185: not exercised, probe matched nothing
- OPT-186: not exercised, probe matched nothing
- OPT-189: not exercised, probe matched nothing
- OPT-196: not exercised, probe matched nothing
- OPT-197: not exercised, probe matched nothing
- OPT-198: not exercised, probe matched nothing
- OPT-199: not exercised, probe matched nothing
- OPT-200: not exercised, probe matched nothing
- OPT-202: not exercised, probe matched nothing
- OPT-203: not exercised, probe matched nothing
- OPT-205: not exercised, probe matched nothing
- OPT-206: not exercised, probe matched nothing
- OPT-207: not exercised, probe matched nothing
- OPT-208: not exercised, probe matched nothing
- OPT-209: not exercised, probe matched nothing
- OPT-210: not exercised, probe matched nothing
- OPT-211: not exercised, probe matched nothing
- OPT-212: not exercised, probe matched nothing
- OPT-213: not exercised, probe matched nothing
- OPT-214: not exercised, probe matched nothing
- OPT-216: not exercised, probe matched nothing
- OPT-217: not exercised, probe matched nothing
- OPT-218: not exercised, probe matched nothing
