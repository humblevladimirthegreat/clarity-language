# fail-loudly-interpret: handoff

**Status:** IN PROGRESS, 2026-12-11, phase 1 done (C1, C2, C4, C5). *Decided by agent:* none (each decision below is autonomous).

Story: `fail-loudly-interpret.md`. Findings: `fail-loudly.md#findings-interpret`; how each is fixed and proved: `fail-loudly.md#cleanup`. Policy and helpers: [code-layout.md](../../meta/code-layout.md#fail-loudly).

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | each finding of `fail-loudly.md#findings-interpret` fixed, or read, found intended and marked `// fallback: <reason>` | C1, C2, C4, C5 done; C3 left | open |
| D2 | each high or medium fix has a test feeding its unexpected state and expecting the throw or failure | C1, C2, C4, C5 done; C3 left | open |
| D3 | `scripts/lint-fallbacks-baseline.json` holds no entry under `src/interpret/`, `src/spec/`, `src/mind-map/`, `src/agent/` | C3 left (4 entries) | open |
| D4 | `npm run verify -- --changed` passes | C3 | open |

## Done items that hold

None whole yet. For the files of C1, C2, C4 and C5, D1-D3 hold: their baseline entries are gone, tests in `src/interpret/read-loud.test.ts`, `match.test.ts`, `log.test.ts`, `run.test.ts`, `src/spec/ir.test.ts`, `src/mind-map/{map,cli,links}.test.ts`; the phase's full `verify` passed.

## Closed files

- `src/interpret/read.ts`
- `src/interpret/read-context.ts`
- `src/interpret/read-terms.ts`
- `src/interpret/tones.ts`
- `src/interpret/labels.ts`
- `src/interpret/read-loud.test.ts`
- `src/interpret/match.ts`
- `src/interpret/match.test.ts`
- `src/spec/ir.ts`
- `src/spec/ir.test.ts`
- `src/mind-map/map.ts`
- `src/mind-map/cli.ts`
- `src/mind-map/links.ts`
- `src/mind-map/build.ts`
- `src/mind-map/map.test.ts`
- `src/mind-map/cli.test.ts`
- `src/mind-map/links.test.ts`
- `src/interpret/log.ts`
- `src/interpret/accounting-walk.ts`
- `src/interpret/cli-view.ts`
- `src/interpret/cli.ts`
- `src/interpret/probe.ts`
- `src/interpret/run.ts`
- `src/interpret/view-spell.ts`
- `src/agent/ageben.ts`
- `src/interpret/log.test.ts`
- `src/interpret/run.test.ts`

## Clusters left

1. **C3 solver and say** (owner; sized ~51k). Settles D1, D2, D3, D4. Findings (line numbers as of 2026-12-11, find by symbol):
   - High: `solve.ts:243` `fillerText` `default: return t.kind` (lint `switch-default` at `:256`): speaker, listener, we, clause and unresolved-pronoun fillers spell as the literal word, so different clause answers share a key; give each its own spelling and end in `assertNever`.
   - High: `solve-say.ts:82` `sayStands` returns verdict `none` with no `refused` when `prepare` fails as `beyond` or NOTIONAL `unknown`, the same as "no say word fits"; `src/spec/check-solve.ts:102` then passes silently. Make the failure visible (a `refused` or a distinct verdict) and have `check-solve` fail on it.
   - Medium-high: `solve-say.ts:54` `entryOf` returns undefined for a malformed `sayAt` atom and a `.filter` drops it; `reply.ts` catch-alls (lint at `:40, 66, 192, 255, 279`) to `undefined`; `equal.ts` catches (lint at `:40, 51`) turn any throw into verdict `different` (`src/grammar/check.ts` `checkPair` reads `.error`, `lintFixIt` does not).
   - Medium: `solve-say.ts:63` `verdictOf` gives `unsettled` for any answer mix not designed for; `solve-questions.ts:217` skips a held atom with no `terms` entry.
   - Lint only: `solve-clingo.ts:56` catch-all.
   Files: `src/interpret/solve.ts`, `src/interpret/solve-say.ts`, `src/interpret/solve-questions.ts`, `src/spec/check-solve.ts`, `src/interpret/reply.ts`, `src/interpret/equal.ts`, `src/grammar/check.ts`, `src/interpret/solve-clingo.ts`, tests `src/interpret/solve-say.test.ts`, `src/interpret/equal.test.ts`, `src/interpret/reply.test.ts`, `src/spec/check-solve.test.ts`, `src/interpret/solve.test.ts`. Ends with `npm run lint:fallbacks -- --write-baseline` (drops the last four entries: `equal.ts`, `reply.ts`, `solve-clingo.ts`, `solve.ts`) and `npm run test-doc-reads -- --write` on each edited test file.

## Open files

None.

## Facts

- Helpers: `assertNever(value, what?)`, `invariant(cond, message | () => message)` in `src/assert.ts`; `rowOf(key): ClassRow` in `src/interpret/classes.ts` (throws `no classification row for <key>`), `classOf` for word-built keys whose callers record `noRow`; `tryParse` in `src/parse/index.ts`; `tryParseWord`, `tryParseWithTables(text, tables, options?)`, `unlessRejected(run)`, `isParseRejection(e)` in `src/parse/try-parse.ts`; `membersOf(set)` in `src/grammar/sets.generated.ts`; `readRequired`, `listDirRequired` in `src/fs-required.ts`.
- `src/interpret/read-context.ts` now exports `detailOf(key, word, kind)` (anchor from `rowOf`, throws on a miss) and `wordDetailOf(key, word, kind, row: ClassRow | undefined)` (for a word key the caller looked up with `classOf` and recorded as `noRow`); `link()` takes its anchor from `rowOf`.
- The quote and aside sub-parse in `read-terms.ts` (`quoteReadings`) records `quoteParse` only for a rejection; any other error propagates. A reading that fails `project()` now throws in `src/spec/ir.ts`; `tripOf` builds the one-turn log itself (`buildLog`) and reads `log.rejected[0]` as `skipped:noParse`.
- `src/interpret/log.ts` reads a turn's sentence range through `sentencesOf(entry)` (invariant). `src/interpret/match.ts` `standingOf` lists the join series `a`, `e`, `ae` as `listed` and throws on any other.
- Stubbing a non-rejection failure: tests use `new Proxy(tables, { get })` that throws a `TypeError` on `published` (the first table a sub-parse reads), and `withoutRow(key, run)` in `read-loud.test.ts` deletes a `CLASSES` row for the call.
- The leaves' `verify --changed` lists the lint's count *fell* lines for files they fixed; the owner lowers the baseline.

## Decisions settled

- **Fix shapes** (autonomous, code shape; no form or reading changes): constant keys take `rowOf`; switches over closed unions list each case and end in `assertNever`; catches narrow to parse rejections; holder words with no host overlay row throw (holder.md: only channels and MAY take a holder).
- **Marked, not fixed** (autonomous): `wordKey`'s `lexReading:${reading}` default (word keys, noRow by the caller), `titleLeft`'s default (nothing titled), `tones.ts` term walk default, `labels.ts` `fromValues` default (FAMILY_LABELS names the rest), `accounting-walk.ts` (a throw lands in `walk.threw`, which the guard test fails on), `probe.ts` `runProbeCase` (the error is kept in `ProbeResult.error` and engine-diff's snapshot; making the probe CLI exit 1 on an error went to `follow-ups.md`), `src/spec/ir.ts` `glossOf` (spec text is user input, reported).
- **`links.ts`** lists every `LinkKind`, the kinds it dropped (discourse, covarying, polar, topic, listener, addressees) as not drawn, and ends in `assertNever`.

## Decisions for the user

None.
