**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none yet.

## Work map

- D1 (3(b): no `e`-vowel clause join opens a sentence, `choiceJoinOpens`, D-90, taught on joins#clause-joins and sentence-linkers): C1 (row, tests, sentence-linkers), C2 (joins#clause-joins), C3 (D-90). Open.
- D2 (stand-in-vowels example and prose; joins#clause-joins names the `e` joins as the ones that move a right group to the front): C1 (stand-in-vowels), C2 (joins). Open.
- D3 (4(b): an island holds one clause group, its join the binder; scope-islands and joins#clause-joins; parser): C2. Open.
- D4 (each change parses and reads as its page says, accept / reject examples): C1, C2. Open.
- D5 (`npm run realizer-tables -- --write`): C3. Open.
- D6 (design-decisions D-90 amended plus a new entry per change; unassigned-reserved lines): C3. Open.
- D7 (`npm run engine-diff -- --diff` shows only the decided changes): C3. Open.
- D8 (`npm run verify -- --changed`): C3. Open.
- D9 (`npm run build` clean): C3. Open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, `e` joins never open a sentence** (D1, D2, D4; ~17k). `src/grammar/dependents/linkers.ts` (row `choiceJoinOpens`, lines 60-78: slots, message, advice, cites, accept / reject), `src/parse/enforce-rows.test.ts:313-332`, `src/parse/invalid-forms.test.ts:54-55`, `src/parse/enforce.ts:167` (comment), `src/grammar/joins/universals.ts:274` (cite of join-limits item 8), `docs/grammar/intermediate/sentence-linkers.md` (summary line 40, `### Continue (/x/): overview` line 88), `docs/grammar/advanced/join-limits.md` (summary line 72, item 8 line 96), `docs/grammar/intermediate/list-verbs.md:88` (and its summary line 28 if it names the rule), `docs/grammar/intermediate/stand-in-vowels.md` (summary line 29, the example and prose at lines 225-245).
2. **C2, an island holds a clause group** (D1, D2, D3, D4; ~58k plus the realizer). Parser: `src/parse/grammar/unit-rules.ts:110-114` (`islandUnit` takes one `unit`; let it take a clause chain with mid joins), `src/parse/sentence-build.ts` (island build; `joinClauseItems` 889-907 builds a flat `ClauseCoord` unit), `src/parse/enforce-structure.ts:680-688` (`enforceIsland`: binder, counts, nesting), `src/parse/types.ts` only if the shape must change. Reading: `src/interpret/read.ts:542-565` (`clauseCoord` case: a member that is an island holding one `ClauseCoord` reads as a nested group term, as `clauseGroups` does for a left group). Realizer and round trip: `src/realize/details-island.ts`, `src/realize/terms-clause.ts`. Rows: `src/grammar/spans/islands.ts` (island rows: binder, counts) and `src/grammar/joins/clauses.ts` (cites of joins#clause-joins at 247 and 334; an accept row for the island group). Docs: `docs/grammar/intermediate/scope-islands.md` and `docs/grammar/beginner/joins.md` lines 846-941 (summary, the new-sentence route at 902-910: name the `e` joins as the ones that move a right group to the front, add the island route). Tests beside each code file.
3. **C3, records and checks** (D5-D9). `npm run realizer-tables -- --write` (fenced commit), `docs/meta/design-decisions.md:87` (D-90 restated as a vowel trait) and a new entry for the island group, `docs/meta/unassigned-reserved.md:434` (the D-90 line: add the `xel` / `xem` / `xer` openers; check whether `src/grammar/render-reserved.ts` generates it), `npm run engine-diff -- --diff`, `npm run build`, the full `verify`.

## Open files

None yet.

## Facts

- Probes on the start tree: `zazozon vowurol. xel zalazun veruvol.`, `… xem …`, `… xer …` and `… xael …` (x-and/or) parse; `… xen …` raises `choiceJoinOpens`. `zahelan veruvol xel zazozon vayebel derl zalazun vowurol.` parses with the dependent last. `zazozon vowurol xol { zalazun veruvol xel zahelan vezuvel }.` fails in the grammar (`expected IslandClose` at `xel`); `zazozon vowurol xal { zalazun veruvol }.` raises `islandBinder`.
- `choiceJoinOpens` today: `slots: [{ letters: ["x"], set: "parser.JOIN_SERIES", roots: ["e", "ae"], endings: ["n"] }]`, `at: ["sentenceStart"]`, `decision: "D-90"`.
- A clause join is a `Unit` of kind `clauseCoord` (`ClauseCoord = { first?: Clause; links: { join: LexWord; clause?: Clause }[] }`), flat; grouping is read by `clauseGroups` in `read.ts`. `IslandUnit = { units: Unit[] }`, so an island holding `[{ kind: "clauseCoord", … }]` needs no type change.
- The engine-diff start record is `tmp/state/engine-diff.json` (head 30f24992a). The verify baseline ran on the same commit.

## Decisions settled

1. **Which openers the rule rejects** (review later: new learning). The user's decision lists five spellings: `xel`, `xem`, `xer`, `xen`, `xaen`. The and/or joins `xael` and `xaem` (x-and/or) also parse at a sentence's start today, and D-90's reason (a finished sentence can't become one of the options) arguably covers them; `xaer` is already rejected (`stackedJoinResume`), as is `xoen` (`sequenceSeries`). Options: (a) reject exactly the five named: series `e` with any ending, plus `xaen`; (b) also reject `xael` / `xaem`, every series that ends in `e`. **Recommendation:** (medium) (a): it is the list the user picked, and the pages name the five forms; (b) would ban a form no doc uses with no decision behind it. Settled (a); the slot becomes `roots: ["e"]` (any ending) plus `roots: ["ae"], endings: ["n"]`.
