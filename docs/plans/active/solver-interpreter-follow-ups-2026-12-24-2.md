# Solver and interpreter follow-ups, second story (handoff)

**Status:** IN PROGRESS, 2026-12-24, phase 1 done
**Landable cut:** C2: the fixes of items 3, 6, 7 and 10 with their tests hold through it; no Done item holds whole, since each names every item of its part.

## Work map

Every quoted item was checked on 2026-12-24 with one probe batch and holds. Items are numbered in the story's order: 1 to 5 in Part 1, 6 to 10 in Part 2.

- D1 (Part 1 items fixed or dropped): item 3 done in C2; items 1, 2, 4, 5 open in C1, C3, C4.
- D2 (Part 1 tests): item 3 done in C2; the rest open in C1, C3, C4.
- D3 (`npm run sweep -- --diff` loses no right answer): after C4; open.
- D4 (Part 2 items fixed or dropped): items 6, 7, 10 done in C5, C6; items 8, 9 open in C7.
- D5 (Part 2 tests): items 6, 7, 10 done; the rest open in C7.
- D6 (`npm run engine-diff -- --diff` changes only what an item names): after C7; open.
- D7 (`npm run round-trip -- --check` and `npm test`): after C7; open.
- D8 (`npm run verify -- --changed`): each cluster; open.

Clusters:

- C5 (D4, D5): landable. Done: items 6 and 10.
- C6 (D4, D5): landable. Done: item 7.
- C2 (D1, D2): landable. Done: item 3.
- C1 (D1, D2): landable. Items 1 and 2.
- C3 (D1, D2): landable. Item 4.
- C4 (D1, D2, D3): landable. Item 5, after C3.
- C7 (D4, D5, D6, D7, D8): landable. Items 8 and 9, with the page and the row.

## Done items that hold

None whole yet.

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

## Clusters left

