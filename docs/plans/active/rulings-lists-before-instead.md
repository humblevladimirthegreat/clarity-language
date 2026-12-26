# Rulings on lists, *before* and *instead*

**Status:** IN PROGRESS (2026-12-26, phase 2 done: decisions 1 to 5).
**Landable cut:** C2: the parts of D1, D2, D3 and D6 for decisions 1 to 5, and D4 and D8, hold through it.

## Work map

- D1 (every idea is built or dropped): decisions 1 to 5 are built; 6 in C3. All of the ideas' points hold, none dropped.
- D2 (each decision in a sentence on its page, its row holds the reading): 1 to 5 hold; 6 in C3.
- D3 (each row of the probe table is a test): the rows marked 1, 2, 3 and 5 are in `src/interpret/translate-closed.test.ts`, those marked 4 in `src/interpret/translate-members.test.ts`; the two marked 6 in C3.
- D4 (`npm run truth-check` passes, none of the sentences of decisions 1 to 5 a question of reach): the default run on C2 has 0 new differences and 0 questions of reach, and the sentences of decision 4 asked by name have none either. C3 changes where a genitive attaches, so it runs the check once more.
- D5 (`realize -- view` writes decision 6's sentence back): C3.
- D6 (each decision has its own commit and ledger line): lines 1 to 5 are in the ledger; 6 in C3.
- D7 (`npm run engine-diff -- --diff`): after C3. It will also show a same-role word beside `vul` and `huvum`, since decision 4's sentence settles them (*Decisions settled*).
- D8 (`npm run round-trip -- --check`): passed on C2; again after C3.
- D9 (`npm run build`): the full `verify` after C3.
- D10 (`npm test`): the full `verify` after C3.
- D11 (`npm run verify -- --changed`): each cluster's check; the full `verify` at a phase's end meets it.

- C1 (D1, D2, D3, D4, D6): landable. Done.
- C2 (D1, D2, D3, D4, D6, D11): landable. Done.
- C3 (D1, D2, D3, D5, D6, D7, D8, D9, D10, D11): landable. Decision 6, then the end of the story.

Forecast: one more phase, for C3 (about 40k) and the closing checks.

## Done items that hold

- D4: phase 2's default `npm run truth-check` (exit 0) on C2's last commit.
- D8: phase 2's `npm run round-trip -- --check`.

## Closed files

- `docs/grammar/beginner/joins.md`
- `docs/grammar/beginner/hooks.md`
- `docs/grammar/intermediate/verb-and-stance-joins.md`
- `docs/grammar/intermediate/same-role-words.md`
- `docs/grammar/english.md`
- `src/grammar/joins/lists.ts`
- `src/grammar/hooks/in-clause.ts`
- `src/grammar/hooks/core.ts`
- `src/grammar/relations/same-role.ts`
- `src/interpret/translate-closed.test.ts`
- `src/interpret/translate-members.test.ts`
- `src/interpret/translate-members.ts`
- `src/interpret/translate-phase.ts`
- `src/interpret/translate-reading.ts`
- `src/interpret/translate-phrase-hooks.ts`
- `src/interpret/translate-links.ts`
- `src/interpret/translate-speech-acts.ts`
- `src/interpret/translate-while.ts`
- `src/interpret/translate.ts`
- `src/truth-check/pairs.ts`
- `src/truth-check/pairs.test.ts`

## Clusters left

- C3 (D1, D2, D3, D5, D6, D7, D8, D9, D10, D11): decision 6. `docs/grammar/intermediate/list-structure.md:128-200`, `src/grammar/joins/structure.ts:251-306` (row `shared.distribute`), `src/parse/scope.ts:505-550` (`sharedHookJoin`), a reader test and a realizer test for the two probe rows marked 6; then the end of the story: `npm run engine-diff -- --diff`, `npm run round-trip -- --check`, `npm run truth-check` once more, the full `verify`, and the landing.

## Open files

- `docs/grammar/intermediate/list-structure.md`: `#a-word-for-the-whole-list`, a sentence with the example `zodozel zogozel zal gegunum blazozon om blahelan vowurol.` after the `gegunum` pair. `#respectively` is done.
- `src/grammar/joins/structure.ts`: row `shared.distribute`, a cite, an `agentText` and the example as an `accept`. `#respectively`'s text is done.

## Facts

- **Decision 6.** `export function sharedHookJoin(before: Unit, job: Extract<Unit, { kind: "hook" }>["job"]): LexWord | undefined` (`src/parse/scope.ts:519`). Its last lines are the ones to change: `after` is `{ word: LexWord; list?: "role" | "hosted" | "none" }[]`, the words of the unit after the join, and `pastAdjectives = job === "genitive" && join.list !== "hosted" && after.every(({ word }) => word.pos === ROLE.adjective || word.pos === ROLE.nextDescriber)`. The `bl-` word of a SHARED `gegunum` is `ROLE.extraNoun`, so it stops the genitive. Its doc comment lists what a genitive passes, and names the new case too. A list that `gegunum` itself hosts (`gegunum blazozon blalazun bal om …`) is `"hosted"` and keeps the hook, as now.
- Its callers are `src/interpret/read-units.ts:318` and `:468`, and `src/parse/gloss-structure.ts:285` (`sharedHostNode`). The gloss already puts `[used-by | bl-Ahelan]` on the list; the reader puts it on Azozon, and the realizer gives `gap:noSpell`. A plain `/ɡ/` after the pair stays the `bl-` noun's (`list-structure.md`, *A plain `/ɡ/` after that SHARED pair describes its `/b/`*).
- **An agent summary sentence** on a stage page needs its place in the page's `order` list (`src/grammar/**`, `[summary]`), or `grammar-rows -- --check` fails. A sentence with *always*, *never*, *only*, *every*, *no* or *each* on a judged page needs a row's cite or a `prose.noise` entry: `npm run -s grammar-rows -- --prose list-structure.md` lists them.
- **After the row edit:** `UPDATE_GOLDEN=1 npm test -- src/grammar/expand-rows.test.ts`, then `npm run -s grammar-rows -- --render --write`, its `confirm` line, `npm run -s page-readers -- --write` and `npm run test-doc-reads -- --write FILE…`, each committed alone.
- **The ledger:** decision 6's line is `rulings-lists-before-instead-6`, 13 tab-separated cells as line 5 has, confidence `high`; its commit subject is `rulings-lists-before-instead: decide <topic> (agent, high)`.
- **A gap that stays:** `zazozon vowurol abam vozuyel vul.` has no row (`noRow joinSeries:not`), as before this story: `vul` closes a list of its own after the second act. The truth check lists it under gaps, not questions.

## Decisions settled

- Decisions 1 to 5 of the story, review later, by its picks (ledger lines `rulings-lists-before-instead-1` to `-5`; 5 is the story's decision 4, and 4 its decision 5).
- Decision 4's sentence covers a denial (`vul`, a denied object too) and *no longer* (`huvum`), autonomous (combining readings): `joins.md#negation-u` says that `vul` denies the walking, which the two share, and `huvum` is on the page of *not yet*. *Never* (`hal`) stays *unknown*, since `restrictors.md#only-when-never-hal` makes it about the times; `same-role-words.md` says so. A *no* in reply, *I deny that …* and a stance of no chance deny the claim as a whole, and stay as they were.
- Decision 5's sentence covers a denial (`vul`), *never* and *no longer* beside *instead* too, autonomous (combining readings): the story says that the solver already answers so.
- *Not yet* over a list in the place *instead* gives (`zazozon el zalazun zam vowurol thelom.`) has no row, as over any list, autonomous: the solver said that Alazun walks.
