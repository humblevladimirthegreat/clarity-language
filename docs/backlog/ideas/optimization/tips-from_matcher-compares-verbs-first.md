# Tips from the run of matcher-compares-verbs-first

**Status:** IDEA, 2026-12-31

The run took one phase and no subagents: $1.84, 572k weighted tokens, 24 minutes. Effort `xhigh` fits: an exit that refuses a pair the full match accepts could pass the checks unseen.

## Problem

Time findings:

1. **`engine-diff` waited for the shared heavy slot with nothing else running** (high confidence on the cause).
   - Phase 1, call 27: it waited 5.5 minutes (328 s) behind a build of `ageben-marked-in-tests.trade.baseline`, which had asked 6 minutes earlier and had just taken the slot, and then ran for 57 s. The 7.6-minute gap after call 28 is this wait and run, then `round-trip`.
   - It should have cost about 1 minute. The order of the queue was fair, so a stricter order would not have helped.
   - About 1 minute of the wait could have held the two `round-trip` runs (calls 28 and 29) and the quick checks before the commit (call 32), which take no heavy slot (medium confidence).

Not findings, each under 50k and 5 minutes:

- The commit's first try (call 30) was refused, since the command after the message's heredoc ran whatever the checks gave; calls 31 and 32 wrote the message and sent the chain again. About 30k, close to the open opportunity `commit-refused-after-piped-check`, though no pipe was the cause here.
- The second `round-trip` run (call 29) took about 10 s. It was needed because the stored record is behind `main`, which is now a follow-up.
- `procedure --no-core` printed `conducting.md` sections again (call 10, 19k of carry with the decision page).
- The measuring call 16 ran past its 120 s timeout beside the start baseline (2.4 minutes).

## Sketch

1. **For finding 1:** the open opportunity already holds this cause. To weigh with its fixes: measure the peak memory of `engine-diff -- --diff`, which runs for about a minute, and when it is small, let it run beside one build above the free-memory floor (`scripts/engine-diff.ts`, `scripts/lib/heavy-lock.mjs`). About 24 GB was free when it got the slot.
   - **Confidence:** high on the cause, low on the fix
   - **Tier:** `opportunity: heavy-slot-wait, 5.5 critical-path minutes`

## Open questions

None.

## Ledger watch

OPT-161: not exercised, trigger not met: the recording step (call 26) named no failing test, and the full `verify` passed
OPT-195: not exercised, trigger not met: the scratch scripts measured and compared `match`, and no list of examples was sorted by hand
OPT-213: helped, the owner ran `word-test.test.ts` among 190 named test files (call 23) and `lint:inventory-sides` before C1's commit (call 32); the one full `verify` passed first time (356 s)
OPT-218: not exercised, call 18 printed the summaries of one page, not of several
OPT-261: not exercised, trigger not met: `engine-diff` (call 27) ran before the full `verify` and showed 0 differences, so nothing was taken back
OPT-311: not exercised, trigger not met: the owner wrote the read-by blocks (call 26), and the full `verify` passed
OPT-314: not exercised, no import changed in `src/interpret/match.ts`, and the full `verify` passed
OPT-320: not exercised, the `src/argument/` tests ran before the commit (call 23) because the story's Definition of Done names them, and none failed
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-154: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
OPT-207: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
OPT-239: not exercised, probe matched nothing
OPT-240: not exercised, probe matched nothing
OPT-244: not exercised, probe matched nothing
OPT-249: not exercised, probe matched nothing
OPT-252: not exercised, probe matched nothing
OPT-254: not exercised, probe matched nothing
OPT-257: not exercised, probe matched nothing
OPT-258: not exercised, probe matched nothing
OPT-260: not exercised, probe matched nothing
OPT-264: not exercised, probe matched nothing
OPT-265: not exercised, probe matched nothing
OPT-266: not exercised, probe matched nothing
OPT-271: not exercised, probe matched nothing
OPT-272: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-310: not exercised, probe matched nothing
OPT-312: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-317: not exercised, probe matched nothing
OPT-318: not exercised, probe matched nothing
OPT-319: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
