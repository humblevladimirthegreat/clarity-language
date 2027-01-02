---
{
  "epic": "follow-ups.md",
  "after": [
    "runner-reports-follow-ups-2026-12-29"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes 13 follow-ups in this repo's checks: the test runs and what they record, the scoped check and the type check, and the lints with the list of references.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

Take first the three urgent items, all in Part 1: a failed shard's output that loses its end in the build's log, a test whose record misses files, so that the scoped check and the cache can skip it, and the scoped check of a lexicon edit, which ends with no result.

It waits on `runner-reports-follow-ups-2026-12-29`, which changes `scripts/test.mjs` and `scripts/backlog-data.test.ts`. `effect-foundation` names `scripts/lib/build-jobs.ts` and `scripts/lib/changed-scope.ts`, and `forms-tree-trade-trial-13` the first of them; neither has a priority yet, so it does not wait on them, and the one built second rebases.

Parts, in order: Part 1, The test runs and what they record; Part 2, The scoped check, the type check and two runs at once; Part 3, The lints and the list of references.

## Part 1: The test runs and what they record

**Items:**

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_forms-tree-trade-trial-4.md` sketch 1): **urgent:** it hides a check's failure: a failed test shard's output can lose its end in the build's log. `scripts/test.mjs` writes it to a pipe and then calls `process.exit` (the file's last line), which drops what the pipe has not taken: a build counted 8 failing tests in 6 files where there were 9 in 7, and the whole suite ran twice more (about 9.3 critical-path minutes). A small script still shows the loss: 146 KB of 3 MB arrived when the reader was slow. Set `process.exitCode` instead, or wait for stdout to drain first, and look at the exits at the end of `scripts/build.mjs` too. The test: a child writes over 1 MB to a pipe and fails, and its last line arrives. Needs-user reason: "it changes how the shared test runner ends, which is no kind on the unattended list".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_runner-any-project.md` sketch 2): a test that starts `node` without the read recorder's preload has a record that misses files, so neither the scoped check nor the result cache runs it when they change (about 137k weighted tokens and 5.4 critical-path minutes in one run). Have `npm run test-doc-reads -- --write` (`scripts/test-doc-reads.ts`) name such a test and say to keep `NODE_OPTIONS` or state the reads on a `// reads:` line; `noteSpawn` in `scripts/lib/doc-reads-preload.cjs` already tells the two starts apart for the build's jobs. Count first how many tests do it on purpose (medium confidence). Needs-user reason: "a new finding in the tool that decides which tests a check may skip, no kind on the unattended list".
- 2026-12-31 (the English helper's word gaps): the scoped check of a lexicon edit runs out of heap. `npm run verify -- --since main`, which `npm run land` calls, picked 447 test files for an edit of `data/lexicon-published.csv` and ran them in two processes; the first passed `HEAP_MB` (2048, `scripts/test.mjs`) after 370 s and ended with no result. The full build runs the same tests in five processes and passes. `TEST_HEAP_MB=4096` gets past it; a scoped run this long should split its files as a full run does.
- 2027-01-01 (`scoped-check-runs-pinned-tests`, C1): a full `npm test -- --memory` fails on `scripts/lib/shares.test.ts` (*gives a fork's answer, and one that throws rejects and stops the others*), which passes without the flag. The process the test forks ends with code 7 where the test expects 1; it seems to inherit the shard's preload `scripts/lib/test-memory-preload.mjs`, whose import of `node:test` sets an error handler of its own (cause not checked). The heap readings are still written.
- 2026-12-29 (`checks-follow-ups-2026-12-29`, phase 1): a build on a machine of 16 GB now runs one job at a time (`jobsAtOnce` in `scripts/lib/build-jobs.ts`), and `verify --baseline` passed there in 459 s, but with little room: it held 9,038 MB at its peak, of the 9,400 at which the memory guard stops it. Which step holds that is not measured, a lone job or the test shards, so a step that grows by 4% brings the stop back. Measure each step (`MEM_GUARD_PEAKS=1`), then lower the highest.

**Files:** `scripts/test.mjs`, `scripts/build.mjs`, `scripts/test-doc-reads.ts`, `scripts/lib/doc-reads-preload.cjs`, `scripts/lib/shares.test.ts`, `scripts/lib/test-memory-preload.mjs`, `scripts/lib/build-jobs.ts`

## Part 2: The scoped check, the type check and two runs at once

**Items:**

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_claims-intermediate-first.md` sketch 5): a scoped check whose `grammar rows` job fails lists the passing line `grammar-rows --render … up to date, 0 missing` as a new finding, and four agents looked for its cause (about 55k weighted tokens). Have `ROWS_FRAME_KEY` in `scripts/lib/changed-scope.ts` take in the `--render` summary, as it does those of `--check` and `--prose`, with a test that a stale block or stamp keeps its own key. Needs-user reason: "it changes which lines a scoped check counts as new".
- 2027-01-01 (`backlog-only-scoped-check`, phase 1): `markedTests` in `scripts/lint-ageben-marks.ts` takes the source files of `formsRetieInputs` (`scripts/lib/retie-inputs.ts`), which reads every Markdown page too, the backlog and plan folders among them, so `lint ageben marks` runs on each backlog edit though it checks tests alone. Give it the source files without the pages, then take it out of `READER_JOBS` in `scripts/lib/verify-reuse.ts`.
- 2027-01-01 (`backlog-only-scoped-check`, phase 1): nothing checks that `READER_JOBS` in `scripts/lib/verify-reuse.ts` names every lint job that reads the backlog or plan folders: `lint ageben marks` was missing until a recording by hand found it. Hold the list against the reads each build records (`openRecording` in `scripts/lib/build-job-cache.ts`), so that a job that starts to read them fails the build until it is listed.
- 2026-12-30 (`rulings-hooks-and-places`, phase 2): `npm run typecheck` can report errors that a type check from scratch does not. After edits to five files under `src/parse/` alone, `tsc --noEmit` (incremental, `tsconfig.json`) failed twice on `GRAMMAR_SOURCES` in `src/grammar/index.ts`, which nobody had changed (`TS2859: Excessive complexity comparing types`, line 85, and `TS2322` on a file's `claims`, line 162), while `npx tsc --noEmit --incremental false` passed on the same tree, and the incremental run passed again once a grammar file had changed. The cause is not known; the size of the literal types compared with `GrammarFile` there is the likely place to look, since the next claims make them larger.
- 2026-12-29 (retro of `solver-unread-sentences-2026-12-28.md`): two runs of `node scripts/reading.mjs` started at once after a source change can fail with `SyntaxError: Unexpected end of input`: `runBundled` in `scripts/lib/run-bundled.mjs` has esbuild write `dist/<name>/cli.bundle.mjs` in place, so one run imports the file while the other still writes it. Every script that uses `runBundled` shares the fault. Build into a folder of the run's own beside it and rename each bundle into place, with a test in `scripts/lib/run-bundled.test.ts`.

**Files:** `scripts/lib/changed-scope.ts`, `scripts/lint-ageben-marks.ts`, `scripts/lib/retie-inputs.ts`, `scripts/lib/verify-reuse.ts`, `scripts/lib/build-job-cache.ts`, `src/grammar/index.ts`, `tsconfig.json`, `scripts/lib/run-bundled.mjs`, `scripts/lib/run-bundled.test.ts`

## Part 3: The lints and the list of references

**Items:**

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_forms-trade-retie-gaps-12.md` sketch 1): `lint meta docs` refuses a true sentence that names a method of JavaScript's own types: `endsWith(` gives *no declaration of endsWith*, and `word.endsWith` *no member endsWith* (both still do; about 88k weighted tokens in one run). In `scripts/lib/meta-docs-identifiers.ts`, count as declared the property names of the prototypes of `String`, `Array`, `Map`, `Set`, `RegExp`, `Promise` and `Number`, read at run time, for a call and for a dotted reference whose first name the code declares. Test both spans, and that a made-up method still fails. Needs-user reason: "it makes a check accept more".
- 2027-01-01 (`backlog-only-scoped-check`, phase 1): a cite of a backlog section in backticks, `` `optimization.md#no-such-section` `` in a story, passes every check though the epic has no such section: `lint anchors` judges Markdown links alone, and `scripts/backlog-data.test.ts` the citations of a decision alone. Have `lint anchors` judge such a cite in an epic or a story that is not done.
- 2027-01-01 (retro of `hygiene-trim-engine-pages-2.md`): `npm run page-refs` on a meta page leaves out some references, so moving a section needs a grep beside it: those in a `.tsv` (`equal-readings.md#the-normal-pass`, `src/grammar/agent-rulings.tsv` line 33) or a `.jsonl` (the same id, `src/grammar/fixtures/expand-rows.jsonl` line 1003), and a cite in a test's data (`solver-encoding.md#the-generic-rules`, `scripts/solve-rows.test.ts` line 20). It also lists a page given to a template call under the page, not its id (`fromIdeas("docs/meta/procedures/retie-forms.md", "run")`, `scripts/lib/design-search/dossier.ts` line 186). Have `metaRefs` in `scripts/page-refs.ts` list them (its code cites come from `loadCodeCites` and `codeCitesOf` in `scripts/lib/meta-docs-code-cites.ts`), with a test.

**Files:** `scripts/lib/meta-docs-identifiers.ts`, `scripts/lint-anchors.ts`, `scripts/page-refs.ts`, `scripts/lib/meta-docs-code-cites.ts`

## Dropped

- Part 1, *it hides a check's failure: a failed test shard's output can lose its end in the build's log*: fixed by `5ec38f807` on 2026-12-27. `defineCli` writes stdout and stderr blocking (`writeInFull`), with a test of 1 MB into a pipe in `src/define-cli.test.ts`. Measured: a failing test of 3 MB, read slowly through `TEST_REPORT=raw node scripts/test.mjs`, arrived whole, its last line too; a plain script with no `defineCli` lost all but 146 KB.
- Part 2, *a scoped check whose `grammar rows` job fails lists the passing line*: fixed by `2746e5a6a` on 2026-12-31. `NOISE` in `scripts/lib/verify.ts` takes in the summary line of each `grammar-rows` flag, so the `--render` one gets no key, and a stale stamp beside it keeps its own (both tried with `jobKeys`).
- Part 1, *the scoped check of a lexicon edit runs out of heap*: fixed by `ebb6d73b0` on 2027-01-01, which runs a list of over 100 test files in three shards. Measured: with one alias added in `data/lexicon-published.csv`, `npm run verify -- --changed` ran 428 test files and ended with its verdict in 277 s under the default heap limit, naming only the WordNet index that the edit makes stale.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix has a test that shows it
- Part 1: a child that writes over 1 MB to a pipe and fails has its last line in the log
- Part 1: the scoped check that an edit of `data/lexicon-published.csv` selects ends with a result under the default heap limit, with no probe commit left on the branch
- Part 1: `npm test -- --memory` passes
- Part 1: the peak memory of each step of `npm run verify -- --baseline` on a machine of 16 GB is stated, and the highest is lower than the 9,038 MB the item names
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fix has a test that shows it
- Part 2: `npm run typecheck` and `npx tsc --noEmit --incremental false` report the same errors after an edit of `src/parse/` alone
- Part 2: `npm test -- scripts/lib/run-bundled.test.ts` passes
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fix has a test that shows it, and for a lint also a test of a fault beside it that it still finds
- `npm run build` and `npm test` pass
- `npm run verify -- --changed`
