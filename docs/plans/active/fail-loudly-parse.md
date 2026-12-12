# fail-loudly-parse: the handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). Decided by agent: none.

Story `fail-loudly-parse.md`; findings `fail-loudly.md#findings-parse`, fix and proof `fail-loudly.md#cleanup`.

## Work map

- **D1** each finding in `fail-loudly.md#findings-parse` fixed or marked: C1, C2, C3; open.
- **D2** a test for each high or medium fix: with its cluster (C1, C2, C3); open.
- **D3** no `src/parse/` entry in `scripts/lint-fallbacks-baseline.json`: C4; open.
- **D4** `npm run verify -- --changed` passes: C4; open.

Lint hits under `src/parse/` at preflight (44, from `fallbacks()` of `scripts/lint-fallbacks.ts`): see the clusters' files below.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the label tables** (~31k): `src/parse/morph-gloss-labels.ts`, `src/parse/morph-gloss-tables.ts`, new test `src/parse/morph-gloss-labels.test.ts`. High: placeholder English on a closed-table miss (`"reach"`, `"hook"`, `"stance"`, `"host"`, `"list-verb"`, `"join-relation"`, `"sentence-content"`, `"that-same-content"`, `"greeting"`, `"ability"`) goes through one throwing label helper; `hookLabel` (switch at line 79) stops falling back to the raw hook form. Medium: holder host with no overlay row (line 536) throws; `rootSense` (around line 722) throws on a lexicon row with no English. Lint hits: labels 79 switch-default, 141, 144, 468, 469, 523 literal-default; tables 30, 302 (×2), 307 (×2) literal-default.
2. **C2, the gloss line** (~50k): `src/parse/morph-gloss.ts`, `src/parse/morph-gloss.test.ts`. High: `analyzeLine`'s parse catch (line 301) catches only parse rejections (`unlessRejected`/`isParseRejection`, `src/parse/try-parse.ts`); a bug thrown in the parse rethrows. Medium: `writingSpanLabel`'s catch (line 285) narrows the same way; `default: return [word.reading]` (line 556) ends in `assertNever`. Literal defaults at 482 (say word) and 494 (pointer) use C1's throwing helper. Tests: a parse stage that throws a `TypeError` makes `morphGlossLine` throw; a rejected sentence still glosses word by word.
3. **C3, the scattered sites** (~14k): bare catches in `ambiguity.ts:117`, `cli-report.ts:59`, `cli-report.ts:66`, `cli.ts:68`, `cli.ts:105`, `context-report.ts:168`, `gloss-assemble.ts:115`, `gloss-doc-misses.ts:59`, `gloss-doc-misses.ts:64`, `gloss-inverse.ts:70`, `gloss-inverse.ts:253`, `inspect.ts:748`, `inspect.ts:794`, `inspect.ts:810`, `llm-examples.ts:75`, `morph-gloss-blocks.ts:36`, `morph-gloss-blocks.ts:77`, `unknown-words.ts:45`, `word.ts:98` (`tryStartRule`), `word.ts:117`; switch defaults in `classify.ts:285`, `gloss-structure.ts:197` (`unitNodes`), `hook-jobs.ts:101`, `inspect.ts:319`, `word-shape.ts:66`; literal defaults in `enforce-rows.ts:687` (`ROWS.get(id)?.shape ?? "placement"`), `slot-match.ts:78`. All under `src/parse/`, with the tests beside each file. Each catch narrows to a rejection (or a peggy syntax error in `word.ts`) or is marked `// fallback: <reason>` where it reports the error to the user.
4. **C4, the baseline**: `npm run lint:fallbacks -- --write-baseline` drops the `src/parse/` entries of `scripts/lint-fallbacks-baseline.json`; then `npm run verify -- --changed` and the phase's full verify.

## Open files

None yet.

## Facts

- `src/parse/try-parse.ts` exports `isParseRejection(error)`, `unlessRejected(run)`, `tryParseWord(input)`, `tryParseWithTables(text, tables, options?)`; `src/parse/index.ts` exports `tryParse(text, tables?, options?)`.
- `src/assert.ts` exports `assertNever(value, what?)` and `invariant(cond, message)`.
- `npm run lint:fallbacks` (`scripts/lint-fallbacks.ts`, `fallbacks(root)` lists findings); `--write-baseline` lowers the baseline.

## Decisions settled

1. **`morphGlossLine` keeps its word-level gloss of a rejected sentence by default** (autonomous, code shape; medium). The non-strict default catches only parse rejections, and `strict` still throws them; flipping the default would move about 20 callers for no change in output, and the bug the finding names (a non-rejection throw hidden) is closed either way.
