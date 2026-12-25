# Tips from solver-truth-rest

**Status:** IDEA, 2026-12-25 (retro of `solver-truth-rest.md`).
**Related:** [the truth check](../../../meta/solver.md#truth-check)

Five phases, 20 leaves: 29.8M weighted tokens, $92.84, 396 minutes in the phases. The leaves took two thirds of the tokens. The effort (`xhigh`) fitted: the work was solver encoding, and no phase was redone. Savings are estimates.

## Problem

1. **One throw ends the truth check's run** (medium confidence).
   - Two of P4's pair runs died: one late, on a solver throw, and one on a type error. The owner reports about 25 minutes of runs lost. Most of that ran beside other work, but it slept about 3.8 minutes on the first (call 63) and 4.2 on the second (calls 70 and 71): about 8 critical-path minutes avoidable.

Not findings: the merge conflicts (three each in P3 and P5) cost less than running those leaves one after another would have, and the heavy-lock waits of P1 and P3 were not before their full `verify` runs.

## Sketch

1. **For finding 1:** in `runPairs` (`scripts/lib/truth-check-run.ts`), a pair that throws is listed with its sentence and error and the run goes on, then exits 1. With `--jobs`, the throw happens in a share's process (`answerShare`, `scripts/lib/truth-check-shard.ts`), which ends the whole share, so the error must travel back to the parent as a reply does, and must not be kept as an answer. The other half of this sketch, `--sentences FILE`, is applied.
   - **Confidence:** medium
   - **Tier:** `needs-user: it changes what every run of an existing check does at a throw, which is none of the unattended kinds (no new flag or summary mode)`
   - **Probe:** `bash /truth-check/`

## Sizes

- `solver-laws`: 2 to 4. It is the epic's next check over the solver, and what drove this story was settling the wrong answers a new check finds. Its Definition of Done may leave a break as a story, so no more than the ratio's 4.
- Every open story outside the epic: left alone. By its part line, none runs a new check over the solver and settles what it finds.
