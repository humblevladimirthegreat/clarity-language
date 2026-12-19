**Status:** IN PROGRESS, 2026-12-19, phase 1 done (preflight and C1); phase 2 takes C2.

**Landable cut:** none (C1's departures term is on the branch without its doc row, and `--cost --candidate` does not yet count against the base's paradigms).

## Work map

- D1 (the program chooses cells and rules; a cell no chosen rule predicts is an exception): C1 (the exception as `--cost` counts it, done), C2 (the program). Open.
- D2 (four `#minimize` priority levels, no weight): C2. Open.
- D3 (a test holds the program's cost of each searchable family's current assignment to `--cost`): C2, on C1. Open.
- D4 (the fill, the cell swap, the exponent swap and the eviction): C2. Open.
- D5 (the loop with the oracle's check, each refusal a constraint): C2. Open.
- D6 (a run past the size limit is split and says so): C2 (the split), C3 (the line). Open.
- D7 (`--moves FAMILY` prints improvements, trades, not robust, blocked, each with its terms before and after): C3. Open.
- D8 (migration is no term; the count of doc examples printed): C2 (no term), C3 (the count). Open.
- D9 (a test finds a known improvement in a made-up paradigm, none in a regular one): C2. Open.
- D10 (`docs/meta/design-search.md` states the moves, the program's shape and the neighbourhood): C4. Open.
- D11 (`npm run verify -- --changed` passes): C4, the phase-end checks. Open.
- C1 (D1, D3): not landable (the departures term without its doc row, and `--cost --candidate` not yet on the base's paradigms). Done in phase 1.
- C2 (D1, D2, D3, D4, D5, D6, D8, D9): not landable (the moves library without its doc and its command).
- C3 (D6, D7, D8): not landable (the `--moves` mode without its doc).
- C4 (D10, D11): landable.

Forecast: three phases, the story's `size`: phase 1 the map and C1 (the map took most of its context), phase 2 C2 (two new files and the Clingo encoding), phase 3 C3 and C4.

## Done items that hold

None yet. C1 holds its part of D1: `--cost` counts a cell no rule predicts (`cost.test.ts`, `dimensions.test.ts`).

## Closed files

- `src/interpret/solve-clingo.ts`
- `scripts/lib/design-search/dimensions.ts`
- `scripts/lib/design-search/dimensions.test.ts`
- `scripts/lib/design-search/cost.ts`
- `scripts/lib/design-search/cost.test.ts`
- `scripts/lib/design-search/backtest.ts`

## Clusters left

1. **C2, the program and the loop; settles D1, D2, D3, D4, D5, D6 (the split), D8 (no term), D9.** `scripts/lib/design-search/program.ts` (export the hard-constraint rule text, `BASE_RULES` and `RULE_BLOCKS` by pin, and a spelling's `seg` and `cand_ending` facts, now inside `candidateFacts`), new `scripts/lib/design-search/moves.ts` (the moves program, the loop, the lists, the split), new `scripts/lib/design-search/moves.test.ts` (D3 over every family `familyDimensions` finds searchable; D9 on made-up spaces and paradigms; the fill; the split under a small `maxBytes`; the loop with a fake check that refuses one spelling). Read for it: `program.ts` (150 lines), `form-space.ts:22-67` (types), `frequency.ts:103-138` (`memberKeys`, `memberRate`), `oracle.ts:53-56` (`checkBeforeBuild`), `program.test.ts` for its fixtures. Sizes: ~19k read by `outline --cluster`, plus the two new files.
2. **C3, the command; settles D6 (its line), D7, D8 (the count).** `scripts/design-search.ts` (`--moves FAMILY…` with `--limit`; `costLines` adds the departures part; `costReport`'s candidate call becomes `designCost(applyCandidate(base, candidate), table, base)`), `scripts/design-search.test.ts`. The doc-example count: `node scripts/find.mjs … --count` per moved member, keyed by where its set sits (`overlay=` for an overlay's sense form, `form=` for a hook form, `series=` for a join series, `raw=` for a whole word), or the respeller over the doc examples; settle it there (autonomous, code shape).
3. **C4, the docs; settles D10, then D11 at the phase end.** `docs/meta/design-search.md`: the mode list gains `--moves`; the cost table's Exceptions row adds each paradigm departure, counted against the base's paradigms; `### Dimensions` states the departure rule and the rule variants (`dimensions.ts` cites `#dimensions` for them); a new `## Moves` section (`<a id="moves">`) states the four moves, the program's shape (facts, the move choice, the variants, the four levels, the constants), the neighbourhood, the split, the loop and the four lists. `AGENTS.md`: the `design-search.md` row adds the moves and the neighbourhood.

## Open files

- `scripts/design-search.test.ts`: C1 added `departures: 0` to its `parts` literal (line 10) so it type-checks; C3 adds its tests of the `--moves` lines.

## Facts

**From C1, so no one rereads its files:**

- `call(program, models, args)` (`solve-clingo.ts`) returns, when ok, `{ unsat, witnesses: string[][], costs: number[][], more }`: one cost list per witness, highest priority first, empty with no `#minimize`. With `models` 0 in the default mode the witnesses are the improving sequence and the last is the optimum; `--opt-mode=enum` lists every model with its costs. A constant `#minimize { 5@2,k }.` counts. `splitAtom`, `unquote` parse atoms.
- `dimensions.ts`: `Paradigm` gains `names: Record<string, string>` (the job each tuple of values names, keyed by `tupleOf(ids)`, which joins value ids with `" + "`) and `strict` (true for a table). `valueId(v)` is `v.job ?? v.english` (`""` is the plain suffix). `ruleVariants(p): RuleVariant[]` gives the base rules first (`{ rules: Dimension["values"][] }`, each dimension's values by key), then each transposition `{ rules, swap: { dimension, keys: [k1, k2] } }` of two keys of one dimension whose value ids differ, keys sorted. `departuresUnder(p, rules, design): string[]` (`set.job`) and `departures(p, design): { members, variant }`, the fewest over the variants, the first on a tie.
- **The departure rule**, which the program must encode word for word: for each member of `p.sets` in the design, `parts = splitForm(form)`; `vals[i] = rules[i][keyOf(parts, d.exponents)]`; described when `parts` exists and every `vals[i]` is defined; predicted when described and `names[tupleOf(vals.map(valueId))] === job`; it departs when `strict ? !predicted : described && !predicted`.
- `cost.ts`: `Parts.departures`; `designCost(design, table = treeRates(), base = design)` counts each family's paradigms from `familyDimensions(base)` against `design`, each paradigm once by name in the whole-language line; exceptions = `listed + (searchable ? traitDiffs + unpredicted + departures : 0)`, rules = `rows + wordRules + predicates`, inventory = `closedWords + pairings`. New exports: `namedSets(design): Map<family, Set<set>>` (the sets a family's slots, partners and counts name: the ones its inventory and speaker terms count), `setTerms(design, sets, taught, table)` (`closedWords`, `pairings`, `speaker`, `listener`, `singability`; speaker and listener rounded to two decimals), `letterSheetForms()` (the taught spellings: a member spelled so is no pairing). A member of a `closed.*` set is a closed word; any other member is a pairing unless its spelling is taught. Speaker = syllables × `memberRate(table, memberKeys().get(set)?.get(job))` (`frequency.ts`). `candidateRobustness(base, after)` and `scoreBacktest` count against the base.
- The tree's own rules are the best description of every paradigm (a test in `dimensions.test.ts`). Departures now: residue 2 (`overlay.phasal`), causation, dependents and relations 6 each (`overlay.clauseHinge`), hooks 7 (`closed.polar` 2, `parser.HOOK_EXTRA_NOUN` 4, `parser.TIME_HOOKS` 1, a set with no cells), knowing 0, plurality 3 (the table: `generic`, `softWe`, `topic`). The backtest after C1: 4 of 5 measurable entries agree.

**For C2:**

- Searchable families (a paradigm by `familyDimensions`): causation, dependents, hooks, knowing, plurality, relations, residue. `program()` over one family's space is 37 to 52 KB, mostly `member` facts of every set (pass the family's sets as its `sets` argument); `MAX_PROGRAM_BYTES` is 1 MiB, so the split is tested with a small `maxBytes`.
- A space's sets (`familySets`, form-space: slots, partners, counts, template positions, exceptions) can include a set `namedSets` leaves out: such a set's members cost nothing in `--cost`, so they get no cost atom. A named set with no cells (no frame), and a paradigm whose sets have no cells, are constants.
- Rates carry at most one decimal; band medians are means of two. Weigh speaker cost in thousandths (decision 3).
- **The program's shape**, as planned: facts for the cells (`cellFacts`), each job's current cell, each cell's syllables and whether it is taught, each counted job's rate in thousandths, each paradigm's dimensions, each cell's key on each dimension, the base rules, the variants and the job each tuple names, and the family's constants (exceptions: `listed + traitDiffs + unpredicted` plus the departures of paradigms outside the space; rules: all of it; inventory and speaker: the named sets' members outside the space). One move is chosen: `swap(S,J1,J2)` (two live members trade cells), `xswap(P,D,K1,K2)` (every member of P whose key on D is K1 takes the cell with K2 there and the rest unchanged, and back; a missing target kills the move), `evict(S,J1,F,J2)` (J1 takes a free cell F, J2 takes J1's cell: a live member of S, whose own cell is vacated, or the fill job), `fill(S,J,F)` (a new job takes an open or free cell; only with a fill job); the current assignment is `move(none)`. One variant is chosen per paradigm, and the rules follow from it. `cand(S,J,F)` is each job's new cell where it moved, so `program.ts`'s rules derive the refusals: orthography, phonotactics, taken and collision are integrity constraints always; pin and blocked are in the main search, and in the blocked search are lifted with one required. Costs are atoms `cost(L,W,T)` under one `#minimize { W@L,T : cost(L,W,T) }`: exceptions at 4, rules at 3, inventory at 2, speaker at 1, each departure, pairing and closed word a weight of 1, each constant one atom.
- **The loop** (D5): solve; the optimum is a candidate (`trade` by set and job); `checkCandidate` (the oracle's step 1, `program.ts`) refuses or passes it; each refusal becomes `:- at(S,J,F).` for its set, job and spelling (a pin or blocked refusal also lists the move as blocked) and the solve runs again; a standing move is kept and excluded (`:- move(…).`), until the optimum is no improvement or none is left. The check is a parameter, so the test passes a fake one.
- **The lists**: improvements (better than `move(none)` by the order; robust by `candidateRobustness`, else not robust), trades per lowered term (that term below the base, not an improvement), blocked improvements; each capped (`limit`); each printed move's terms are `designCost`'s for the family before and after, and the program's must equal them, or the run throws.
- Approach check: not called for; the work list is not cases of one recipe.

## Decisions settled

1. **The exceptions term counts paradigm departures, against the base's paradigms.** Review later (following the design: the epic's `design-search.md#cost` counts each paradigm cell its rules do not predict; raised one class since C2 and C3 build on it), high. Ledger line `design-search-moves-1`, commit *design-search-moves C1: decide that the exceptions term counts paradigm departures (agent, high)*. Without it no spelling move could change the exceptions term and D3 could not hold; counting against the base keeps a move that breaks a pattern below `inferFromJobs`'s thresholds from being paid with fewer exceptions.
2. **The rules a program may choose are the base's, or the base's with two keys of one dimension transposed, per paradigm.** Autonomous (following the design), high. `--cost` takes the fewest over the same variants, so the program and `--cost` agree on every assignment, not only the current one; a one-move neighbourhood needs no other description.
3. **The speaker term is in thousandths.** Autonomous (code shape), high. Each counted member's weight is its syllables times its rate times 1000, an invariant failing on a rate that is not a whole number of thousandths, so the term over 1000 is `--cost`'s two-decimal figure exactly.
4. **The lists come from repeated optimisation.** Autonomous (code shape), medium. As under *Facts*, with `--limit` (default 10) on each list.
5. **`--moves` takes a family with a paradigm, or two that share a position, and searches no fill.** Autonomous (following the design), medium. A family `familyDimensions` calls not searchable is refused with its reason; two families are searched together only when a position of one's space is also the other's, with a collision rule across their sets there. The fill is the program's and `searchMoves`'s (a job with its values and rate), for feature mode to supply.
