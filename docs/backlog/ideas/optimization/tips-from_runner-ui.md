# Tips from the runner-ui run

**Status:** IDEA, 2026-12-06. Written by the retro after `npm run run-queue` ran `runner-ui.md` (planner, phases P1 to P3, 2026-12-07 04:04 to 04:38 UTC). No finding; watch lines only.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [optimizations.md](../../../meta/procedures/optimizations.md#watch-verdicts)

The run cost about 3.7M weighted tokens over 34 minutes: planning 6.8 minutes (one launch, no revision, no trim), then phases of 12.0, 7.7 and 6.6 minutes. No cause reached 50k weighted tokens or 5 critical-path minutes. The three largest that were measured, all below the threshold:

- The planner read the first 120 lines of an earlier plan as a format model (8k tokens, about 40k weighted with its carry).
- The P2 conductor pointed `brief --notes` at the run-state folder, which carries nothing, before it copied the earlier units' notes into per-unit notes as `conductor.md` says (3 calls, about 20k weighted). P3 checked `scripts/brief.ts` first (1 call, about 7k).
- `deny-run-queue` denied two commands that started nothing: a research unit's grep and the P1 conductor's heredoc note (1 call each, about 20k in total). Both commands pass the hook as H1 left it.

## Ledger watch

- OPT-003: not exercised, the run had no rows unit: its 9 units were code and docs units.
- OPT-011: not exercised, no Bash call of the 3 conductors ran to its timeout, and each conductor's process ended 0.3 to 0.4 s after its last call.
- OPT-014: helped, the P1 and P2 conductors ran `deps -- --importers` and `grep -rln` on their code units' files in one call before briefing (P1 on 4 files, P2 on 1; about 0.6k and 0.1k tokens of result), and P1 put what it found in L1's notes (K1 adds a `StopWhen` that L1's `askStop` must handle). P3 ran neither for V1, whose file is new. None of the 9 units stopped or wrote a patch for a caller in another unit's file.
- OPT-015: helped, all 3 conductors listed the steps with `grep -no` in their first call (about 1.5k characters of result with the outline, about 3k weighted of carry each), then read the steps `conductor.md` names by range once; none read `conducting.md` more widely later, except P3's 20 lines at the consolidation.
