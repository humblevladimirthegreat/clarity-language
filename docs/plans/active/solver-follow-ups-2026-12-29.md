# Handoff: solver-follow-ups-2026-12-29

**Status:** IN PROGRESS, 2026-12-30, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1 (Part 1: every item fixed or dropped): C2, open.
- D2 (Part 1: a test for each, no claim still waits): C2, open.
- D3 (Part 2: every item fixed or dropped): D3a *should* and sake words, C4, open; D3b conditions, C5, open; D3c the noun before `vul`, C4, open.
- D4 (Part 2: a test for each, no claim still waits): D4a C4, open; D4b C5, open.
- D5 (Part 3: every item fixed or dropped): D5a wrong answers, C1, open; D5b lists and resumes in the reader, C3, open; D5c questions, C6, open.
- D6 (Part 3: a test for each, no claim still waits): D6a C1, open; D6b C3, open; D6c C6, open.
- D7 (`npm run sweep -- --diff` loses no right answer): the end of the last cluster.
- D8 (`npm run engine-diff -- --diff` changes only what a fixed item names): the end of the last cluster.
- D9 (`npm run claims -- --solver`, `npm run truth-check`, `npm run word-test`): the end of the last cluster.
- D10 (`npm run round-trip -- --check`, `npm test`): the end of the last cluster.
- D11 (`npm run verify -- --changed`): met by the last full `verify`.

- C1 (D5a, D6a): landable. The order of a new noun and PLAN, WANT, *not yet* or a prescription; the *no* after a resumed `-n`.
- C2 (D1, D2): landable. A quote as a `/w/` restrictor's occasion; a hook right after a topic word; an exception after a set's kind word.
- C3 (D5b, D6b): landable. A clause join in what a list is told; a verb list that holds an island; a relation word and a time hinge resumed.
- C4 (D3a, D3c, D4a): landable. *Yes* with a body after a *should*; a sake word on a noun that isn't yours; a feeling word; a *should* beside a denial; the claims on the noun before `vul`.
- C5 (D3b, D4b): landable. A denied condition under *because* and *although*; the two cases of something nobody has said.
- C6 (D5c, D6c): landable. *Who?* with a pointer; a new adjective on a resumed noun in a question; an act label as a condition, over a list, in *who?* and on `/b/`.

## Done items that hold

- None yet.

## Closed files

- None yet.

## Clusters left

1. C1 (D5, D6): `src/interpret/translate-marks.ts` (`orders`), `src/interpret/translate-phase.ts`, `src/grammar/pronouns/resume.ts`, the rows that quote `word-reach.md#earlier-covers-later`, `src/interpret/solve-existence.test.ts`.
2. C2 (D1, D2): `src/interpret/read-terms.ts` (`wOccasions`, `topicDetails`), `src/interpret/read-units.ts` (`readHook`, `placeHook`), `src/realize/link-linker.ts`, `src/interpret/steps.ts` (`exceptions`), `src/interpret/translate-body.ts`.
3. C3 (D5, D6): `src/interpret/read-told.ts`, `src/interpret/read.ts`, `src/interpret/read-values.test.ts` (line 249), `src/interpret/translate-links.ts`.
4. C4 (D3, D4): `src/interpret/translate-sake.ts`, `src/interpret/translate-answers.ts`, `src/grammar/feelings/core.ts`, `src/grammar/fill-ask.ts`.
5. C5 (D3, D4): `src/interpret/translate-conditions.ts`, `src/interpret/translate-although.ts`, `src/interpret/translate-helpers.ts`, `src/grammar/causation/core.ts`.
6. C6 (D5, D6, and at its end D7, D8, D9, D10, D11): `src/interpret/translate.ts` (`namedAdjectives`), `src/interpret/translate-body.ts` (`askedLabel`), `src/interpret/steps.ts` (`roleEvent`), `src/grammar/roles/core.ts`.

## Open files

- None.

## Facts

- The probes of every item are cheap to write again: one `node scripts/reading.mjs probe` file with the item's sentences. All 18 open items showed what they say on `0b5a902af`.

## Decisions settled

- The order of the clusters (autonomous): the two wrong answers first, as the story says, then the reader before the solver that reads it.
- Forecast 2 phases, the story's size (autonomous): six clusters of about 40k to 70k each with the shared solver files.
