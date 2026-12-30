# Tips from follow-ups-refill-2026-12-29

**Status:** IDEA, 2026-12-29 (retro of `follow-ups-refill-2026-12-29.md`).
**Related:** [the scoped check](../../../../scripts/verify.ts), [the jobs that read the backlog](../../../../scripts/lib/verify-reuse.ts), [docs-only stories](../../../../.runner/rules/conducting.md#docs-only)

One phase and an audit, no subagents: 1.4M weighted tokens, $4.40, 16 minutes for the phase, for 88 items sorted into six stories and one idea. The effort (`high`) fitted. The story did not run far from its size. Savings are estimates.

## Problem

Time findings:

1. **A change to the backlog alone pays for every scoped lint, three times** (high confidence on the cause, medium on the saving): **about 6.5 critical-path minutes avoidable** of the 7.3 that the scoped checks ran, in a phase of 16. The run changed 10 files, all Markdown under `docs/backlog/` and `docs/plans/`.
   - **Where:** P1 call 44, `verify -- --changed` on the stories (62 s); call 46, the same on the cleared `follow-ups.md` (102 s, 21 s of it waiting for memory); call 47, `verify -- --since main` (272 s, about 2 minutes of it waiting for memory).
   - **Why:** each check ran 33 or 34 lint jobs, held about 7 GB, and before its tests waited until 15.6 GB was free. `READER_JOBS` in `scripts/lib/verify-reuse.ts` names the only three lints that read these folders: `lint anchors`, `lint meta docs` and `lint workarounds`. In the last check they took 5.6 s together, and the tests 5.7 s.
   - **The word test** took 99 s of the last check. `--since` runs it when the checkout's build job cache holds no pass for its key, and the job's record names no file under `docs/backlog/` or `docs/plans/`. The main checkout's cache still holds no passing key for it, probably because the solver changes that had just landed passed it in another worktree (medium confidence).
   - **Should have cost:** about 15 s a check. `agent-ideas-refill-2026-12-29`, whose two `--changed` runs took 57 s and 93 s, is probably the same case.

Below the threshold:

- The owner's own match of the items against every open story and idea (calls 20 to 24): about 45k weighted in carried output, perhaps 30k of it avoidable. The *Inefficient* line's 60k also counts procedure sections the refill needed.
- 21 of the 88 items were ones the last refill had cleared, brought back by a merge. The owner logged that fault in `docs/backlog/follow-ups.md`.
- The three `timeout` flags look false: the calls print items and stories, some of which quote the words the flag looks for. `runner-reports-follow-ups-2026-12-29` already holds that fix.

## Sketch

1. **For finding 1:** in `runChanged` of `scripts/verify.ts`, when no changed path is `outsideReusable` (`scripts/lib/verify-reuse.ts`), run only `READER_JOBS` and the tests recorded as reading the changed files, leave out `SINCE_BUILD_JOBS`, and say so in the result line. `--baseline --reuse` already trusts the same list for the same folders. A test in `scripts/verify.test.ts` covers a backlog-only change, and one with a script beside it, which still runs every job.
   - The memory wait can then go for this case too, once a run with `MEM_GUARD_PEAKS=1` shows what the three lints and the tests hold.
   - **Confidence:** high on the lints, medium on dropping the memory wait. Saves about 6.5 minutes in a refill like this one.
   - **Tier:** needs-user: it leaves checks out of a scoped run
   - **Probe:** `report /verify --(?:changed|since main): PASS.*\(every job passed; 0 pages/`

## Open questions

1. **Leave the word test out of a backlog-only `--since main`?** (a) Yes: the story cannot change its answer, and the full `verify` of the next story that touches code runs it. (b) No: it can be the first run of the word test on what two merges made together. **Recommendation:** (a), medium confidence.
2. **Drop the clean-up's own check as well?** *The clean-up*, step 2, in `docs/backlog/epics/follow-ups.md` asks for `verify -- --changed`, and the docs-only rule then asks for `verify -- --since main`, which covers it. (a) Drop the first; it saves 1.7 minutes now. (b) Keep both, which costs little once sketch 1 is in. **Recommendation:** (a) only if sketch 1 is turned down, medium confidence.

## Ledger watch

OPT-080: not exercised, the probe matched the name in a `grep` of `package.json` (call 40); no recall run
OPT-154: not exercised, no lint fault came up: both `verify -- --changed` runs passed at once (62 s and 102 s), with no `--lints` round
OPT-195: not exercised, the scratch scripts sorted follow-up items and wrote stories; no list of examples
OPT-207: helped, the `check-then-verify` warning first came with call 43, which put a pipe and `;` between two named tests and `verify -- --changed`; calls 44 and 46 joined them with `&&`, though `guard-long-output` had also refused call 43
OPT-218: not exercised, one page's summaries, cut with a plain `grep` to the one section wanted (call 31); no several pages printed whole
OPT-239: not exercised, the probe matched the path in an `ls` and in a story's text; no edit of `src/solver-laws/lists.ts`
OPT-261: not exercised, the probe matched a Definition of Done the owner wrote; no `engine-diff` run
OPT-302: not exercised, the probe matched a Definition of Done the owner wrote; no `claims` run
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
OPT-158: not exercised, probe matched nothing
OPT-161: not exercised, probe matched nothing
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
OPT-213: not exercised, probe matched nothing
OPT-217: not exercised, probe matched nothing
OPT-222: not exercised, probe matched nothing
OPT-224: not exercised, probe matched nothing
OPT-226: not exercised, probe matched nothing
OPT-229: not exercised, probe matched nothing
OPT-231: not exercised, probe matched nothing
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
OPT-275: not exercised, probe matched nothing
OPT-277: not exercised, probe matched nothing
OPT-278: not exercised, probe matched nothing
OPT-281: not exercised, probe matched nothing
OPT-282: not exercised, probe matched nothing
OPT-284: not exercised, probe matched nothing
OPT-286: not exercised, probe matched nothing
OPT-291: not exercised, probe matched nothing
OPT-293: not exercised, probe matched nothing
OPT-294: not exercised, probe matched nothing
OPT-295: not exercised, probe matched nothing
OPT-296: not exercised, probe matched nothing
OPT-297: not exercised, probe matched nothing
OPT-299: not exercised, probe matched nothing
OPT-303: not exercised, probe matched nothing
OPT-304: not exercised, probe matched nothing
