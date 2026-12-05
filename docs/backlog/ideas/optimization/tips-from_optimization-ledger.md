# Tips from the optimization-ledger run

**Status:** IDEA, 2026-12-04. Written by the run reviewer after the full run of `optimization-ledger.md` (phases P1 and P2, 2026-12-04 21:35 to 21:58).
**Related:** [brief.ts](../../../../scripts/brief.ts), [brief-plan.ts](../../../../scripts/lib/brief-plan.ts), [conducting.md](../../../meta/procedures/conducting.md#running-with-subagents)

## Problem

The run cost about 3.0M weighted tokens: runner 0.3M, the two conductors 0.93M, and seven workers 1.75M. The phases took 23 minutes (P1 12.5, P2 10.3). One cause passed the bar, on tokens. No time cause did: each phase's critical path was the conductor's setup (about 2 minutes), its slowest worker (A1 4.6 minutes, D2 3.7 minutes) and the prescribed `npm test` and full `verify` after the merge (about 3 minutes). The largest avoidable time cost was a `verify --since HEAD` after a plan-only edit (1 minute), which ran 99 test files that have no `test-doc-reads` record.

### `brief --phase` exits 0 and writes nothing when the phase's wave parses empty (about 60k tokens)

- **Where:** P1 conductor (`41f58d47`), calls 13 to 20. `npm run brief -- … --phase P1 --write DIR` printed nothing and exited 0. The conductor ran it again, then grepped `brief.ts` for `wave`, read its `main`, wrote a probe script `tmp/scratch/probe-plan.ts` to dump `parsePlan`'s phases, ran it twice and read the wave parser in `brief-plan.ts`. Only then did it find the cause: the P1 bullet's nested *The units:* line matched before its `(wave: …)` text and gave an empty wave. It then briefed the four units by name (call 21). Later, when it consolidated the plan, it also rewrote P2's bullet so that it would parse.
- **Cost:** about 51k for the seven calls, plus about 16k for carrying their results, so about 60k avoidable. It held the run up for only about half a minute.
- **Should have cost:** one call. With an error such as `phase P1: its wave line lists no units`, the conductor goes straight to briefing the units by name (call 21), or fixes the bullet.
- **Why:** `jobsFor` in `scripts/brief.ts` returns an empty list when the phase is found but its wave is empty, and `main` loops over no jobs and exits 0. The parser in `scripts/lib/brief-plan.ts` (line 138) tries `units:` before `wave:`, so a prose *The units:* line nested under a phase bullet takes the place of its `(wave: …)` list.

## Sketch

- **`scripts/brief.ts`**, `jobsFor`: when `--phase` finds the phase but its wave and tail are both empty, throw `BriefError("phase <id>: no units in its wave line; name the units, or write the bullet as (wave: A1, B1)")`. `main` already turns a `BriefError` into exit 1 and a one-line message. Add a test beside the current `jobsFor` tests in `scripts/brief.test.ts`, using a plan whose phase bullet has no wave.
  - **Tier:** needs-user: a thrown error (exit 2, not the exit 1 the sketch says) is not an advisory warning in `brief.ts`, so it is not an unattended kind; it would also fail phases that say *no wave* on purpose, which `parsePhases` allows
- **`scripts/lib/brief-plan.ts`**, the phase parser (line 138): try an explicit `(wave: …)` or `Wave:` before `units:`, and keep `units:` as a fallback only when it gives at least one unit ID. Add a test with a phase bullet that holds both a nested *The units:* sentence and a `(wave: …)` list.
  - **Tier:** needs-user: changing how the plan parser reads phases is not an unattended kind, and the retro itself warns that other plans may rely on `units:` winning

## Open questions

1. Should the parser change, or only the error? The error alone turns a silent failure into one cheap call. Changing the parser also stops the failure in plans written the same way.
   **Recommendation:** do both. The error matters most, because any parse miss can leave a wave empty. Confidence **high** for the error, **medium** for the reordered parser, because other plans may rely on `units:` winning.
