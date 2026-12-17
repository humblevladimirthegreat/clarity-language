# gap-classes-clause-composition: handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 (preflight written; no cluster done yet).

Story `gap-classes-clause-composition.md`, design `engine-gap-classes.md#clause-composition`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | The translator writes a join, a denial or a sequence of clauses as a term over its members' terms; row 64's `cl(T)` holds the sentence's own term, polarity included | C1, C2 | open |
| D2 | `zuwen varn zalazun thul vehohel.` keeps the verb's term and its sentence, with no `unused joinSeries:u:standalone` | C2 | open |
| D3 | The three nested joins are no longer `noRow clauseJoin`, and each answers its own question | C1, C3 | open |
| D4 | Rows 4, 50, 62 and 64 of the translation table describe the recursive term | C4 | open |
| D5 | `npm run sweep -- --diff` shows no key's left, unused or self-answer count rising | C5 | open |
| D6 | `npm run engine-diff -- --diff` shows only the solver changes these items name | C5 | open |
| D7 | `npm run verify -- --changed` passes | C5 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, clause lists (rows 50 and 62).** Every member of a clause list has a term: a clause its claim, a denied clause `neg(T)`, a nested list of any job the term `grp(Key, K)` with its defining rules. Settles D1 (lists) and the `noRow` half of D3. About 30k by `outline --cluster`.
   - `src/interpret/translate-links.ts:244-515` (`clauseJob`, `clauseNode`, `writeClauses`, `groupItem`, `groupSteps`, `thenSteps`, `ends`)
   - `src/interpret/translate-helpers.ts:140-165` (`held`, `denied`: a signed item)
   - `src/interpret/translate-conditions.ts:420-491` (`orBounds`, `pool`)
   - `src/interpret/translate.ts:130-140`, `src/interpret/translate.ts:1335-1355` (`groups`, `fitLines`)
   - `src/interpret/translate-clauses.test.ts`, `src/interpret/translate-acts.test.ts:60-72`, `src/interpret/accounting.test.ts:30-60`
2. **C2, a content clause's own term (rows 64 and 74).** `cl(..)` holds the sentence's term: `neg(T)` for a denied sentence, the list's `grp` term for a joined one, and a standalone stance join on the sentence is used and noted. Settles D1 (row 64) and D2. About 15k.
   - `src/interpret/translate.ts:225-300` (`term()`, the `pronoun` and `clause` cases), `src/interpret/translate.ts:486-600` (`unrowed`, `readingFrames`, `reading`)
   - `src/interpret/translate-speech-acts.ts`, `src/interpret/translate-speech-acts.test.ts`
   - `src/interpret/match.ts:330-400` (the `clause` case: a nested sentence's polarity)
3. **C3, each composed clause answers its own question.** Settles the rest of D3. About 10k.
   - `src/interpret/solve-questions.ts:280-425` (`ruleHits` and the goal's group rules)
   - `src/interpret/solve.test.ts`, `src/interpret/solve-say.test.ts` (new cases only)
4. **C4, the rows' table text.** Settles D4. Slices only, about 10k.
   - `src/grammar/joins/clauses.ts` (rows 50 and 62), `src/grammar/joins/lists.ts` (row 4), `src/grammar/dependents/stand-in-vowels.ts` (rows 64 and 74)
   - `docs/meta/solver.md` (only where its prose names what the rows no longer leave)
5. **C5, the story's checks.** `npm run sweep -- --diff`, `npm run engine-diff -- --diff`, the full `verify`. Settles D5, D6 and D7.

## Open files

None yet.

## Facts

- The start baseline ran with `--harness` on 2026-12-17 (head `81ea9fd88`), so the sweep counts and the engine-diff record are saved.
- At the start: `zuwen varn zalazun thul vehohel.` is left `unused joinSeries:u:standalone`; the three nested joins of D3 are left `noRow clauseJoin`.
- A real denial in a content clause is lost today: `zazozon varn zalazun vehohel vul.` is written `varn(z(azozo),d(cl(act(ls("t:0.0/d",v),z(alazu)))))`, and `? zazozon varn zalazun vehohel.` after it answers *yes*. A joined content clause is written `cl(be)` (`zazozon varn zalazun vehohel xal zahelan veruvol.`).
- No golden `.lp` under `src/interpret/fixtures/` holds a content clause with a list verb or `cl(be)`, and one holds a `grp(` term.
- `fits` facts come from `match()` over claims (`Translator.fitLines`): a slot `i(Key, K)` against each pooled positive term both ways; a group's slot fits only its own `grp` term (`Translator.groups`).
- An item held is `fits(Slot, P), holds(P)` (`held`), and denied `fits(N, Slot), holds(neg(N))` (`denied`), both in `src/interpret/translate-helpers.ts`.

## Decisions settled

- **A nested list's term is `grp(Key, K)`, for every job** (autonomous, *following the grammar*): `engine-gap-classes.md#clause-composition` says nesting adds no predicate, and row 62 already names an *and* group so. A predicate the nesting turns out to need is a review-later row, as the epic says.
- **A standalone `thul` on a speech-act verb's sentence is no denial** (autonomous, *stated by an owner*): [standalone stance joins](../../grammar/intermediate/verb-and-stance-joins.md#standalone-stance-joins) says a standalone stance join leaves the claim untouched, and R1-9 uses and notes it on a top-level reading. The content clause does the same, so `cl(T)` keeps `T`. The denial row 64 must keep is the one on the verb (`vul`), written `cl(neg(T))`.
- **A `then` step to or from a denied member is not written** (autonomous, *following the grammar*): row 50 already writes no `then` for `xun`, whose later clause did not happen.
