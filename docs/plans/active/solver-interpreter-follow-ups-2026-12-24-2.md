# Solver and interpreter follow-ups, second story (handoff)

**Status:** IN PROGRESS, 2026-12-24, phase 2 done
**Landable cut:** C4: D3 holds through it, with the fixes and tests of items 1, 2, 3, 5, 6, 7 and 10 and the wrong *yes* of item 4.

## Work map

Every quoted item was checked on 2026-12-24 with one probe batch and holds. Items are numbered in the story's order: 1 to 5 in Part 1, 6 to 10 in Part 2.

- D1 (Part 1 items fixed or dropped): items 1, 2, 3 and 5 done; item 4 done but for the condition of a hinge, in C8.
- D2 (Part 1 tests): items 1, 2, 3 and 5 done; item 4 done but for C8's.
- D3 (`npm run sweep -- --diff` loses no right answer): holds after C4; run it again after C8.
- D4 (Part 2 items fixed or dropped): items 6, 7, 10 done in C5, C6; items 8, 9 open in C7.
- D5 (Part 2 tests): items 6, 7, 10 done; the rest open in C7.
- D6 (`npm run engine-diff -- --diff` changes only what an item names): 0 differences after C4; run it again after C7.
- D7 (`npm run round-trip -- --check` and `npm test`): after C7; open. The full `verify` passed after C4.
- D8 (`npm run verify -- --changed`): each cluster; passed for C1, C3 and C4.

Clusters:

- C5 (D4, D5): landable. Done: items 6 and 10.
- C6 (D4, D5): landable. Done: item 7.
- C2 (D1, D2): landable. Done: item 3.
- C1 (D1, D2): landable. Done: items 1 and 2.
- C3 (D1, D2): landable. Done: item 4's wrong *yes*, a pair read as its two members everywhere.
- C4 (D1, D2, D3): landable. Done: item 5.
- C8 (D1, D2): landable. The rest of item 4: an *and* list, a pair among them, in a hinge's condition.
- C7 (D4, D5, D6, D7, D8): landable. Items 8 and 9, with the page and the row.

## Done items that hold

- D3: phase 2, `npm run sweep -- --diff` after C4: one dropped `hookJob:genitive` is read now, nothing lost.

## Closed files

- `src/interpret/standing.ts`
- `src/interpret/standing.test.ts`
- `src/interpret/match.ts`
- `src/interpret/log.ts`
- `src/interpret/reply.ts`
- `src/interpret/evaluate.ts`
- `src/interpret/cli.ts`
- `src/interpret/probe.ts`
- `src/interpret/self-answer.ts`
- `src/interpret/solve.ts`
- `src/interpret/solve-fill.test.ts`
- `src/interpret/run.test.ts`
- `src/interpret/translate-next-sentence.ts`
- `src/interpret/translate-next-sentence.test.ts`
- `src/interpret/steps.ts`
- `src/interpret/translate-links.ts`
- `src/interpret/translate.ts`
- `src/interpret/translate-clauses.test.ts`
- `src/interpret/translate-speech-acts.test.ts`
- `src/interpret/solve-details.test.ts`
- `src/interpret/types.ts`
- `src/interpret/read-terms.ts`
- `data/packs/core/possession.gloss`
- `data/packs/hashes.json`
- `src/knowledge/core-pack.test.ts`
- `docs/meta/knowledge-store.md`

## Clusters left

1. C8 (D1, D2): `src/interpret/translate-conditions.ts:245-560`, `src/interpret/translate-hinge-members.ts`, `src/interpret/translate-universals.test.ts:225-315`, `src/grammar/causation/core.ts:30-90` (the prose of rows 5 to 7 and 22), `docs/meta/solver.md:117`. About 43k by `outline --cluster`.
   - Now: `zual godozel zwal dual gogozel dwol vayebel thohem blarl zwaor vowurol.` is left whole (`noRow overlay:clause_hinge:stance`), since `memberWords` takes a word in the condition's own roles alone and the pair is a list there. With no set, `zahelan vehohel thohem blarl zazozon zalazun zam vowurol.` is left `dropped joinSeries:and`, and stays *unknown* after both walk. So the gap is any *and* list in a condition, not the pair.
   - Do not just let `memberWords` take a list's member: the condition's text would be `owuro(z(ls(Id,z)))`, one constant whatever the members are, so every pair of the two sets would share one condition.
   - A shape that fits: the condition is each member's claim, all of them held. Either a slot per member (*if*: the body has each member's truth pair; back: one rule per member's falsity), or a term over the members' claims with rules that give it when each holds and deny it when one is denied, so rows 5 to 7 stay as they are.
   - Over two sets, `namedPairs` wants one claim that names both members, or a side that names one set alone. With a condition per member, a pair comes from two claims, one for each member.
   - Tests: the pair's sentence asked back is *yes*; with `zazozon godozel. zalazun gogozel.` before it and both walking, `yel zazozon dalazun vayebel.` is *yes*, and with Azozon alone walking *unknown*; the named list above, the same way. The test "leaves a pair of tags, …" (`translate-universals.test.ts`) pins today's `noRow`. Then `npm run sweep -- --diff`.
