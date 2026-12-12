# fail-loudly-parse: the handoff

**Status:** IN PROGRESS, 2026-12-12, phase 1 done (C1 to C4 committed). Decided by agent: none.

Story `fail-loudly-parse.md`; findings `fail-loudly.md#findings-parse`, fix and proof `fail-loudly.md#cleanup`.

## Work map

- **D1** each finding in `fail-loudly.md#findings-parse` fixed or marked: C1, C2, C3; holds.
- **D2** a test for each high or medium fix: C1, C2, C3; holds.
- **D3** no `src/parse/` entry in `scripts/lint-fallbacks-baseline.json`: C3; holds.
- **D4** `npm run verify -- --changed` passes: holds; the full test run's one failure is fixed (C4).

## Done items that hold

- D1, D2, D3: phase 1 (commits `405c1a2f9`, `9c83ad770`, `9e6d0e51e`); `npm run lint:fallbacks` lists no `src/parse/` hit.
- D4: phase 1, `verify --changed` PASS (79 test files); after C4, `verify --since main` PASS (94 test files).

## Closed files

`src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss-labels.test.ts`, `src/parse/morph-gloss-tables.ts`, `src/parse/morph-gloss.ts`, `src/parse/morph-gloss.test.ts`, `src/parse/fail-loudly.test.ts`, `src/parse/ambiguity.ts`, `src/parse/classify.ts`, `src/parse/cli-report.ts`, `src/parse/cli.ts`, `src/parse/context-report.ts`, `src/parse/enforce-rows.ts`, `src/parse/gloss-assemble.ts`, `src/parse/gloss-doc-misses.ts`, `src/parse/gloss-inverse.ts`, `src/parse/gloss-structure.ts`, `src/parse/hook-jobs.ts`, `src/parse/inspect.ts`, `src/parse/llm-examples.ts`, `src/parse/morph-gloss-blocks.ts`, `src/parse/slot-match.ts`, `src/parse/unknown-words.ts`, `src/parse/word-shape.ts`, `src/parse/word.ts`, `scripts/lint-fallbacks-baseline.json`, `src/spec/ir.ts`, `src/spec/ir.test.ts`.

## Clusters left

1. **Landing.** C4 is done (`bc3ec70c9`): shard 3/5 did not hang; its one failure was `src/spec/check.test.ts`, where `topicOf` (`src/spec/ir.ts`) passed `rootSense` a compound topic's joined root (`aruxudere`) and a name not marked as one, which now throw `UnknownWordError`. Run the full `npm run verify`; when it holds, the story lands: `git rm` this handoff.

## Open files

None.

## Facts

- `src/parse/morph-gloss-tables.ts` exports `labelOf(table, key, what)`, which throws `GlossLabelError` (exported, `extends Error`, not a parse rejection) on a missing key; `UnknownWordError` stays there.
- A gloss label miss in `morph-gloss-labels.ts` (verbal dependent, join series, restrictor, any `labelOf`) throws `GlossLabelError`; a hook form in no hook table and a root with no lexicon row throw `UnknownWordError` (a rejection); a lexicon row with no English throws a plain `Error`.
- `gloss-inverse.ts` `glossOne` (the index's every-spelling, every-context enumeration) is the one site that skips `GlossLabelError` as well as rejections.
- `morphGlossLine` glosses a rejected sentence word by word (`unlessRejected`); `strict` throws the rejection; any other throw in the parse rethrows. Proved with a `sakeRoots` set that throws a `TypeError` on the lateral `gewuhothazozon zazozon vowurol.` (read by `enforce-word.ts`, not by classify).
- `src/parse/try-parse.ts`: `isParseRejection`, `unlessRejected`, `tryParseWord`, `tryParseWithTables`; `src/assert.ts`: `assertNever`, `invariant`.
- A topic link's `root` for an x-compound is its roots joined by `x` (`read-context.ts:529`, `values.built === "compound"`); no lexicon root holds an `x`, so `topicOf` splits on it and glosses each root, titling a name (`Ana-x-Ageran`).
- `regloss-docs` (dry run) after C1: 0 rewrites, 13 rejected (the known `SELF` lines).

## Decisions settled

1. **`morphGlossLine` keeps its word-level gloss of a rejected sentence by default** (autonomous, code shape; medium). The non-strict default catches only parse rejections, and `strict` still throws them; flipping the default would move about 20 callers for no change in output.
2. **Label misses get their own class, `GlossLabelError`** (autonomous, code shape; medium). The gloss index tries spellings in contexts they never take (`al` as a range hook, `oe` as a verbal stand-in), which used to index junk (`al` → `al`); it alone skips the class, so no other caller can hide a missing row.
3. **A hook form in no table, or a root with no lexicon row, is an `UnknownWordError`** (autonomous, following the grammar; medium): the word has no reading to gloss, as an unlisted content root already is.
4. **The two catches in `inspect.ts` that show an error on the page are marked**, not narrowed (autonomous; medium): the inspector reads user-typed input and shows the error on its token or as the sentence warning. `cli.ts`'s batch catch is marked as reported user input.
