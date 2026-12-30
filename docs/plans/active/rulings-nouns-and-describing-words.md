# Handoff: rulings-nouns-and-describing-words

**Status:** IN PROGRESS, 2026-12-30, phase 2 done (C1, C2, C3 and C4 landed on the branch; C5 left)
**Landable cut:** C4: D4 holds through it, with the parts of D1, D2 and D3 that C1, C2, C3 and C4 name

## Work map

All quoted ideas held when phase 1 checked them; none is dropped so far.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every idea built or dropped | C1, C2, C3, C4, C5 | three solver lines of decision 1 left (`zawanx`, `garolemx`, `valx`) |
| D2 | each sentence of the probe table is a test | C1, C2, C3, C4, C5 | left: the rows of `yazozon. zawanx vehohel.`, `zavonalx garolemx.` and `zazozon zalazun zal valx.` |
| D3 | no claim pending; `claims`, `claims -- --solver` | C1, C3, C4, C5 | left: three `pending` marks, and both commands whole |
| D4 | own commit and ledger line of decision 2 | C2 | holds |
| D5 | `engine-diff -- --diff` | C5 | open |
| D6 | `sweep -- --diff` | C5 | open |
| D7 | `round-trip -- --check` | C5 | passed after C4; again at the landing |
| D8 | `npm run build` | C5 | open |
| D9 | `npm test` | C5 | open |
| D10 | `verify -- --changed` | C5 | passed for C2; the landing's full `verify` meets it |

- C1 (D1, D2, D3): landable. Done: the three parser lines of decision 1, and decision 3.
- C2 (D1, D2, D4): landable. Done: decision 2, the set-off describing word.
- C3 (D1, D2, D3): landable. Done: decision 4 on `joins.md`.
- C4 (D1, D2, D3): landable. Done: `dwudel` after *a red dog* is a new dog.
- C5 (D1, D2, D3, D5, D6, D7, D8, D9, D10): landable. The three solver lines left, then the landing.

## Done items that hold

- D4: commit `3e64d5bce` (its subject is in the ledger), line `rulings-nouns-and-describing-words-1`

## Closed files

- `src/parse/enforce-binding.ts`
- `src/parse/slot-match.ts`
- `src/parse/enforce-structure.ts`
- `src/parse/enforce-rows.ts`
- `src/parse/enforce.ts`
- `src/parse/invalid-forms.test.ts`
- `src/forms/word-shape-fns.ts`
- `src/forms/word.peggy`
- `src/forms/vowel-trade.test.ts`
- `src/realize/placement.ts`
- `src/realize/placement.test.ts`
- `src/realize/body-order.ts`
- `src/interpret/read-terms.ts`
- `src/grammar/types.ts`
- `src/grammar/summary-templates.ts`
- `src/grammar/predication/core.ts`
- `src/grammar/predication/reach.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/relations/as-of.ts`
- `src/grammar/pronouns/pointers.ts`
- `src/grammar/roles/parts.ts`
- `src/grammar/roles/core.ts`
- `src/grammar/knowing/moods.ts`
- `src/grammar/topic.ts`
- `src/grammar/intention/ability.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/clause/modifiers.ts`
- `src/grammar/compounds.ts`
- `src/grammar/joins/clauses.ts`
- `docs/grammar/beginner/left-bound-adjectives.md`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/beginner/clause.md`
- `docs/grammar/beginner/predication.md`
- `docs/grammar/beginner/joins.md`
- `docs/grammar/intermediate/in-clause-hooks.md`
- `docs/grammar/intermediate/viewpoint.md`
- `docs/grammar/cheat-sheets/roles.md`

## Clusters left

1. **C5** (D1, D2, D3, D5, D6, D7, D8, D9, D10), about 40k and the landing's checks: `src/interpret/translate-marks.ts:270-300`, `src/interpret/translate.ts:1190-1215`, `src/interpret/translate-closed.ts`, `src/grammar/plurality.ts:578` and `:614`, `src/grammar/joins/universals.ts:563`, `src/interpret/translate-groups.test.ts`, and `docs/grammar/beginner/plurality.md`, `docs/grammar/intermediate/collectives.md`, `docs/grammar/advanced/join-limits.md` only if a sentence there needs a word more

## Open files

- `src/interpret/translate-groups.test.ts`: the three probe rows left, one `describe` each at its end, with `check(said, { question: answer })`.

## Facts

- *`zawanx` after a call:* encoded as `z(azozo)` with `mark(Id, with(z,azozo))`, the mark `zazozonx` gets, from the `people` list of `translate-marks.ts` (about line 288, `anchorOf(t)`). The address set takes no such mark.
- *A pile:* `zavonalx garolemx.` gives `isa(nm("t:0.0",z),arole_m)`, so the pile counts as a box. A collective SHARED `/ɡ/` word already has an encoding of its own, `isa(ls(Id,z),K)`, at `translate.ts:1199-1213`.
- *`valx`:* gives `neg(elseact(z(azozo),joint))` and `neg(elseact(z(alazu),joint))` from `translate-closed.ts` (`ELSE_ACT` at line 20, `namesElse` at 36, used at 132); the rule that matches `elseact` to an act reads no `joint`.
- *The three claims:* each has a `pending: "…"` field to take off, and `npm run claims -- --solver --only plurality.md#person-role-x collectives.md#adjectives-g join-limits.md#allowed-joins-by-pos` tries them in seconds. A claim whose `pending` goes needs a fresh reader (`grammar-rows -- --claims --brief DIR PAGE#ID…`, an `Explore` call with a `model` and `effort: low`), then `--confirm-claims`.
- *A new one:* `newOne(bound, word)` in `src/interpret/read-terms.ts` gives a pointer on `-l` an antecedent of its own, so every reader of `throughAntecedent` sees a new thing. After a plural noun it still answers as the plural does (`zazozon dogozelx vayebel. zalazun dwudel vayebel.` gives *yes* to `zalazun dogozelx vayebel.`), as before the change.
- *The set-off rule* runs at the position `afterFreeWord` (`enforceVerbPredicate`), in dependent sentences and joined clauses too, and so does `predicateAfterVerb` now.
- *The landing's checks:* the start record of `engine-diff` is saved for the fork from `main`. The kinds of sentence that may differ: the refusals of decisions 1 and 2, the respelled side words, the new-one pointers, and the three lines of C5. `tmp/scratch/regen.sh` in the run worktree runs the generators in order.

## Decisions settled

The story's four, by its picks. Further:

1. **Side words after the verb** (autonomous, Stated by an owner): settled by `clause.md#role-letters`, a `/ɡ/` word describes the noun before it. `viewpoint.md` and its cheat sheet wrote the act's side word on `/ɡ/`; it is on `/h/` now.
2. **Which error a `/ɡ/` word between the verb and a noun gets** (autonomous, Following the design): `predicateAfterVerb`, whose message also names `gl-`.
3. **A stand-in keeps its describing word before it, after the verb and after an `/h/` word too** (autonomous, Stated by an owner): `stand-in-roles.md#sentence-as-subject`.
4. **Decision 2 covers both sides of the verb** (review later): in the ledger line of decision 2.
5. **The after-verb rule holds in a dependent sentence and a joined clause** (autonomous, Following the design): `predication.md#property-is-adj` makes no exception for them, and the parser read only the main clause.
6. **The general claim's sentence keeps no claim on closed adjective lists** (autonomous, Pages and tools in line): `joins.md` owns the exception, and its claims try it.
