# Engine follow-ups, 2026-12-28 (handoff)

**Status:** IN PROGRESS, 2026-12-28, phase 2 done.

**Landable cut:** C10: D3, D4, D5, D6, D7 and D8 hold through it, with all of C1 to C10 but item 1.1 of C2.

Items are numbered by part, in the story's order: 1.1 is the first item of Part 1, 4.5 the last of Part 4.

## Work map

| Id | Done item | Clusters | State |
|----|-----------|----------|-------|
| D1 | Part 1: every item fixed or dropped | C2 (1.1 left; 1.2, 1.3, 1.6 done), C3 (1.4, 1.5 done) | open |
| D2 | Part 1: each fixed item's sentences are a test | C2 | open for 1.1 |
| D3 | Part 2: every item fixed or dropped | C1, C4, C10 | holds |
| D4 | Part 2: each fix of a check or a claim's frame has a test | C1, C4 | holds |
| D5 | Part 3: every item fixed or dropped | C5, C6 | holds |
| D6 | Part 3: each fix has a test, no ending by its letter | C5, C6 | holds |
| D7 | Part 4: every item fixed or dropped | C7, C8, C9 | holds |
| D8 | Part 4: each fix has a test, the ban with a policy | C7, C8, C9 | holds |
| D9 | `engine-diff -- --diff` changes only what a fixed item names | after C2 | open |
| D10 | `round-trip -- --check` and `claims` pass | after C2 | open |
| D11 | `npm run build` and `npm test` pass | the last full `verify` | open |
| D12 | `npm run verify -- --changed` | the last full `verify` | open |

- C1 (D3, D4): landable, done.
- C2 (D1, D2): landable at each item. Only 1.1 is left.
- C3 (D1, D2): landable, done.
- C4 (D3, D4): landable, done.
- C5 (D5, D6): landable, done.
- C6 (D5, D6): landable, done.
- C7 (D7, D8): landable, done.
- C8 (D7, D8): landable, done.
- C9 (D7, D8): landable, done.
- C10 (D3): landable, done.

## Done items that hold

- D3, D4: `src/grammar/claims.test.ts`, `src/grammar/claim-reading.test.ts`, `scripts/lib/claims-solver.test.ts`; every claim passes, and each changed sentence is stamped in `data/claim-stamps.csv`. The part of 2.8 on `hooked-joins.md` is under the story's `## Dropped`.
- D5, D6: `src/english-helper/cases.tsv`, `src/forms/ending-trade.test.ts`, `scripts/lint-form-literals.test.ts`, `scripts/lib/guess-test/*.test.ts`, `src/forms/word-diff.test.ts`. `scripts/retie-docs.ts:137` keeps its letter by its `// form:` reason.
- D7, D8: `src/plan/driver-world.test.ts` (the ban), `machine.test.ts`, `write-plan.test.ts`, `src/game/planner-run.test.ts`, `src/plan/heeding.test.ts`, `src/game/planner-standing.test.ts`; 4.1 and 4.4 under the story's `## Dropped`.

## Closed files

- `src/plan/machine.ts`
- `src/plan/write-plan.ts`
- `src/plan/search.ts`
- `src/plan/estimate.ts`
- `src/plan/relevance.ts`
- `docs/meta/plan-planner.md`
- `src/realize/placement.ts`
- `src/realize/clause-join.ts`
- `src/english-helper/analyze.ts`
- `src/retie/map.ts`
- `scripts/lint-form-literals.ts`
- `scripts/lib/guess-test/ask.ts`
- `scripts/lib/guess-test/judge.ts`
- `src/forms/word-diff.test.ts`
- `src/lint/grammar-absolutes.ts`
- `src/grammar/render.ts`
- `src/grammar/knowing/holder.ts`
- `src/interpret/read-told.ts`
- `docs/meta/procedures/fresh-reader.md`
- `docs/meta/grammar-tables.md`
- `src/grammar/claims.ts`
- `src/grammar/claim-words.ts`
- `src/grammar/claim-reading.ts`
- `src/grammar/word-groups.ts`
- `src/grammar/numeric-prefixes.ts`
- `src/grammar/questions/polar.ts`
- `src/grammar/word-reach.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/grammar/pronouns/resume.ts`
- `src/grammar/fill-ask.ts`
- `scripts/lib/claims-solver.ts`
- `src/parse/resolve.ts`
- `src/parse/verbless.ts`
- `src/interpret/read-reply.ts`

## Clusters left

