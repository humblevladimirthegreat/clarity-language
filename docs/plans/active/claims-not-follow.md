# claims-not-follow: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).
**Landable cut:** none (nothing is built yet).

## Work map

- D1 (a claim says that a sentence does not follow, with its answer and its guard): C1. Open.
- D2 (a test for each way such a claim fails): C1. Open.
- D3 (the reading covers the kind, with a test): C1. Open.
- D4 (each `untestable` reason that says only what does not follow becomes a claim, or says why the solver can't answer): C2. Open.
- D5 (`--claims` lists the rule sentences, with the rows that quote one with no claim): C3. Open.
- D6 (a page listed as claimed, and the build's failure on it): C3. Open.
- D7 (the solver's passes: the four tests): C4. Open.
- D8 (parts beside each other, more claims make more parts, the time of each): C4. Open. `claims-solver-in-shares` split the solver's claims into two processes already; the count is fixed in the job's row, and the parser's claims run in one.
- D9 (`grammar-tables.md#claims` and `grammar-docs.md`): C5. Open.
- D10 (`engine-diff -- --diff`): C5. Open.
- D11 (`npm run build`): C5. Open.
- D12 (`verify -- --since origin/main`): C5. Open.

Clusters, in order. Forecast: 2 phases, as the story's size says.

- C1 (D1, D2, D3): landable. `src/grammar/types.ts` (`Claim`), `src/grammar/claims.ts`, `src/grammar/claim-reading.ts`, `scripts/lib/claims-solver.ts`, with the tests `src/grammar/claims.test.ts`, `src/grammar/claim-reading.test.ts`, `scripts/lib/claims-solver.test.ts`.
- C2 (D4): landable, once a reader has compared the new claims. The 18 reasons are in `src/grammar/`: `plurality.ts`, `knowing/say.ts`, `knowing/may.ts`, `restrictors/core.ts`, `topic.ts`, `numbers/roles.ts`, `numbers/exponents.ts`, `numbers/special-values.ts`, `relations/of-and-locative.ts`, `spans/words.ts`, `intention/core.ts`, `dependents/stand-ins.ts`, `dependents/stand-in-vowels.ts`, `pronouns/resume.ts`. Stamps in `data/claim-stamps.csv`.
- C3 (D5, D6): landable. `src/lint/claim-sentences.ts` with a new test, `scripts/lib/grammar-rows-claims.ts`, `scripts/grammar-rows.ts`, `src/grammar/types.ts` (the list of claimed pages).
- C4 (D7, D8): landable. `scripts/claims.ts`, `scripts/lib/claims-shard.ts`, `scripts/lib/claims-run.ts`, `scripts/lib/build-jobs.ts`, and their tests.
- C5 (D9, D10, D11, D12): landable. `docs/meta/grammar-tables.md`, `docs/meta/grammar-docs.md`, `docs/backlog/epics/prose-claims.md`, the checks, the landing.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1, C2, C3, C4, C5, as above.

## Open files

None.

## Facts

- `follows` (`src/interpret/solve-questions.ts`) answers `yes`, `no`, `both`, `unknown`, `beyond` or `refused`. `Answer.left` lists what the program left out of what was said, and an *unknown* with something in it is an answer from the rest.

## Decisions settled

- How the sixth kind is written (autonomous, code shape): `given`, `notFollows`, `answer` (`"unknown"` or `"no"`) and `yesFrom`, the frame the solver must say *yes* from. One kind with an `answer` field, not two kinds, since everything but the expected word is the same.
- An *unknown* from a text the solver read only in part breaks the claim (autonomous, code shape). The guard shows that the question is read, and nothing would show that what is said is: a dropped phrase would leave everything open.
- The words a claim's `unanswered` leaves out may be those the solver can't answer, never one it answers *yes* or with the other answer (autonomous): such a word makes the sentence false.
