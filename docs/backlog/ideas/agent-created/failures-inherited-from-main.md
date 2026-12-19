# Telling a failure `main` brought in from the run's own

**Status:** IDEA (2026-12-18). Written by follow-ups refill `follow-ups-refill-2026-12-17` from two items of the optimization refill `optimization-refill-2026-12-18`, each tiered *needs-user* by its retro: one adds a slow step to the run merger's work, the other changes the runner's machinery.

**Related:** [rebasing onto main](../../../meta/procedures/conducting.md#rebasing-onto-main), [optimization ledger](../../../meta/optimization-ledger.md) (OPT-104); code `scripts/lib/run-queue-phases.ts` (`phaseGate`), `scripts/lib/phase-gate.ts` (`testIssue`).

## Problem

A run meets failures that `main` brought in, and reads them as its own:

- **The merger's rebase** (`tips-from_rulings-pages-and-data.md` sketch 1). After a rebase brings in commits from `main` that touch `src/realize/`, `src/interpret/` or `src/parse/`, nothing tells the run merger to re-run the round-trip ratchets, so a rise inherited from `main` reads as the story's own. `conducting.md#rebasing-onto-main` (line 344) names the ratchet only as a file a tool writes.
- **The runner's gate** (`tips-from_rulings-knowing-frames.md` sketch 1). The gate still starts a fix session for full-`npm test` failures that `main` has too: in `rulings-knowing-frames`, two gate-fix sessions went to such failures, about 485k weighted and 11 critical-path minutes. OPT-104 (`docs/meta/optimization-ledger.md`, line 3822) holds the change that drops such failures, but it is still `deferred`, and its probe `report /gate.{0,60}(from|on) .main/i` missed this run's report ("`main` itself fails this test until the branch merges").

Both are one question: where the run learns what `main` already fails, so the merger and the gate judge only the branch's own failures.

## Sketch

1. **The merger.** Add a step to `conducting.md#rebasing-onto-main`, after a rebase that brought in commits touching `src/realize/`, `src/interpret/` or `src/parse/`:
   - run `npm run -s round-trip -- --lower` and `npm run -s round-trip -- --variants --check`;
   - commit a lowered ratchet as `main`'s side;
   - name each rise in the merger's hand-back line as "inherited from main".
2. **The gate.** Promote OPT-104 by hand, widen its probe to `report /gate fix/i`, and add one step to its change in `scripts/lib/run-queue-phases.ts` and `scripts/lib/phase-gate.ts`: when the failures are only in files the branch did not change, rebase the branch onto `main` and rerun those files before any fix session.

## Open questions

1. **The merger's step.** (a) Add it as sketched; (b) leave it, and let the baseline carry `main`'s ratchet state (a follow-up of the same optimization refill asks `verify --baseline` to save the variant ratchet's failing keys at the fork point, which would serve the merger too); (c) neither. The step adds a slow check to every merge whose rebase touched the engine. **Recommendation:** decide (b)'s baseline item first, medium confidence: with the fork point's keys saved, the merger needs only a comparison, not a second run.
2. **OPT-104.** (a) Promote it with the wider probe and the rebase step; (b) promote it as written; (c) keep it deferred. Its **Harm:** line is a gate that passes a failure the story caused because the same file fails on `main` for another reason; the rebase-and-rerun step narrows that. **Recommendation:** (a), medium confidence: two retros now show the cost, and the probe as written cannot see the wording runs use.
3. **One mechanism or two.** Both read "what `main` fails": should the gate read the same fork-point record as the merger, rather than a detached checkout of `main`? **Recommendation:** none yet; it turns on question 1.
