# fail-loudly-lint: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none yet.

Story: `fail-loudly-lint.md`. Design: `fail-loudly.md#the-lint`.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `scripts/lint-fallbacks.ts`, rules 1-3 on the compiler API; `lint fallbacks` in `scripts/build.mjs`; `npm run lint:fallbacks` | C1 | open |
| D2 | rule 4 measured on a sample, adopted or not; recorded here and on the epic's Status line | C1 (measure), C2 (record) | open |
| D3 | `// fallback: <reason>` marker on the line or the line above; a marker with no reason is a finding | C1 | open |
| D4 | `scripts/lint-fallbacks-baseline.json`, count per file and rule; fails on a rise and on an unlowered fall, naming file, rule and the rewrite command | C1 | open |
| D5 | tests: each rule, marker with and without a reason, a count that rises and one that falls | C1 | open |
| D6 | no rule 2 entry in the baseline | C1 | open |
| D7 | `docs/meta/code-layout.md#fail-loudly` gains the lint's line | C2 | open |
| D8 | `npm run verify -- --changed` passes; full build runs the lint | C1, end | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1, the lint** (D1, D2 measure, D3, D4, D5, D6, D8): `scripts/lint-fallbacks.ts` (new), `scripts/lint-fallbacks.test.ts` (new), `scripts/lint-fallbacks-baseline.json` (new, written by the lint's own flag), `package.json` (`lint:fallbacks` beside `lint:unused-results`), `scripts/build.mjs` (job beside `lint unused results`, line 160), `scripts/lib/changed-scope.ts` (`LINT_JOBS`, beside `lint unused results`, line 57), `scripts/lib/test-doc-reads.json` (via `npm run test-doc-reads -- --write`).
2. **C2, the record** (D2 record, D7): `docs/meta/code-layout.md` (`## Fail loudly`, lines 28-40), `docs/backlog/epics/fail-loudly.md` (Status line).

## Open files

None.

## Facts

- Model: `scripts/lint-unused-results.ts` (`readProject` from `scripts/lib/deps.ts`, `ts.createProgram`, `defineCli` from `src/define-cli.mjs`, exported finder function, `main` guarded by `import.meta.url`), tested in `scripts/lint-unused-results.test.ts` on temp projects with their own `tsconfig.json`.
- Narrowing helpers already landed: `isParseRejection`, `unlessRejected`, `tryParseWord` (`src/parse/try-parse.ts`), `assertNever`, `invariant` (`src/assert.ts`), `failClosed` (`scripts/hooks/fail-closed.mjs`).
- Three `// fallback:` markers exist already (`src/assert.ts`, `scripts/hooks/deny-run-queue.mjs`, a test).

## Decisions settled

None yet.
