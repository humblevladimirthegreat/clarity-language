# Handoff: solver-laws

**Status:** IN PROGRESS, 2026-12-25, phase 1 done.
**Landable cut:** C2: D1, D4 and D5 hold through it.

## Work map

Each Done item of `docs/backlog/stories/solver-laws.md`, in order:

- D1: every law runs over its examples or pairs. Held (C1).
- D2: a break that a rule of the grammar makes has an exception with a page quote, as typed data; one that covers nothing fails. The types and the check are built (C1); the entries are C4's.
- D3: each break is fixed with a solver test, or is a story of the epic. The *order* breaks are fixed (C2); *same* is C3's and *differ* C4's.
- D4: a test for each law gives it a wrong answer and shows that it fails. Held (C1).
- D5: `npm test` runs a short part, and the full run keeps its results. Held (C1).
- D6: `docs/meta/solver.md` lists the laws and their exceptions. The laws are listed; the exceptions are C5's.
- D7: `npm run build` passes. C5, at the landing.
- D8: `npm run verify -- --since origin/main` passes. C5, at the landing.

Clusters, in order:

- C1 (D1, D4, D5): landable. Done.
- C2 (D3): landable. Done: the *order* breaks.
- C3 (D3): landable. The 11 *same* breaks: a range said from either end, a number written two ways, a `gl-` adjective before its noun.
- C4 (D2, D3): landable. The 251 *differ* breaks, sorted into exceptions, fixes and stories.
- C5 (D6, D7, D8): landable. The exceptions in `solver.md`, the epic's line, the full checks.

## Done items that hold

- D1: `npm run solver-laws -- --jobs 9` tries 16,628 cases over 2,510 statements (phase 1).
- D4: `src/solver-laws/laws.test.ts`, *a wrong answer fails its law*, one test a law.
- D5: `src/solver-laws/laws.test.ts`, *a short part of each law*; the answers are kept in `tmp/cache/solver-laws.json`.

## Closed files

- `src/solver-laws/laws.ts`
- `src/solver-laws/cases.ts`
- `src/solver-laws/exceptions.ts`
- `scripts/solver-laws.ts`
- `scripts/lib/truth-check-run.ts`
- `src/interpret/solve-marks.ts`

## Clusters left

- C3 (D3): `src/interpret/match.ts`, `src/interpret/value.ts`, `src/interpret/normalize.ts` or `src/interpret/translate.ts`, whichever writes the term, with a solver test each; then the `same` entry of `KNOWN_BREAKS` in `src/solver-laws/lists.ts` comes off.
- C4 (D2, D3): `src/solver-laws/lists.ts`, `src/interpret/` for each fault that is fixed, a story in `docs/backlog/stories/` for each that is not.
- C5 (D6, D7, D8): `docs/meta/solver.md`, `docs/backlog/epics/solver-testing.md`.

## Open files

- `src/solver-laws/lists.ts`: both entries of `KNOWN_BREAKS` are placeholders under the story id `solver-laws`: `same` over 3 rows, and `differ` over every row with a break, not sorted. Replace each with exceptions, or marks that name a real story of the epic. `LAW_EXCEPTIONS` is empty.
- `docs/meta/solver.md`: the section `#laws` needs the list of exceptions once C4 has them.

## Facts

- An entry of either list is `{ law }` with one of `rows: string[]`, `pairs: [string, string][]` (the two texts as the log prints them) or `slot: Slot`. An exception adds `why` and `quotes: [{ anchor: "page.md#id", quote }]`, whole sentences, held to the page by `npm test`. A mark adds `line: [a, b]`, a pair that breaks now, and `story`.
- To see the *differ* breaks, run `npm run solver-laws -- --law differ --law same --jobs 5`; `tmp/logs/solver-laws.txt` lists them under *known breaks*, each with its questions and answers and its row's id in brackets. `--sentences FILE` asks only the cases whose statements the file lists.
- Phase 1 changed how an atom finds its claims: `TermSource.also` (`translate-types.ts`) holds the claims of later readings that give the same term, and `sourcesOf` (`solve-marks.ts`) gives those whose reading states the held atom. `claimHits` (`solve-questions.ts`) and `fill` (`solve.ts`) ask each. That one cause was behind all 19 *order* breaks.
- *Names*, *more* and *clashes* had no break; 1,418 of the 2,015 *clashes* cases clash.
- The *same* breaks, row by row:
  - `hookJob.span` (7 pairs, `oel`, `uol`, `ual`, `oem`): the program writes `owuro(z(azozo),w(dt("hookJob:span","oel",ahela,w)))`, the range as a detail of its first end. So `zazozon oel zahelan vowurol.` answers `zahelan vowurol.` *unknown*, and its other order is another term. `ranges.md` says that `oel` "keeps both ends and everything between them", and that `uol` leaves out both ends; yet after `zazozon uol zahelan vowurol.` the solver answers `zazozon vowurol.` *yes*. That is a wrong answer beyond the law's.
  - `numeric.body.partsExponent` (2 pairs): `zradoyezaxonom` and `zrawubayadozaxonom` are one number in two spellings, and the term is `px(v("2.5"),ono)` for the first. Find what the second writes, and compare by value.
  - `word.gl` (2 pairs): `glonumul zodozel vowurol.` and `zodozel gonumul vowurol.`.
- The *differ* breaks by row, most first: the ten `overlay.*` channel rows (about 130: `intuition`, `deduced`, `reported`, `clues`, `pattern`, `live`, `memory`, with their strong and weak members), then the discourse hooks (about 90: `hook.instance`, `hook.add`, `hook.goFurther`, `hook.addToEarlier`, `hook.backToMain`, `hook.reword`, `hook.restate`, with their open members), then some 40 rows with one to four each.
- `HARMLESS_WORDS` (`src/interpret/word-test-lists.ts`) already quotes the page for the channels ("With all seven you can report the same event seven ways, and each one says what your claim rests on."), their strength, the mirative, and the hooks that keep both claims: reuse its quotes for the exceptions.
- 281 more *differ* cases are gaps: a part is reported left out, so no question can tell the two apart. They never fail.

## Decisions settled

- Which pairs a law speaks of (autonomous, a check's scope): the table of `docs/meta/solver.md#laws`.
- One command for the five laws, not a check for each (autonomous): they ask through one call and keep their answers one way. The epic's *same and different* is two laws in the code, `same` and `differ`, since each has its own breaks.
- An *unknown* is a gap only when its side reports a part the other side does not (autonomous): with the same parts reported on both sides, the report does not explain the difference, and it hid three *order* breaks.
- Every claim that states an atom answers a question about it (autonomous, a wrong answer that the page settles: both sentences are claimed).
