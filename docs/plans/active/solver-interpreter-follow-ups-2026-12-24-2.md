# Solver and interpreter follow-ups, second story (handoff)

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight done)
**Landable cut:** none (no cluster is committed yet)

## Work map

Every quoted item was checked on 2026-12-24 with one probe batch and holds. Items are numbered in the story's order: 1 to 5 in Part 1, 6 to 10 in Part 2.

- D1 (Part 1 items fixed or dropped): C1, C2, C3, C4; open.
- D2 (Part 1 tests): C1, C2, C3, C4; open.
- D3 (`npm run sweep -- --diff` loses no right answer): after C4; open.
- D4 (Part 2 items fixed or dropped): C5, C6, C7; open.
- D5 (Part 2 tests): C5, C6, C7; open.
- D6 (`npm run engine-diff -- --diff` changes only what an item names): after the last cluster; open.
- D7 (`npm run round-trip -- --check` and `npm test`): after the last cluster; open.
- D8 (`npm run verify -- --changed`): each cluster; open.

Clusters:

- C1 (D1, D2): landable. Items 1 and 2: a first mention in an *or* or *neither* list of clauses, and whose a named thing is.
- C2 (D1, D2): landable. Item 3: a question whose stand-in's clause is the next sentence.
- C3 (D1, D2): landable. Item 4: a pair of tags read as its two members.
- C4 (D1, D2): landable. Item 5: the core pack's `carry.holds` and `find.knows` over two bound tags.
- C5 (D4, D5): landable. Items 6 and 10: a carried `zual` frame, and which link a sentence past a period hangs from.
- C6 (D4, D5): landable. Item 7: the persons of two replies.
- C7 (D4, D5): landable. Items 8 and 9: a sentence that starts with `xun`, `xul` or `xum`, with its page and row.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C5 (D4, D5, D8): `src/interpret/standing.ts` (`everyList`, the `binder.every-kind` rows), `src/interpret/match.ts` (`stoodForIn`), `src/interpret/read.ts:790-830`, their tests.
2. C6 (D4, D5): `src/interpret/reply.ts` (`stepRefusedDraft`, `fillAnswerReply`), `src/interpret/evaluate.ts:440-470`, `src/interpret/cli.ts:415-440,495-515`, their tests.
3. C1 (D1, D2): `src/interpret/translate-links.ts:285-460` (`clauseNode`, `writeClauses`), `src/interpret/translate.ts:405-465` (`firstMention`, `namedAdjectives`), their tests.
4. C2 (D1, D2): `src/interpret/translate-next-sentence.ts`, `src/interpret/solve.ts`, `src/interpret/solve-questions.ts:100-175`, their tests.
5. C3 (D1, D2): `src/interpret/steps.ts`, `src/interpret/translate.ts`, `src/interpret/translate-conditions.ts:480-600`, their tests.
6. C4 (D1, D2, D3): `data/packs/core/possession.gloss` and what the pack generates.
7. C7 (D4, D5, D6, D7): `src/interpret/read-clauses.ts`, `src/interpret/read.ts:1080-1092`, `src/interpret/normalize.ts:225-249`, `src/realize/lists.ts:125-141`, `src/grammar/speech/turns.ts:600-665`, `docs/grammar/intermediate/sentence-linkers.md:335-375`, `docs/grammar/beginner/joins.md`, `docs/meta/interpreter.md`, their tests.

## Open files

None.

## Facts

- Forecast: two phases, as the story's `size` says; the clusters come to about 150k of reads and edits.

## Decisions settled

- **What a sentence that starts with `xul` or `xum` claims** (item 9; review later, *Meanings*): no page says, and the reader drops the denial, so the solver answers a wrong *yes*. Options: it denies its own clause, as `xun` and `vul` do, and leaves the sentence before as it was said (*nor does Azozon sing*); or it can't start a sentence, as an `e` join can't (D-90). Taken: it denies its own clause (medium). `u` denies what is listed (`joins.md#negation-u`), a join that starts a sentence takes the whole next sentence (`joins.md#clause-joins`), and D-90's reason is no bar, since the sentence before stays asserted. To be landed with C7.

## Decisions for the user

None.
