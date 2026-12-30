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
