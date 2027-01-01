# Tips from the run of `backlog-only-scoped-check.md`

**Status:** IDEA, 2027-01-01 (retro of `backlog-only-scoped-check.md`).

One phase, no subagents: 0.9M weighted tokens, $2.77, 23 minutes. P1 is `a6e1a61d`. Savings are estimates.

## Problem

Token findings:

1. **The owner read `verify.ts` and its test whole while mapping** (high confidence on the cause, medium on the saving).
   - P1, call 7 read all 1,103 lines of `scripts/verify.ts` (22k tokens, 93k of carry), and call 11 all of `scripts/verify.test.ts` (6k, 26k of carry). Both came before the preflight commit (call 16).
   - The change touched the scoped check. The outline with `main`, `runChanged`, `scopedSteps`, `sinceBuildJobs`, the reuse functions and the help text comes to about half the file.
   - 119k of carry, where about 50k would have done: about 70k avoidable.

Time findings: none.

Not findings:

- **The six before-and-after checks** (calls 32 to 37): the Definition of Done asks for them. One check with every fault in it would have replaced four, and saved about 3 minutes.
- **The 5-minute recording of the lint jobs' reads** (call 17): the story asks for it, and the start baseline ran until after the edits were done.
- **The start baseline's 2.6-minute wait for the heavy slot:** another run held it.

## Sketch

1. **For finding 1:** the fix the ledger already holds under this key: a read hook that answers the first long read of a code file before the preflight commit with its outline. This run adds a case where the file read whole is the one to edit, so the reason should ask for the ranges of the declarations the change touches. Confidence: low on the shape.
   - **Tier:** opportunity: owner-reads-code-whole-while-mapping, about 70k weighted tokens

## Open questions

None: the shape of the hook is open in the ledger's entry.

## Ledger watch

OPT-046: not exercised, no worker ran; the matched report line is about `READER_JOBS`, not about keys the baseline lacks
OPT-143: not exercised, no scoped check failed after a full `verify`; the matched `cp` keeps the logs of the before-and-after checks
OPT-153: not exercised, no grammar page edited; both matches only read `scripts/lint-md-balance.mjs`
OPT-154: not exercised, the owner never ran `--changed --lints`; the matches are a commit message and a follow-up
OPT-161: not exercised, trigger not met: no full `verify` failed on a test the recording step had named (the one full `verify` passed)
OPT-195: not exercised, trigger not met: no list of examples was sorted
OPT-317: not exercised, trigger not met: the longest scoped check took 81 s
OPT-327: not exercised, one test file recorded
OPT-025: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-145: not exercised, probe matched nothing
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
OPT-218: not exercised, probe matched nothing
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
OPT-261: not exercised, probe matched nothing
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
OPT-311: not exercised, probe matched nothing
OPT-313: not exercised, probe matched nothing
OPT-315: not exercised, probe matched nothing
OPT-316: not exercised, probe matched nothing
OPT-318: not exercised, probe matched nothing
OPT-319: not exercised, probe matched nothing
OPT-320: not exercised, probe matched nothing
OPT-321: not exercised, probe matched nothing
OPT-322: not exercised, probe matched nothing
OPT-323: not exercised, probe matched nothing
OPT-324: not exercised, probe matched nothing
OPT-325: not exercised, probe matched nothing
OPT-326: not exercised, probe matched nothing
OPT-328: not exercised, probe matched nothing
OPT-329: not exercised, probe matched nothing
OPT-330: not exercised, probe matched nothing
