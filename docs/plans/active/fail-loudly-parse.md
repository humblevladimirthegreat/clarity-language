# fail-loudly-parse: the handoff

**Status:** IN PROGRESS, 2026-12-12, phase 1 done (C1 to C3 committed). Decided by agent: none.

Story `fail-loudly-parse.md`; findings `fail-loudly.md#findings-parse`, fix and proof `fail-loudly.md#cleanup`.

## Work map

- **D1** each finding in `fail-loudly.md#findings-parse` fixed or marked: C1, C2, C3; holds.
- **D2** a test for each high or medium fix: C1, C2, C3; holds.
- **D3** no `src/parse/` entry in `scripts/lint-fallbacks-baseline.json`: C3; holds.
- **D4** `npm run verify -- --changed` passes: holds; but the full `npm run verify` fails (C4).

## Done items that hold

- D1, D2, D3: phase 1 (commits `405c1a2f9`, `9c83ad770`, `9e6d0e51e`); `npm run lint:fallbacks` lists no `src/parse/` hit.
- D4: phase 1, `verify --changed` PASS (79 test files).

## Closed files

`src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss-labels.test.ts`, `src/parse/morph-gloss-tables.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss.test.ts`, `src/parse/fail-loudly.test.ts`, `src/parse/ambiguity.ts`, `src/parse/classify.ts`, `src/parse/cli-report.ts`, `src/parse/cli.ts`, `src/parse/context-report.ts`, `src/parse/enforce-rows.ts`, `src/parse/gloss-assemble.ts`, `src/parse/gloss-doc-misses.ts`, `src/parse/gloss-inverse.ts`, `src/parse/gloss-structure.ts`, `src/parse/hook-jobs.ts`, `src/parse/inspect.ts`, `src/parse/llm-examples.ts`, `src/parse/morph-gloss-blocks.ts`, `src/parse/slot-match.ts`, `src/parse/unknown-words.ts`, `src/parse/word-shape.ts`, `src/parse/word.ts`, `scripts/lint-fallbacks-baseline.json`.

## Clusters left

1. **C4, the shard that does not finish**: the full `npm run verify` fails twice with its `test` job's shard 3/5 never reporting (shards 1, 2, 4 and 5 pass); the log (`tmp/logs/verify-last.log`) ends mid-`src/interpret/solve.test.ts`, after *R4e-5: a holder's conditional runs in the view*, and that file passes alone (104/104). The baseline (reused from `39d1dc716`) had no test failure, so the hang or kill is likely this story's. Find shard 3's files (`scripts/test.mjs`, its shard split), run them, and find the test that hangs or throws outside a test; suspects are callers outside `src/parse/` that loop or retry on a gloss throw now that label misses throw (`GlossLabelError`, `UnknownWordError`) instead of returning a placeholder, such as the realizer, round trip, spell (`gloss-assemble.ts`'s `for (;;)`) and `src/game/`. Fix it in the file at fault (name a closed file under **Incidents**), then run the full verify. When it holds, the story lands: `git rm` this handoff.

## Open files

None.

## Facts

- `src/parse/morph-gloss-tables.ts` exports `labelOf(table, key, what)`, which throws `GlossLabelError` (exported, `extends Error`, not a parse rejection) on a missing key; `UnknownWordError` stays there.
- A gloss label miss in `morph-gloss-labels.ts` (verbal dependent, join series, restrictor, any `labelOf`) throws `GlossLabelError`; a hook form in no hook table and a root with no lexicon row throw `UnknownWordError` (a rejection); a lexicon row with no English throws a plain `Error`.
- `gloss-inverse.ts` `glossOne` (the index's every-spelling, every-context enumeration) is the one site that skips `GlossLabelError` as well as rejections.
- `morphGlossLine` glosses a rejected sentence word by word (`unlessRejected`); `strict` throws the rejection; any other throw in the parse rethrows. Proved with a `sakeRoots` set that throws a `TypeError` on the lateral `gewuhothazozon zazozon vowurol.` (read by `enforce-word.ts`, not by classify).
- `src/parse/try-parse.ts`: `isParseRejection`, `unlessRejected`, `tryParseWord`, `tryParseWithTables`; `src/assert.ts`: `assertNever`, `invariant`.
- `regloss-docs` (dry run) after C1: 0 rewrites, 13 rejected (the known `SELF` lines).

## Decisions settled

1. **`morphGlossLine` keeps its word-level gloss of a rejected sentence by default** (autonomous, code shape; medium). The non-strict default catches only parse rejections, and `strict` still throws them; flipping the default would move about 20 callers for no change in output.
2. **Label misses get their own class, `GlossLabelError`** (autonomous, code shape; medium). The gloss index tries spellings in contexts they never take (`al` as a range hook, `oe` as a verbal stand-in), which used to index junk (`al` → `al`); it alone skips the class, so no other caller can hide a missing row.
3. **A hook form in no table, or a root with no lexicon row, is an `UnknownWordError`** (autonomous, following the grammar; medium): the word has no reading to gloss, as an unlisted content root already is.
4. **The two catches in `inspect.ts` that show an error on the page are marked**, not narrowed (autonomous; medium): the inspector reads user-typed input and shows the error on its token or as the sentence warning. `cli.ts`'s batch catch is marked as reported user input.
