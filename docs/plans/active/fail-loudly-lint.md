# fail-loudly-lint: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 (landing). *Decided by agent:* none (each decision below is autonomous).

Story: `fail-loudly-lint.md`. Design: `fail-loudly.md#the-lint`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `scripts/lint-fallbacks.ts`, rules 1-3 on the compiler API; `lint fallbacks` in `scripts/build.mjs`; `npm run lint:fallbacks` | C1 | holds |
| D2 | rule 4 measured on a sample, adopted or not; recorded here and on the epic's Status line | C1, C2 | holds |
| D3 | `// fallback: <reason>` marker on the line or the line above; a marker with no reason is a finding | C1 | holds |
| D4 | `scripts/lint-fallbacks-baseline.json`, count per file and rule; fails on a rise and on an unlowered fall, naming file, rule and the rewrite command | C1 | holds |
| D5 | tests: each rule, marker with and without a reason, a count that rises and one that falls | C1 | holds |
| D6 | no rule 2 entry in the baseline | C1 | holds |
| D7 | `docs/meta/code-layout.md#fail-loudly` gains the lint's line | C2 | holds |
| D8 | `npm run verify -- --changed` passes; full build runs the lint | C1, C2 | holds |

## Done items that hold

- D1, D3, D4, D5, D6: C1 (`3bc2cd028`), `scripts/lint-fallbacks.test.ts` (10 tests); `npm run lint:fallbacks` passes with 450 old hits in 229 files, none of them `hook-exit-zero`.
- D2: measurement below; the epic's Status line records it (C2, `8c6c6fbaa`).
- D7: C2.
- D8: `verify --changed` passed after C1 and after C2; the build's job list has `lint fallbacks`.

## Closed files

- `scripts/lint-fallbacks.ts`
- `scripts/lint-fallbacks.test.ts`
- `scripts/lint-fallbacks-baseline.json`
- `scripts/build.mjs`
- `scripts/lib/changed-scope.ts`
- `package.json`
- `docs/meta/code-layout.md`
- `docs/backlog/epics/fail-loudly.md`

## Clusters left

None.

## Open files

None.

## Facts

- Rule keys (the baseline's): `catch-all`, `hook-exit-zero`, `switch-default`, `literal-default`, `bare-marker`. The first count was 389, 0, 24, 37 and 0.
- `fallbacks(root, projects = PROJECTS, jsDirs = JS_DIRS)`, `countsOf`, `compare`, `lowered` and `baselineText` are exported. The projects are the root, runner-ui and VitePress tsconfigs, each linting only its own files. JS files under `src/`, `scripts/` and `docs/grammar/.vitepress/` are read in one `allowJs` program. Test files and `src/generated/` are left out.
- `--write-baseline` only lowers an entry and drops zeros; it never adds one.

## Decisions settled

- **Rule 4 adopted** (autonomous; the epic gives it to this story's measurement). Broad form first: 341 hits, about half of a 25-hit sample false (regex groups, `process.env`, `Record<string, …>` rows, accumulators). Narrowed to a lookup into a module-level literal table (an object or array literal, or `new Map(entries)`), or by a closed key into a named-key table whose entry is not optional. Index-signature tables and `(x ?? 0) ±` accumulators are left out. That gives 37 hits, all reviewed: 28 true (the `GRAMMAR_SETS` lookups in `check.ts`, `expand.ts`, `render.ts`, `slot-match.ts`, the gloss placeholders in `morph-gloss*.ts`, `ROWS.get(id)?.shape`, the flashcard vowel tables, `SCALE`), 6 false (`english-helper-eval.ts:610`, `english-helper-wordnet.ts:97`, `changed-scope.ts:228`, `digit-pegs.ts:20`, `prose-style.ts:215, 217`) and 3 borderline (`llm-eval.ts:290, 324`, `number-speech-docs.ts:60`).
- **Rule 1's narrowing** (autonomous, following the epic's design). A catch passes when something in it, outside a nested function, throws, calls a function whose return type is `never`, or exits non-zero (`process.exit(n)`, `process.exitCode = n`). The count is 389 against the epic's 369.
- **Scope and names** (autonomous, code shape): the rule keys and the files read, as listed under Facts.
