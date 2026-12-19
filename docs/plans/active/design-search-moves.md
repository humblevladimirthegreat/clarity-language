**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight (map written, no edit yet).

**Landable cut:** none (no cluster is on the branch yet).

## Work map

- D1 (the program chooses cells and rules; a cell no chosen rule predicts is an exception): C1 (the exception as `--cost` counts it), C2 (the program). Open.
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
- C1 (D1, D3): not landable (the cost's new departures term without its doc row, and `--cost --candidate` not yet on the base's paradigms).
- C2 (D1, D2, D3, D4, D5, D6, D8, D9): not landable (the moves library without its doc and its command).
- C3 (D6, D7, D8): not landable (the `--moves` mode without its doc).
- C4 (D10, D11): landable.

Forecast: C1 ~36k by `outline --cluster`, C2 ~19k read plus two new files (about 80k in practice), C3 ~14k, C4 ~20k: two phases, none fixed (one engine, no grammar rows). The story's `size` is 3; two is within the trigger, so no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the cost counts departures (shared modules first); settles part of D1 and D3.**
   - `src/interpret/solve-clingo.ts`: `Raw`'s ok branch gains `costs: number[][]`, one list per witness from clingo-wasm's `Witnesses[i].Costs` (highest priority first); the cache copies it.
   - `scripts/lib/design-search/dimensions.ts`: each `Paradigm` gains the job each value tuple names (a jobs paradigm: stem plus suffix when the set has that job; a table: the member whose base spelling has the tuple) and whether an undescribed member departs (a table's do, a jobs paradigm's do not); a `departures(paradigm, design)` that counts the least over the base rules and each one transposition of two keys of one dimension. `dimensions.test.ts`.
   - `scripts/lib/design-search/cost.ts`: `Parts.departures`; the exceptions term adds it for a searchable family, each paradigm counted once in the whole-language line; `designCost(design, table, base = design)` counts a candidate against the base's paradigms; exports what the program's constants need (the per-set terms). `cost.test.ts`.
   - `scripts/lib/design-search/backtest.ts`: scores the rejected design against the tree's paradigms.
2. **C2, the program and the loop; settles D1, D2, D3, D4, D5, D6 (the split), D8 (no term), D9.** `scripts/lib/design-search/program.ts` (export the hard-constraint rules and a cell's `seg` and `cand_ending` facts for reuse), new `scripts/lib/design-search/moves.ts` (the moves program, the loop, the split), new `scripts/lib/design-search/moves.test.ts` (D3 over every family `familyDimensions` finds searchable, D9 on made-up spaces, the fill, the split under a small `maxBytes`, the loop with a fake check).
3. **C3, the command; settles D6 (its line), D7, D8 (the count).** `scripts/design-search.ts` (`--moves FAMILY…`, `costLines` with the departures part, `costReport`'s candidate against the base), `scripts/design-search.test.ts`.
4. **C4, the docs; settles D10, then D11 at the phase end.** `docs/meta/design-search.md` (the cost row's departures, the dimensions' departures, the `--moves` mode, a `## Moves` section: the moves, the program's shape, the neighbourhood, the loop, the lists), `AGENTS.md` (the `design-search.md` row names the moves).

## Open files

None yet.

## Facts

- Searchable families with a paradigm today (`familyDimensions`): causation, dependents, hooks, knowing, plurality, relations, residue. Each family's program by `program()` is 37 to 52 KB, far under `MAX_PROGRAM_BYTES` (1 MiB); the split is tested with a small `maxBytes`.
- clingo-wasm in optimisation mode prints each witness's `Costs`, highest priority first; `--opt-mode=enum` with 0 models enumerates every model with its costs; a constant `#minimize { 5@2,k }` counts.
- Rates in `data/job-frequency.csv` carry at most one decimal; band medians are means of two.
- The four moves: a cell swap trades two live members' spellings in one set; an exponent swap moves every member of a paradigm whose key on one dimension is K1 to K2 and back; an eviction moves a live member to a free cell and gives its cell to another job (a live member of the set, whose own cell is then vacated, or a fill job); a fill gives a new job an open or free cell.
- Approach check: not called for; the work list is not cases of one recipe.

## Decisions settled

1. **The exceptions term counts paradigm departures, against the base's paradigms.** Review later (following the design: `design-search.md#cost` in the epic counts each paradigm cell its rules do not predict; raised one class since C2 and C3 build on it), high. `--cost` adds each member a paradigm's rules describe and mispredict (a table's undescribed members too), the paradigm's values and the job each value tuple names taken from the base, so a candidate that breaks a pattern below `inferFromJobs`'s thresholds is not paid for it with fewer exceptions. Without it the program's exceptions could never change under a spelling move, and D3 could not hold.
2. **The rules a program may choose are the base's, or the base's with two keys of one dimension transposed, per paradigm.** Autonomous (following the design), high. `--cost` takes the least over the same variants in TypeScript, so the program and `--cost` agree on every assignment, not only the current one; a one-move neighbourhood needs no other description, and an exponent swap is the move whose members follow such a transposition.
3. **The speaker term is in thousandths.** Autonomous (code shape), high. Each member's weight is its syllables times its rate times 1000, an invariant failing on a rate that is not a whole number of thousandths, so the program's term over 1000 is `--cost`'s two-decimal figure exactly.
4. **The lists come from repeated optimisation.** Autonomous (code shape), medium. Each solve's optimum is checked by the oracle; a refusal adds its constraint, a standing move is listed and excluded, until the optimum stops being an improvement; trades are searched per lowered term with *not an improvement* required; blocked moves are the improvements found with the pin and closed refusals lifted. Each list is capped (`--limit`, default 10), and each printed move's terms come from `designCost`, which the program's must equal, or the run throws.
5. **`--moves` takes a family with a paradigm, or two that share a position, and searches no fill.** Autonomous (following the design), medium. A family `familyDimensions` calls not searchable is refused with its reason. The fill is the program's and `searchMoves`'s (a job with its values and rate), for feature mode to supply.
