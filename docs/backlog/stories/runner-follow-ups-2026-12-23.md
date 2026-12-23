---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow",
    "tooling"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes seven follow-ups in what a run does at its merge and around its agents: when the merge runs the forms drill's compare, a dirty file it does not wait for, the stale word parser a leaf merge commits, two hook rules, and the test of the runner UI's model select.

Parts, in order: Part 1, The merge's drill compare and its dirty-file wait; Part 2, Word parser after a leaf merge; Part 3, Hook rules for a set variable and a closing call; Part 4, Runner UI: the agent selects' options.

Part 2 is urgent: a leaf merge can commit a word parser that does not match its grammar, and no check says so.

It runs at `xhigh` for Part 1, which changes when the runner checks a merge: a mistake there passes every check until a merge goes wrong.

## Part 1: The merge's drill compare and its dirty-file wait

**Group:** **Kind:** `other`. **Tier:** `review` (runner machinery). **Cloud:** safe (the runner's tests run on a fake world and recorded git). **After:** none (`forms-drill-at-boundary`, which rewrote the same function, is done). **Areas:** workflow. **Effort:** `xhigh` (runner machinery on the always-review list).

**Items:**

- 2026-12-22 (`runner-follow-ups-2026-12-22`, phase 1, leaf C1c): the merge's forms drill compare runs inside `verifyAfterRebase` (`scripts/lib/run-queue-phases.ts`), so only when the merge's verify is owed (`main` moved and its changes reach the build); a branch that changes `src/parse/`, `src/realize/` or `src/forms/` and merges with no rebase runs no compare, and a drill fix that commits code is not verified again. Decide whether the compare should run on every merge that changes those paths, and whether a drill fix runs the verify once more.
- 2026-12-23 (`forms-drill-at-boundary`, phase 1): the merge's wait for a dirty main checkout misses a file the run branch moved. `mergeOverlap` in `scripts/lib/run-queue-dirty.ts` lists the branch's paths with `changedFiles`, and git lists a rename by its new path alone, so an uncommitted edit to the old path is no overlap: the runner does not wait, `git merge` refuses (checked in a scratch repo), and that is a runner stop. Pass `--no-renames` there, as `verifyAfterRebase` in `scripts/lib/run-queue-phases.ts` does, with a scene of a moved file in `scripts/lib/git-scenes/run-queue-dirty.ts`.
- 2026-12-23 (`forms-drill-at-boundary`, phase 1): `drillFixPrompt` in `scripts/lib/run-queue-prompts.ts` has no case for a difference `main` brought in. The merge runs the drill's compare only for a branch that changes the spelling boundary (which settles the 2026-12-20 item on keeping `src/forms/drill-baseline.json` current), so another branch can lower a set's count of texts with no compare, and the next boundary branch's compare names it. The prompt offers only a difference the story meant (`--save`) and any other (a fix on the run branch). Add the third: when the same set's compare in the main checkout shows the same move, save the baseline and name the set in the note.

**State at the refill:**

- Item 14 holds. In `mergeCommit` (`scripts/lib/run-queue-phases.ts:853`) the compare runs only inside `verifyAfterRebase` (`:933`), called at `:878` under `if (owed)`. `owed` is set at `:869` only when `buildReads(changed)` says `main`'s new commits reach the build. So a story merged after commits under `docs/backlog/` alone, or with no rebase at all, runs no compare, and an engine change of its own that moves a drill result lands with no word; the next boundary story's compare then names it. `forms-drill-at-boundary` narrowed which branches the compare is for (`isBoundaryPath`, `:950`), not when it runs.
- Its other half holds too: `fixOnce` (`:977`) runs only its own check again after the run merger's fix, so a drill fix that commits code reaches the merge with no verify after it.
- Item 69 holds: `mergeOverlap` (`scripts/lib/run-queue-dirty.ts:18`) calls `changedFiles(root, `main...${branch}`, git)` with no `--no-renames`, so a moved file is listed by its new path alone, while `verifyAfterRebase` passes `["--no-renames", "main...HEAD"]`. Every run branch moves its own story file to `docs/backlog/done/`, so an uncommitted edit to that story file in the main checkout is such a miss.
- Item 70 holds: `drillFixPrompt` (`scripts/lib/run-queue-prompts.ts`) gives two cases, a difference the story meant (`--save`) and *any other: fix it on the run branch*. `docs/meta/grammar-tables.md#forms-drill` (line 302) already says a later compare can name a move its own branch did not make.

**The change.**

1. (Item 14) Take the compare out of `verifyAfterRebase` into a function of its own, `drillCompare(tr, id, cwd)`, with the changed-path test it has now. Call it from `mergeCommit` once per merge when the branch changes a boundary path and no compare has passed on the branch's current tip, whether or not a verify is owed: keep a second flag beside `owed`, `drillOwed`, true at the start of a merge not yet begun (no journal entry past `rebase`, or a tip that moved since `merge` was begun, as `owed` reads it at `:856`), and true again after a rebase whose changes reach the build. The loop's exit (`:861`) waits for both flags. This is the wider of the item's two choices, taken because the compare exists to keep `src/forms/drill-baseline.json` true on `main`, and a skipped compare fails a later story instead.
2. (Item 14) After a drill fix that moved the branch's tip (`git rev-parse HEAD` in the worktree before and after `fixOnce`), set `owed`, so the verify runs once more before the merge. A fix that only saved the baseline moves the tip too, and takes the same path, since the verify reads that file.
3. (Item 69) In `mergeOverlap`, pass `["--no-renames", `main...${branch}`]`, so both paths of a moved file count. Add a scene to `scripts/lib/git-scenes/run-queue-dirty.ts` beside `clean` (line 43): the branch moves a file whose old path is dirty in the main checkout, and the overlap names the old path. Its test goes where the module's other scenes are replayed.
4. (Item 70) In `drillFixPrompt`, add a third case between the two: when `npm run forms -- --drill SET --compare` in the main checkout shows the same move, `main` brought it in, so save the baseline on the run branch and name the set in the note. Say how to run it there without changing that checkout: `--compare` writes nothing.
5. Update the doc comments of `mergeCommit` and the split functions, the merge's paragraph in `docs/meta/procedures/queues.md#the-merge` (line 302) and the sentence on the merge in `docs/meta/grammar-tables.md#forms-drill` (line 302): the compare runs on every merge whose branch changes the boundary, and a drill fix that commits runs the verify again.
6. In `scripts/lib/run-queue-merge.test.ts` (`describe("merge: the forms drill's compare after the rebase"`, line 275), add three cases: a boundary change with `main` not moved runs the compare once; a boundary change with `main` moved under `docs/backlog/` alone runs it with no verify; a drill fix that moves the tip runs the verify once more. Record the git answers the new `rev-parse` and `diff` calls change with `npm run record-git -- cli-run-queue run-queue-dirty run-queue-merge run-queue-npm-ci run-queue-stops run-queue-version`, the recordings committed alone.

**Files:** `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-dirty.ts`, `scripts/lib/run-queue-prompts.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/lib/run-queue-dirty.test.ts`, `scripts/lib/git-scenes/run-queue-dirty.ts`, the recordings of step 6 under `scripts/lib/git-answers/`, `docs/meta/procedures/queues.md`, `docs/meta/grammar-tables.md`

## Part 2: Word parser after a leaf merge

**Group:** **Kind:** `tooling`. **Tier:** `review`. **Cloud:** safe. **After:** none. **Areas:** tooling, workflow. **Effort:** `medium`.

**Items:**

- 2026-12-22 (retro of `forms-job-role-letters-structure.md`): `POST_MERGE_GENERATORS` (`scripts/unit-worktree.ts:309`) runs `generate:word`, and only if the picked commits touched `src/forms/word.peggy`, before `grammar-sets -- --write`, which rewrites the generated blocks of `word.peggy`. So a leaf whose commit edits `src/grammar/shape-rows.ts` but leaves out the generated `word.peggy` merges with a stale `src/generated/word-parser.js`. C2 of `forms-job-role-letters-structure` did this, and its phase owner had to run `npm run generate:word` by hand. Run `generate:word` after `grammar-sets`, or check its `onlyIfTouched` against the earlier generators' writes as well.

**State at the refill:**

- Item 18 holds. `POST_MERGE_GENERATORS` (`scripts/unit-worktree.ts:309`) lists `generate:word` first, with `onlyIfTouched: ["src/forms/word.peggy"]`, and `runGenerators` (line 358) builds `touched` from the picked commits alone (line 366). So when `grammar-sets -- --write` changes `src/forms/word.peggy`, `generate:word` has already been skipped. `45f01d18e` is the hand-run `generate:word` commit of `forms-job-role-letters-structure`, right after `ba8ce7ecf` (`grammar-sets -- --write`).
- No check names the stale parser: `scripts/build.mjs:167` regenerates `src/generated/word-parser.js` when it is older than `word.peggy`, so a build after the merge tests a fresh copy in the working tree while the commit still holds the stale one. The only sign is an uncommitted file.

**The change.**

1. In `POST_MERGE_GENERATORS` (`scripts/unit-worktree.ts:309`), move the `generate:word` entry to just after `grammar-sets`. Hand runs use that order too (`5ea2d92ba`, `7c47bbd51`).
2. In `runGenerators` (line 358), add each generator's `changed` (line 380) and `created` (line 382) files to `touched` once they are read, before the loop goes on, so `onlyIfTouched` is judged against the picks and the earlier generators' writes. Both steps are needed: the order alone still skips the generator when no pick touched `word.peggy`.
3. Update the doc comments of `PostMergeGenerator` (line 295), `POST_MERGE_GENERATORS` (line 305) and `runGenerators` (line 351): `onlyIfTouched` counts a file a picked commit or an earlier generator wrote, and `generate:word` follows `grammar-sets`, which writes the generated blocks of `word.peggy`.
4. In scene `generate` of `scripts/lib/git-scenes/unit-worktree.ts` (line 290), add a third run: picks `[c1]` (which does not touch `word.peggy`), `grammar-sets` writing `src/forms/word.peggy`, and `generate:word` writing `src/generated/word-parser.js`. Give each run's written files texts that differ from what the runs before it left, so each write is a change. Record it with `npm run record-git -- unit-worktree`.
5. In `scripts/unit-worktree.test.ts` (`describe("unit-worktree merge --generate")`, line 101), assert that the third run commits `grammar-sets`, then `generate:word`, each alone. Update the script order in the two present cases (lines 110 and 133); in the second, `grammar-sets` now stands before `generate:word`.

**Files:** `scripts/unit-worktree.ts`, `scripts/unit-worktree.test.ts`, `scripts/lib/git-scenes/unit-worktree.ts`, `scripts/lib/git-answers/unit-worktree.json`

## Part 3: Hook rules for a set variable and a closing call

**Group:** **Kind:** `tooling`. **Tier:** `review`. **Cloud:** safe. **After:** none (`agent-guards`, todo, rewrites every hook as a policy later and carries these over). **Areas:** tooling, workflow. **Effort:** `medium`.

**Items:**

- 2026-12-22 (retro of `fragment-tags-same-form-pass.md`): `deny-stdin-read` (`scripts/hooks/deny-stdin-read.mjs:160`) denies a filter whose only file is an unquoted `$f` even when the same command set `f` to a non-empty value first: `B=/workspaces/…; f=$B.R5/docs/grammar/intermediate/polar-inventory.md; sed -i '59{…}' $f` beside a heredoc was denied, though `$f` could not be empty. Let a variable pass when an earlier statement of the command assigns it a value holding literal text, with this command as the test; keep denying one set only as another command's env prefix.
- 2026-12-23 (retro of `runner-ui-refuses-sessions.md`): `lookupChain` in `scripts/hooks/context-threshold.mjs:200` counts a turn as a lookup unless `isWrite` (`scripts/hooks/count-calls.mjs:58`) finds a file write, and `isWrite` knows no `git add`, `git commit`, `git rm` or `verify`. So the `lookup-chain` nudge fired on that run's three closing calls (19 `test-doc-reads -- --write` with `verify -- --changed`, 20 `git commit` with the full `verify`, 21 `git rm` with `git commit`), none a lookup, and each such fire makes the ledger's `hook lookup-chain` probes match. End the chain in `lookupChain` at a Bash call that commits, stages or removes with git, or runs `verify`, `npm test` or a `--write` command, leaving `isWrite` as it is for its other callers, with a test from those three calls.

**State at the refill:**

- Item 34 holds. `stageReadsStdin` (`scripts/hooks/deny-stdin-read.mjs:147`) denies when every file operand matches `BARE_VAR` (line 173), and `stdinReader` (line 232) keeps nothing from one statement to the next. Beside a heredoc, `B=/workspaces/x; f=$B.R5/docs/a.md; sed -i '59{p}' $f`, `f=a.md; sed -n 1p $f` and `f=a.md && wc -l $f` are all denied.
- Item 51 holds. The loop of `lookupChain` (`scripts/hooks/context-threshold.mjs:200`) stops only at a large result, a tool outside `LOOKUPS`, an `isWrite` call or an `isOpening` call. `BASH_WRITES` (`scripts/hooks/count-calls.mjs:51`) knows `sed -i`, a redirect and a Python `open`, so no git command, `verify` or `--write` command ends the chain. `isWrite` is also read by `scripts/lib/token-report-clusters.ts`, so it stays as it is.

**The change.**

1. Item 34: in `stdinReader`, keep the set of variables known to be non-empty while it walks the statements. A statement outside a loop whose words are all `NAME=value`, after an optional `export`, `local` or `typeset`, adds each name whose value holds literal text and removes each name whose value does not. An unquoted value holds literal text when something is left after each `$name`, `${…}` and `SUBST` is taken out. A quoted value does when it is not empty and holds no `_`: `maskCommand` has turned a `$` inside quotes into `_`, so `"$B"` reads as `"_B"` there, and a value with `_` must stay unknown. A statement that sets a variable only as another command's prefix (`f=a.md sed -n 1p $f`) has other words and adds nothing.
2. Pass that set to `stageReadsStdin` as a second parameter, empty by default. At line 173, deny when every file operand is a bare variable and none is in the set.
3. Item 34's tests, in `scripts/hooks/deny-stdin-read.test.ts`. Pass list (line 61): the item's command with its paths shortened, `f=a.md; sed -n 1p $f` and `f=a.md && wc -l $f`, each beside the heredoc. Deny list (line 38): `f=; wc -l $f`, `f=$B; wc -l $f`, `f="$B"; wc -l $f`, `f=$(ls); wc -l $f`, `f=a.md sed -n 1p $f` and `wc -l $f; f=a.md`. Say the rule in the module's header, at its last bullet (line 21).
4. Item 51: in `scripts/hooks/context-threshold.mjs`, add `isClosing(call)` beside `isOpening` (line 185). It is true for a Bash call when a command of `segments(command)` (exported by `scripts/hooks/deny-run-queue.mjs`) runs `git` with the subcommand `add`, `commit`, `rm` or `mv` (past any `-C DIR` or `-c NAME=VALUE`), runs `npm test` or `npm run [-s] verify`, or is an `npm run` command with the word `--write`. `segments` is used rather than a regex, so a `grep "git commit"` stays a lookup. Add it to the loop's stop condition, and to the doc comment of `lookupChain`.
5. Item 51's test, in `scripts/hooks/context-threshold.test.ts` beside the cases at line 175: two lookups followed by each of the item's three calls (`npm run test-doc-reads -- --write … && npm run -s verify -- --changed`, `git commit … && npm run verify`, `git rm … && git commit …`) give 0, the three in a row give 0, and three `grep -n "git commit" FILE` calls give 3.

**Files:** `scripts/hooks/deny-stdin-read.mjs`, `scripts/hooks/deny-stdin-read.test.ts`, `scripts/hooks/context-threshold.mjs`, `scripts/hooks/context-threshold.test.ts`

## Part 4: Runner UI: the agent selects' options

**Group:** **Kind:** `other`. **Tier:** `review` (`scripts/runner-ui/` is on the always-review list). **Cloud:** safe. **After:** none. **Areas:** workflow. **Effort:** `medium`.

**Items:**

- 2026-12-22 (`model-tiers`, phase 2, leaf C5): no test covers `agentOptions` in `scripts/runner-ui/agent-selects.ts`, since the module imports the page's DOM modules; move the option list (`MODEL_CHOICES`) into a module with no DOM import and test that the runner UI's model selects list exactly the registry's tiers and aliases.

**State at the refill:**

- Item 12 holds: `agentOptions` (`scripts/runner-ui/agent-selects.ts:32`) and `agentEditable` (`:21`) need no DOM themselves, but the module imports `backlog-panel.ts`, `dom.ts`, `read-only.ts` and `server.ts`, and no test names either function (`grep -rln agentOptions scripts` finds the module alone). The list they offer is tested one level down: `scripts/lib/models/registry.test.ts:81` holds `MODEL_NAMES` to the registry's tiers and aliases, and `MODEL_CHOICES` (`scripts/lib/agent-words.ts:16`) is `MODEL_NAMES`. So `MODEL_CHOICES` is already in a module with no DOM import, and what no test covers is what `agentOptions` makes of it.

**The change.**

1. Move `agentOptions`, `agentEditable` and `DEFAULT_MODEL` from `scripts/runner-ui/agent-selects.ts` to a new `scripts/runner-ui/agent-options-view.ts` with `npm run move-decl`, as the page's other tested parts sit in `*-view.ts` modules with no DOM import (`cloud-view.ts`, `done-view.ts`). `backlog-panel.ts:11` then imports `agentEditable` from it.
2. Add `scripts/runner-ui-agent-options.test.ts` (`scripts/runner-ui.test.ts` is past the file ceiling at 1531 lines): the model options are the empty value labelled *default*, then exactly the registry's tiers and aliases (`knownModelNames()` of `scripts/lib/models/registry.ts`); a stored model the registry lacks is added last; a missing effort gives a disabled *none* first, and a set one does not; `agentEditable` is true only for a `todo` story that is not in the cloud, claimed or live.
3. Record the new test with `npm run test-doc-reads -- --write scripts/runner-ui-agent-options.test.ts`.

**Files:** `scripts/runner-ui/agent-selects.ts`, `scripts/runner-ui/agent-options-view.ts`, `scripts/runner-ui/backlog-panel.ts`, `scripts/runner-ui-agent-options.test.ts`

## Definition of Done

- Part 1: `npm test -- scripts/lib/run-queue-merge.test.ts scripts/lib/run-queue-dirty.test.ts scripts/lib/run-queue-prompts.test.ts` passes, with the three new merge cases and the moved-file scene
- Part 1: `npm test -- scripts/run-queue.test.ts scripts/lib/run-queue-stops.test.ts scripts/lib/run-queue-npm-ci.test.ts scripts/lib/run-queue-version.test.ts scripts/lib/git-answers.test.ts` passes on the recorded answers
- Part 2: `npm test -- scripts/unit-worktree.test.ts` a merge whose picks leave `word.peggy` alone still commits the parser once `grammar-sets` rewrites it
- Part 3: `npm test -- scripts/hooks/deny-stdin-read.test.ts scripts/hooks/context-threshold.test.ts` the quoted commands pass or end the chain, and the kept denials stay
- Part 4: `npm test -- scripts/runner-ui-agent-options.test.ts scripts/runner-ui.test.ts` passes
- Part 4: `npm run -s typecheck` passes (the page has its own `scripts/runner-ui/tsconfig.json`)
- `npm run verify -- --changed`
