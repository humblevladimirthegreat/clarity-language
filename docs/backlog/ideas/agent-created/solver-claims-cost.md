# A claim's questions cost less

**Status:** IDEA, 2026-12-27.

**Related:** [when claims run](../../../meta/grammar-tables.md#claims-words), [`scripts/lib/claims-shard.ts`](../../../../scripts/lib/claims-shard.ts), [`scripts/lib/claims-solver.ts`](../../../../scripts/lib/claims-solver.ts), [`src/interpret/solve-questions.ts`](../../../../src/interpret/solve-questions.ts), [`src/interpret/solve-clingo.ts`](../../../../src/interpret/solve-clingo.ts).

## Problem

The solver's claims are tried in up to 4 parts beside each other, and memory allows no more. There are 487, which ask about 27,300 words and take 94 s in the longest part, alone on the machine. The epic `prose-claims.md` may bring them to about 1,100, over 200 s a part. The job would then be the slowest of a build after a change to the solver, and `test` waits for it.

What a claim costs, measured on 2026-12-27, at 124 claims, with other work on the machine:

- 124 claims ask about 20,500 words. In one process that takes 160 to 170 s, about 8 ms a word.
- Over half of it is Clingo. For 25 claims in one process, Clingo's worker ran for 32 of 56 s, while the process that asks stood idle for 33 s.
- `follows` calls Clingo about three times for a *yes* (`worlds`, `consequences`, `ruledOut`), and each call grounds the whole program again.

## Ways to try

1. **Two Clingo workers in a process.** The package keeps one worker, so asking several questions at once was no faster (`claims-solver-in-shares`, 197 against 213 s). A second worker with a question of its own would use the idle half, for far less memory than the 0.7 GB of another fork.
2. **The words of a claim in one program.** Its questions differ in one word. When the words of a claim share a program, with each word's facts under a name of its own, the rules are grounded once.

Measure each on the claims with `npm run claims -- --solver --no-cache --jobs 1`, and hold its failures and its passes to those of today's run.
