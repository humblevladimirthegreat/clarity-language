# Tips from the backlog-store-cloud run

**Status:** IDEA, 2026-12-10. Written by the retro after `npm run run-queue` ran `backlog-store-cloud.md`: one planner (eight research units at once, plan check passed in round 1, no revision or trim), then phases 1 to 4. Phases 1 to 3 had fable conductors and phase 4 an opus one. The retro pack failed (see the follow-up of this date), so this retro measured with the session ids and the main checkout's `token-report`.
**Related:** [planning.md](../../../meta/procedures/planning.md), [conduct.ts](../../../../scripts/conduct.ts), [run-queue-procs.ts](../../../../scripts/lib/run-queue-procs.ts), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

The run cost $69.24 and 12.8M weighted tokens: planning 17 minutes ($11.50), P1 23, P2 21, P3 19, then a 15.7-minute stop with no session running, then P4 10. Planning qualified for nothing: its research ran in one round, and the plan check passed first time. The ceiling-wide `context beyond 80k` is 6.4% of spend. Phase 3's three large units (L1, W1, W2, each about 150k peak) needed no continuation, so their size is not a finding here.

### Tokens

1. **R1's May edit list left out the tests that assert a spent entry whole, so R1 stopped at its cap and needed a continuation** (about 170k weighted, and about 5 minutes on P1's critical path). R1 gave every spent entry an `id`. That broke 15 exact-match (`deepStrictEqual`) assertions in `scripts/run-queue-cloud.test.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-events.test.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/run-story.test.ts` and `scripts/lib/backlog-store-contract.ts`, none of them on R1's list. R1 (`ad9142f7`, calls 50 to 55, about 100k) ran its scoped verify, traced the failures to files it could not edit, and stopped at about 106k context. The conductor (`3a05dcfd` calls 42 to 46, about 70k) read the test log, wrote continuation notes, re-briefed and launched *Unit R1 continuation* (171k, 13:40 to about 13:45). The other three units had finished by about 13:38. With those test files on its list, R1 would have edited 15 assertions in a few calls at its context then, for about 60k. *The edit list* in `planning.md` has the plan grep for the files a new value must reach. It has no grep for the tests that assert the changed value whole.
2. **W2's brief carried a false claim about today's code from the epic, and W2 spent calls proving it false** (about 115k weighted). The epic section the brief quoted (`backlog-store.md#part-2-cloud-runs`, *The landing*) says the run-state folder "is deleted before the merge, as run state is now". It isn't. W2 (`a3a8ea2c`, calls 15 to 19) traced `runStateDir`, `landLeftoverPlan`, `fold-run-state.ts`, `stop-cleared` and the `cloud-runs` procedure (13k + 16k + 18k + 37k + 31k) before it built the removal itself and put it to the user as a decision (*W2's run-state removal in the landing*, medium). The planner's research covered the landing (*read-only: cloud watcher and landing*) but did not check that sentence. This is the first time a retro has seen this cause.

### Time

3. **The phase 3 conductor hit the Fable model limit mid-phase. The runner saw only a missing report and stopped** (15 minutes on the critical path). At 09:32 ET, `2d86be42`'s last turn was the CLI's *You've hit your Fable limit · resets Dec 14*. L1's and W2's hand-backs had just arrived, and W1 was committed but nothing was merged. `conduct` printed `FAIL report missing tmp/state/full-runs/backlog-store-cloud-phase-3.md`, and the runner STOPPED. Phase 3's merges, test records and consolidation were then done outside any of the run's transcripts (commits 09:39 to 09:46). `--resume` started at 09:47, and phase 4 ran on opus with `fableOverride` off. The runner's ceiling check read `7d 81% (ceiling 95%)` at phase 3's start: it watches the shared week, not the Fable limit. Resuming the same conductor session on opus at once would have cost about a minute.

## Sketch

1. **Grep for the tests that assert a changed value whole.** In `docs/meta/procedures/planning.md` *The edit list*, after the sentence on naming the field or type a change reads, add: "A unit that adds or renames a field of a value that tests compare whole (a record, an entry, an event: `deepStrictEqual` on it) lists the test files that build that value. The plan finds them with one grep for the value's type or writer in the test files." Confidence medium: the grep can find files that only build the value and never compare it, which makes the list longer than needed.
   **Tier:** unattended **Probe:** `report /continuation/i`
2. **Research checks an epic's claims about today's code.** In `planning.md`, at the research round (*The plan section*), add: "An epic sentence about what the code does today ('as … is now', 'unchanged') that a unit builds on is a research question. When the code says otherwise, the unit's item says what the code does and that the unit changes it." Confidence medium.
   **Tier:** deferred: a later retro finds another unit that spent 5 or more calls tracing a claim about today's code that its brief's epic or linked sections stated and the code contradicts **Probe:** `report /premise/i`
3. **Recognize a model limit, and resume the conductor on the fallback model.** In `scripts/conduct.ts`, when the session's last assistant text matches `You've hit your (\w+) limit`, print `conduct: FAIL model limit <model>, resets <when> … session <uuid>` in place of `report missing`. In `scripts/lib/run-queue-procs.ts`/`scripts/run-queue.ts`, on that line for a phase that ran on `fable` through `fableOverride`, set `fableOverride` off for the run and resume the same session (`claude --resume <session> --model opus`) with a prompt to finish its phase from its last step. For any other model, stop with that cause in the status line, not *report missing*. Confidence medium: the resume behavior in `claude -p` with a changed model needs a test.
   **Tier:** needs-user: the runner's machinery (`scripts/conduct.ts`, `scripts/lib/run-queue-procs.ts`) and spending (models)

## Open questions

- **Sketch 3: resume the session, or start a fresh conductor with `--rest`?** Resuming keeps the hand-backs of the workers that finished while the limit hit (L1, W2 here). A fresh conductor would have to rebuild them from the worktrees. **Recommendation:** resume, medium.
- **Sketch 1: `planning.md` or a `brief` warning?** `scripts/brief.ts` cannot tell which fields a unit changes, so it could only warn on every unit that edits a schema file. **Recommendation:** the procedure sentence, medium.

## Ledger watch

OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-017: not exercised, trigger not met: S1's 5 `move-decl` calls (P2) were about a target file that did not exist yet, not a target its plan gave wrong
OPT-018: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, trigger not met: the 7 matched `verify-last.log` lookups (R1, S1, C1) were after test failures and job lists, none after a `no verdict` sentence
OPT-026: not exercised, a queue run has no runner session; the 5 conductors and the planner read procedure pages by `npm run procedure` slices
OPT-027: not exercised, probe matched nothing
OPT-030: not exercised, trigger not met: all 15 worker and research reads of `scripts/run-queue.ts` (1,498 lines) and `scripts/run-queue.test.ts` (1,811) were ranges (N2's largest 390 lines), none whole
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-041: not exercised, probe matched nothing
OPT-043: not exercised, probe matched nothing
OPT-044: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, the 4 matched lookups (R1, S1, C1) followed the worker's own `grep` or `tail` of a scoped verify; none was about unbaselined keys
OPT-048: not exercised, probe matched nothing
OPT-050: helped, 37 `npm test | tail` calls; sampled G1 and B1 reran tests only after edits, and the P1 conductor took the footer's "15 failing tests in 6 files" and read the names from the log in 1 call (13k), no rerun
OPT-051: harm, 1 `deny-stdin-read` fire (X1 call 13) blocked `{ sed -n 1,7p $f; …` although the same command set `f=` to a literal path just before, so it could not read stdin; 1 retry (about 15k); `diagnose-background` fired 4 times, once per conductor at its start, with normal calls after
