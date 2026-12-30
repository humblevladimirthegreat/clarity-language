# Handoff: rulings-nouns-and-describing-words

**Status:** IN PROGRESS, 2026-12-29, phase 1 done (C1 landed on the branch; C2 and C3 left)
**Landable cut:** C1: the parser lines of D1, D2 and D3 hold through it

## Work map

All quoted ideas held when phase 1 checked them; none is dropped so far.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | every idea built or dropped | C1, C2, C3 | C1's part done |
| D2 | each sentence of the probe table is a test | C1, C2, C3 | C1's rows done (`src/parse/invalid-forms.test.ts`; `blwuzagebexal` is a reject witness of `reserved.roleAbilitySlot`) |
| D3 | no claim pending; `claims`, `claims -- --solver` | C1, C3 | C1's seven parser marks are off |
| D4 | own commit and ledger line of decision 2 | C2 | open |
| D5 | `engine-diff -- --diff` | C3 | C1 alone changes only the respelled side-word sentences |
| D6 | `sweep -- --diff` | C3 | open |
| D7 | `round-trip -- --check` | C3 | open |
| D8 | `npm run build` | C3 | open |
| D9 | `npm test` | C3 | open |
| D10 | `verify -- --changed` | C3 | open |

- C1 (D1, D2, D3): landable. Done: the three parser lines of decision 1, and decision 3.
- C2 (D1, D2, D4): landable. Decision 2, the set-off describing word, with its error, page, `unassigned-reserved.md` line, own commit and ledger line.
- C3 (D1, D2, D3, D5, D6, D7, D8, D9, D10): landable. The four solver lines of decision 1, decision 4 on `joins.md`, then the landing.

## Done items that hold

none whole yet; the state column says which parts do

## Closed files

- `src/parse/enforce-binding.ts`
- `src/parse/slot-match.ts`
- `src/forms/word-shape-fns.ts`
- `src/forms/word.peggy`
- `src/forms/vowel-trade.test.ts`
- `src/grammar/intention/ability.ts`
- `src/grammar/clause/core.ts`
- `src/grammar/clause/modifiers.ts`
- `src/grammar/compounds.ts`
- `src/grammar/roles/core.ts`
- `src/grammar/predication/reach.ts`
- `src/grammar/joins/clauses.ts`
- `docs/grammar/beginner/left-bound-adjectives.md`
- `docs/grammar/beginner/can-and-cant.md`
- `docs/grammar/beginner/clause.md`
- `docs/grammar/intermediate/viewpoint.md`
- `docs/grammar/cheat-sheets/roles.md`

## Clusters left

1. **C2** (D1, D2, D4), about 30k: `src/parse/enforce-structure.ts` (`enforceVerbPredicate`, lines 804-814), `src/parse/enforce-rows.ts` (`beforeHolds` at 577, `runAt` at 609, `placedRow` at 481, `UNIT_POSITIONS` at 79), `src/grammar/predication/core.ts` (row `predicateAfterVerb`, a new row after it), `src/grammar/hooks/in-clause.ts:354` and `src/grammar/relations/as-of.ts:498` (witnesses that break), `docs/grammar/beginner/predication.md:79`, `docs/meta/design-decisions.md:35` (D-33), `src/parse/invalid-forms.test.ts`, `docs/backlog/agent-decisions.tsv`
2. **C3** (D1, D2, D3, D5, D6, D7, D8, D9, D10), about 80k: `src/interpret/translate.ts:384-560`, `src/interpret/translate-marks.ts:284-294`, `src/interpret/translate-closed.ts`, `src/grammar/pronouns/pointers.ts:583-588`, `src/grammar/roles/parts.ts:381`, `src/grammar/plurality.ts:578` and `:614`, `src/grammar/joins/universals.ts:563`, `src/grammar/knowing/moods.ts:240`, `docs/grammar/beginner/joins.md` (`#join-endings`), and `docs/grammar/beginner/pronouns.md`, `docs/grammar/beginner/plurality.md`, `docs/grammar/intermediate/collectives.md`, `docs/grammar/advanced/join-limits.md` only if a sentence there needs a word more

## Open files

- `src/grammar/predication/core.ts`: the row of C2, right after `predicateAfterVerb` (about line 90).
- `src/grammar/pronouns/pointers.ts`: C3 takes two `pending` marks off, at lines 583 and 588.
- `docs/grammar/beginner/predication.md`: C2's sentence in `#property-is-adj`, after line 79.
- `src/parse/invalid-forms.test.ts`: C2's two sentences of the probe table, beside line 226.

## Facts

**For C2.**

