---
{
  "epic": "follow-ups.md",
  "after": [
    "test-run-slots",
    "verify-changed-parallel-lints",
    "verify-job-speedups"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Makes verify and `npm test` name the real failure and their notes read true, records the test files with no doc-reads record, and fixes `move-decl` and `deps` where they miss a re-export, a `.d.mts` specifier or a path alias.

Parts, in order: 1, verify and test output; 2, read records; 3, move-decl and deps.

## Part 1: verify and test output

**Items:**

- 2026-12-14 (`verify-and-test-tooling-fixes`, session build, leaf L7): the main checkout's `tmp/logs/test-times-1..4.json` from the last full run are 0 bytes (written 11:47–11:48), so `npm run test-times` skips them as cut by a second writer and has no measured run; find which writer truncates them (`scripts/lib/test-times-reporter.mjs`, `scripts/test.mjs`), then run Part 7 step 1 of `verify-and-test-tooling-fixes.md` (old vs new rows' predicted packs) on a whole run.
- 2026-12-15 (retro of hygiene-dedupe-engine.md): when the `test` job fails but its lines in verify's build output hold no `✖` name, `jobKeysUnder` in `scripts/lib/verify.ts` (about line 69) falls back to the job's last line, so verify's FAIL summary named a passing `✔ numeric.body.codeLetters …` line while the failure (`src/realize/meaning.test.ts:334`) sat under `✖ failing tests:` in `tmp/logs/test-last.log`; the phase owner took five log greps to find it. Read the failing-tests block from `test-last.log` in that fallback.
- 2026-12-16 (`optimization-refill-2026-12-16`, tips `tips-from_lean-tests-trim-engine.md` sketch 2): verify's note on test files with no doc-reads record (`scripts/verify.ts`, about line 642) reads as if the change's own tests lack one, when it counts every test file in the checkout. Word it `(N test files in the checkout, not only this change, with no current doc-reads record: npm run -s test-doc-reads lists them)`. The retro marked it needs-user: it rewords verify's summary line.
- 2026-12-16 (`optimization-refill-2026-12-16`, tips `tips-from_rulings-clause.md` sketch 1): when a test shard fails with no test parsed, `testFailureClose` (`scripts/lib/build-output.ts`, about lines 193 to 199) names no files to rerun. In `scripts/test.mjs`, pass that shard's files (`plan[index].files`) so it prints `rerun: npm test -- <files>` as `testFailureLines` does for a named test, with a test on a fake shard output with no `✖` block; check that verify's key parser skips the new line. The retro marked it needs-user: it changes `npm test` output that `verify` parses.

**State at the refill:**
- Item 2: the main checkout's `tmp/logs/test-times-1..4.json` are still 0 bytes (Dec 14 11:47–11:48; `test-times-5.json` 6923 bytes); no full run has run in the main checkout since. The run worktrees' whole runs today are complete (`.claude/worktrees/rulings-spans-causation/tmp/logs/test-times-1..5.json`, 16:46, 14 to 257 kB). The cause is no second writer: `scripts/lib/test-times-reporter.mjs` yields its one JSON line only when the shard's run ends (line 32), while node opens `--test-reporter-destination` (`scripts/test.mjs:232`) when the shard starts, so a shard whose run was killed before its end (a killed verify, the memory guard, a crash) leaves a 0-byte log, and `recordShard` (`scripts/test.mjs:218`) never runs to fill it. `npm run test-times` still says *not JSON (a second writer cut it)* (`scripts/test-times.ts:255`), as do the comments at `scripts/lib/test-shards.ts:62` and `:74`. Part 7 step 1 of `verify-and-test-tooling-fixes.md` (done) was never run on a whole run.
- Item 31: holds. `jobKeysUnder` (`scripts/lib/verify.ts:64`) falls back at lines 69–70 to the job's last line that matches no `NOISE` pattern (line 31). `testKeys` (line 73) reads `✖ <name>` and `not ok N - <name>` lines. `scripts/test.mjs` writes every shard's output to `tmp/logs/test-last.log` at line 308 (`LOG`, line 101).
- Item 52: holds. `scripts/verify.ts:642` builds `stale` as `` ` (${changed.unrecorded.length} with no current doc-reads record: npm run test-doc-reads)` ``, appended after `N test files` at line 645.
- Item 53: holds. `testFailureClose` (`scripts/lib/build-output.ts:193`) returns at line 195 `N shards failed with no test parsed; the shard's last lines are above (full output: …)` with no rerun line; `scripts/test.mjs:314` calls it with `failed.length`. `testFailureLines` (line 177) prints `  rerun: npm test -- <file>` per named failure (line 185). `results` (line 281) are in shard order, so the failed shards' files are `plan[i].files` for each `i` whose `results[i].code !== 0`.

**The change.**
1. Item 2, the empty log. In `scripts/test-times.ts:255`, tell an empty log from a cut one: a 0-byte log reads `skipped <log>: empty, its shard did not finish (the run was stopped before it ended); its shard's files keep their rows`, any other unparsable log keeps the *second writer* wording. Have `readRunTimes` (`scripts/lib/test-shards.ts:66`) record which skipped logs were empty (a `skippedEmpty` list beside `skipped`, line 67) and fix the comments at lines 62 and 74 to name both causes. Test it in `scripts/lib/test-shards.test.ts` with an empty and a cut log in a temp folder.
2. Item 2, the measurement. After the story's first full `npm test` (its own full verify), run `npm run -s test-times` in the run worktree and write in the handoff whether the new rows still pack the measured run worse than the old (the comparison Part 7 step 1 of `verify-and-test-tooling-fixes.md` asked for, which `--write` now refuses on). No code changes for it.
3. Item 31. In `jobKeysUnder` (`scripts/lib/verify.ts:64`), when `job.label === "test"` and `testKeys` finds no key, read `tmp/logs/test-last.log` under `root` (the path `scripts/test.mjs:308` writes; a missing file falls through to the current last-line key) and return `testKeys` of its lines when it finds any. Test it in `scripts/lib/verify.test.ts` beside the `jobKeysUnder` cases (line 219) with a temp root whose `tmp/logs/test-last.log` holds a `✖ failing tests:` block and job lines that hold only `✔` lines.
4. Item 52. Reword `stale` at `scripts/verify.ts:642` to `` ` (${n} test files in the checkout, not only this change, with no current doc-reads record: npm run -s test-doc-reads lists them)` ``, as the item gives it; update any `scripts/verify.test.ts` assertion on the old wording.
5. Item 53. Give `testFailureClose` (`scripts/lib/build-output.ts:193`) a fifth parameter, the failed shards' files, and when no failure parsed, print `rerun: npm test -- <files>` on a line before the summary line, so the summary stays last (a `tail` still shows it, and verify's last-line fallback keeps a stable key). In `scripts/test.mjs:314`, pass `results.flatMap((r, i) => (r.code !== 0 ? plan[i].files : []))`. Extend the case at `scripts/lib/build-output.test.ts:122` with the files. Then check that `testKeys` (`scripts/lib/verify.ts:73`) reads no key from the new line (it matches only `✖` and `not ok`), and add the fake output to the step 3 test so the fallback names the summary line, not the rerun line.

