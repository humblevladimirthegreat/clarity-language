**Status:** IN PROGRESS, 2026-12-20, phase 1 done (C1 to C3).

**Landable cut:** C3: D2, D3 and D4 hold through it (D1 holds for C1 to C3's rows; C4's row is still to come).

## Work map

- D1 (`npm run engine-diff -- --diff` changes only this story's rows): C4 left; held through C3.
- D2 (`npm run round-trip -- --check`): C4 left; held through C3.
- D3 (`npm test`): C4 left; held through C3.
- D4 (`npm run verify -- --changed`): C4 left; held through C3.

- C1 (speech-act probes, story steps 5 and 6): landable; done.
- C2 (resumed ability word, step 2): landable; done.
- C3 (the hinges `thovam` and `hezem`, step 3): landable; done.
- C4 (the point-back hooked join, step 4): landable.

## Done items that hold

Through C3, phase 1: D1 (`engine-diff --diff`: 8 differences, all `thovam`, `hezem` and `vodaxor` texts), D2 (`round-trip --check`: ok 2476 → 2476), D3 and D4 (the phase's full `verify`: PASS, 0 new). Each is checked again after C4.

## Closed files

- `src/interpret/translate-speech-acts.test.ts`
- `src/interpret/read-resumed-frame.ts`
- `src/interpret/read.ts`
- `src/interpret/translate-ability.ts`
- `src/interpret/translate-ability.test.ts`
- `src/interpret/translate-types.ts`
- `src/grammar/intention/ability.ts`
- `src/interpret/translate-result.ts`
- `src/interpret/translate-result.test.ts`
- `src/grammar/dependents/hinges.ts`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/beginner/dependents.md`

## Clusters left

1. **C4, the point-back join** (D1, D2, D3, D4). `zazozon vehohel el blohahal. zalazun vehohel el bluzahal. zerxual vezuvel.` leaves `t:0.2 noRow joinSeries:ua`; so does a written landmark, `zalazun vehohel el bluzahal. zexual bluzahal vezuvel.` (`t:0.1`). Files: `src/interpret/translate-body.ts:73-158` (`universalBody`, `rangeRow`, `domainClaim` at 141-145, row 89 the model), `src/interpret/steps.ts:139-170` (`universalRange`, `universalDomain`), the `joinSeries.ua` row of `src/grammar/joins/clauses.ts` (rows 8, 10 and 88 there) or the `word:hookedJoin` row for the new table line (row 92), a test file beside `translate-body` (new `src/interpret/translate-hooked-join.test.ts`, or the universals' test), `src/interpret/solve-fns.test.ts:10` (`TABLE_ROWS` to 92), `src/interpret/translate-helpers.ts:14-24` (`RESERVED`, only if the premise takes a new name), then the generators: `grammar-rows -- --render --write` and its `--confirm` (`hooked-joins.md#hooked-joins-point-back` and whichever sections the row cites), and `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`. Then `engine-diff --diff`, `sweep --diff`, `round-trip --check` and the full `verify`, and the landing.

## Open files

- `src/interpret/translate.ts`: C2's edit at `claim()` (:466-469) is done; C4 may need a call where `joinSeries:ua` is sorted (`frames.universal`, :591) or read in `body()`.
- `src/interpret/translate-helpers.ts`: `aim` joined `RESERVED` (:21); C4 adds a name there only if its premise takes one.
- `src/interpret/solve-fns.test.ts`: `TABLE_ROWS = 91` (:10); C4 raises it to 92 and the test title with it.
- `src/grammar/fixtures/expand-rows.jsonl`: regenerated after each row edit, never by hand.

## Facts

- The point-back reading at preflight: `frame binder joinSeries:ua "zerxual" hosted list zerxual() {bound word:hookedJoin zerxual of pronoun zerxual -> bluzahal}`, the claim's `/z/` that list, and `link anaphor anaphor:landmark "zerxual"`. A written landmark's bound is `{bound word:hookedJoin zexual bluzahal of bluzahal}`. Mark the landmark pronoun used as a restrictor's is (`tr.resume(restrictor.hosted, ctx)`, `translate-body.ts:221`).
- The hook's relation in a claim is written as a detail, `w(dt("hookJob:extraNoun","el",uzaha,w))` (`zalazun vehohel el bluzahal.`: `holds(ehohe(z(alazu),w(dt("hookJob:extraNoun","el",uzaha,w))))`); no row states that a member *is* at a landmark, so the set's premise is a new shape (decision 3 below).
- Row 61 (C2): `AbilityWrap` has `activity?: string`, the quoted id of the reading whose `unnamed(Id)` a resumed `oda` word names; the reader's `resumedAbility(word, here)` (`read-resumed-frame.ts`) adds the `-r` word's `anaphor:content` link; an antecedent that named its activity leaves `noRow overlay:ability:h`.
- Rows 90 and 91 (C3) run in `soResult` (`translate-result.ts`) beside row 79, by `SIDE_HINGES` (key and gloss: `so-result`, `so-that`, `whereas`); `frames.result` holds all three. `aim` is in `RESERVED`.
- The translation table runs to row 91; the next free number is 92.
- `sweep --diff` after C3: `noRow overlay:clause_hinge:h` 4 → 0, `noRow overlay:clause_hinge:th` 58 → 41, kept 5786 → 5807; `self asserted:unknown overlay:clause_hinge:th` 3 → 14 are all `zuwen …` texts, a self-answer first-person gap also seen with plain `zuwen vowurol.`, logged in `docs/backlog/follow-ups.md`.
- Agent decisions ledger: `solver-taught-rows-1` (row 90's `aim` marker). C4's decision 3 takes `solver-taught-rows-2`, in its own commit `solver-taught-rows: decide <topic> (agent, medium)`.
- Approach check: not called for (four different recipes, not one recipe three times): kept.

## Decisions settled

1. **`thovam` *so that*** (review later: it adds the predicate `aim`; medium): `holds(Out)` and the marker `holds(aim(Out, Res))`, the result clause `Res` not claimed, the aim the speaker's (`dependents.md#so-that`); not `want(Res)`, which would lose which act the aim is for and read as the want word's. Ledger line `solver-taught-rows-1`, commit *solver-taught-rows: decide the so-that aim marker (agent, medium)*.
2. **`hezem` *whereas*** (autonomous, **Following the grammar**; medium): both facts claimed, `holds(Out)` and `holds(Cond)`, with no marker, since the page says it "expects nothing either way" and no row reads a contrast. Row 91.
3. **The point-back join's set** (review later: a new premise shape for a universal; medium): the closed universal over the members in the hook's relation to the landmark the `anaphor:landmark` link binds, written as row 89 writes its domain, the premise naming the landmark; a written landmark takes the same row, since only where the landmark comes from differs (`hooked-joins.md#hooked-joins-point-back`). Still to build, in C4.
4. **A resumed ability word** (autonomous, settled by the story's *Settled by the pages* 2): it reuses its antecedent's `unnamed(Id)` when the antecedent named no activity, through a resume of a resume too; the ability vowel is part of the stem (`hodaxar` after `hodaxol` resumes nothing).

## Decisions for the user

none.
