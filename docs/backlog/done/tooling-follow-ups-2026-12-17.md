---
{
  "epic": "follow-ups.md",
  "after": [
    "hygiene-dead-code-tooling"
  ],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes small faults in the tooling and the runner's side scripts: the verify reruns' slot line and a scene's extra argument, two hooks, the backlog store's quote reader, a stale build job record, a unit worktree's pending commits, the token report's subagent start, the Done panel's run lines, a load-bound runner test, the page contracts' comment guard, and the lookahead cache in tests and `find`.

Parts, in order: 1, verify; 2, hooks; 3, backlog store; 4, build job records; 5, unit worktrees; 6, token report; 7, runner UI done panel; 8, runner merge-lock test; 9, page contracts: the read-by comment guard; 10, parser lookahead cache in tests and find.

## Part 1: verify

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-16 (`test-run-slots`, phase 1): `rerunReaders` in `scripts/verify.ts` runs its named test job through `runJobs`, which captures stderr, so a full `verify --reuse` that reruns readers waits for a test slot without printing `waiting for a test slot`; the scoped test step prints it (`runTestJob`)
- 2026-12-18 (retro of `hygiene-refill-2026-12-18.md`): `writeBaselineAndLogs` in `scripts/lib/git-scenes/verify-snapshot.ts` (line 104) calls `writeBaseline(cwd, env)`, but `writeBaseline` (line 94) takes only `cwd`; the hygiene run's `smells` lists it as `no-extra-arguments`. Drop the `env` argument, or give `writeBaseline` the parameter if the scene meant to pass it.

**State at the refill:**
- Item 13: holds. `rerunReaders` (`scripts/verify.ts:572`) builds `jobs` at line 582 as the reader lints plus `testJob(tests)` and runs them all through `runJobs` (line 583, defined at 472), whose `exec` captures stderr, so the test job's `waiting for a test slot` line is never printed while it waits. The scoped path runs its test job through `runTestJob` (line 502), which echoes stderr as it comes (line 514), at line 437. `runTestJob` spawns in `REPO_ROOT` (line 506), while `rerunReaders` may run in a snapshot (`cwd`, line 576).
- Item 185: holds. `writeBaseline` (`scripts/lib/git-scenes/verify-snapshot.ts:94`) is a `Step` that reads only `cwd`; `writeBaselineAndLogs` (line 100) returns `writeBaseline(cwd, env)` at line 104.

**The change.**
1. Item 13. Give `runTestJob` (`scripts/verify.ts:502`) a `cwd` parameter, defaulting to `REPO_ROOT`, used at line 506. In `rerunReaders` (line 572), run the reader lints through `runJobs` as now (line 583) and then, when `tests.length`, the test job through `runTestJob(testJob(tests), cwd)`, appending its text, so the order of the log (lints, then the tests alone) and the keys stay as they are. Keep `jobs` for the log line at line 588 and the `reran` line at 592.
2. Test it in `scripts/verify.test.ts` (*verify's job runner*, line 81): export `runTestJob`, run a fake job `{ label: "test", cmd: "sh", args: ["-c", "echo waiting >&2; echo out"] }` in a temp folder with `mock.method(process.stderr, "write")`, and assert the stderr line is echoed and the returned text ends with `✓ test`. If `lint test children` asks for it, raise the file's row in `scripts/lib/test-processes.tsv` (line 53) with `npm run test-processes -- --write scripts/verify.test.ts`.
3. Item 185. Drop the `env` argument at `scripts/lib/git-scenes/verify-snapshot.ts:104` (`return writeBaseline(cwd);`), since the scene's baseline write reads no environment; the scene's output is unchanged.

**Files:** `scripts/verify.ts`, `scripts/verify.test.ts`, `scripts/lib/git-scenes/verify-snapshot.ts`, `scripts/lib/test-processes.tsv` (only if step 2 raises its row).

## Part 2: hooks

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (retro of `rulings-knowing-frames.md`): `scripts/hooks/diagnose-background.mjs` (its main block, about line 159) diagnoses every Bash response that carries a `backgroundTaskId`, so it also fires on a call started with `run_in_background`, such as each phase owner's start baseline (10 fires in this run, none on a call past its timeout); skip the call when `tool_input.run_in_background` is true, or when `timedOutAfterMs` is missing, so its fires count only calls the tool moved to the background.
- 2026-12-18 (retro of runner-ui-live-stats.md): the `additionalContext` that `scripts/hooks/procedure-at-edit.mjs` builds (the `lines` joined about lines 320-380) has no size cap, and the harness saves any hook context over about 10 KB to a file and shows only a 2 KB preview: this run's phase owner got blocks of 23.4 KB (`backlog.md#stories` and three more sections) and 35.9 KB as previews only, so the sections tagged for those calls were never delivered, and were marked shown for the session. Keep each answer under about 9 KB: deliver the sections that fit, and name the rest by `PAGE#ID` with their sizes, unmarked so a later call delivers them.

**State at the refill:**
- Item 22: holds. The main block of `scripts/hooks/diagnose-background.mjs` (line 155) diagnoses any response with `backgroundTaskId` and `backgroundOutputPath` (lines 159-160), whatever `tool_input.run_in_background` says; `timedOutAfterMs` only shapes the text (`diagnose`, line 138, used at line 147).
- Item 124: holds. `sectionsFor` (`scripts/hooks/procedure-at-edit.mjs:310`) pushes every fresh page block into `lines` (line 325) and every key into `keys` (line 326) with no size limit; `textFor` (line 373) joins warnings and sections; `decide` (line 401) marks every key delivered at line 413.

**The change.**
1. Item 22. Take the main block's test into an exported `shouldDiagnose(input)` in `scripts/hooks/diagnose-background.mjs`: true when the response has `backgroundTaskId` and `backgroundOutputPath` as strings and `input.tool_input?.run_in_background !== true`. Choose the `run_in_background` test over a missing `timedOutAfterMs`, since the input states it, while `timedOutAfterMs` may be absent on a call the harness moved for another reason. Call it at line 160 beside the arch and platform checks.
2. Test `shouldDiagnose` in `scripts/hooks/diagnose-background.test.ts` (in-process, no new spawn): a moved call (no `run_in_background`) is diagnosed, a call with `run_in_background: true` is not.
3. Item 124. Cap the context at 9000 characters. Give `sectionsFor` (line 310) a `budget` in characters: before pushing a page's block (line 325), if the block would take the total past the budget, push instead one line `<file>: #<id>, … ~<tokens>t not shown (the hook's context cap): print it with npm run -s procedure -- <file>#<id>` and leave its keys out of `keys`, so a later call delivers it. In `decide` (line 401), pass `9000` less the length of the warnings' and notes' text. Name the cap as an exported constant (`CONTEXT_CAP`) with a comment: the harness saves hook context over about 10 KB to a file and shows a 2 KB preview.
4. Test in `scripts/hooks/procedure-at-edit.test.ts` (line 21's describe) with a fake `lib` whose page holds two sections of 6000 characters: the first is delivered and keyed, the second is named with its size and not keyed.

**Files:** `scripts/hooks/diagnose-background.mjs`, `scripts/hooks/diagnose-background.test.ts`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/hooks/procedure-at-edit.test.ts`.

## Part 3: backlog store

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (user): `storyQuotes` in `scripts/lib/backlog-standing.ts` (about line 199) reads a story's quoted items only after a line starting `**Items**`, so a story that leads its list with `**Items:**` (`grammar-follow-ups-2026-12-16` and several done stories) quotes nothing to `follow-ups-prune`, and the union merge brought back about 18 items such stories had already taken; accept `**Items:**` too (or make the story check fail on it), with a test.

**State at the refill:** holds. `storyQuotes` (`scripts/lib/backlog-standing.ts:200`) starts a list only at a line matching `/^\*\*Items\*\*/` (line 204), so `**Items:**` starts none; 12 files under `docs/backlog/stories/` and `docs/backlog/done/` lead a list with `**Items:**` (for example `docs/backlog/done/verify-and-test-tooling-fixes.md:25`). The function's doc comment (line 197) names only `**Items**`.

**The change.**
1. Accept the colon: match `/^\*\*Items:?\*\*/` at `scripts/lib/backlog-standing.ts:204`, and say *`**Items**` or `**Items:**`* in the doc comment (line 197) and the two comments that repeat the shape (lines 218 and 433). Accept rather than fail the story check, since done stories already use the colon and a check would fail on them.
2. Test it in `scripts/lib/backlog-standing.test.ts` beside the case at line 361: a story whose list is led by `**Items:**` quotes its item, and `pruneQuotedItems` (line 222) removes it from `## Items`.

**Files:** `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-standing.test.ts`.

## Part 4: build job records

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (retro of design-search-cost.md): `scripts/lib/build-job-reads.json` (about line 807) still lists `docs/backlog/ideas/grammar-simplification/count-rows.ts`, which `design-search-cost` moved to `scripts/lib/design-search/count-rows.ts`; rerecord the job that reads it with `npm run build-job-reads -- --write LABEL` (only a person runs it).

**State at the refill:** holds. The `lint anchors` record (`scripts/lib/build-job-reads.json`, from line 1043) still lists `docs/backlog/ideas/grammar-simplification/count-rows.ts` at line 1094; the file is gone, and `scripts/lib/design-search/count-rows.ts` holds it. A story has run the rerecord before (`verify-records-and-move-decl-fixes`, step 2: `npm run build-job-reads -- --write "lint anchors"`).

**The change.**
1. Run `npm run build-job-reads -- --write "lint anchors"` (`scripts/build-job-reads.ts`), then `npm run -s build-job-reads` and record each job it lists as not recorded the same way.

**Files:** `scripts/lib/build-job-reads.json`.

## Part 5: unit worktrees

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (retro of `prose-in-step-judge-intermediate-1.md`): `removeUnits` in `scripts/unit-worktree.ts` (about line 397) refused `unit/prose-in-step-judge-intermediate-1.C11e` as holding 1 commit not on the current branch right after `unit-worktree merge` had picked it (the same merge stopped on C11g's conflict and was continued by hand); the owner checked by grep that C11e's change was on HEAD and used `remove --force`.

**State at the refill:** holds as code. `removeUnits` (`scripts/unit-worktree.ts:389`) refuses at line 401 when `pendingOn` (line 152) returns any commit. `pendingOn` keeps the branch's commits that `git rev-list --right-only --cherry-pick` (line 153) finds no patch-equal commit for on HEAD. A commit whose change HEAD already held before it was picked becomes an empty commit there (`cherry-pick --allow-empty`, line 273), whose patch matches nothing, so the unit's commit still counts as pending; so does one a hand-continued pick changed.

**The change.**
1. Reproduce in `scripts/unit-worktree.test.ts` (*unit-worktree add, path, list and remove*, line 145): a unit whose one commit makes a change the checkout already holds is merged, then `remove` refuses it today.
2. In `pendingOn` (`scripts/unit-worktree.ts:152`), drop from the result each commit whose every changed path (`git diff-tree --no-commit-id -r --name-only <sha>`) has the same blob at HEAD as at the commit (`git rev-parse HEAD:<path>` against `<sha>:<path>`, both missing for a deleted path). Choose the blob test over a reverse-apply check, since it is exact for a change HEAD holds and runs no patch.
3. Say so in `pendingOn`'s doc comment (line 146) and in the `remove` help (line 542): a commit whose files HEAD already holds as the commit left them is not pending.

**Files:** `scripts/unit-worktree.ts`, `scripts/unit-worktree.test.ts`.

## Part 6: token report

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (retro of runner-ui-done-panel.md): `phaseLines` in `scripts/lib/token-report-story.ts` (about lines 655-662) times each subagent from its `start`, the transcript's first timestamp. A subagent of a driver session opens with a `queued_command` attachment that carries the driver's start time (12:45 here, where the owner's first call was at 13:49). So the pack's P1 read `critical path 59 min (owner -52 min + slowest subagent 111 min)` for a C3 leaf that ran about 18 min. Take a transcript's start from its first line that is not an attachment.

**State at the refill:** holds. `phaseLines` (`scripts/lib/token-report-story.ts:637`) times each direct subagent from `a.start` (line 657). The subagent's `start` comes from `agentCallTime` of its parent's Agent call, with `firstTimestamp(subLines)` as the fallback (`scripts/lib/token-report-parse.ts:215`). `firstTimestamp` (line 138) takes the first line with a timestamp, an `attachment` line included, so a driver session's subagent, whose parent call is not found, starts at the driver's start.

**The change.**
1. Add `firstOwnTimestamp(lines)` beside `firstTimestamp` (`scripts/lib/token-report-parse.ts:138`): the first timestamp of a line whose `type` is not `attachment`, else `firstTimestamp(lines)`. Use it in the subagent fallback at line 215. Keep `firstTimestamp` for a session's own start (line 191), whose first line is its own.
2. Test it in `scripts/lib/token-report-parse.test.ts`: a subagent transcript that opens with a `queued_command` attachment an hour before its first message starts at the message.

**Files:** `scripts/lib/token-report-parse.ts`, `scripts/lib/token-report-parse.test.ts`.

## Part 7: runner UI done panel

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (runner-ui-done-panel): the Done panel reads the run lines from `<server root>/tmp/state/full-runs.jsonl` (`doneRows` in `scripts/lib/runner-done.ts`), not the main checkout's, since finding the main checkout (`mainCheckoutRoot`) runs git, which the route may not. The runner UI always runs in the main checkout today; a runner UI started in a worktree would show every story's run-line figures as `—`. Pass the main checkout's root in once at the server's start if that ever changes.

**State at the refill:** holds. `doneRows` (`scripts/lib/runner-done.ts:228`) reads `join(root, "tmp", "state", "full-runs.jsonl")` at line 232, `root` being the server's checkout (`scripts/runner-ui.ts:549`, set at line 689). `mainCheckoutRoot` (`scripts/lib/token-report-story.ts:80`) runs git.

**The change.**
1. In `scripts/runner-ui.ts`, find the main checkout's root once at the server's start (beside line 689) with `mainCheckoutRoot(o.root)`, and pass it to `doneRows` at line 549 as a second argument `runsRoot`.
2. In `doneRows` (`scripts/lib/runner-done.ts:228`), read the run lines from `runsRoot` (defaulting to `root`) at line 232, and say so in its doc comment (line 227) and the header (line 4).
3. Test in `scripts/runner-ui-done.test.ts`: with a `runsRoot` other than `root`, the rows take their run-line figures from `runsRoot`'s `full-runs.jsonl`.

**Files:** `scripts/runner-ui.ts`, `scripts/lib/runner-done.ts`, `scripts/runner-ui-done.test.ts`.

## Part 8: runner merge-lock test

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`trait-tables-carry-slots`, phase 1): the test *sums its waits for the merge lock over two passes* in `scripts/lib/run-queue-merge.test.ts` (about line 125) failed once in a full `verify` under load (`waits 46, 19`) and passed alone at once: its assertion on wait times depends on the machine's load.

**State at the refill:** holds. The test (`scripts/lib/run-queue-merge.test.ts:119`) asserts at line 125 `waits.every((ms) => ms >= 20)`. Its scene `lockTwice` (`scripts/lib/git-scenes/run-queue-merge.ts:255`) waits in `pass()` (line 270) until the merge logs `merge lock held`, then `await sleep(20)` (line 275, `setTimeout` from `node:timers/promises`) and removes the lock (line 276). The merge's wait is `Date.now() - called` (`withMergeLock`, `scripts/lib/runner-lock.ts:289`, `called` at line 240, before the log at line 262). A `setTimeout` of 20 ms can end less than 20 ms of `Date.now()` after it was set (the event loop's cached time trails the clock when the loop is busy), so under load a pass records 19 ms. The files' last commit is `9c75e8801` (runner-ui-live-stats C2); no open story names either file.

**The change.**
1. In `lockTwice`'s `pass()` (`scripts/lib/git-scenes/run-queue-merge.ts:270`), take `const seen = Date.now()` right after the `while (heldLines() === before)` loop (line 274), and `const held = Date.now() - seen` right before `rmSync(file)` (line 276); return `{ run, held }` and have the scene return `{ w, first, second, held: [h1, h2] }`, with `first`/`second` still the two runs' errors. Keep `sleep(20)`. Fix the scene's doc comment (line 252) to say the test bounds each wait by the time it measured, not by 20 ms.
2. In the test (`scripts/lib/run-queue-merge.test.ts:119`), replace the assertion at line 125 with `waits.forEach((ms, i) => assert.ok(ms >= held[i]!, ...))`: both sides are `Date.now()` differences, and the merge's `called` precedes the log the scene waits for while its lock comes after the removal, so the bound holds under any load. Chosen over lowering the floor to some smaller number, which would still lean on timer precision.

**Files:** `scripts/lib/git-scenes/run-queue-merge.ts`, `scripts/lib/run-queue-merge.test.ts`.

## Part 9: page contracts: the read-by comment guard

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-17 (`prose-in-step-table-generate`, phase 1): a page contract's `requires` text that holds `-->` (as `` `<!-- /generated -->` `` did in the new `generatedTable` contract, `src/page-contracts.ts`) closes each page's `<!-- read-by … -->` comment early, and the rest of the block shows on the page as prose; only `grammar-rows --prose` caught it, as an unjudged sentence. Have `scripts/page-readers.ts` refuse a contract whose `requires` or `label` holds `-->`, with a test.

**State at the refill:** holds. `generatedTable` (`src/page-contracts.ts:202`) now says *its closing `/generated` marker*, so no contract holds `-->` today, but nothing refuses one. A page's block opens with `READ_BY_HEADER` and closes with `READ_BY_CLOSE = "-->"` (`scripts/lib/page-readers.ts:25`, `:26`, `renderBlock` at line 85); each contract's line in it is `shapeLine` (line 174), which writes `partLabel(info.contract)` (line 166, the contract's `label`) and `info.contract.requires`. The CLI is `scripts/page-readers.ts`; the tests are `scripts/lib/page-readers.test.ts` (`shapeLine` imported at line 12).

**The change.**
1. In `shapeLine` (`scripts/lib/page-readers.ts:174`), the one writer of a contract's text into a page's comment, throw when `info.contract.requires` or `partLabel(info.contract)` holds `-->`: *page contract `<name>`: its requires (or label) holds `-->`, which would end each page's read-by comment early; write it another way*. Throw rather than escape, so the contract's text is fixed at its source.
2. Test in `scripts/lib/page-readers.test.ts`: `shapeLine` throws on a contract whose `requires` holds `-->` and on one whose `label` does, and still returns the line for the contracts of `src/page-contracts.ts`.

**Files:** `scripts/lib/page-readers.ts`, `scripts/lib/page-readers.test.ts`.

## Part 10: parser lookahead cache in tests and find

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-18 (`round-trip-disk-caches`, phase 1): only `npm run round-trip` opts into the lookahead cache (`useLookaheadCache()`, `docs/meta/parser-pipeline.md#lookahead-cache`). Test shards that reach the parser, `find` workers and the build jobs that parse still start cold, each paying about 2.7 s over the doc texts that a seed (about 140 ms) would save; a preload in `scripts/test.mjs` and a call in the `find` worker would take it, `grammar-check` excepted.

**State at the refill:** holds. The only caller is `scripts/round-trip.ts:188` (`if (!noCache) useLookaheadCache();`). `useLookaheadCache` (`src/parse/lookahead-cache.ts:85`) seeds the shared parser through `whenSentenceParserBuilt` and saves at the process's `exit` when it learned states; its doc comment (line 82) and `parser-pipeline.md:65` (*Opt-in*) exclude `scripts/grammar-check.ts`. In `scripts/test.mjs`, `runShard` (line 246) runs a shard whose files do not own a process in one process (`--test-isolation=none`, line 258), and one that does with each file in its own (`BLOCKING_STDOUT` preload, line 180). `src/find/worker.ts` builds its parser with no cache call (imports at lines 7 to 11).

**The change.**
1. In `runShard` (`scripts/test.mjs:258`), add to the `--test-isolation=none` branch an `--import` of a small preload that calls `useLookaheadCache()`, so each such shard (one process) seeds once and saves at most once. Leave the `own` shards alone: each of their files is a process of its own, and a save per process would rewrite the whole file many times per run. Check that `src/parse/lookahead-cache.test.ts` builds its own parsers and cache files, so the preload's seed does not change what it tests; if it does not, keep it in an `own` shard.
2. In `src/find/worker.ts`, call `useLookaheadCache()` before the first parse. Check that a worker thread's `process` fires `exit` for the save; if not, seed only in the worker and leave the save to `round-trip`.
3. Leave the build jobs and `grammar-check` alone (the item names only the two above; `grammar-check` reads ALL(*) ambiguity reports, which a seeded parser skips).
4. Update `parser-pipeline.md:65` (*Opt-in*) to name the new callers.
5. Test: in `src/parse/lookahead-cache.test.ts` or a test beside the preload, a process started with the preload and an existing cache file seeds its parser (the test file already builds seeded parsers to compare).

**Files:** `scripts/test.mjs`, the new preload under `scripts/lib/`, `src/find/worker.ts`, `docs/meta/parser-pipeline.md`, `src/parse/lookahead-cache.test.ts`.

## Definition of Done

- Part 1: `npm test -- scripts/verify.test.ts`
- Part 1: `npm test -- scripts/lib/verify-snapshot.test.ts`
- Part 1: `grep -c 'writeBaseline(cwd, env)' scripts/lib/git-scenes/verify-snapshot.ts` prints 0
- Part 2: `npm test -- scripts/hooks/diagnose-background.test.ts`
- Part 2: `npm test -- scripts/hooks/procedure-at-edit.test.ts`
- Part 3: `npm test -- scripts/lib/backlog-standing.test.ts`
- Part 4: `grep -c 'grammar-simplification/count-rows.ts' scripts/lib/build-job-reads.json` prints 0
- Part 4: `npm run -s build-job-reads` lists no job as not recorded
- Part 4: `npm test -- scripts/lib/build-job-cache.test.ts`
- Part 5: `npm test -- scripts/unit-worktree.test.ts`
- Part 6: `npm test -- scripts/lib/token-report-parse.test.ts`
- Part 6: `npm test -- scripts/lib/token-report-story.test.ts`
- Part 7: `npm test -- scripts/runner-ui-done.test.ts`
- Part 8: `npm test -- scripts/lib/run-queue-merge.test.ts --test-name-pattern="sums its waits"`
- Part 8: `npm test -- scripts/lib/run-queue-merge.test.ts`
- Part 9: `npm test -- scripts/lib/page-readers.test.ts`
- Part 9: `npm run page-readers` (check mode) passes on today's contracts
- Part 10: `npm test -- src/parse/lookahead-cache.test.ts`
- Part 10: `rm -f tmp/cache/lookahead.json && npm test -- src/parse/parse.test.ts && test -s tmp/cache/lookahead.json` (a shard that parses writes the cache; the handoff times the same run again with the cache present)
- `npm run verify -- --changed`
