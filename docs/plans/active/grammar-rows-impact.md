**Status:** IN PROGRESS, 2026-12-18, phase 1 (every Done item holds; landing).

## Work map

- D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D17: C1, done
- D13, D14, D15, D16: C2, done
- D18, D19, D20: C3, done
- D21: every cluster, done

## Done items that hold

- D1, D2, D3, D4, D5, D6, D7, D8, D9, D10, D11, D12, D17: phase 1, C1 (`scripts/lib/grammar-rows-impact.test.ts`, on `topic.ts`'s rows).
- D13, D15: phase 1, the comparisons below. D14: phase 1, the follow-up in `docs/backlog/follow-ups.md`. D16: phase 1, C2.
- D18, D19, D20: phase 1, C3. D21: `npm run verify -- --changed` PASS after each cluster.

## Closed files

- `scripts/lib/grammar-rows-impact.ts`
- `scripts/lib/grammar-rows-impact.test.ts`
- `scripts/grammar-rows.ts`
- `scripts/page-refs.ts`
- `scripts/page-readers.ts`
- `src/find/walk.ts`
- `src/find/walk.test.ts`
- `src/find/cli-args.ts`
- `docs/meta/grammar-tables.md`
- `docs/meta/procedures/planning.md`

## Clusters left

none.

## Open files

none.

## Facts

### Comparison with `simplify-joins-front-joins`' *Pages:* and *Code:*

`--impact` on `joins/clauses.ts joins/list-verbs.ts joins/lists.ts joins/relations.ts joins/structure.ts joins/universals.ts joins/verbs.ts` (`arity.ts` holds no rows). Named by the report: `joins.md`, `list-structure.md`, `set-joins.md`, `rank-joins.md`, `universals-domains.md`, `verb-and-stance-joins.md`, `list-verbs.md`, `join-relations.md`, `word-reach.md`, `join-limits.md`, `restrictors.md`, `more-occasions.md`, `comparatives.md` (teaching sections); `left-bound-adjectives.md` (other rows reached, `clause/modifiers.ts`); `fill-ask-roles.md`, `scope-islands.md`, the level reviews, the recipe pages and every page with a list example (doc examples); the join rows, `find.mjs --from REV` and `realizer-tables` (rows, doc examples, generated views). Differences:

- `phonotactics.md`: *new form*, the `-l-` spelling rule on standalone joins.
- `*.spec.ab` fixtures: *miss*, fixed: `find.mjs` did not walk `*.spec.ab`; `src/find/walk.ts` now reads their sentences.
- the wizard game's content: *miss* the rows cannot reveal (the search does not walk `src/game/`); the report names it under *not searched* and the help under what it does not see.
- the cheat sheets' generated join blocks: *miss*, fixed: the `cheat-sheet-blocks` step now applies to a row whose slot names `parser.JOIN_SERIES` (the arity grid feeds the `join-arity` blocks).
- the parser code that finds a list's items: *miss* the rows cannot reveal; named in the help.
- a `reads.classKey` for each new construction: *new form*.
- `design-decisions.md` *Left fences* and one entry per settled decision: *new form*; the report lists today's closed rows' decisions.
- `unassigned-reserved.md` for the newly rejected spellings: *new form*; the report lists `unassigned-rows` for today's open rows.
- teaching sections on `clause-sequence.md`, `clause.md`, `collectives.md`, `dependents.md`, `fill-ask-jobs.md`, `in-clause-hooks.md`, `intention.md`, `locative-relations.md`, `predication.md`, `stand-in-vowels.md`, `tag-pronouns.md`: *possible omission*, a join row cites a section there.
- `scope-profiles.ts`, `boundaries.ts`, `discourse-slots.ts`: *possible omission*, hand-written cells for the binder, polarity and stance families and cites of join sections.
- the other row files whose witnesses use a join id (`clause/modifiers.ts`, `comparatives/*`, `hooks/*`, …): *possible omission*, their witnesses may need the new spelling.
- the links into the teaching sections: *possible omission* only where the story moves a section.

### Comparison with one landed story: `plus-minus-bound-on-w` (merge `5c9dba05f`)

`--impact` on `number.percentMarker number.marker.errorBound number.errorBoundHost number.errorBoundPoints number.reserved.boundOnG`. Its merge changed `stacked-markers.md` and `measures-and-percent.md` (teaching sections, blocks marked), `cheat-sheets/numbers.md` (doc examples), `number-roles.md`, `design-decisions.md` (`D-99`, rejections), `grammar-exceptions.md`, `unassigned-reserved.md` and `ids.generated.ts` (generated views). Differences:

- `number-roles.md`: *drift* of the input, not a miss: the merge also changed the `#number-as-degree` row, which the five ids leave out; the report still names its page, through the other rows reached.
- no *miss*, *noise* or *new form*: every page and file the merge changed is named.

So no miss is left that was neither fixed nor named: `planning.md` says a story starts its list from `--impact`.

## Decisions settled

1. **How the mode gets example hits.** Autonomous (Code shape): one `find.mjs --batch` pass, one query per construction id, over `docs/grammar` and `src/spec/fixtures`, read as JSON; the module takes the hits through a dependency so its test stubs them.
2. **`realizer-tables` in section 8.** Autonomous (Code shape): it reads no row, so the report always lists it as not from rows and the help names it among what the report does not see.
3. **`find.mjs` walks `*.spec.ab`.** Autonomous (Code shape): the story counts examples over `src/spec/fixtures/`, which `find.mjs` did not walk.
