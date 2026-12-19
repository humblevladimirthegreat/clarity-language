# design-search-oracle: handoff

**Status:** IN PROGRESS, 2026-12-19, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (check before a build says which): C1, open.
- D2 (`engine-diff --forms FILE`): C4, open.
- D3 (four verdicts, pass rule): C4, open.
- D4 (declared reading change reported apart): C4, open.
- D5 (sweep with a time budget and its share printed): C3, open.
- D6 (count per verdict, five examples of each failure): C4, open.
- D7 (a searched move built and judged in one process; a test for a cell swap): C2 builds, C4 judges and holds the test, open.
- D8 (a move on a set the drill does not report row-driven is *not buildable*, with the set's name): C2, open.
- D9 (`docs/meta/design-search.md` states the verdicts and the two ways a candidate is built): C5, open.
- D10 (`npm run verify -- --changed` passes): every cluster, open.

- C1 (D1): landable.
- C2 (D7 build, D8): landable.
- C3 (D5): landable.
- C4 (D2, D3, D4, D6, D7 judge): landable.
- C5 (D9): landable.

Forecast: C1 ~10k, C2 ~35k, C3 ~20k, C4 ~80k, C5 ~15k by `outline --cluster` (new files estimated), about 160k in all: two phases, as the story's `size` says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 (D1).** `scripts/lib/design-search/program.ts`, `scripts/lib/design-search/program.test.ts`. `checkCandidate` already refuses *taken* and *closed* (`blocked`) cells, but a *taken* refusal's detail is the spelling only. Make it say which: the parser accepts the probe (name the probe), or the root or compound it collides with (`Cell.takenBy`, form-space.ts:54). `checkCandidate` stays the in-process function the search calls.
2. **C2 (D7 build, D8).** `src/forms/drill.ts` (`tradedTables` 188-197, `hookWordMoves` 206-216, `recomposedPlaced` 224-240, `hostSet` 247-253, `movedOverlayRows` 259-268, `forward` 142-151), `src/forms/drill-sets.ts` (`movedInventory` 333-346, `tradedInventory` 352-362), new `scripts/lib/design-search/build.ts` and its test. Generalize the drill's trade from a cycle to any moves (form to form) of one set, and build a candidate's `ClassifyTables` and respeller `Inventory` from its `trade` in memory, no worktree. A set whose verdict in `src/forms/drill-baseline.json` is not `row-driven` is refused *not buildable*, naming the set.
3. **C3 (D5).** New `scripts/lib/design-search/sweep.ts` and its test; reads `familySets`, `findFrame`, `placeIn`, `framed` of `scripts/lib/design-search/form-space.ts` (100-161) without editing it. Each traded member's new spelling is put into every accept witness of its family's rows and of each family whose rows name its set as a partner, at the place the frame finds, and judged against the same witness with the member's old spelling under the base, carried forward. Runs to a time budget (seconds) and returns how many of the placements it ran.
4. **C4 (D2, D3, D4, D6, D7 judge).** `scripts/engine-diff.ts` (`runWith` 217-303, `cli` 419-485, `main` 532-605), `scripts/engine-diff.test.ts`, `scripts/lib/engine-diff-record.ts` (`textValue`, `LONG` at 104), `scripts/lib/design-search/cost.ts` (`Candidate` 56-60, `readCandidate` 74-78), new `scripts/lib/design-search/oracle.ts` and its test. The recorder takes given tables and sentences and can keep values unhashed; `--forms FILE` checks first (C1), refuses a set not buildable (C2), builds, respells, records base and candidate in one process, gives each sentence a verdict, runs the sweep (C3), prints a count per verdict and five examples of each failure, the declared changes apart, and exits 1 on an undeclared failure.
5. **C5 (D9, D10).** Each cluster runs `npm run verify -- --changed` before its commit; D10 holds once the last does. `docs/meta/design-search.md`: a section on the oracle (the check, the verdicts, the sweep and its budget, the declare key of a candidate file) and the two ways a candidate is built; a line for `--forms` in the opening list's neighbour, `engine-diff`'s flag.

## Open files

None.

## Facts

- `checkCandidate(design, candidate, pins, options)` in program.ts returns `Refusal[]` (`{ kind, set, job, detail }`, kinds `orthography`, `phonotactics`, `taken`, `collision`, `pin`, `blocked`); `refusalLine` prints one.
- A candidate file is `Candidate` of cost.ts: `{ name, trade?: { [set]: { [job]: spelling } }, rows? }`; `readCandidate(path)`, `applyCandidate(design, candidate)`, `treeDesign()`.
- The drill: `drillContext(corpus)` gives `DrillContext` (tables, corpus, index, madeOf, held, overlays, published, compounds); `tradedTables(set, cycle, ctx)` builds tables for a trade given as a form-to-form map; `movedInventory(name, madeOf, moves, rolesOf)` builds the respeller inventory; `senseRoles(set, index, overlays)`; `closedWordMoves(set, cycle, inventory?)`; `respellText(text, DEFAULT_INVENTORY, to)`; `forward(value, text, trade, to)` carries a base value through a trade (not exported yet).
- engine-diff's values come from `parseOne(text, tables)`, `solveValue(probe, tables)`, `realizeOne(item, tables)` in `scripts/lib/engine-diff-shard.ts`, and the read value in `runWith`; long values are hashed in the record, so a forwarded compare needs the base values unhashed, from the same process.
- `src/forms/drill-baseline.json`: `{ sets: { [set]: { verdict: "row-driven" | "differs" | "no-trade" | …, … } } }`; 53 sets row-driven at preflight.

## Decisions settled

1. **The base values come from the same process.** The record hashes long values, and a respelled sentence is compared with its own record carried through the trade (`forward`, as the drill does), so `--forms` records the base sentences under the default tables in the same run, unhashed, and does not read the saved record. Class: autonomous (Code shape). Reason: a hash cannot be carried through a respelling.
2. **Declaring a change.** A candidate file gains `declare`, a list of `{ "verdict": "changed" | "lost" | "gained", "text": "<the sentence as the base spells it>" }`; a matching line is reported under *declared*, apart from the failures. Class: autonomous (Code shape: a new optional key, which no other code reads yet). Reason: the base text is what the author of a candidate sees in the docs.
3. **Not buildable comes from the committed drill baseline.** D8 reads `src/forms/drill-baseline.json` rather than running the drill on each candidate. Class: autonomous (Code shape). Reason: the search calls the build on every candidate, and the baseline is the drill's own committed report.
4. **The sweep's reading.** "The one reading the candidate states" is the reading the same witness gives with the member's old spelling under the base, carried forward through the trade; a placement both reject is *same*. Class: autonomous (Following the design: the candidate states only that a member's spelling moves, so its reading is the member's old one).
5. **Texts the drill leaves out.** A text with a word the word parser rejects, or one the trade respells onto an act, stance or polar word it was not, is counted as *skipped* and printed with its count, as the drill leaves it out. Class: autonomous (Code shape). Reason: a cell swap on a row-driven set must pass, which the drill shows only with these left out.
