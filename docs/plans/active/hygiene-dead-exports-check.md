# hygiene-dead-exports-check handoff

**Status:** IN PROGRESS, 2026-12-17, phase 1 done; this file records the measured findings before the landing commit removes it.

## Work map

- D1 (`npm test -- scripts/hygiene.test.ts` passes, with the new cases): C1, holds.
- D2 (`npm run -s hygiene -- --check dead-exports` runs on the repo; each finding listed here, marked dead or wrong): C1, holds (see **Facts**).
- D3 (`npm run -s hygiene -- --help` lists `dead-exports`): C1, holds.
- D4 (`npm run lint:meta-docs` passes): C2, holds.
- D5 (`npm run verify -- --changed` passes): C2, holds.

## Done items that hold

- D1: phase 1, `npm test -- scripts/hygiene.test.ts` (fixture: imported, own-file use, re-exported and imported, `typeof import()`, unused; only the unused one is a finding).
- D2: phase 1, the check runs in about 6 s; the list is under **Facts**.
- D3: phase 1, `npm run -s hygiene -- --help`.
- D4: phase 1, `npm run lint:meta-docs`.
- D5: phase 1, `npm run verify -- --changed`, then the full `verify`.

## Closed files

- `scripts/hygiene.ts`
- `scripts/hygiene.test.ts`
- `scripts/lib/deps.ts`
- `docs/backlog/epics/hygiene.md`
- `docs/meta/hygiene-checks.md`

## Clusters left

None.

## Open files

None.

## Facts

- New in `scripts/lib/deps.ts`: `exportLines(fileName, text): ExportLine[]` (`{ name, line, from?: { spec, name } }`; `exportsOf` maps it), `aliasTargets(aliases): Map<alias, absolute file>`, `resolveSpecifier` exported; `importsOf` entries gain `reexport: boolean` and a `typeof import("…")` type counts as a type-only `*` import.
- `deadExports(root)` in `scripts/hygiene.ts`, `CHECKS` entry `dead-exports` after `soft-target`.
- **The first run gave 147 findings; 106 were wrong, and the rule now leaves them out:**
  - wrong, generated code (92): `src/grammar/sets.generated.ts` (91 `…Member` / `…Job` types), `src/interpret/inventory-jobs.generated.ts` `HOOK_JOB_FORMS`; files named `*.generated.ts` are now left out with `src/generated/`.
  - wrong, test fixtures read as text (4): `src/find/fixtures/edits.ts` `PLAIN`, `GAP`, `JOIN`, `src/find/fixtures/map-write.ts` `JOIN`; a `fixtures/` folder is now left out.
  - wrong, browser entry (9): `src/interpret/solve-browser.ts` `follows`, `couldBe`, `clashes`, `giveUp`, `whyNot`, `stands`, `fill`, `sayStands`, and `src/interpret/match.ts` `negated`, each re-exported by `src/interpret/browser.ts` (`@interpret-browser`); a site alias's file now counts every export as used, and re-exports follow.
  - wrong, bundle entry (2): `src/agent/ageben.ts` `parseTree`, `inspect`, the published bundle's API, which `scripts/lib/agent-bundle.test.ts` names as `typeof import(…)`; such a type now uses every export.
  - left out by the browser-entry rule, likely dead (2): `src/finger-code.ts` `CONSONANT_SPARES`, `PIANO_SPARES` (`@finger-code`; nothing on the site names them).
- **The 41 findings left are all dead** (the language service's find-references finds no use outside the declaration, or the name is an `export { … }` entry of an imported name nothing imports from that file):
  - `scripts/echo-metric.ts:15` `echo`, `loadPron`, `WEIGHTS`, `Weights` (export list of imports)
  - `scripts/lib/full-runs-line.ts:28` `Window`, `:44` `UnitLine`
  - `scripts/lib/handoff-check.ts:21` `USER_DECISIONS_SECTION`
  - `scripts/lib/ledger-probe.ts:32` `ProbeKind`
  - `scripts/lib/page-readers.ts:23` `READ_BY_OPEN` (export list of an import)
  - `scripts/lib/page-section.ts:27` `sameLinks`
  - `scripts/lib/run-queue-park.ts:18` `settled`
  - `scripts/lib/run-queue-state.ts:84` `Limits`, `:87` `points`
  - `scripts/lib/runner-api.ts:20` `Stop`, `:24` `DecisionAnswer`
  - `scripts/lib/runner-status.ts:242` `storyStates`
  - `scripts/lib/story-stage.ts:55` `PhaseStep`
  - `scripts/lib/token-report-parse.ts:381` `failedSteps`
  - `scripts/optimization-ledger.ts:29` `EntryStatusKind`
  - `scripts/runner-ui/live-log-view.ts:10` `LiveTurn` (export list of an import)
  - `src/find/english.ts:19` `ENTRY_KINDS` (export list of an import)
  - `src/game/build.ts:32` `pathPages` (export list of an import)
  - `src/grammar/types.ts:17` `FrameFamily`, `FrameMember`, `HookJob`, `RejectionId` (export list of imports), `:748` `Placeholder`
  - `src/lint/allowlist.ts:15` `Checkpoint`
  - `src/lint/hints.ts:32` `LintHint`
  - `src/parse/allstar/atn.ts:39` `ATN_INVALID_TYPE`, `:45` `ATN_TOKEN_START`
  - `src/parse/llm-examples.ts:43` `splitFreeEnglish` (export list of an import)
  - `src/parse/morph-gloss.ts:177` `parseForGloss`
  - `src/parse/tokenize.ts:182` `TokenPayload` (export list of an import)
  - `src/realize/meaning.ts:12` `AnaphorKind`, `LinkKind`, `PairKind`, `ReadingId`, `SharedRole` (export list of imports)
  - `src/spec/check-form.ts:138` `formChecks`
  - `src/spec/check-solve.ts:164` `solveChecks`
- No *name a script entry reads* case showed up on the repo; a dynamic `import()` already counts as a `*` use.

## Decisions settled

1. **Where the code lives.** The export lines, alias targets and re-export flag go in `scripts/lib/deps.ts` beside the importer code `npm run deps -- --importers` uses, so there is one parser; the check function lives in `scripts/hygiene.ts`; own-file uses come from `analyze`. Class: autonomous (code layout inside the story's named files).
2. **A re-export.** A re-export (`export { x } from`, `export *`) counts as a use of the name it takes only while something uses the name it gives, followed through chains; a namespace import, dynamic `import()` or `typeof import()` uses every export. Only the origin declaration is reported, never an `export … from` line. Class: autonomous (the story's *What counts as a use* spells it out).
3. **Generated and fixture files.** `*.generated.ts` and `fixtures/` files are left out as not hand-written source. Class: autonomous (the story names hand-written files only).
