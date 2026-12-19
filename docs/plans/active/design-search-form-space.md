# Handoff: design-search-form-space

**Status:** IN PROGRESS, 2026-12-19, phase 1 done (C1, C2).
**Landable cut:** C2: D2, D3, D4, D5 and D6 hold through it.

The form space of `design-search.md#form-space`, its pins (`design-search.md#pins`) and the hole finder (`design-search.md#holes`), built in `scripts/lib/design-search/` beside `cost.ts`.

## Work map

- D1 `--facts [FAMILY…]` writes the form space as Clingo facts: the facts are written (`program`, C2); the mode is C3. Open.
- D2 five cell states, a test holding a sample to the parser's verdict: C1. Holds.
- D3 hard constraints as rules, a test refusing a breach of each: C2. Holds.
- D4 pins as data in one file, Claritish forms read from `data/claritish-keywords.csv`: C2. Holds.
- D5 a move that needs a closed cell reported as blocked, with its decision: C2 (`refusalLine`: *blocked by D-1*); C3 prints it from `--check`. Holds in the library.
- D6 each family's dimensions stated, or the family listed as *not searchable*: C1. Holds; C3 prints the not-searchable list.
- D7 `--holes` with the predicted reading in English and its cost terms: C3. Open.
- D8 each hole carries an estimated frequency: C3. Open.
- D9 `docs/meta/design-search.md` states the form space, the cell states and the pins: C4 (form space, cell states, dimensions, pins and the program are written; holes and the modes are left). Open.
- D10 `npm run verify -- --changed` passes: passed after C1 and after C2; every later cluster. Open.

- C1 (D2, D6): landable.
- C2 (D3, D4, D5): landable.
- C3 (D1, D7, D8): landable (new modes of `design-search`; `--cost` unchanged).
- C4 (D9, D10): landable (docs only).

## Done items that hold

