# Tips from the run of `backlog-store-parks.md`

**Status:** IDEA, 2026-12-10, written by the retro of `backlog-store-parks.md` (a `run-queue` run, planning included: $59.29, about 108 minutes, 6 sessions, 45 subagents, 19.3M weighted tokens).

**Related:** [planning.md, the edit list](../../../meta/procedures/planning.md#the-edit-list), [conducting.md, consolidate](../../../meta/procedures/conducting.md#consolidate), [the optimization ledger](../../../meta/optimization-ledger.md) (OPT-052).

Measured with `token-report --story backlog-store-parks --retro` run from the main checkout, since this branch's code reads the backlog store at version 3 and refuses the main checkout's store at version 2. The pack it printed has no *Phases*, *Unit shape*, *Phase reports* or *Ledger triage*, so phase times come from each conductor's gaps, and the triage from `optimization-ledger --triage` run from the main checkout too.

## Problem

### Token findings

1. **Tests that compare a runner's events or a command's lines whole were on no unit's list** (about 500k weighted tokens and about 9 critical-path minutes). Two units changed what code sends or prints. E1 sent new `step-begun` events and K1 added a skip (phase 3). D2's backup check added a note to the doctor's lines (phase 4). The tests that compare those lists whole were on no unit's **May edit** list, so the conductor fitted them by hand after the merge, at 85k to 136k of context. Phase 3's conductor fitted five files (`run-queue-cloud`, `run-queue-parallel`, `run-story-cloud`, `run-queue-main-writes`, `run-queue-events`) in calls 37 to 63: about 380k weighted tokens, and the first full verify failed on two of them (call 54). Phase 4's conductor fitted `scripts/runner-ui.test.ts` and `scripts/backlog.test.ts` in calls 60 to 76: about 270k, and its first full verify failed too (call 72). From merge to a passing verify took about 7.5 minutes in phase 3 and 6 in phase 4, against about 2 for one verify. Had each unit listed these tests, its worker would have fitted them beside its own edits for about 60k each, off the critical path, and each phase would have run one full verify. OPT-052 added a sentence to *The edit list* in this same run's tree, but it covers only *adds or renames a field of a value*. A new event in a list the tests compare, or a new line in a command's output, is not a field, so the planner's grep never looked for them.

### Time findings

2. **Phase 3's consolidation pushed D2 past the split shape, and D2's continuation held up phase 4** (about 6 critical-path minutes, and about 100k weighted tokens spent getting a second worker up to speed). The plan gave D2 two items. Phase 3's consolidation added a third, *the old reads go*, with 4 files on its list. That is the shape that [when a unit splits](../../../meta/procedures/planning.md#when-a-unit-splits) splits: more than two items over more than one file. D2 stopped at 100k of context (41 calls), and its continuation D2-B ran alone from about 16:35 to 16:41 after the other ten units had finished. The phase 4 conductor waited through a 5.0-minute gap with nothing else running. D2-B read its 8k brief again and the parts of `scripts/run-queue.ts` D2 had already read (306k in all). Consolidation follows no sizing rule. Its bullets in `conducting.md#consolidate` never cite the split rule, so a conductor adding items to a later unit does not weigh the unit's size. Item (3) shares `scripts/run-queue.ts` and `scripts/lib/backlog-doctor.ts` with D2's other items, so it could not share phase 4 as a unit of its own. Run as its own unit in phase 5, beside the three docs units, it would have added no minutes.

## Sketch

1. **Widen *The edit list*'s compare-whole sentence to entries of lists and lines of output.** In `docs/meta/procedures/planning.md#the-edit-list`, replace OPT-052's sentence with: *A unit that adds, drops or renames a field of a value that tests compare whole (a record, an entry, an event), or adds or drops an entry of a list they compare whole (an event the runner sends, a line a command prints), also lists the test files that compare it, found with one grep of the test files for the value's type or writer, or for a kind or line already in that list.* This is a refinement: its **Cause:** names OPT-052, which becomes `superseded`. Confidence: medium, since E1's and D2's grep would have been `grep -rln '"merged"\|step-begun\|kind:' scripts --include='*.test.ts'` and `grep -rln 'doctor' scripts --include='*.test.ts'`, each one call.
   **Tier:** unattended **Probe:** `report /full verify ran twice|first full verify failed/i`
2. **Consolidation sizes the units it grows.** In `docs/meta/procedures/conducting.md#consolidate`, add a bullet: *an item added to a remaining unit follows [when a unit splits](planning.md#when-a-unit-splits): when it takes the unit past two items over more than one file, it becomes a unit of its own, in a later phase when it shares a file with the unit.* Confidence: medium. The rule is the planner's own, so consolidation would no longer bypass it. The minutes saved depend on a later phase having room for the new unit.
   **Tier:** needs-user: a sizing rule for consolidation, which is procedure wording about the plan's shape, not about how an agent reads, searches or waits **Probe:** `report /stopped at 100k/i`

## Open questions

- **Should the conductor also grep for these tests at the merge?** Phase 3's and phase 4's reports each proposed one: grep the tests for the changed event kinds, or run each `doctor` caller's tests, before the full verify. Options: (a) sketch 1 only, so the units fit the tests; (b) also a step before [commits](../../../meta/procedures/conducting.md#commits) step 6 that runs `npm test --` on the grep's hits. **Recommendation:** (a), medium confidence. The full verify already runs those tests. A merge-time step would only move the hand fitting earlier, still at the conductor's large context. Only the unit lists move the fitting to the workers.

## Ledger watch

OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-017: not exercised, `move-decl` ran in S1, S1-B and M1, and its refusals were the tool's limits (a class with private members, an import conflict; follow-up filed), not a wrong target or anchor from the plan
OPT-018: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, no grammar rows job; the 4 matched calls were X2's `verify --last` on its own tsc errors and scripts that only quote the log name
OPT-026: not exercised, `run-queue` ran the plan, with no runner session
OPT-027: not exercised, probe matched nothing
OPT-030: not exercised, the 85 matched reads of `scripts/run-queue.ts`, `scripts/run-queue.test.ts` and `scripts/runner-ui/page.ts` were ranges of 10 to 40 lines (K2's calls 21 and 33, D2's call 38), never a whole file
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-041: no effect, the phase 4 conductor copied phase 3's *Inefficient* lesson into the notes of all 11 of its units (grep the tests for each symbol changed), yet phase 4's full verify still ran twice: D2's new doctor line was not a changed symbol (the triage saw no phase reports, so its *probe matched nothing* was wrong)
OPT-043: not exercised, probe matched nothing
OPT-044: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, every phase's baseline reached its jobs; the 2 matched worker calls were E1's script body and X3's grep of its own saved scoped output, not a search for whose keys they were
OPT-048: helped, the planner ran `brief --phase` on its 4 phases, got clean briefs, and spent 0 calls trimming cites or merging items with no warning (the triage missed the planner's calls)
OPT-050: helped, about 73 `npm test | tail` runs. After a failing run, the phase 3 and 4 conductors grepped `tmp/logs/test-last.log` (calls 39 to 40 and 62) instead of running the tests again, and no worker reran a failure the tail cut
OPT-051: no effect, 5 `diagnose-background` fires, one per conductor, each on the phase-start baseline it had started in the background on purpose; 0 `deny-stdin-read` fires, and no heredoc call ran to its timeout
OPT-052: no effect, E1 (5 test files) and D2 (2 test files) changed lists that tests compare whole, and none of those files was on a list. Conductors fitted them by hand for about 650k weighted tokens, and both phases ran the full verify twice (the triage saw no phase reports, so its *probe matched nothing* was wrong)
OPT-053: not exercised, probe matched nothing
