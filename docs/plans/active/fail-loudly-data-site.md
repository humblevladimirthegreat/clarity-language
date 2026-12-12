# fail-loudly-data-site: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 preflight. *Decided by agent:* the four code clusters go to leaves; the owner alone lowers `scripts/lint-fallbacks-baseline.json`, once, after the merges.

## Work map

Findings: `fail-loudly.md#findings-data-site`; the fix rules: `fail-loudly.md#cleanup`. Lint hits in scope, listed by emptying the scoped baseline entries: 23 files.

- **D1** each finding fixed or marked `// fallback: <reason>`: C1 to C4, open.
- **D2** each high or medium fix has a test feeding the unexpected state: C1 to C4, open.
- **D3** the baseline holds no scoped entry: C1 to C4 fix the hits, C5 lowers the baseline, open.
- **D4** `npm run verify -- --changed` passes: C5, open.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 game** (leaf): `src/game/build.ts` (missing page, unresolved anchor or core root: throw; catch-all 81, 100), `src/game/engine.ts` (catch-all 72, 154, 164, 175, 189, 257, 277), `src/game/host.ts` (switch-default 88, 195: `assertNever`), `src/game/lint.ts` (31, 59, 66), `src/game/recast.ts` (97), `src/game/voice.ts` (89); tests `src/game/build.test.ts`, `src/game/engine.test.ts`, `src/game/recast.test.ts`. D1, D2, D3.
2. **C2 flashcards and site loaders** (leaf): `src/flashcards.ts` (326, `readRequired`), `src/flashcards-examples.ts` (58), `src/flashcards-claritish.ts` (223), `src/flashcards-letters.ts` (literal-default 190, 193, 194, 197, 224), `src/regloss.ts` (60, 95: list the dropped pairs), `src/core-vocabulary.ts` (`lookAlikeMoves`, ~427), `src/digit-pegs.ts` (literal-default 20), `docs/grammar/.vitepress/lib/claritish-flashcards.data.ts` (release tag `''`, ~41), `docs/grammar/.vitepress/lib/flashcards.data.ts` (title and anchor id defaults, ~119, 123); tests `src/flashcards.test.ts`, `src/flashcards-claritish.test.ts`, `src/core-vocabulary.test.ts`, `src/digit-pegs.test.ts`. D1, D2, D3.
3. **C3 TTS, journal editor and other src** (leaf): `src/tts/plan.ts` (catch-all 117, 121, 159; switch-default 252), `src/tts/spans.ts` (20), `src/claritish-editor/data.ts` (228, 278, 291, 314, 353, 388), `docs/grammar/.vitepress/composables/useClassifyTables.ts` (22), `docs/grammar/.vitepress/composables/useLearnerName.ts` (23, 32), `src/assert.ts` (14: its marker sits inside the catch; move it onto the `catch` line or the line above), `src/tmp-paths.ts` (78), `src/lexicon-place.ts` (459), `src/lexicon-search.ts` (overlay loader ~394 `continue`s an empty `sense_form` or `pos`: throw); tests beside each. D1, D2, D3.
4. **C4 scripts** (leaf): `scripts/lib/metaphor-assign-data.ts` (~105), `scripts/lib/metaphor-assign-prompts.ts`, `scripts/lib/lexicon-review-report.ts` (~64, 85), `scripts/lib/lexicon-review-subjects.ts` (literal-default 116, ~141), `scripts/lib/lexicon-review-store.ts` (~71), `scripts/lib/lexicon-review-runner.ts` (78), `scripts/convert-word.ts` (`requireCols` for the ~25 `(row["col"] ?? "").trim()` reads), `scripts/merge-drivers/lexicon-csv.ts` (48, 58: throw on short rows), `scripts/merge-drivers/sidebar.ts` (126); tests `scripts/lib/metaphor-assign-data.test.ts`, `scripts/lib/lexicon-review.test.ts`, `scripts/merge-drivers/lexicon-csv.test.ts`, `scripts/merge-drivers/sidebar.test.ts`; any data row the strict CSV read exposes, fixed in `data/`. D1, D2, D3.
5. **C5 baseline** (owner): `scripts/lint-fallbacks-baseline.json` via `npm run lint:fallbacks -- --write-baseline` after the merges; the full verify. D3, D4.

## Open files

None.

## Facts

- Helpers: `assertNever(value, what?)` and `invariant(cond, message)` in `src/assert.ts`; `readRequired(path)` and `listDirRequired(path)` in `src/fs-required.ts` (Node only); `tryParseWord`, `tryParseWithTables`, `unlessRejected(run)` and `isParseRejection(error)` in `src/parse/try-parse.ts` (browser-safe); `tryParse(text, tables?, options?)` in `src/parse/index.ts`; `parseCsv(content, file, { requireCols })` in `src/csv.ts`, which throws on a field-count mismatch; `readJsonl` in `scripts/lib/jsonl.ts`.
- The lint: `npx --no-install tsx scripts/lint-fallbacks.ts` (`npm run lint:fallbacks`); a `// fallback: <reason>` marker counts on the flagged line or the line above.

## Decisions settled

- The leaves leave the lint baseline alone; their `verify --changed` shows only *count fell* lines for their own files, which C5 clears. Class: the owner's (procedure), since every leaf would edit the same JSON.

## Decisions for the user

None.
