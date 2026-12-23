# Handoff: solver-reading-rulings

**Status:** IN PROGRESS (2026-12-23, phase 2 done).

**Landable cut:** C4: D3 holds through it, with rows 1 to 4, 7 and 8 of the table (D1a) and every named test file but `match.test.ts` (D2).

## Work map

- D1 (each table row is a test with its last column's answer): D1a, rows 1 and 2 (C2), 3, 4 and 7 (C1) and 8 (C3), holds. D1b, rows 5 and 6 (C5), is open.
- D2 (`npm test --` the five named files): four pass with their new tests; `match.test.ts` (C5) gets its own. Open.
- D3 (each ruling on its grammar page, stamps confirmed): holds, all five decisions.
- D4 (`npm run engine-diff -- --diff` changes only these cases): C7. After C4 it adds the two new page examples and their variants, and changes nothing else. Open.
- D5 (`npm run round-trip -- --check`): C7. It held after C4. Open.
- D6 (`npm run build`): C7. Open.
- D7 (`npm test`): C7. Open.
- D8 (`npm run verify -- --changed`): each cluster, and C7. Open.

Clusters, in order:

- C1 (D1, D2, D3): landable, done. Story steps 2 and 3.
- C3 (D1, D2, D3): landable, done. Story step 5.
- C6 (D3): landable, done. Story step 8.
- C2 (D1, D2, D3): landable, done. Story step 4.
- C4 (D3): landable, done. Story step 6.
- C5 (D1, D2): landable. Story step 7, the term for an unsaid part.
- C7 (D4, D5, D6, D7, D8): landable. The generators, the diffs and the full checks.

## Done items that hold

- D3: the pages named under **Closed files**, each section's stamp confirmed.

D1a holds in part of D1, by the tests named under **Work map**.

## Closed files

- `src/interpret/translate-ability.ts`
- `src/interpret/translate-ability.test.ts`
- `src/interpret/translate-types.ts`
- `src/interpret/normalize.ts`
- `src/interpret/solve.ts`
- `src/grammar/intention/ability.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `src/interpret/log.ts`
- `src/interpret/log.test.ts`
- `src/parse/pronoun-parts.ts`
- `src/agent/permissions/check.ts`
- `src/agent/permissions/command.test.ts`
- `docs/meta/agent-permissions.md`
- `docs/grammar/beginner/predication.md`
- `src/grammar/predication/core.ts`
- `docs/backlog/stories/event-roots-walking-walks.md`
- `src/interpret/read-context.ts`
- `src/interpret/read.ts`
- `src/interpret/read-clauses.test.ts`
- `src/interpret/translate-next-sentence.ts`
- `src/interpret/translate-speech-acts.ts`
- `src/interpret/translate-speech-acts.test.ts`
- `src/interpret/translate-soft-we.ts`
- `src/interpret/translate-soft-we.test.ts`
- `src/realize/body-stand-in.ts`
- `src/realize/body-stand-in.test.ts`
- `src/realize/claim.ts`
- `src/grammar/dependents/stand-in-vowels.ts`
- `src/grammar/plurality.ts`
- `docs/grammar/advanced/stand-in-roles.md`
- `docs/grammar/intermediate/collectives.md`
- `docs/meta/interpreter.md`

## Clusters left

- C5 (D1, D2): `src/interpret/read-terms.ts:40-165` (`pronoun` sets `names` `part` at 63 and queues shares at 109; `shareEvents` at 128), `src/interpret/types.ts:200-222`, `src/interpret/steps.ts:20-60` (`throughAntecedent`), `src/interpret/match.ts:318-400` (`termMatch`, and the share branch of `structural` at 392), `src/interpret/match.test.ts`, `src/interpret/translate.ts:283-350` (`resume`, `term`, its share line at 342) and `480-500` (`kind`), `src/interpret/translate-helpers.ts:18` (`RESERVED`), `src/interpret/solve-fns.ts` and `src/interpret/solve-fns.test.ts` (`TABLE_ROWS`) for a new table row, `src/grammar/pronouns/pointers.ts:246` (`pointer.share`), `src/grammar/roles/parts.ts`. Settles rows 5 and 6.
- C7 (D4, D5, D6, D7, D8): `src/grammar/fixtures/expand-rows.jsonl` and the other generated files, then the full checks.

## Open files

- `src/interpret/translate.ts`: C5, at the functions named above.
- `src/interpret/read-terms.ts`, `src/interpret/types.ts`: C5; C2's edits are in.
- `src/interpret/translate-helpers.ts`: C5's functor joins `RESERVED`.
- `src/interpret/solve-fns.ts`, `src/interpret/solve-fns.test.ts`: C5, when its row needs a function name or a number.
- `docs/meta/solver.md`: C5's term under `## Encoding`, if it needs a line there.

## Facts

- The user answered all five decisions on 2026-12-23, each as recommended: 1 (b), 2 (a), 3 (a), 4 (b), 5 (a).
- C5's design is the story's step 7. `sp("…")` and a bare name root are the two spellings of a speaker (`speakerId`, `log.ts`).
- The translation table's last row is 95 (`softWeRows`); a new one is 96, with `TABLE_ROWS` and the test title in `solve-fns.test.ts` raised to match. A row's rules are written by `tr.fromRow(ctx, N, { when, values })`, and its `fn` is a key of `SOLVE_FNS`.
- `fillStandIns(readings)` runs in `translate()` before `dropAsides`: it puts the next sentence in the place of a stand-in or a speech-act verb before a period, on `reading.claim`, and restores the claims at the end. Such a sentence is in neither `readings` nor `left`, unless the reading that holds it is left; then it is left too, `noRow` on the stand-in's key.
- `restSentence(here)` gives that sentence: the same speaker's next one, unless it opens with a turn word, a linker or a discourse hook. Only the solver acts on it so far; whether standing, search or the permissions check still take the sentence as a claim was not looked at.
- `Translator.term` throws `NoRow` on a soft `we` that `ctx.subst` holds no text for, so a reading with one is left where row 95 does not read it.
- In a test, a question's *we* is the log's only with `readQuestion(log, text, tables, { speaker })` and `asker: { turn: N }`; with `readText` it is a constant of its own, and *unknown* shows nothing.
- A denied *can* is `neg(able(V, T))`; readings of a log are numbered `t:0.0`, `t:0.1`, … in tests, not by turn.
- Probe file for the whole table: `tmp/scratch/state.txt` (`node scripts/reading.mjs probe`), when the worktree still has it.
- After a row or page edit, in this order: `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, `npm run -s grammar-rows -- --render --write`, `--confirm PAGE#ID`, then `npm run -s page-readers -- --write` last, since a cite added after it makes its block stale.
- A new page example moves the round-trip ratchet: `npm run round-trip -- --check` before the scoped verify, and `--lower` when only the ok list grew.

## Decisions settled

- A denied *can* in a clause of a joined sentence, a condition or a content stays left (autonomous): it was left before, and passing it there would read *isn't able to sing* as *doesn't sing*.
- `event-roots-walking-walks` is written on the run branch, not from the main checkout (autonomous): a run's story files reach `main` with the merge, and an owner never writes in the main checkout.
- A speech-act verb takes the next sentence only when the verb ends its own (autonomous): the page says the period comes "right after the stand-in", so `zuwen varn balazun. …` stays two sentences.
- A sentence by another speaker, or one that opens with a turn word, a linker or a discourse hook, fills no stand-in (autonomous): a turn word "starts a new act", and the other two read the sentence before them.
- Soft `zayam` beside a frame other than MAY, or in a sentence that is a term, is left (autonomous): no page says how the hedge joins those, and reading it as `zayan` was the fault the ruling names.
- In a question soft `zayam` asks as `zayan` does (autonomous): the ruling is about what a claim lets you conclude.
