# Handoff: design-search-form-space

**Status:** IN PROGRESS, 2026-12-19, phase 1 preflight.
**Landable cut:** none (no cluster committed yet).

The form space of `design-search.md#form-space`, its pins (`design-search.md#pins`) and the hole finder (`design-search.md#holes`), built in `scripts/lib/design-search/` beside `cost.ts`.

## Work map

- D1 `--facts [FAMILY…]` writes the form space as Clingo facts: C1 (the model), C3 (the mode). Open.
- D2 five cell states, a test holding a sample to the parser's verdict: C1. Open.
- D3 hard constraints as facts or rules, a test refusing a breach of each: C2. Open.
- D4 pins as data in one file, Claritish forms read from `data/claritish-keywords.csv`: C2. Open.
- D5 a move that needs a closed cell reported as blocked, with its decision: C2. Open.
- D6 each family's dimensions stated, or the family listed as *not searchable*: C1. Open.
- D7 `--holes` with the predicted reading in English and its cost terms: C3. Open.
- D8 each hole carries an estimated frequency: C3. Open.
- D9 `docs/meta/design-search.md` states the form space, the cell states and the pins: C4. Open.
- D10 `npm run verify -- --changed` passes: every cluster. Open.

- C1 (D2, D6, part of D1): landable (new library files and tests only; nothing reads them yet).
- C2 (D3, D4, D5): landable (adds the program and the pins file; no caller changes shape).
- C3 (D1, D7, D8): landable (new modes of `design-search`; `--cost` unchanged).
- C4 (D9, D10): landable (docs only).

Forecast: C1 and C2 in phase 1, C3 and C4 in phase 2, which matches the story's `size` of 2.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the model** (D1, D2, D6, D10). New `scripts/lib/design-search/form-space.ts` (cells, their decomposition, their states) and `scripts/lib/design-search/dimensions.ts` (dimensions inferred from jobs, literal tables, their check), with `form-space.test.ts` and `dimensions.test.ts`; literal tables as `src/grammar/<family>/dimensions.ts` where a family states none. Reads `cost.ts` (`treeDesign`, `designCost`'s set naming), `frequency.ts` (`memberKeys`, `memberRate`), `src/grammar/render-reserved.ts` (`reservedEntries`, `takenBy`, `familyOf`), `src/forms/tables.ts`, `src/parse/code-table.ts` (`CODE_TABLE`'s `part`), `src/parse/index.ts` (`tryParse`).
2. **C2, the program and the pins** (D3, D4, D5, D10). New `scripts/lib/design-search/program.ts` (facts writer, hard-constraint rules, candidate check through `src/interpret/solve-clingo.ts`'s `call`), `scripts/lib/design-search/pins.ts`, `data/design-search-pins.json`, with `program.test.ts`.
3. **C3, the modes** (D1, D7, D8, D10). New `scripts/lib/design-search/holes.ts` and `holes.test.ts`; `scripts/design-search.ts` and `scripts/design-search.test.ts` gain `--facts [FAMILY…]`, `--holes` and `--check FILE`.
4. **C4, the docs** (D9, D10). `docs/meta/design-search.md` gains *The form space*, *Cell states*, *Dimensions*, *Pins*, *Holes*; `AGENTS.md` gains the pins file's row under *Data*.

## Open files

None.

## Facts

- The family is `familyOf` (`src/grammar/render-reserved.ts`): a folder of `src/grammar/`, else the file's name.
- A design's sets come from `treeDesign()` (`cost.ts`): `DATA_FORMS` (`closed.*`, `overlay.*`) and every form table but `form.*`.
- `CODE_TABLE` (`src/parse/code-table.ts`) gives a set's `part` (`word`, `sense`, `rootEnding`, `series`, `ending`, `seriesEnding`, `hook`) and `after` (role letters).
- A reservation row's spellings are its reject witnesses; `takenBy(files, form)` finds rows whose witness, or one of its words, spells a form; `ReservedEntry.decision` names a closed row's decision.
- `estimateJob(english, band, call, model, date)` in `estimate.ts` is the paid estimate of a job not yet in the language.
- The pins: the role letters are `form.roleLetter`; the name root is the 👓 *glasses* row (`agebe` today), resolved from the lexicon, never written in the pins file.

## Decisions settled

1. **Dimensions from the inventories.** A set's dimension along one exponent (letter, vowels or ending) is inferred from its jobs: members that share the other exponents form a group, the member whose job the others extend is its base, and an exponent value is a dimension value when at least two groups give it the same job suffix (`Strong`, `Named`, `ForNow`). Members that depart are reported as departing. Families the inference leaves with none get a literal table beside their rows where a paradigm is plain, checked against their accept witnesses. Class: review later (later stories score on it), medium.
2. **Taken by probe.** A cell's parser verdict comes from putting its spelling where a live member of its set stands in an accept witness of a row that names the set, one batch per family. Class: autonomous (code shape).
3. **A hole's frequency.** By default a hole takes the rate a new member of its set would get under `frequency.ts` (the largest rate of the keys of the rows that name the set with no root), marked as such; the paid per-job estimate (`estimateJob`) runs only behind a flag, under the spending guard. Class: autonomous (following the epic: no mode's default calls a model).