1. C2, item 1.1, then the landing (D1, D2, D9, D10, D11, D12): `src/interpret/coverage.ts`, `src/interpret/coverage.test.ts`, `src/interpret/read.ts` (`reportDropped`), `src/interpret/read-units.ts`, and `docs/meta/interpreter.md` if it says what a reading's unread words are. After its commit: `engine-diff -- --diff`, `round-trip -- --check`, `npm run claims` and `npm run claims -- --solver`, the last full `verify`, and the landing.

## Open files

- `src/interpret/coverage.ts`: 1.1, the words placed twice.
- `src/interpret/read.ts`: `reportDropped` reads only `missing` of `coverage()`, never `doubled`.

## Facts

- `coverage()` returns `{ missing, doubled }`. `placements(readings: Reading[]): { hits: Map<LexWord, Hit>; wordShape: Map<Frame, Set<Frame>> }` is the walk; it skips a second place only for hosted terms (`hostedSeen`, `hostedHere`) and for words that an enclosing place holds (`held`). In `frame()`, `placed` already passes over a new member's word that another host met first, but only for a hosted term of kind `thing`. `coverage.test.ts` pins that one term object in two claim places is doubled.
- The sentences of 1.1 as they read now (probe): `zodozel om blar vowurol.` leaves `dropped joinSeries:and`; `zodozel grobawal blual vowurol.` leaves `noRow joinSeries:everythingBut`; `zazozon d[?azozon] der vezuyol.` leaves `noRow unit:writingSpan`; `xual ul varn zazozon vowurol.` leaves `noRow clauseJoin`. `zazozon zuom zual` stands alone as no sentence: give it a verb.
- For each, decide whether the word truly has two jobs (then `coverage` is wrong to call it doubled) or the reader places it twice by mistake (then the reader is). Once no page example is doubled, `reportDropped` or the coverage test can report `doubled`.
- `engine-diff -- --diff` should show, beside phase 1's changes: links of `hookJob:resume` with a `to` after `om` + `bl-`; a lone `vul` after a `/ɡ/` word before the subject with a place; `subject + /b/ noun + hook + bl-` with no verb read as a short reply. `npm run sweep -- --diff` on this branch gave *no change since the save* after C2's second commit.
- Probes, run with `npx --no-install tsx`: `tmp/scratch/show.ts` prints raw readings (`NORMAL=1` for normal ones); `node scripts/reading.mjs probe FILE` goes on after a sentence that throws, `--file` stops.
- `round-trip -- --variants --check` rose on three keys of *(denied)* variants in phase 1 (`lexReading:restrictor` 20 to 24, `overlay:former_climate:adverb` 7 to 8, `shared:ordinary` 52 to 55); whether `main` has them too was not tried. No build runs it.

## Decisions settled

- The forecast is 2 phases, the story's `size`: no resize (autonomous).
- 1.2: a hook right after a `/b/` noun is that noun's, as in a sentence with a verb, so `zazozon bozerom el blohahal.` makes no claim and is a short reply; `hooks.md#extra-noun` writes a place claim as the noun, then the hook (autonomous: the parser is brought into line with the page). After a `/ɡ/` word said of the subject, a lone `vul` is `gul`, and a place beside it stays, as `fill-ask-jobs.md#short-replies` says (autonomous).
- 1.3: the landmark of *of* (`om`) is in play for a point-back hook, by `in-clause-hooks.md#hook-resume` (autonomous).
- 1.4: the realizer writes the hook, since `in-clause-hooks.md#hook-resume` lets a point-back hook stand right before the verb or that piece (autonomous, stated by the owner).
- 1.6: `durl` / `durm` with a plain `/b/` counts as telling someone *not to*, and a list of people in `/b/` as one plain `/b/` (autonomous, following `stand-in-vowels.md#stand-in`).
- 2.1: the topic takes no `-x` on the generic pronoun, since `topic.md` lets `/x/` take it like any noun; `/y/`, `/ɡ/` and `/v/` stay as they were (autonomous).
- 2.6: the cell stays `passes`, and its new `only` says which grounds: those on a second channel (autonomous).
- 2.8: whether closed `gal` rules out other qualities is a third open question of `rulings-pending-claims.md`, since two sentences of `joins.md` differ; its claim is `pending` and nothing waits on it (autonomous).
- 3.2: a reading with brackets is judged on the asked part alone, a known pair as a whole sentence (autonomous); the page's two sentences are ledger line `engine-follow-ups-2026-12-28-1` (blocking, accepted at high).
- 4.3: the plan asks one question whose answer is the one thing meant, and its steps point back to it (autonomous).
- 4.5: where acts are as good as each other, fewer ways of the same length are listed for two goals (autonomous: the page says that one act stands for the others).
