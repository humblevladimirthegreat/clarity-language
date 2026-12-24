# Solver word test: handoff

**Status:** IN PROGRESS, 2026-12-24, phase 1 (preflight written, no cluster started).
**Landable cut:** none (no cluster's commits are on the branch yet).

## Work map

- D1, a build job that removes and swaps words and fails on an unnoticed one: C1 (the walk), C4 (the job). Open.
- D2, the harmless list as typed data, with tests for an entry that covers nothing and a quote the page lost: C1. Open.
- D3, every unnoticed word is harmless, reported or known, and a known line that comes right fails: C2 (sorting), C3 (reporting). Open.
- D4, tests that `zar` for `zal` and `haxal` for `hal` are caught: C1. Open.
- D5, a test that a prose edit with no example changed does not run the job: C4. Open.
- D6, `docs/meta/solver.md` says what the job checks: C5. Open.
- D7, `npm run sweep -- --diff` shows only parts now reported left out: C3. Open.
- D8, `npm run build` passes: C5. Open.
- D9, `npm run verify -- --since origin/main` passes: C5. Open.

Clusters, with the forecast of 3 phases (size 2, inside the resize trigger, so not resized):

- C1 (D1, D2, D4): landable. The walk, the two typed lists and their tests, about 60k.
- C2 (D3): landable. The harmless entries, each with its page quote, about 100k; the list is data the walk reads.
- C3 (D3, D7): landable. The translator reports the parts it drops, about 100k in slices of the translator.
- C4 (D1, D5): not landable (the job fails until C2 and C3 have sorted every unnoticed word).
- C5 (D6, D8, D9): landable. The page, the checks and the landing.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D4): new `src/interpret/word-test.ts`, `src/interpret/word-test-lists.ts`, `src/interpret/word-test.test.ts`; reads `src/interpret/accounting-walk.ts`, `src/parse/slot-match.ts` (`slotMatches`), `src/forms/code-table.ts` (`CODE_TABLE`), `src/find/examples.ts` (`parseExample`), `src/grammar/check.ts` (`normalizeQuote`, `citeProblem`).
2. C2 (D3): `src/interpret/word-test-lists.ts`, reading the cited grammar sections by their agent summaries.
3. C3 (D3, D7): `src/interpret/translate.ts`, `src/interpret/translate-links.ts`, `src/interpret/translate-body.ts`, `src/interpret/translate-helpers.ts`, `src/interpret/accounting.test.ts`, by slices.
4. C4 (D1, D5): new `scripts/word-test.ts`; `scripts/lib/build-jobs.ts`, `scripts/lib/build-job-cache.ts`, `scripts/lib/build-job-cache.test.ts`, `scripts/build-job-reads.ts`, `scripts/lib/build-job-reads.json`, `package.json`, `docs/meta/test-caches.md`.
5. C5 (D6, D8, D9): `docs/meta/solver.md`, the `#known` table of `solver-testing.md`, the landing.

## Open files

None.

## Facts

- A prototype (`tmp/scratch/wt.ts`, not tracked) over the 2,674 whole examples that end as sentences: 10,266 removals, 5,736 still parse, 355 unnoticed in 39 kinds of word; 57,749 swaps, 19,430 still parse, 2,000 unnoticed in 119 kinds. The removals take about 7 s and the swaps about 31 s, after a walk of 10 to 15 s.
- The epic's count of 148 unnoticed removals came from another prototype over 2,228 sentences; the two were not compared.
- `zar` for `zal` in `zazozon zalazun zal vowurol.` and `haxal` for `hal` in `zazozon vozuyel hal blozulul.` each give the same program today.
- The programs hold no word position in the cases read, so a removal does not change a program by shifting an index.
- `Translation.notes` holds frames the program does not encode; `Translation.left` holds what was left out.
- A place on a described person is dropped with no report: `zazozon gedam bledavol blezahol bal vehohel.` writes only `ehohe(z(azozo))`.
- The build job cache keys a job on the blob hash of each file its record read, so a job that reads the grammar pages runs again on any prose edit.

## Decisions settled

- **A note is no report** (autonomous). Only `Translation.left` counts as the translation reporting a part. A linker goes to `notes`, so counting notes would hide the `#known` line `zazozon vehohel. xezem xun zazozor vowurol.`
- **What a swap changes** (autonomous). One part of a closed word at a time, its role kept: the whole member of an act word, a pronoun, an overlay sense or a hook, and of a join word its series, its ending, or its hook put in, changed or taken out. That covers both swaps D4 names.
- **Wrong answers not yet in `#known`** (autonomous). Each gets a line in the epic's `#known` table and a mark in the typed list, since `solver-wrong-answers` fixes what that table holds.
- **The job's key** (autonomous). The job table states that a job reads only the example sentences of the grammar pages, and the cache keys it on those sentences in place of the pages' blob hashes. The quote check of the harmless list reads prose, so it runs in `npm test`, not in the job.