1. C1 (D1, D2): `src/interpret/translate-links.ts:325-345,468-520`, `src/interpret/translate.ts:405-465`, `src/interpret/translate-clauses.test.ts`, `src/interpret/standing.test.ts:295` (a comment that says the solver has no row for a first mention there).
   - Item 1: `clauseNode` returns undefined at its last check when `strict` and a frame is `slot:newMember`. In a denial, `writeClauses` writes a plain clause through `tr.body` with `deny`, as `zodozel vodozel vul.` is written, so a plain clause there may only need the check dropped (its frames' hosts are already put in `tr.newMembers` by `clauseList`). In an *or* list `itemOf` writes the claim with `asserted: false`, so no `nm(..)` constant and no `isa` fact is written: probe what the item's slot then fits, and whether a later `zodozer` resumes it. *A dog sleeps or Azozon sings* does not say that there is a dog, so write no `isa` witness outside the item.
   - Item 2: `namedAdjectives` skips every detail but a plain adjective. Write a genitive (`key` `hookJob:genitive`, `hosted` the owner) as `firstMention` writes a detail: `this.witness(ctx, detail(Name, this.detail(d, ctx)), "detail")`, under `ctx.asserted === true` alone. The set's side already joins `detail(X, D)` (`src/interpret/translate-body.ts:100-160`).
   - Sentences: `zodozel vodozel xul zazozon vozuyel.`, asked back, and `yel zazozon vozuyel.` after `zahelan vowurol vul. zodozel vodozel xul zazozon vozuyel.`; `zahelan godozel om blazozon. zual godozel om blazozon vowurol.` then `yel zahelan vowurol.` is *yes*.
2. C3 (D1, D2): `src/interpret/steps.ts` (`throughAntecedent`), `src/interpret/translate.ts` (`term`, `resume`), `src/interpret/translate-conditions.ts:480-600` (`memberWords`, and line 532, which reads `bind.antecedents`), `src/interpret/translate-universals.test.ts`.
   - Item 4: `zwaor`'s `bind.antecedents` holds both words, and `antecedent` the first alone. Read a pair on `-r` as an *and* list of its two members where the translator writes a term. `isPair` in the reading view (`src/interpret/equal.ts`) already tells a pair.
   - Sentences: after `zodozel zwal guzemel. zogozel zwol vehohel.` the question `yel zwaor guzemel.` must not be *yes*; after `zwaor guzemel.` both `yel zwal guzemel.` and `yel zwol guzemel.` are *yes*; `zual godozel zwal dual gogozel dwol vayebel thohem blarl zwaor vowurol.` asked back is *yes*.
3. C4 (D1, D2, D3): `data/packs/core/possession.gloss`, and whatever the pack's tests and golden files hold (`src/knowledge/`).
   - Item 5: write `carry.holds` and `find.knows` in the shape of `given.holds-gift` (`data/packs/core/transfer.gloss:11`): `[[z-everything | g-animal] | z-tag.A] | [d-everything | d-tag.O] | v-hold | [th-if | bl-that-clause] | z-←tag.A | d-←tag.O | v-carry`, *Every animal holds what it carries.* Then `npm run sweep -- --diff`.
4. C7 (D4, D5, D6, D7, D8): `src/interpret/read-clauses.ts` (`isThenNot`, `denyThenNot`), `src/interpret/read.ts:1086-1088`, `src/interpret/normalize.ts:225-249` (`sequenceLinker`), `src/interpret/equal.test.ts:243-253`, `src/interpret/normalize.test.ts:67-80`, `src/realize/lists.ts:125-141` (`linkerDenial`), `src/grammar/speech/turns.ts:600-665` (row `sentence.bodyClause.Linker`), `docs/grammar/intermediate/sentence-linkers.md:89-92,335-375`, `docs/grammar/beginner/joins.md:944-1030`, `docs/meta/interpreter.md`, `docs/meta/design-decisions.md`.
   - Item 8: in a command, `sequenceLinker` leaves the reading as it is, and `yol … . xan vowurol vul.` has an `order` entry (`edge:force` over `joinSeries:not`) that the `xun` reading lacks, a `vul` list with no `from: "linker"`, and another link gloss. Bring the `xun` command to the `xan … vul` one there. Then see what a verbless clause (`zahelan vowurol. xun zalazun gwuzarul.`) is told from.
   - Item 9: carry out the decision below, and read `xum` with it. Then `npm run engine-diff -- --diff` and `npm run round-trip -- --check`.

## Open files

- `src/interpret/steps.ts`: `throughAntecedent`, for C3. This phase added `antecedentWords`, `PersonTerm` and `isPerson`.
- `docs/meta/interpreter.md`: the `xul` reading, for C7. This phase added a sentence to *A binder reaches later members*.

## Facts

- Forecast: two phases, as the story's `size` says. Phase 1 spent most of its context on reading for all ten items; the four clusters left measure about 112k together by `outline --cluster` (35k of reads), each well under 100k alone.
- `wholeQuestion(readings)` (`translate-next-sentence.ts`) gives the question to ask the solver, its stand-ins filled. `reading.mjs solve` and `probe` and the self-answer check take it; the matcher's callers (`ask`) still take `readQuestion(...)[0]`, and so does the truth check (`src/truth-check/ask.ts`), which may import nothing of the solver but `follows` (its own test), so it can't ask a question that goes on past a period.
- `Filler.person` (`solve.ts`) is the person term a one-blank filler is; two speakers who say *I* are two fillers. `fillAnswerReply(answer, tables, to?)` and `stepRefusedDraft(step, roles, tables, to?)` take `{ log, asker }`.
- `ownStep` (`standing.ts`) gives a binder that an earlier clause passes on its list's step only where a pronoun of the later clause points at that list; else no step. It changes `zul godozel vowurol xam zalazun vehohel.` too, whose second clause was a denial.
- `takesClause` (`match.ts`): a binder's `grounds` link no longer says whose clause the next sentence is.
- `zogozer` is the cat and `zodozer` the dog. A probe of a pronoun with the wrong stem reads as a new referent, with no error.
- The start save of `engine-diff` is made: `tmp/state/engine-diff.json`.

## Decisions settled

- **What a sentence that starts with `xul` or `xum` claims** (item 9; review later, *Meanings*): no page says, and the reader drops the denial, so the solver answers a wrong *yes*. Options: it denies its own clause, as `xun` and `vul` do, and leaves the sentence before as it was said (*nor does Azozon sing*); or it can't start a sentence, as an `e` join can't (D-90). Taken: it denies its own clause (medium). `u` denies what is listed (`joins.md#negation-u`), a join that starts a sentence takes the whole next sentence (`joins.md#clause-joins`), and D-90's reason is no bar, since the sentence before stays asserted. Not landed yet: C7 lands it with its own commit and ledger line.
- **A binder an earlier clause passes on** (item 6; autonomous, *Following the grammar*): judged by whether a word of the later clause points at its list, not by its values alone, since *no dog walks, and Alazun sits* says that Alazun sits (`joins.md#clause-joins`: each clause is a claim of its own).
- **A person the log has no name for** (item 7; autonomous, *Code shape*): the solver's fill reply gives no line then, as `answerLeaf` gives none in the loop; the verdict and the filler lines still print.

## Decisions for the user

None.
