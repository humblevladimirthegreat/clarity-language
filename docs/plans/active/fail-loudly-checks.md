# fail-loudly-checks: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none yet.

## Work map

Findings: `fail-loudly.md#findings-checks`. Lint hits in the story's files, 2026-12-11 (34): `scripts/cheat-sheet-blocks.ts:473`; `scripts/engine-diff.ts:144, 253, 414`; `src/grammar/check-word-shape.ts:126, 150`; `src/grammar/check.ts:144, 209` (literal-default), `:624, 664, 674, 687`; `src/grammar/expand.ts:16`; `src/grammar/render.ts:296`; `src/lint/ageben-docs.ts:107, 170, 247, 364, 458, 476, 653`; `src/lint/free-english.ts:411`; `src/lint/grammar-literals.ts:55`; `src/lint/number-speech-docs.ts:60` (literal-default), `:89, 180`; `src/lint/practice-item-rules.ts:156`, `:184` (switch-default); `src/lint/prose-style.ts:215, 217` (literal-default); `src/lint/retie-format.ts:36`; `src/lint/template-trace.ts:104`; `src/lint/terminology-docs.ts:158`; `src/lint/word-order.ts:289`. `scripts/grammar-rows.ts` has no lint hit; its findings are not lint shapes.

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each finding fixed or marked | C1, C2, C3, C4 | open |
| D2 | a test per high or medium fix | C1, C2, C3, C4 | open |
| D3 | no baseline entry for the story's paths | C5 | open |
| D4 | `npm run verify -- --changed` passes | C5 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1** (owner), src/grammar: `src/grammar/check.ts` (`parseError`, `acceptedWith`, `missesLexicon`, `wordFailure`, the decisions page read at `:110`, `GRAMMAR_SETS[x]?.members ?? []` at `:144, 209`), `src/grammar/check-word-shape.ts` (`lays`, `:126`), `src/grammar/expand.ts:16`, `src/grammar/render.ts:296`, with `src/grammar/check.test.ts`, `src/grammar/render.test.ts`, `src/grammar/expand.test.ts`. Size ~42k. D1, D2.
2. **C2** (owner), `scripts/grammar-rows.ts` (`--render` off and unplaced blocks at `:408`, `readPage` at `:169`) with `scripts/grammar-rows.test.ts`. Size ~17k. D1, D2.
3. **C3** (leaf), `scripts/engine-diff.ts` (`letterOf` `:142`, hits `:144, 253, 414`) with `scripts/engine-diff.test.ts`; `scripts/cheat-sheet-blocks.ts` (`:68, 82, 136`, hit `:473`). Size ~17k. D1, D2.
4. **C4** (leaf), src/lint: `ageben-docs.ts`, `free-english.ts`, `grammar-literals.ts`, `number-speech-docs.ts`, `practice-item-rules.ts` (`lintFixIt` ignores `sameReadings().error` at `:112`), `prose-style.ts`, `retie-format.ts`, `template-trace.ts`, `terminology-docs.ts`, `word-order.ts`, each with its `.test.ts`. Size ~39k. D1, D2.
5. **C5** (owner, last): `scripts/lint-fallbacks-baseline.json` lowered with `npm run lint:fallbacks -- --write-baseline`; the full verify. D3, D4.

## Open files

None.

## Facts

- Helpers, all landed: `tryParse`, `tryParseWord`, `unlessRejected`, `isParseRejection` (`src/parse/try-parse.ts`; `tryParse` with default tables in `src/parse/index.ts`); `membersOf(set)` (`src/grammar/sets.generated.ts`); `rowOf(key)` (`src/interpret/classes.ts`); `invariant`, `assertNever` (`src/assert.ts`); `readRequired`, `listDirRequired` (`src/fs-required.ts`).
- The lint prints counts only; `tmp/scratch/fl-hits.ts` (run with `npx --no-install tsx`) prints each hit's line for the story's paths.

## Decisions settled

None yet. The story leaves no decision for the user (`fail-loudly.md` *Open decisions*: none).
