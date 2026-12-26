# Handoff: solver-question-ids

**Status:** IN PROGRESS, 2026-12-26, phase 1.

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (each row of the table is a solver test): C1, open.
- D2 (a clause, a quote and a dependent nested in the question): C1, open.
- D3 (a second sentence asked alone): C1, open.
- D4 (`engine-diff -- --diff`): C1, open.
- D5 (`verify -- --since origin/main`): C1, open.

- C1 (D1, D2, D3, D4, D5): landable. Files: `src/interpret/normalize.ts`, `src/interpret/solve-questions.ts`, `src/interpret/translate.ts`, `src/interpret/translate-types.ts`, `src/interpret/read.ts`, `src/interpret/log.ts`, `src/interpret/solve-question-ids.test.ts` (new), `docs/meta/solver-jobs.md`, `docs/backlog/epics/solver-testing.md`.

Forecast: 1 phase, C1 at about 40k; the story's size stays 1.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1, all of it.

## Open files

None.

## Facts

- `prepare` is the one place that puts a question into the log's program; `follows`, `couldBe`, `fill`, `whyNot` and `solve-say.ts` go through it.
- A copy of the question must keep the objects of its terms wherever no nested reading is in them: `Translator.consts` and the fill job's blanks are looked up by object.
- `readQuestion` reads as `q` and turns its links to the log into the log's ids.

## Decisions settled

- D3's choice (the same answer with both ids, or refused) is autonomous (*Code shape*, the story allows either); it is settled in C1, once a run of the tests shows how many questions a refusal would stop.
