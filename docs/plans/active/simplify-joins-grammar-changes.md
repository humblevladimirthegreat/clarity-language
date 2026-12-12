**Status:** IN PROGRESS, 2026-12-11, phase 1 done (preflight, C1). *Decided by agent:* 1 (the rule rejects exactly the five named openers: `xel`, `xem`, `xer`, `xen`, `xaen`; `xael` / `xaem` still open a sentence).

## Work map

- D1 (3(b): no `e`-vowel clause join opens a sentence, `choiceJoinOpens`, D-90, taught on joins#clause-joins and sentence-linkers): C1 done (row, tests, sentence-linkers); C2 (joins#clause-joins); C3 (D-90). Partly open.
- D2 (stand-in-vowels example and prose; joins#clause-joins names the `e` joins as the ones that move a right group to the front): C1 done (stand-in-vowels); C2 (joins). Partly open.
- D3 (4(b): an island holds one clause group, its join the binder; scope-islands and joins#clause-joins; parser): C2. Open.
- D4 (each change parses and reads as its page says, accept / reject examples): C1 done for 3(b); C2 for 4(b). Partly open.
- D5 (`npm run realizer-tables -- --write`): C3. Open.
- D6 (design-decisions D-90 amended plus a new entry per change; unassigned-reserved lines): C3. Open.
- D7 (`npm run engine-diff -- --diff` shows only the decided changes): C3. Open.
- D8 (`npm run verify -- --changed`): C3. Open.
- D9 (`npm run build` clean): C3. Open.

## Done items that hold

- D1, D2, D4 for decision 3(b), outside joins.md and the meta records: phase 1's C1 (`src/parse/enforce-rows.test.ts`, `src/parse/invalid-forms.test.ts`, `verify --changed` PASS).

## Closed files

- `src/grammar/dependents/linkers.ts`
- `src/parse/enforce-rows.test.ts`
- `src/parse/invalid-forms.test.ts`
- `src/parse/enforce.ts`
- `src/grammar/joins/universals.ts`
- `docs/grammar/intermediate/sentence-linkers.md`
- `docs/grammar/advanced/join-limits.md`
- `docs/grammar/intermediate/list-verbs.md`
- `docs/grammar/intermediate/stand-in-vowels.md`

## Clusters left

1. **C2, an island holds a clause group** (D1, D2, D3, D4; ~58k by `outline --cluster` before the realizer and the tests; split code and tests from the docs if it runs past ~100k). Parser: `src/parse/grammar/unit-rules.ts:110-114` (`islandUnit` takes one `unit`; let it take a clause chain with mid joins), `src/parse/sentence-build.ts` (island build; `buildClause` 909-916 and `joinClauseItems` 889-907 build a flat `ClauseCoord` unit), `src/parse/enforce-structure.ts:680-688` (`enforceIsland`), and the other `"island"` sites the parse walks (`resolve.ts`, `scope.ts`, `hook-jobs.ts`, `boundaries.ts`, `gloss-structure.ts`, `morph-gloss.ts`) only where a clause group inside breaks them. Rows: `src/grammar/spans/islands.ts` (`islandBinder` 128-139, `islandSlotRole` 142-153, `islandOneSlot` 156-166: each must let the clause group pass, and still reject a verb in a phrase island) and `src/grammar/joins/clauses.ts` (cites of joins#clause-joins at 247 and 334 quote the new-sentence route; an accept example for the island group, with its `reads.classKey` if a new construction id appears). Reading: `src/interpret/read.ts:542-565` (`clauseCoord` case) and `clauseGroups` in `src/interpret/read-clauses.ts:57` (a member that is an island holding one `ClauseCoord` reads as a nested group term, as a left group does). Realizer and round trip: `src/realize/details-island.ts` (`islandGloss` throws on `claim.clauses` today, line 24), `src/realize/terms-clause.ts`. Docs: `docs/grammar/intermediate/scope-islands.md` (the section at 26-164, its practice if an item changes) and `docs/grammar/beginner/joins.md` 846-941 (the agent summary at 848, the new-sentence route at 902-910: name the `e` joins as the ones that move a right group to the front, since they can't start a sentence; add the island route for a right group, linking scope-islands only if `lint:forward-links` allows it from a Beginner page). Tests beside each code file.
2. **C3, records and checks** (D5, D6, D7, D8, D9). `npm run realizer-tables -- --write` (its own commit), `docs/meta/design-decisions.md:87` (D-90 restated: the `e` clause joins `xel`, `xem`, `xer`, `xen` and `xaen` never open a sentence, with the stand-in route by going first) and a new entry for the island clause group, `docs/meta/unassigned-reserved.md` (generated from the rows by `npm run unassigned-rows -- --write`: phase 1 wrote the new D-90 spellings; rerun it after C2's row changes), `npm run engine-diff -- --diff` (expect the `xel` / `xem` / `xer` opener rejections and the island group accept), `npm run build`, the full `verify`.

## Open files

None.

## Facts

- `choiceJoinOpens` now: `slots: [{ letters: ["x"], set: "parser.JOIN_SERIES", roots: ["e"] }, { letters: ["x"], set: "parser.JOIN_SERIES", roots: ["ae"], endings: ["n"] }]` (a placement row's slots are alternatives), `at: ["sentenceStart"]`, `decision: "D-90"`, `status: "closed"`. Its accept list holds `zahelan veruvol xel zazozon vayebel derl zalazun vowurol.` and `zazozon vowurol. xael zalazun veruvol.`; its reject list the five openers.
- sentence-linkers names only `xel`, `xem`, `xer`, `xen` in prose and summary: `xaen` is taught later (set-joins), and the learning-order lint and the agent-summary lint reject it there. join-limits item 8 reads *The `e` clause joins (`xel`, `xem`, `xer`, `xen`) and `xaen` never start a sentence*.
- stand-in-vowels' route: *An `e` join such as `xel` can't start a sentence, though. A set join doesn't care about order, so it reaches the main sentence by going first*, then the example `zahelan veruvol xel zazozon vayebel derl zalazun vowurol.` glossed `[z-Ahelan | v-run | x-or-exactly-one | z-Azozon | v-see | d-whether-clause | z-Alazun | v-walk]`.
- Probes on the start tree: `zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.` fails in the grammar (`expected IslandClose` at `xel`); `zazozon vowurol xal { zalazun veruvol }.` raises `islandBinder`. Today's island rows reject `zazozon { dodozel vayebel }.` (`islandBinder`), `zazozon { hogugem dodozel vayebel }.` (`islandOneSlot`) and `zazozon { hogugem { hogugem dodozel } } vayebel.` (`islandSlotRole`).
- A clause join is a `Unit` of kind `clauseCoord` (`ClauseCoord = { first?: Clause; links: { join: LexWord; clause?: Clause }[] }`), flat; grouping is read by `clauseGroups(first: Term, links: { join; member?: Term }[])`. `IslandUnit = { units: Unit[] }`, so an island holding `[{ kind: "clauseCoord", … }]` needs no type change. `readIsland(clause, outer)` reads an island's units as a nested reading (a `unit:island` detail).
- The engine-diff start record is `tmp/state/engine-diff.json` (head 30f24992a), from the phase 1 baseline.

## Decisions settled

1. **Which openers the rule rejects** (review later: new learning). The user's decision lists five spellings: `xel`, `xem`, `xer`, `xen`, `xaen`. The and/or joins `xael` and `xaem` (x-and/or) also parse at a sentence's start, and D-90's reason (a finished sentence can't become one of the options) arguably covers them; `xaer` is already rejected (`stackedJoinResume`), as is `xoen` (`sequenceSeries`). Options: (a) reject exactly the five named: series `e` with any ending, plus `xaen`; (b) also reject `xael` / `xaem`, every series that ends in `e`. **Recommendation:** (medium) (a): it is the list the user picked, and the pages name the five forms; (b) would ban a form no doc uses with no decision behind it. Settled (a) in C1.