- D2: `scripts/lib/design-search/form-space.test.ts` (a fixture with every state, and a sample of the tree's `hooks` cells held to `tryParse`).
- D3: `scripts/lib/design-search/program.test.ts` (a breach of each kind refused; the integrity constraint leaves a breaking candidate no world).
- D4: `program.test.ts` reads `data/design-search-pins.json` and the Claritish keywords file.
- D5: `program.test.ts` (`blocked by D-1`).
- D6: `scripts/lib/design-search/dimensions.test.ts`.

## Closed files

- `scripts/lib/design-search/form-space.ts`
- `scripts/lib/design-search/form-space.test.ts`
- `scripts/lib/design-search/dimensions.ts`
- `scripts/lib/design-search/dimensions.test.ts`
- `scripts/lib/design-search/pins.ts`
- `scripts/lib/design-search/program.ts`
- `scripts/lib/design-search/program.test.ts`
- `data/design-search-pins.json`
- `src/grammar/plurality-dimensions.ts`
- `src/grammar/types.ts`

## Clusters left

1. **C3, the modes** (D1, D7, D8, D10). New `scripts/lib/design-search/holes.ts` and `holes.test.ts`; `scripts/design-search.ts` and `scripts/design-search.test.ts` gain `--facts [FAMILY…]` (writes `program(...)` over the families' spaces to a file under `tmp/`, with `tmpPath()`, and prints each set with no cells and each *not searchable* family with its reason), `--holes [FAMILY…]` and `--check FILE` (a candidate file as `--candidate` reads it: prints each `refusalLine`, or that it breaks no hard constraint). `run` today refuses without `--cost` (`cli.refuse("give a mode: --cost")`, `scripts/design-search.ts:52`); the modes go beside it.
2. **C4, the docs** (D9, D10). `docs/meta/design-search.md` gains *Holes* (under *The form space*, after *The program*) and a line on each new mode in its opening paragraph or a modes list; `AGENTS.md` gains the pins file's row under *Data* (`data/design-search-pins.json`: the pins of the design search, `docs/meta/design-search.md#pins`), and its `design-search.md` row under *Editor notes* adds the form space, the pins and the holes.

## Open files

- `docs/meta/design-search.md`: holds *The form space* (`#form-space`), *Cell states* (`#cell-states`), *Dimensions* (`#dimensions`), *Pins* (`#pins`) and *The program* (`#program`), between *Frequency* and *Spending*. Left: a *Holes* section (`#holes`) after *The program*, and the modes `--facts`, `--holes`, `--check` named, in C4.

## Facts

- `form-space.ts`: `CELL_STATES` (`live`, `closed`, `open`, `taken`, `free`, the order a cell takes the first that holds); `splitForm(form) → { letter, vowels, ending } | undefined`; `lettersOf`; `familySets(design) → Map<family, sets[]>`; `familySpace(design, family, options: SpaceOptions) → SetSpace[]`. `SpaceOptions = { table: RateTable; parses?; stems?; keys?: { keys, bands }; extra?: Record<set, spellings[]> }`. `SetSpace = { family, set, position?, frame?, cells: Cell[], why? }` (`why` when the set has no cells). `Cell` has `family, set, position, spelling, letter, vowels, ending, state, probe`, and `job, keys, band, rate` (live), `row, decision` (open, closed), `takenBy` (`parser` or a lexicon row's line). The whole tree's space is about 600 cells and takes about 2 s.
- `dimensions.ts`: `familyDimensions(design) → { family, paradigms: Paradigm[], notSearchable? }[]`, every family listed; `Paradigm = { family, name, sets, source: "jobs" | "table", dimensions: Dimension[], departs: string[] }`; `Dimension = { name, exponents: Exponent[], values: Record<key, { english, job? }> }`; `keyOf(parts, exponents)` is the exponents' spellings run together; `wordsOf(job)` gives a camelCase job as English words. A jobs paradigm has two dimensions: the stem (the other two exponents, `values[key].job` the base job) and the exponent (`values[key].job` the suffix, `""` for the plain one, English `plain`). A hole's predicted job is stem job + suffix.
- Holes, by `design-search.md#holes`: an *open* or *free* cell of a paradigm's set, each of whose dimension keys has a value, with a live neighbour along each dimension (a live cell of the paradigm sharing every other dimension's key). Reading: the values' English joined (`out of, named`). Cost terms: exceptions +0, rules +0, inventory +0, speaker + `syllables(spelling)` (`cost.ts`) times its rate.
- `program.ts`: `program(design, spaces, pins, sets?) → string`, `candidateFacts(candidate)`, `candidateSpaces(design, candidate, options)`, `checkCandidate(design, candidate, pins, options) → Promise<Refusal[]>`, `solveRefusals(text)`, `refusalLine(r)`, `HARD_CONSTRAINT`, `REFUSALS`. `Refusal = { kind, set, job, detail }`.
- `pins.ts`: `readPins(file?)`, `resolvePins(design, pins) → Pinned = { rules, jobs, forms }`, `PINS_FILE`.
- The first Clingo call of a process takes about 2.4 s (the wasm load); `program.test.ts` takes about 9 s on a busy machine, over the 5 s a file of `testing.md#test-cost` (hygiene only; no allowlist row was added).
- `estimateJob(english, band, call, model, date)` in `estimate.ts` is the paid estimate of a job not yet in the language, behind `guardSpend` (`spending.ts`).

## Decisions settled

1. **Dimensions from the inventories.** A set's dimension along one exponent is read off its jobs (a value counts when two groups or more give it the same suffix and most agree); families the jobs leave with none get a literal table only where a two-way paradigm is plain and its values are taught in the family's witnesses: plurality's person by set (`src/grammar/plurality-dimensions.ts`). Class: review later, medium; ledger line `design-search-form-space-1`.
2. **Taken by probe.** A cell's parser verdict comes from its frame: the first accept witness of an allowed row naming the set that spells a member at a place and parses, with the cell's spelling where the member stood. Open and closed cells come from the family's own reservation rows. Class: autonomous (code shape).
3. **A hole's frequency.** By default a hole takes the rate a new member of its set would get under `frequency.ts` (the largest rate of the keys of the rows that name the set with no root), marked as such; the paid per-job estimate (`estimateJob`) runs only behind a flag, under the spending guard. Class: autonomous (following the epic: no mode's default calls a model).
4. **A family of one file** (`src/grammar/plurality.ts`) keeps its literal table beside it as `src/grammar/<family>-dimensions.ts`, a data file the grammar-literal lint holds to `satisfies`. Class: autonomous (code shape).
