# hygiene-trim-engine-pages-2

**Status:** IN PROGRESS, 2027-01-01, phase 1 (preflight).

**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (`hygiene -- --check meta-size` lists none of the pages): C1 and C2, open.
- D2 (`lint:meta-docs` passes): C2, open.
- D3 (`npm test` passes): C2, by the full `verify`, open.
- D4 (`verify -- --changed` passes): C2, open.

- C1 (D1): landable. The splits: `retie-forms.md`, `equal-readings.md`, `solver-encoding.md`, each with every link and cite to it, and a shorter *Reader rules*.
- C2 (D1, D2, D3, D4): landable. *How a question is answered* under the cap, then the records.

Forecast: one phase (C1 about 35k, C2 about 15k); the story's size stays 2.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `docs/meta/procedures/retie.md`, `docs/meta/procedures/retie-forms.md` (new), `docs/meta/interpreter.md`, `docs/meta/equal-readings.md` (new), `docs/meta/solver.md`, `docs/meta/solver-encoding.md` (new), `AGENTS.md`, `.runner/project.json`, and the files that link to a moved section: `docs/meta/design-search.md`, `docs/meta/full-check.md`, `docs/meta/procedures/lexicon.md`, `docs/meta/testing.md`, `docs/meta/ageben-spec.md`, `docs/meta/argument-map.md`, `docs/meta/knowledge-store.md`, `docs/meta/realizer.md`, `docs/meta/translation-exercises.md`, `docs/meta/agent-permissions.md`, `scripts/lib/design-search/dossier.ts`, `scripts/lib/design-search/landing.ts`, `scripts/retie-docs.ts`, `src/grammar/every-program.ts`, `src/grammar/intention/ability.ts`, `src/grammar/joins/clauses.ts`, `src/grammar/fixtures/expand-rows.jsonl`, `src/interpret/equal.ts`, `src/interpret/log.ts`, `src/interpret/log.test.ts`, `src/interpret/normalize.ts`, `src/interpret/read-clauses.test.ts`, `src/interpret/solver-form.ts`, `src/interpret/solve-details.test.ts`, `src/realize/meaning.ts`.
- C2: `docs/meta/solver-jobs.md`, `scripts/lib/meta-docs-sizes.json`, `scripts/lib/meta-docs-task-sizes.json`.

## Open files

None.

## Facts

- A record is set with `npm run lint:meta-docs -- --record FILE…`; a section over 1500 tokens takes no record, so it is split or cut.

## Decisions settled

- Autonomous: *Reader rules* gets shorter by cutting rule 9's walk-through, which the headers of `src/interpret/read-reply.ts` and `reply-clause.ts` already hold.
- Autonomous: `retie-forms.md` has two tasks, one to run a trade and one to read its `review` lines, and no `runs=` tag, since a root retie runs the same script and needs none of it.
