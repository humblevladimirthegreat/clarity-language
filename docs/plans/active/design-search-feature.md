# design-search-feature: handoff

**Status:** IN PROGRESS, 2026-12-20, phase 1 (preflight).

**Landable cut:** none (no cluster committed yet).

## Work map

- D1 (spec format; `--feature FILE` fails a spec that lacks a part, saying which): C1, open.
- D2 (sayable route: helper suggestion confirmed by the parser and the reader, with syllables and sections): C1, open.
- D3 (hole route: each paradigm hole whose predicted reading matches the job): C1, open.
- D4 (fill and eviction routes from the moves search, with the job's estimated frequency): C1, open.
- D5 (each route's cost terms; routes printed cheapest first by the cost order): C1, open.
- D6 (the report ends with the feature criteria as an unanswered checklist): C1, open.
- D7 (a test runs a spec for a job the language says and gets the sayable route first): C1, open.
- D8 (the procedure page states how to write a spec and read the report): C2, open.
- D9 (`npm run verify -- --changed` passes): C2, open.
- C1 (D1, D2, D3, D4, D5, D6, D7): landable (a new mode, its tests with it).
- C2 (D8, D9): landable (docs of the landed mode).

Forecast: C1 ~26k and C2 ~10k by `outline --cluster`, no fixed phase (no grammar row changes; the map is made here), so one phase, as `size` 1 says.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (D1, D2, D3, D4, D5, D6, D7): `scripts/lib/design-search/feature.ts` (new: spec parser, the four routes, the report lines), `scripts/lib/design-search/feature.test.ts` (new), `scripts/lib/design-search/moves.ts:467-509` (`searchMoves` gains an option to run only the fill list), `scripts/design-search.ts` (the `--feature FILE` mode and its flag), reading `scripts/lib/design-search/holes.ts`, `src/english-helper/verify.ts:186-222`, `src/english-helper/analyze.ts` (`analyzeEnglish`, `suggestionLinks`), `src/interpret/read.ts:1389-1395` (`readText`, `allReadings`).
2. **C2** (D8, D9): `docs/meta/procedures/design-search.md` (a feature search section; line 33 says feature mode calls `estimateJob`, reworded to the spec's `rate` line), `docs/meta/design-search.md` (a feature mode section beside holes and moves), `AGENTS.md` (the procedure row and the design search row name `--feature`).

## Open files

None.

## Facts

- The English helper never writes a sentence. Its analysis (`analyzeEnglish(loadHelperData(), english)`) gives each slot's suggestions, some with a `form` that is a whole sentence (`thawetham.` for *Thank you.*) and some with an `example` (`{ form, english, link }`). `verifyDraft(english, ageben, loadDefaultTables(), data, analysis)` flags each content word no English word suggested (`words[].check`), unknown words and a missing holder.
- The reader is `readText(text, tables)` in `src/interpret/read.ts`; a reading with nothing unread has `allReadings(readings).every((r) => r.unread.length === 0)`.
- `searchMoves` with `input.fill` lists fills and evictions that place the fill job under `result.fills` (kind `fill` or `evict`); `Found.before` and `.after` are family totals, so a route's terms are `after - before`.
- `FillJob = { set, job, rate, tuple? }`; the tuple is value ids joined by ` + ` (`tupleOf`), one per dimension of the set's paradigm; the rate must be whole thousandths.
- `--holes` finds 4 holes on the tree today (`oer`, `uar`, `uor` in `parser.HOOK_EXTRA_NOUN`, `eror` in `overlay.clauseHinge`); a hole's `reading` is its values' English joined by `, `.
- The searchable families: causation, dependents, relations (all `overlay.clauseHinge`), hooks (`closed.discourseHook`, `closed.polar`, `parser.HOOK_EXTRA_NOUN`, `parser.TIME_HOOKS`), knowing (`overlay.evidential`), plurality (`closed.pronoun`), residue (`overlay.phasal`).

## Decisions settled

- **The spec format** (autonomous, code shape): a text file of `key: value` lines, `job:` (one sentence), `band:` (beginner, intermediate or advanced), `examples:` followed by three or more `- ` lines, and optionally `values:` (comma-separated, when it is a paradigm), `families:` (to narrow the fill search) and `rate:` (with optional `low` and `high`). An unknown key or a missing required part fails, naming it. Reason: the epic leaves the shape open and nothing else reads the file.
- **What confirms a sayable route** (autonomous, following the epic): a candidate is each helper suggestion whose `form` is a whole sentence and each suggestion's `example`; it is confirmed when `verifyDraft` finds no parse error, no unknown word, no content word to check and no missing holder, and the reader leaves nothing unread. The shortest confirmed candidate stands for the example. Reason: `--verify` is the helper's own check of a draft beside its English, so an example sentence attached to a different job does not pass.
- **The job's rate** (autonomous, following the epic): from the spec's `rate:` line, else the band's median (`rateTable`'s band prior), the report saying which and naming `npm run job-frequency -- --job … --band …`; no model call, since the epic's pipeline marks `--feature` unpaid.
- **The route order** (autonomous, following the epic): routes sort by their ranked terms in the cost order, and the fixed order (sayable, hole, fill, eviction) breaks a tie.