- What sets the word off: an `/h/` word (unit kind `adverb`, its word on `/h/`), or a hook of job `resume` (`ar`, `or`), right before a unit of kind `predicate` or `adjectiveCoord`, in a unit list that has a `vp`. What must keep parsing: a stance word between (`zazozon dahobal thugem gerulol vayebel.`, taught in `mood-on-one-adjective.md`; also a unit of kind `adverb`, its word on `/th/`), a span hook between two numbers (`zodozel gragel oel grazal vowurol.`), the other hooks between two describing words (`zodozel gelazem al gonumul vowurol.`), and a clause with no verb (`zazozon huzugom guzemel.`).
- `predicateAfterVerb` runs first on a word right after the verb (`zalazun vudurul or gadamul.`). It is a partner row at `afterVerb` whose partner lets a stand-in through: `slot: { unit: ["np"], endings: ["standInLocked", "standInOpen", "standInNamed", "standInBack"] }`, since `stand-in-roles.md#sentence-as-subject` puts the describing word before its stand-in. A new row needs the same exception (`zazozon vowurol huzugom gamahum barl …`).
- `unitMatches(slot, unit, tables)` in `src/parse/slot-match.ts` reads a slot's word fields on the unit's own word or on the head of one noun phrase. `Placed` hands over the word before (`before?: LexWord`) and no unit before; `beforeHolds` reads it with no job, so a hook of job `resume` before the word needs the site to hand its job or unit over.
- Witnesses that the refusal breaks, with a sentence that still parses: `zalazun henam bl_#22,7 wenam b_#23,7 gamahum vudurul.` (row `asOfPerHost`) becomes `zalazun wenam b_#23,7 gamahum henam bl_#22,7 vudurul.`; `zazozon ul aer grazal vayebel.` (row `stackedPointBackBeforeVerb`) becomes `zazozon ul aer vayebel.`
- No other doc example or row witness sets a describing word off, on either side of the verb. `tmp/scratch/scan-units.ts` in the run worktree lists them again.
- A new rejection id takes `npm run grammar-sets -- --write`, the golden (`UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`), `unassigned-rows -- --write`, `grammar-rows -- --render --write` and `page-readers -- --write`, in that order. The scoped check does not name a stale read-by block; the full one does.

**For C3**, from `reading.mjs probe --program`:

- *A new one:* `Tr.term` (`translate.ts`) takes a pronoun through `throughAntecedent(term)` whatever its ending, so `dwudel` (`term.values.ending === ENDING.concrete`) is `nm("t:0.0",d)`, the first dog itself. It needs a referent of its own with the noun's `isa` and none of its details. The claim at `src/grammar/roles/parts.ts:381` has the same cause and comes true with it, so its mark comes off too.
- *`zawanx` after a call:* encoded as `z(azozo)` with `mark(Id, with(z,azozo))`, the mark `zazozonx` gets, from `translate-marks.ts:289`. The address set takes no such mark.
- *A pile:* `zavonalx garolemx.` gives `isa(nm("t:0.0",z),arole_m)`, so the pile counts as a box. A collective SHARED `/ɡ/` word already has an encoding of its own, `isa(ls(Id,z),K)`, at `translate.ts:1199-1213`.
- *`valx`:* gives `neg(elseact(z(azozo),joint))` and `neg(elseact(z(alazu),joint))` from `translate-closed.ts` (`ELSE_ACT`, `namesElse`); the rule that matches `elseact` to an act reads no `joint`.
- *Decision 4:* the solver stays. `joins.md#join-endings` excepts describing words from its first sentence on closed `-l`, and the claim at `src/grammar/knowing/moods.ts:240` then says what the page says (`answer: "unknown"`, or the adjective series left out).
- Each changed claim goes to a fresh reader (`grammar-rows -- --claims --brief DIR`, an `Explore` call with a `model` and `effort: low`), then `--confirm-claims`.

## Decisions settled

The story's four, by its picks. Further:

1. **Side words after the verb** (autonomous, Stated by an owner): settled by `clause.md#role-letters`, a `/ɡ/` word describes the noun before it. `viewpoint.md` and its cheat sheet wrote `zebezel vehohel gabuhol blodozel.` against it and against their own `hoduhol bledavol`; the act's side word is on `/h/` now.
2. **Which error a `/ɡ/` word between the verb and a noun gets** (autonomous, Following the design): `predicateAfterVerb`, whose message also names `gl-`, so one rule covers every such word. The two claims that expected `predicateBeforeNoun` name it now.
3. **A stand-in keeps its describing word before it, after the verb too** (autonomous, Stated by an owner): `stand-in-roles.md#sentence-as-subject` says so of any stand-in, and the claims there try it after a verb.
4. **Decision 2 covers both sides of the verb** (review later, with decision 2; to be written into its ledger line): its pick says that a learner has one rule on both sides, `zazozon vayebel dodozel huzugom gelazem.` is read today as said of Azozon, and no page uses such a sentence.