**Files:** `scripts/test-times.ts`, `scripts/lib/test-shards.ts`, `scripts/lib/test-shards.test.ts`, `scripts/lib/verify.ts`, `scripts/lib/verify.test.ts`, `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/build-output.ts`, `scripts/lib/build-output.test.ts`, `scripts/test.mjs`.

## Part 2: read records

**Items:**

- 2026-12-15 (`lean-tests-process-counts`, session build): `npm run test-doc-reads` lists 9 test files on `main` with no current record (`scripts/backlog.test.ts`, `scripts/hooks/nudge-leaf-cap.test.ts`, `scripts/lib/backlog-doctor.test.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/lib/backlog-store-backup.test.ts`, `scripts/lib/push-main.test.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/lib/runner-status.test.ts`, `scripts/runner-ui.test.ts`), so the result cache always runs them and `verify --changed` names them on every run; record them with `npm run test-doc-reads -- --write FILE…`.
- 2026-12-15 (`agent-decision-ledger`, phase 1): `scripts/lib/build-job-reads.json` (about line 769) still names `docs/backlog/agent-decisions.md`, which the story deleted for `docs/backlog/agent-decisions.tsv`; a person runs `npm run build-job-reads -- --write` to drop it.

**State at the refill:**
- Item 10: `npm run -s test-doc-reads` today: 559 of 578 recorded. Of the item's nine, `scripts/backlog.test.ts`, `scripts/lib/backlog-refine.test.ts` and `scripts/lib/run-queue-status.test.ts` are recorded; the other six are not, and thirteen more are listed: `scripts/hooks/context-threshold.test.ts`, `scripts/hooks/fable-override.test.ts`, `scripts/hooks/guard-long-read.test.ts`, `scripts/hooks/guard-worktree-cd.test.ts`, `scripts/hooks/procedure-at-edit.test.ts`, `scripts/lib/backlog-decisions.test.ts`, `scripts/lib/backlog-store-scan.test.ts`, `scripts/lib/launch-requests.test.ts`, `scripts/lib/run-story-session.test.ts`, `scripts/lib/verify-snapshot.test.ts`, `scripts/run-queue-driver.test.ts`, `src/parse/invalid-forms.test.ts`, `src/realize/meaning.test.ts`. The list refills as tests are edited, so the story records whatever it lists when it runs.
- Item 26: holds. `scripts/lib/build-job-reads.json:769` names `docs/backlog/agent-decisions.md` (gone; `docs/backlog/agent-decisions.tsv` stands) in the `lint anchors` job's record. `npm run -s build-job-reads` also lists four jobs with no current record: `lint sidebar`, `lint meta docs`, `cheat sheet blocks`, `page readers`.