2. C7 (D4, D5, D6, D7, D8): `src/interpret/read-clauses.ts` (`isThenNot`, `denyThenNot`), `src/interpret/read.ts:1086-1088`, `src/interpret/normalize.ts:225-249` (`sequenceLinker`), `src/interpret/equal.test.ts:243-253`, `src/interpret/normalize.test.ts:67-80`, `src/realize/lists.ts:125-141` (`linkerDenial`), `src/grammar/speech/turns.ts:600-665` (row `sentence.bodyClause.Linker`), `docs/grammar/intermediate/sentence-linkers.md:89-92,335-375`, `docs/grammar/beginner/joins.md:944-1030`, `docs/meta/interpreter.md`, `docs/meta/design-decisions.md`.
   - Item 8: in a command, `sequenceLinker` leaves the reading as it is, and `yol … . xan vowurol vul.` has an `order` entry (`edge:force` over `joinSeries:not`) that the `xun` reading lacks, a `vul` list with no `from: "linker"`, and another link gloss. Bring the `xun` command to the `xan … vul` one there. Then see what a verbless clause (`zahelan vowurol. xun zalazun gwuzarul.`) is told from.
   - Item 9: carry out the decision below, and read `xum` with it. Then `npm run engine-diff -- --diff` and `npm run round-trip -- --check`.

## Open files

- `src/interpret/translate-conditions.ts`: `memberWords` and the hinge's parts, for C8. This phase took the pair's own branch out of `setsOf`, since a pair is a list by then.
- `src/interpret/translate-universals.test.ts`: C8's tests. This phase added the describe *a pair of tags is its two*.
- `src/interpret/normalize.ts`: `sequenceLinker`, for C7. This phase added `tagPair` and `pairLinks`.
- `src/interpret/equal.test.ts`: the `xun` command rows, for C7. This phase added two rows on `zwaor`.
- `docs/meta/interpreter.md`: the `xul` reading and the `xun` command, for C7. This phase added *A tag pair as the list of its two* to the normal pass's list.

## Facts

- Forecast: two phases, as the story's `size` says; a third is needed for C8 and C7. C1 turned up a wrong *yes* of its own, and item 4's second half is a gap wider than the item says.
- A pair of tags on `-r` or `-n` is, in the normal form, an *and* list (`series` and, `ending` abstract, no `join` word) of two pronouns, each with the pair's word, its own `values.tag` and `antecedent`; its one `anaphor:tag` link is two. The reader keeps both terms on the pronoun as `antecedents`. `dwaom`, a pair's part in an event, is no list.
- A recall in a probe is `zwar` / `zwor`; `zwal` / `zwol` assigns the tag anew.
- `namedAdjectives` (`translate.ts`) writes a genitive as `detail(Name, D)`. In a claim with no verb and no predicate (`zahelan godozel om blazozon.`) the adjective is what is said, so a question asks it; before, the question's own witness answered it *yes* on any log.
- A first mention in an item of an *or* list, a denial or a said sentence is written as its kind, with no `nm(..)` and no `isa` fact. A clause there with a link (a resume) still has no row.
- `carry.holds-load` and `find.knows-found` sit beside `carry.holds` and `find.knows`, as `given.holds-gift` beside `given.holds`: the solver takes pairs only from things the log puts in a kind.
- `wholeQuestion(readings)` (`translate-next-sentence.ts`) gives the question to ask the solver, its stand-ins filled. `reading.mjs solve` and `probe` and the self-answer check take it; the matcher's callers (`ask`) and the truth check still take `readQuestion(...)[0]`.
- `zogozer` is the cat and `zodozer` the dog. A probe of a pronoun with the wrong stem reads as a new referent, with no error.
- The start save of `engine-diff` is made: `tmp/state/engine-diff.json`.

## Decisions settled

- **What a sentence that starts with `xul` or `xum` claims** (item 9; review later, *Meanings*): no page says, and the reader drops the denial, so the solver answers a wrong *yes*. Options: it denies its own clause, as `xun` and `vul` do, and leaves the sentence before as it was said (*nor does Azozon sing*); or it can't start a sentence, as an `e` join can't (D-90). Taken: it denies its own clause (medium). `u` denies what is listed (`joins.md#negation-u`), a join that starts a sentence takes the whole next sentence (`joins.md#clause-joins`), and D-90's reason is no bar, since the sentence before stays asserted. Not landed yet: C7 lands it with its own commit and ledger line.
- **A binder an earlier clause passes on** (item 6; autonomous, *Following the grammar*): judged by whether a word of the later clause points at its list, not by its values alone, since *no dog walks, and Alazun sits* says that Alazun sits (`joins.md#clause-joins`: each clause is a claim of its own).
- **A person the log has no name for** (item 7; autonomous, *Code shape*): the solver's fill reply gives no line then, as `answerLeaf` gives none in the loop; the verdict and the filler lines still print.
- **How a pair of tags is read** (item 4; autonomous, *Following the grammar*): in the normal form, as the list the page says it is (`tag-pronouns.md#tag-pairs`), so the solver, the matcher and equal readings all take it, and not where the solver writes a term.
- **The two new pack rules stand beside the old ones** (item 5; autonomous, *Code shape*): replacing them would lose *it holds something* for a thing that the log puts in no kind.

## Decisions for the user

None.
