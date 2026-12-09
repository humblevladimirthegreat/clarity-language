# Tips from the run of standing-refill-on-demand

**Status:** IDEA, 2026-12-08

**Related:** `standing-refill-on-demand.md` (landed), [planning.md](../../../meta/procedures/planning.md), [conductor.md](../../../../.claude/agents/conductor.md)

A `npm run run-queue` run, planning included: $17.84, 5.7M weighted tokens, about 44 minutes (planning 12, P1 6, P2 5, P3 10, P4 11). One token finding. No time cause reached 5 critical-path minutes. The largest was P4's conductor running a full `npm test` (2.3 min) after `verify -- --allow-generate` had already passed (call 33, `main 91e41387`).

## Problem

1. **Test fixtures for refill stories without the line the readiness check needs (about 117k weighted tokens).** `next` passes over a lone story with no **Design authority:** line (`scripts/lib/backlog.ts`, `readiness`, about line 696). The plan's C1 test item (4) said each fixture writes the refill story *as B2's `refillFront` shapes it*. It never named the line, though C2's item said the writer's body copies it *so the story meets a lone story's Definition of Ready*. Two workers found out from failing tests:
   - P3, C1 (`a50d6a14`), calls 58–64: a test failed, then a read, a scratch probe of `next` (`tmp/scratch/c1-probe.ts`), a grep for `Design authority`, and two `sed` fixes with test reruns. That cost about 77k. C1 then put the same line into three more test files (calls 83–92). Those edits were part of its item, but each one came only after a failing run. C1's report put this under *Inefficient*.
   - P4, E1 (`a4d82641`), calls 36–38: same failure, a grep of `readiness`, then a fix, about 40k. P3's report already named the cause, but P4's conductor did not pass it on in E1's notes (call 18). Nothing tells a conductor to read the *Inefficient* lines of earlier phases.
   - It should have cost about 10k: the line written with the rest of each fixture. `addLone` in `scripts/lib/run-queue-world.ts` already writes it, but the refill fixtures in `run-queue-stops.test.ts`, `run-queue-stop-later.test.ts`, `run-queue-main-writes.test.ts` and `backlog-standing.test.ts` build their own stories.
   - Time: the detour cost under a minute of C1's 7 (03:11:23 to 03:12:04), so it was not a time finding.

## Sketch

1a. **The conductor passes on earlier phases' *Inefficient* lines.** Add a sentence to `.claude/agents/conductor.md`, in the bullet that says *write only the notes*: before writing the notes, read the *Inefficient* line of each earlier phase report of the plan (`tmp/state/full-runs/<plan>-phase-*.md`). Copy into a unit's notes any that touches its files, fixtures or checks: *P3's C1 found that a refill story fixture needs a **Design authority:** line; E1 found it again in P4*. That would have saved E1's 40k. Confidence: medium.
**Tier:** unattended · **Probe:** `report /Inefficient: (?!none)/`

1b. **A plan's test item names what fixtures need to pass the checks.** Add a bullet to `docs/meta/procedures/planning.md`, *The plan section*, after *the reproductions*. When a unit's tests write fixtures of a record that a check validates (a story that `next` or `npm run backlog -- check` reads, a plan that `plan-check` reads), the item names the lines the check requires. For a lone story, that is the **Design authority:** line and the priority. That would have saved C1's 77k. Confidence: medium. It is a rule on what a plan holds.
**Tier:** needs-user: a rule on what a plan holds (`planning.md`) · **Probe:** `worker: bash /Design authority/` or `report /Design authority/`

## Open questions

1. Where should the fixture knowledge live? Options:
   - (a) The plan item, as in 1b.
   - (b) A shared `addRefill(w, epic, priority)` helper beside `addLone` in `scripts/lib/run-queue-world.ts`, with the test files using it. That fixes this record once, but not the next record whose check a fixture misses, and it is test code outside the unattended kinds.
   - (c) Both.

   **Recommendation:** (a) with 1a, and (b) only if a later retro finds another unit rebuilding refill fixtures by hand. Confidence: medium.

## Ledger watch

OPT-025: not exercised, one worker grep of `verify-last.log` (C1), no search for a `no verdict` sentence in any of 14 workers
OPT-026: not exercised, a queue run with no runner session transcript to judge
OPT-030: not exercised, C1 and E2 read `scripts/run-queue.ts` (1502 lines), `run-queue.test.ts` (1689) and `runner-ui/page.ts` (1099) only in targeted slices, at most 290 lines, never whole or in consecutive ranges
OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-017: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-031: not exercised, probe matched nothing
OPT-032: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-036: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
