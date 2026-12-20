**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (`npm run engine-diff -- --diff` changes only this story's rows): C1 to C4 together; open.
- D2 (`npm run round-trip -- --check`): every cluster; open.
- D3 (`npm test`): every cluster; open.
- D4 (`npm run verify -- --changed`): every cluster; open.

- C1 (speech-act probes, story steps 5 and 6): landable.
- C2 (resumed ability word, step 2): landable.
- C3 (the hinges `thovam` and `hezem`, step 3): landable.
- C4 (the point-back hooked join, step 4): landable.

Every cluster also takes step 7 (its grammar row's table line and `reads.classKey` where new) and its share of the end-of-phase `npm run sweep -- --diff` and `engine-diff --diff`. The four clusters each touch a different region of `src/interpret/translate.ts`; one owner takes them in order.

## Done items that hold

none yet.

## Closed files

none yet.

## Clusters left

1. **C1, speech-act probes** (D2, D3, D4). `src/interpret/translate-speech-acts.test.ts`: pin `zazozon balazun varn zalazun vehohel.` as `holds(varn(z(azozo),d(cl(…)),b(alazu)))`, and `varn zalazun vehohel.` as `holds(varn(d(cl(…))))` with no subject term, with `? zalazun vehohel.` after it *unknown*.
2. **C2, resumed ability word** (D2, D3, D4). The parser already binds `hodaxor` to `hodaxol` (`resolve.anaphors`, kind `content`); the interpreter gives the ability frame no link. Files: the interpreter's frame read for `overlay:ability:h` (`src/interpret/read.ts` or `read-terms.ts`), `src/interpret/translate-ability.ts:81-107` (`abilityOf`, `unnamedAct`), its caller `src/interpret/translate.ts:466-468`, `src/interpret/translate-ability.test.ts`, row 61 in `src/grammar/intention/ability.ts`. The ability vowel is part of the stem: `hodaxar` after `hodaxol` binds nothing.
3. **C3, the hinges** (D2, D3, D4). `src/interpret/translate-helpers.ts:14-24` (`RESERVED`), `:352` (`HINGE_KEYS`), `src/interpret/translate.ts:560-600` (frame sort), `src/interpret/translate-result.ts` (row 79, the model: `hahom` on `overlay:clause_hinge:h` gloss `so-result`), `src/interpret/translate-although.ts` (row 59, the marker model), `src/grammar/dependents/hinges.ts:93-125` (`thovam` and `overlay.ezem.h` rows), `src/interpret/solve-fns.ts`, `src/interpret/translate-result.test.ts`.
4. **C4, the point-back join** (D1, D2, D3, D4). `src/interpret/translate-body.ts:73-158` (`universalBody`, `rangeRow`, row 89's `domainClaim` the model), `src/interpret/translate.ts` (where `joinSeries:ua` is dispatched), the `joinSeries.ua` row in `src/grammar/joins/clauses.ts`, a test beside `translate-body`'s. A written landmark (`zexual bluzahal vezuvel.`) is also `noRow joinSeries:ua` today.

## Open files

none.

## Facts

- Probes at preflight (`node scripts/reading.mjs probe`): `varn zalazun vehohel.` then `? zalazun vehohel.` is *unknown*; the speech-act verb with a role leaves nothing; `zazozon hodaxol. zalazun hodaxor.` gives `act(unnamed("t:0.0"),z(azozo))` and `act(unnamed("t:0.1"),z(alazu))`; `thovam` leaves `noRow overlay:clause_hinge:th`, `hezem` `noRow overlay:clause_hinge:h`; the point-back join leaves `t:0.2 noRow joinSeries:ua`, its reading's bound `{bound word:hookedJoin zerxual of pronoun zerxual -> bluzahal}` with link `anaphor:landmark`.
- `RESERVED` already holds `plan`, `want`, `although`, `cause`; it has no `aim`.
- Translation table rows run to 89; the next free number is 90.
- Approach check: not called for (four different recipes, not one recipe three times).

## Decisions settled

1. **`thovam` *so that*** (review later, **New learning**'s solver side: it adds a predicate; medium): `holds(Out)` and the marker `holds(aim(Out, Res))`, the result clause `Res` not claimed, the aim the speaker's (`dependents.md#so-that`); not `want(Res)`, which would lose which act the aim is for and read as the want word's. Its own commit and a ledger line.
2. **`hezem` *whereas*** (autonomous, **Following the grammar**; medium): both facts claimed, `holds(Out)` and `holds(Cond)`, with no marker, since the page says it "expects nothing either way" and no row reads a contrast.
3. **The point-back join's set** (review later: a new premise shape for a universal; medium): the closed universal over the members in the hook's relation to the landmark the `anaphor:landmark` link binds, written as row 89 writes its domain, the premise naming the landmark; a written landmark takes the same row, since only where the landmark comes from differs (`hooked-joins.md#hooked-joins-point-back`).
4. **A resumed ability word** (autonomous, settled by the story's *Settled by the pages* 2): it reuses its antecedent's `unnamed(Id)` when the antecedent named no activity.

## Decisions for the user

none.
