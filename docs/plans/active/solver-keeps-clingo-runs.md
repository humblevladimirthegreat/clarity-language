# The laws keep Clingo's runs (handoff)

**Status:** IN PROGRESS (2026-12-27, phase 1, preflight)

**Landable cut:** none (nothing is built yet)

## Work map

Forecast: 1 phase (the story's size). C1 and C2 together read about 14k tokens, about 46k by `outline --cluster`, plus the proof runs and the full verify.

- D1 (the same log, answers and counts with the record and with `--no-cache`, over a solver change that alters programs): C2, open
- D2 (the times of that pair in the commit message; under a minute saved, no code lands): C0 measures it before the build, C2 confirms it; open
- D3 (`solve-clingo.test.ts` with its new cases): C1, open
- D4 (the new module's test: replaces, leaves, does not parse): C1, open
- D5 (`--help` and `docs/meta/solver.md` say what is kept): C2, open
- D6 (`engine-diff -- --diff` and `round-trip -- --check` show no change): C2, open
- D7 (`npm run verify`): C2, open

- C0 (D2): landable (it changes no tracked file). Time a full laws run on this tree and the share of it Clingo takes. The story's 341 s is from 2026-12-26, before `cc1dcd927` cut what a solver question costs, so the gain may now be under D2's minute.
- C1 (D3, D4): landable (nothing calls the store until C2). The store that a caller of `call` may set, and the record's module.
- C2 (D1, D5, D6, D7): landable. The forks, the command, the full check, the docs, the proof pair, the truth check's figures.

## Done items that hold

none

## Closed files

none

## Clusters left

1. C0 (D2): no tracked file; a probe under `tmp/scratch/`.
2. C1 (D3, D4): `src/interpret/solve-clingo.ts`, `src/interpret/solve-clingo.test.ts`, `scripts/lib/shared-store.ts`, a new `scripts/lib/clingo-record.ts` and its test.
3. C2 (D1, D5, D6, D7): `scripts/lib/truth-check-shard.ts`, `scripts/lib/truth-check-run.test.ts`, `scripts/solver-laws.ts`, `scripts/lib/full-check-output.ts` and its test, `docs/meta/solver.md`.

## Open files

none

## Facts

- `solve` gives Clingo `liveProgram(program)` (`src/interpret/live-rules.ts`), not the `program` in `call`'s key. That step landed after the story was written.
- The laws ask one question at a time, in `runLaws` and in `answerShare`, so a statement's calls can be told apart by the statement being asked.
- `forkJob` (`scripts/lib/shares.ts`) sends with `serialization: "advanced"`, so a `Buffer` crosses to a fork as it is.

## Decisions settled

- **What the record's key holds** (autonomous, code shape). The story names `call`'s present key and the package version. The key takes the program Clingo is given, after `liveProgram`, and a hash of `solve-clingo.ts` beside the version. Without the first, a change to `live-rules.ts` would be answered from the old program's result. Without the second, so would a change to how `solve` reads Clingo's output. Both are the hidden broken law the story warns of.
- **What a full run writes when some answers were kept** (autonomous, code shape). A statement whose answers in `tmp/cache/solver-laws.json` were kept asks Clingo nothing, so replacing the record with the calls used would empty it at the second run on one tree. A full run keeps the earlier calls of such a statement, replaces those of a statement asked whole, and drops a statement no case has any more.
