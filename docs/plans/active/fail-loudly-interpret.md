# fail-loudly-interpret: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 (preflight). *Decided by agent:* none yet.

Story: `fail-loudly-interpret.md`. Findings: `fail-loudly.md#findings-interpret`; how each is fixed and proved: `fail-loudly.md#cleanup`. Policy and helpers: [code-layout.md](../../meta/code-layout.md#fail-loudly).

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each finding of `fail-loudly.md#findings-interpret` fixed, or read, found intended and marked `// fallback: <reason>` | C1-C5 | open |
| D2 | each high or medium fix has a test feeding its unexpected state and expecting the throw or failure | C1-C5 | open |
| D3 | `scripts/lint-fallbacks-baseline.json` holds no entry under `src/interpret/`, `src/spec/`, `src/mind-map/`, `src/agent/` | C1-C6 | open |
| D4 | `npm run verify -- --changed` passes | C6 | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. **C1 read layer** (owner). Settles D1, D2, D3 for its files. Findings: `read.ts` hook job with no row (`:365` switch default), `detailOf` anchor `""` (`read-context.ts:376`, same shape `read-context.ts:436`, `read.ts:524, 755`, `read-terms.ts:358`, `tones.ts:22`), `read-terms.ts:84` quote/aside sub-parse catch-all (lint `:95`), `read.ts:268` holder x-word with no overlay row (low). Lint: `read-context.ts:84`, `read.ts:329, 365`, `tones.ts:86`, `labels.ts:81` switch defaults, `read-terms.ts:95` catch. Files: `src/interpret/read-context.ts`, `src/interpret/read.ts`, `src/interpret/read-terms.ts`, `src/interpret/read-joins.ts` (one `detailOf` caller, only if its signature changes), `src/interpret/tones.ts`, `src/interpret/labels.ts`, a new test file `src/interpret/read-loud.test.ts`.
2. **C2 match** (owner). Settles D1, D2, D3 for its files. `match.ts:592` `standingOf` defaults to `"listed"`, `series ?? ""` at `:616`. Files: `src/interpret/match.ts`, `src/interpret/match.test.ts`.
3. **C3 solver and say** (owner). Settles D1, D2, D3 for its files. `solve.ts:243` `fillerText` default (lint `:256`), `solve-say.ts:54` `entryOf`, `:63` `verdictOf`, `:82` `sayStands` on a failed `prepare`, `spec/check-solve.ts:102`, `solve-questions.ts:217` held atom with no `terms` entry, `reply.ts:40, 66, 192, 255, 279` catches, `equal.ts:40, 51` catches (and `grammar/check.ts` `lintFixIt`, which reads the verdict), `solve-clingo.ts:56` catch. Files: `src/interpret/solve.ts`, `src/interpret/solve-say.ts`, `src/interpret/solve-questions.ts`, `src/spec/check-solve.ts`, `src/interpret/reply.ts`, `src/interpret/equal.ts`, `src/grammar/check.ts`, `src/interpret/solve-clingo.ts`, tests `src/interpret/solve-say.test.ts`, `src/interpret/equal.test.ts`, `src/interpret/reply.test.ts`, `src/spec/check-solve.test.ts`, `src/interpret/solve.test.ts`.
4. **C4 spec IR and mind map** (leaf). Settles D1, D2, D3 for its files. `spec/ir.ts:80` failed `project()` gives `meaning: []` (lint `:42, 61, 67, 83`), `mind-map/map.ts:83` and `cli.ts:104` catch-all to unparsed (lint `map.ts:86`, `cli.ts:107`), `links.ts:72` drops unknown link kinds (low), `build.ts:45, 81` switch defaults. Files: `src/spec/ir.ts`, `src/mind-map/map.ts`, `src/mind-map/cli.ts`, `src/mind-map/links.ts`, `src/mind-map/build.ts`, tests `src/spec/ir.test.ts`, `src/mind-map/map.test.ts`, `src/mind-map/cli.test.ts`, `src/mind-map/links.test.ts`, `src/mind-map/build.test.ts`.
5. **C5 CLIs, log and agent** (leaf). Settles D1, D2, D3 for its files. `log.ts:155, 165, 179` `sentences?.count ?? 0` (low), lint: `log.ts:147`, `accounting-walk.ts:86`, `cli-view.ts:79, 89`, `interpret/cli.ts:245, 555`, `probe.ts:139, 143`, `run.ts:383`, `view-spell.ts:53`, `agent/ageben.ts:44, 50, 159` catches. Files: `src/interpret/log.ts`, `src/interpret/accounting-walk.ts`, `src/interpret/cli-view.ts`, `src/interpret/cli.ts`, `src/interpret/probe.ts`, `src/interpret/run.ts`, `src/interpret/view-spell.ts`, `src/agent/ageben.ts`, tests `src/interpret/log.test.ts`, `src/interpret/cli.test.ts`, `src/interpret/run.test.ts`, `src/interpret/view-spell.test.ts`.
6. **C6 baseline** (owner, last). Settles D3, D4. `npm run lint:fallbacks -- --write-baseline` drops the 21 entries under the four folders. File: `scripts/lint-fallbacks-baseline.json`.

## Open files

None.

## Facts

- Helpers (landed by `fail-loudly-helpers.md`): `assertNever(value, what?)`, `invariant(cond, message)` in `src/assert.ts`; `rowOf(key): ClassRow` in `src/interpret/classes.ts` (throws `no classification row for <key>`), `classOf` stays for keys built from words; `tryParse` in `src/parse/index.ts`, `tryParseWord`, `tryParseWithTables`, `unlessRejected`, `isParseRejection` in `src/parse/try-parse.ts`; `membersOf(set)` in `src/grammar/sets.generated.ts`; `readRequired`, `listDirRequired` in `src/fs-required.ts`.
- Lint rule keys: `catch-all`, `switch-default`, `literal-default`, `bare-marker`, `hook-exit-zero`. A leaf's `verify --changed` shows the lint's count *fell* for its files: expected, C6 lowers it.

## Decisions settled

None yet. Open, all autonomous (code shape; no form or reading changes): the fix shape of each finding (throw, `rowOf`, narrow catch, or a marked fallback where the epic's non-goals cover it). A fix that shows a classification row is missing gets the row only where its owning grammar section already teaches what it holds; a row that needs a new reading parks the story (blocking).

## Decisions for the user

None.