**The change.**
1. Run `npm run -s test-doc-reads` and record every file it lists with `npm run test-doc-reads -- --write FILE…` (`scripts/lib/test-doc-reads.json`), in one call. Record after this story's other edits to test files, if a merged story has any, so no record is stale at the end. Leave out a file an open story under way edits, and name it in the handoff.
2. Run `npm run build-job-reads -- --write "lint anchors"` to drop the stale path, then `npm run -s build-job-reads` and record each job it lists as not recorded the same way (`scripts/lib/build-job-reads.json`).

**Files:** `scripts/lib/test-doc-reads.json`, `scripts/lib/build-job-reads.json`.

## Part 3: move-decl and deps

**Items:**

- 2026-12-15 (`backlog-and-tool-cli-fixes`, session build): `npm run move-decl` leaves a moved name behind in an `export * from` FROM line of another file, and does not handle a TO that itself re-exports a moved name from FROM; `--dry-run` prints only the file names it would write, so its output cannot show an import the move writes (the story's Part 3 check needed a `planMove` probe).
- 2026-12-16 (`optimization-refill-2026-12-16`, S1): `npm run -s deps -- --importers src/vowel-pitch.ts` reports `pitchOf`, `DRILL_TEMPOS` and `DRILL_MODES` as `Not imported anywhere`, though `docs/grammar/.vitepress/components/PitchDrill.vue` imports them: `importersOf` in `scripts/lib/deps.ts` reads no `.vue` component's script block, so a dead-export sweep finds false positives. Read the `<script>` blocks of the `.vue` files under `docs/grammar/.vitepress/` as sources too, with a test.
- 2026-12-16 (`optimization-refill-2026-12-16`, S1): `npm run move-decl` refuses a move whose code imports `src/define-cli.mjs` (such as the CLI spec of `scripts/backlog.ts`), with a type error, because TypeScript's *Move to file* writes the import against `src/define-cli.d.mts`. In `scripts/move-decl.ts`, rewrite a `.d.mts` specifier the move writes back to its `.mjs` file, with a test, so such moves need no fallback copy.

**State at the refill:**
- Item 24: holds; the last commits to `scripts/move-decl.ts` (`06d1d349f`, `bb3a17209`) do not touch it. `repointReExports` (`scripts/move-decl.ts:231`, called at line 816) repoints only `export { … } from FROM` lines (it skips a statement with no named `exportClause`, line 235), so `export * from FROM` in another file stops exporting the moved names. Nothing drops a TO line `export { name } from FROM` that re-exports a moved name, which then clashes with TO's new declaration. `main` (line 880) prints in `--dry-run` only `would write <file>` (line 894) and, with `--method`, the changed lines.
- Item 57: the premise is half wrong. `importsOf` (`scripts/lib/deps.ts:671`) does read a `.vue` file's `<script>` blocks (line 672), and `projectSourceFiles` (line 648) lists `.vue` files under `docs/grammar/.vitepress` (line 649). The miss is the specifier: `PitchDrill.vue` imports `'@vowel-pitch'` (lines 3 and 25), a path alias (`docs/grammar/.vitepress/tsconfig.json:26`, `docs/grammar/.vitepress/config.ts:81`), and `importersOf` (line 732) skips every specifier that does not start with `.` or `/` (line 749; `directImporterIndex` does the same at line 770). `npm run -s deps -- --importers src/vowel-pitch.ts` still ends `Not imported anywhere: ALPHABET_VOWELS, pitchOf, DrillTempo, DRILL_TEMPOS, DRILL_MODES, DrillStep, DrillPhrase`.
- Item 58: holds. `fixSpecifiers` (`scripts/move-decl.ts:208`) leaves a specifier ending in `.d.mts` as written (the `[cm][jt]s` test at line 218 matches it); nothing in the file maps `.d.mts` to `.mjs`. `src/define-cli.d.mts` and `src/define-cli.mjs` both exist.

**The change.**
1. Item 58. In `fixSpecifiers` (`scripts/move-decl.ts:208`), before the ending test at line 218, rewrite a relative specifier the refactor wrote (not in `had`) that ends `.d.mts` to the same path ending `.mjs` when that file exists beside it (`.d.ts` to `.js` likewise). Test in `scripts/move-decl.test.ts`: a temp project whose FROM uses a `defineCli` import from a `.mjs` with a `.d.mts` beside it; the moved code's import in TO names the `.mjs`, and the move is not refused.
2. Item 24, `export *`. In `repointReExports` (`scripts/move-decl.ts:231`), for an `export * from FROM` statement in another file, add after it `export { <moved names> } from "<TO>";` (type-only names as `export type { … }`), with the file's ending and quote, so that file's exports stay the same. Add it rather than refuse, since the end check (`diagnosticKeys`, line 288) proves the importers still compile. Test it in `scripts/move-decl.test.ts`.
3. Item 24, TO re-exports. In `planMove` (line 685), before the refactor runs, drop from TO each `export { name } from FROM` specifier whose name is moved (the whole statement when no name stays), since TO now declares it. Test it.
4. Item 24, `--dry-run`. In `main` (`scripts/move-decl.ts:893`), print under each `would write <file>` the lines of the new text that differ from the file on disk, as `+ file:line  text` and `- file:line  text`, the shape line 895 prints for `--method`. Update the `dry-run` help (line 864) to say so. Test through `planMove`'s result, not a spawn.
5. Item 57. In `importersOf` (`scripts/lib/deps.ts:732`), resolve a bare specifier that matches a `paths` alias of `docs/grammar/.vitepress/tsconfig.json` (read once by the caller with `ts.parseJsonConfigFileContent`, passed in beside `options`) through `ts.resolveModuleName` with those options, for files under `docs/grammar/.vitepress/` only; keep skipping every other bare specifier (a package). Take the tsconfig's `paths` rather than the Vite config's `alias`, since `docs/grammar/.vitepress/tsconfig.json` already states them for TypeScript and `deps` already resolves through TypeScript. If `verify-job-speedups` has landed its prefilter (a `/<stem>` regex before `importsOf`), extend it to accept each alias that resolves to the target. Test in `scripts/lib/deps.test.ts`: a `.vue` file importing a target through an alias counts as an importer.

**Files:** `scripts/move-decl.ts`, `scripts/move-decl.test.ts`, `scripts/lib/deps.ts`, `scripts/lib/deps.test.ts`, and `scripts/deps.ts` if the alias options are read there.

## Definition of Done

- Part 1: `npm test -- scripts/lib/test-shards.test.ts scripts/lib/verify.test.ts scripts/verify.test.ts scripts/lib/build-output.test.ts`
- Part 1: `npm run -s test-times` in the run worktree after its full run prints no `skipped` line, and the handoff records its old-versus-new pack comparison
- Part 1: `grep -n 'not only this change' scripts/verify.ts` prints line 642's new wording
- Part 2: `npm run -s test-doc-reads` prints no `not recorded:` line, or only files the handoff names
- Part 2: `npm run -s build-job-reads` prints no `not recorded:` line
- Part 2: `grep -c 'agent-decisions.md' scripts/lib/build-job-reads.json` prints 0
- Part 3: `npm test -- scripts/move-decl.test.ts scripts/lib/deps.test.ts`
- Part 3: `npm run -s deps -- --importers src/vowel-pitch.ts | tail -1` does not name `pitchOf`, `DRILL_TEMPOS` or `DRILL_MODES`
- Part 3: `npm run -s move-decl -- scripts/backlog.ts cli tmp/scratch/backlog-cli.ts --dry-run` is not refused, and prints its import of `src/define-cli.mjs`
- `npm run verify -- --changed`
