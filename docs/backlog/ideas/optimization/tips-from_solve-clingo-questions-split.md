# Tips from the solve-clingo-questions-split run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `solve-clingo-questions-split.md`: one planner (2026-12-07 06:04 to 06:08 UTC), then phase P1 with one unit, V1 (06:08 to 06:20 UTC).
**Related:** [move-decl.ts](../../../../scripts/move-decl.ts), [move-decl.test.ts](../../../../scripts/move-decl.test.ts), [code-layout.md](../../../meta/code-layout.md#splitting-a-file)

## Problem

The run cost about 0.9M weighted tokens over 16 minutes. Planning cost 0.5M in 4.0 minutes, with no research unit, no revision and no trim. P1 cost 0.4M in 12.0 minutes: the conductor 0.2M and the V1 worker 0.2M.

1. **`move-decl` crashes on a declaration that uses a default import** (about 87k weighted tokens; under 1 minute). `npm run -s move-decl` died inside TypeScript's *Move to file* refactor (`Debug Failure … Expected symbol to be a module`, in `addTargetFileImports`) when the 13 Clingo names of `src/interpret/solve.ts` included `call`, the one declaration that uses `import clingo from "clingo-wasm"`. The crash names no declaration, and `docs/meta/code-layout.md` does not mention it. It cost in two places:
   - **Planner, calls 23 to 27 (about 48k).** After the dry run of call 22 crashed, the planner looked for the package's types (23, 24), reran the dry run as 12 names and as `call` alone to find the one that crashes (25), then searched and read `code-layout.md` for a known limit (26, 27). A refusal that named `call` would have cost none of these.
   - **V1 worker, calls 6 to 11, 14 and 16 (about 39k).** The worker moved `call` by the fallback the plan gave it: it found the line range (6, 7), wrote and ran a scratch script (8, 9), read both files' import lines (10, 11), removed the default import from `solve.ts` (14), and added `call` to a `./solve-clingo.js` import list after a `tsc` run (15, 16). With a working tool, `call` moves in the same call as the other 12 names.

   It should have cost about nothing: one more name in a `move-decl` call the plan already had. The cause comes back whenever a split moves a declaration that uses a default import.

## Sketch

1. In `scripts/move-decl.ts`, line 583 calls `service.getEditsForRefactor` with no guard. Two steps, the first alone or both:
   - **Name the declaration** (confidence: medium). Catch the throw. When more than one name was asked for, try each name alone without writing, and refuse with one line per name that throws: `call: TypeScript's Move to file refactor crashed (<first line of the message>); move it by the fallback`. Then say in step 3 of `docs/meta/code-layout.md`, where it lists what the tool refuses, that it refuses a declaration the refactor crashes on, and that this is known for a default import of a package. Add a test to `scripts/move-decl.test.ts` with a fixture that uses a default import. This saves the planner's 48k, not the worker's 39k.
   - **Move it anyway** (confidence: low). The root cause is not established: the plan's diagnosis stops at *uses the default import*, and `clingo-wasm` gives its types only under `exports` conditions, which may be why its symbol is not a module to the refactor. A fix would find that out first, then either make the import resolve for the language service or have the tool move such a declaration itself and write the import line in TO.

   **Tier:** needs-user: a change to what `scripts/move-decl.ts` does on a crash is not one of the unattended kinds

## Open questions

1. **Which step?** Naming the declaration is small (about 20 lines and a test) and certain to help planning. Moving it anyway removes the whole cost, but its size is unknown until someone reproduces the crash on a small fixture. **Recommendation:** make the first step now, and the second only if the fixture shows a small cause (confidence: medium).

## Not yet

- **No time finding.** The largest avoidable wait was about 3.6 minutes in P1, below the bar: the conductor ran the baseline verify (89 s) and the pre-change `engine-diff --save` (49 s) in the foreground before it launched V1, as the plan's phase line told it to, and ran `engine-diff --diff` (75 s) before the full verify (92 s) rather than beside it.

## Ledger watch

- OPT-003: not exercised, the run had 1 unit (V1, a move), no rows unit
- OPT-011: not exercised, no Bash call ran to its timeout (the longest, the full verify, took 92 s), and the P1 conductor exited 0.4 s after its last call
