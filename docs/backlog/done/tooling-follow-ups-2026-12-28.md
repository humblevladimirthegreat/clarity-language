---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "tooling",
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes 24 follow-ups in the token report and the retro pack, the hooks, verify and the full check, and the tools around tests and moves.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 2: `grant-run-queue.mjs` guards what only the user may grant, and one that lets too much through shows no error.

It is not cloud-safe, since items of Part 1 are checked against local transcripts.

Three items of Part 2 and one of Part 3 come from a retro whose applier left them for the user, with its reason quoted. The user's priority on this story is the word they waited for; an item that still needs a choice of its own is sent on.

In Part 3, take first the two items that harm other work: the build that a stopped `verify` leaves holding the heavy lock, and the `--wait` that prints an older baseline as if its own had been saved.

Parts, in order: Part 1, The token report and the retro pack; Part 2, Hooks; Part 3, Verify, the build and the full check; Part 4, Tests, moves and run state.

## Part 1: The token report and the retro pack

**Items:**

- 2026-12-24 (retro of `prose-claims-trial.md`): the token report's *Flags* called a check rerun *after a pass* when it had failed: `FAIL` in `scripts/lib/token-report-parse.ts` (line 354) matches `verify: FAIL` but not a scoped check's `verify --changed: FAIL, 1 new`, and an edit made by a heredoc script in the same Bash call as a check has the kind `check`, so `flagCall` (line 510) does not clear the last run. In phase 2, calls 55 (failed) and 61 (after the fix in call 60) were listed as a rerun with no edit between. Match `verify --changed: FAIL` and `verify --since …: FAIL` too, with a test on that line.
- 2026-12-24 (retro of `runner-tooling-follow-ups-2026-12-24.md`): the retro pack's *Cluster growth* takes a test's text for a cluster commit: `commitClusters` in `scripts/lib/token-report-clusters.ts` matches `git commit` and `<story> C1:` anywhere in a Bash command, a heredoc's body included, and `sessionGrowth` never compares the story it names with the session's own. Call 54 of that run wrote a test holding `git commit` and `story C1: a`, so C1's end moved from its real commit (call 36) to call 54: C1 is listed after C3 with 7 calls, C2's span takes in C1's work, and the mean ratio beside `CLUSTER_FACTOR` (3.08) is wrong. In a session whose story is known, skip a command that names another story, with a test in `scripts/lib/token-report-clusters.test.ts`.
- 2026-12-25 (retro of `solver-wrong-answers.md`): `npm run token-report -- --story solver-wrong-answers --agent afa0e5dd --gaps 2` prints `No transcript of story solver-wrong-answers matches --agent afa0e5dd` (`scripts/token-report.mjs`, line 436) for a phase owner that the driver session started, though `--story` alone lists that owner and `--session 6cf98793 --agent afa0e5dd` finds it; `--agent phase-owner` fails the same way. Have `--agent` match the story's own phase owners too: `.claude/agents/retro.md` gives this command for a transcript's gaps.
- 2026-12-25 (retro of `forms-trade-source-text.md`): the story's retro pack lost the end of its token report: `forms-trade-source-text-retro-pack.md` stops inside the costliest transcripts and goes straight to `## Ledger triage`, with no *Flags*, *Hook fires*, *File closure*, *Shared reads* or *Cluster growth*, though the same `token-report -- --story ID --retro` run by hand prints them all (34 KB, where the pack holds 21 KB of it). `retroPack` in `scripts/lib/retro-pack.ts` takes any output with exit 0 as whole. Find where the output is cut, and have `retroPack` log a report that lacks its last section.
- 2026-12-25 (retro of `solver-laws.md`): `resize-candidates` compares the phases a story ran with its first estimate only and never prints the size it had when it started: `solver-laws` (first estimate 1, raised to 4 by two earlier retros, ran 2) was called far *over*, and every open story was offered twice its size. Have the head line in `scripts/lib/backlog-sizes.ts` (line 100, beside `ranFar`) print the size at the start too, so the retro sees when the miss was already corrected.
- 2026-12-25 (retro of `forms-tree-trade-trial-2.md`): the *Phases* section of `token-report -- --story` leaves out heavy runs asked from a scratch worktree inside the run's own (`<run worktree>/tmp/scratch/trial`): `inPhase` in `phaseLines` (`scripts/lib/token-report-story.ts`) keeps only the run worktree and its unit worktrees. For this story it gave 4.3 minutes waited over 1 run, where `tmp/state/heavy-runs.jsonl` has 11.7 over 3. Count a checkout under the run worktree's path as the run's.
- 2026-12-26 (retro of `one-bash-hook.md`): the token report's `timeout` flag misses a Bash call that outlived its timeout and went to the background: `TIMED_OUT` in `scripts/lib/token-report-parse.ts` (line 416) matches `Command timed out` and `Exit code 124`, not `Command did not complete within its 120s timeout and was moved to the background` (phase 1 call 22), so the pack listed no flags. Match that wording too.

**Files:** `runner/src/lib/token-report-parse.ts`, `runner/src/lib/token-report-clusters.ts`, `runner/src/lib/token-report-clusters.test.ts`, `runner/src/token-report.mjs`, `.claude/agents/retro.md`, `runner/src/lib/retro-pack.ts`, `runner/src/lib/backlog-sizes.ts`, `runner/src/lib/token-report-story.ts`

## Part 2: Hooks

**Items:**

- 2026-12-25 (`hook-shell-reader`, phase 2): `stdinReader` in `scripts/hooks/deny-stdin-read.mjs` denies a substitution in a later stage of a pipe (`a | b $(cat)`) beside a heredoc, though the pipe feeds that `cat`, as it did before the hook asked the shell reader.
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_event-roots-walking-walks.md` sketch 4): a commit and a full `verify` ran on past a lint that had already printed its finding, since the call piped `lint:inventory-sides` to `tail` and went on with `;`: 5.1 critical-path minutes in one run. Have `scripts/hooks/guard-long-output.mjs` refuse a call that pipes a `lint:*` script, or follows it with `;`, and then runs `git commit` or `npm run verify`, and name the form that works: `npm run -s lint:inventory-sides && git commit …`. The same refusal for a piped `npm test` (OPT-209) is dormant in the ledger and could be built with it. Needs-user reason: "a new deny hook".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_forms-trade-ending-tests.md` sketch 2): phase owners wait for the start baseline before work that does not need it: 7.4 critical-path minutes before a `round-trip` in `forms-trade-ending-tests`, and 5.6 before a truth check in `solver-truth-pairs`, both after the `start-baseline` warning (OPT-210). The retro wanted a second case before a deny, and that is the second. Add a rule to the Bash hook that denies a phase owner's `verify -- --wait`, once per agent, while the start baseline runs, when the same command goes on to something other than `verify` or `engine-diff -- --diff`. That catches the first case; the second put the truth check in its next call. Needs-user reason: "a new deny hook".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_one-bash-hook.md` sketch 2): `toolDenial` in `scripts/hooks/grant-run-queue.mjs` (line 83) takes the folder `.claude` in a path for a `claude` command, so in a run worktree any call that starts with `cd …/.claude/worktrees/…` and writes a file quoting a grant's words is refused: about 80k weighted tokens in one run. Use `/(?:^|[^\w.-])claude\b/i`, which still matches `/usr/bin/claude`, `~/.claude/local/claude` and `npx @anthropic-ai/claude-code`. Test that the refused shape passes, and that the same `cd` followed by `claude -p` with those words is still refused. Needs-user reason: "it narrows a deny hook that guards what only the user may grant".
- 2026-12-27 (retro of `planner-look-ahead.md`): the `nudge-truth-check` hook says that a branch *changed the solver* when it changed only files the solver doesn't read. `truthCheckStale` in `scripts/hooks/nudge-truth-check.mjs` takes every file under `src/interpret/` but a test, so it fired in all four phases of a branch that had changed `src/interpret/actions.ts` and `src/interpret/fixtures/actions-wizard.txt` alone. Leave out `src/interpret/fixtures/`, and files that no solver module imports, such as `actions.ts`.

**Files:** `runner/src/hooks/deny-stdin-read.mjs`, `runner/src/hooks/guard-long-output.mjs`, `runner/src/hooks/grant-run-queue.mjs`, `src/interpret/actions.ts`, `src/interpret/fixtures/actions-wizard.txt`

## Part 3: Verify, the build and the full check

**Items:**

- 2026-12-25 (retro of `hygiene-reword-queue-pages.md`): when the start baseline's build is stopped (here by the memory guard, exit 137), `npm run verify -- --wait` prints the older baseline still in `tmp/state/verify-baseline.json` as if the wait had ended well (`BASELINE saved 2026-12-07…`), with no word that the build it waited for saved nothing, and the scoped check after it compares against that old one without a note. `baselineLine` in `scripts/lib/verify.ts` (called from `main` in `scripts/verify.ts`) should say when the saved baseline is older than the wait.
- 2026-12-26 (retro of `full-check-age.md`): no test guards the entry of `scripts/release.ts` against a top-level await: `recordingsCurrent` (line 182) imports every scene file, and `scripts/lib/git-scenes/release.ts` imports `release.ts`, so an await while the module loads waits for itself and `npm run release` exits 13. The story met this only in its dry run, and a comment above the entry guard (line 209) is all that keeps it from coming back. Add a test or a lint that fails on it.
- 2026-12-26 (retro of `full-check-tests.md`): `npm run full-check` crashes with an unhandled `write EPIPE` when its reader closes the pipe (`npm run -s full-check -- --check word-diff | head -1`): `runAndKeep` in `scripts/full-check.ts` (line 85) prints each result with `console.log`, and nothing handles the error, so a full run of about two hours piped to `head` would stop at that check. `exitOnClosedPipe` (`scripts/lib/closed-pipe.ts`) does not fit, since the run must outlive its reader: ignore `EPIPE` on stdout there and carry on.
- 2026-12-26 (retro of `every-day-and-per-day.md`): the help of `npm run lint:table-sources` contradicts its own finding: the `summary` in `scripts/lint-table-sources.ts` (line 27) says the record of unmarked tables "may shrink but never grow", while the finding in `src/lint/table-sources.ts` (line 241) says to raise it with `--record` when the new table teaches and lists no inventory, as both phases of that story did. Have the summary say when the record may be raised.
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_solver-truth-rest.md` sketch 1): one throw ends the whole truth check: two pair runs died partway, about 8 critical-path minutes. In `runPairs` (`scripts/lib/truth-check-run.ts`), list a pair that throws with its sentence and error, go on, and exit 1 at the end. With `--jobs` the throw happens in a share's process (`answerShare`, `scripts/lib/truth-check-shard.ts`) and ends the share, so the error must travel back to the parent as a reply does, and must not be kept as an answer. Needs-user reason: "it changes what every run of an existing check does at a throw, which is none of the unattended kinds (no new flag or summary mode)".
- 2026-12-26 (retro of `degree-word-any-frame.md`): two test files, `src/grammar/traits.test.ts` and `src/parse/scope-profiles.test.ts`, have no current record in `scripts/lib/test-doc-reads.json` since `grammar-exceptions-audit` edited them (`npm run test-doc-reads` lists them), so every full `npm test` runs them with no key. Record them: `npm run test-doc-reads -- --write src/grammar/traits.test.ts src/parse/scope-profiles.test.ts`.
- 2026-12-27 (retro of `planner-search.md`): a full `npm run verify` stopped with SIGTERM leaves its build running: `scripts/verify.ts` starts it with `spawn` (lines 289 and 643) and passes no signal on in a full run, as `scripts/lib/verify-snapshot.ts` does for `--snapshot`. In phase 4 the orphaned `scripts/build.mjs` held the heavy lock for over a minute and a half, and the next `verify` waited on it until the owner killed it by its pid. Pass SIGTERM and SIGINT on to the running child, and exit once it has ended.
- 2026-12-27 (`claims-advanced`, phase 2): with no pass kept, the parser's claims job is the last job of the build to end (196 s, where its slowest part took 165 and `docs:publish` 182). `scripts/claims.ts` calls `checkSentences` only once every part is done, 9 s on one processor of a quiet machine and more in a build. Start it beside the parts, in this process or a fork, and time both jobs again with `BUILD_NO_CACHE=1 CLAIMS_NO_CACHE=1 npm run build`.

**Files:** `scripts/lib/verify.ts`, `scripts/verify.ts`, `scripts/release.ts`, `scripts/lib/git-scenes/release.ts`, `scripts/full-check.ts`, `scripts/lib/closed-pipe.ts`, `scripts/lint-table-sources.ts`, `src/lint/table-sources.ts`, `scripts/lib/truth-check-run.ts`, `scripts/lib/truth-check-shard.ts`, `src/grammar/traits.test.ts`, `src/parse/scope-profiles.test.ts`, `scripts/lib/test-doc-reads.json`, `scripts/lib/verify-snapshot.ts`, `scripts/build.mjs`, `scripts/claims.ts`

## Part 4: Tests, moves and run state

**Items:**

- 2026-12-24 (`form-guess-runs`, phase 1): a run's paid replies are lost with its worktree. `scripts/fold-run-state.ts` carries only `full-runs.jsonl`, `rate-limits.jsonl`, `hook-fires.jsonl` and the phase reports, and not the folders whose scripts call their output *paid results, never cleaned* (`tmp/state/guess-test/`, `tmp/state/fresh-reader/`, `tmp/state/llm-eval/`, `tmp/state/english-helper-eval/`). This story's owner copied its folder to the main checkout by hand.
- 2026-12-25 (retro of `hygiene-test-cost-slow-tests-2.md`): no test in `scripts/lib/design-search/sweep.test.ts` fails when `framesIn` in `scripts/lib/design-search/sweep.ts` (line 33) places role letters without their own frame (`frontFrame`): with `set === "form.roleLetter"` changed to a name no set has, all 4 tests pass, as they did before the story. The test *places a traded role letter* checks only that some word of the text starts with the old letter. Have it check the word that differs between `witness` and `text`, then confirm that the changed line fails it.
- 2026-12-26 (retro of `full-check-word-test.md`): no test covers a failed share in `npm run engine-diff -- --jobs N` or `npm run forms -- --drill --jobs N`: `close` in `scripts/lib/engine-diff-shard.ts` and `scripts/lib/forms-drill-shard.ts` now kills the other forks, but only the forks of `forkJob` (`scripts/lib/shares.ts`) have a test that a failure stops the rest. Add one for each.
- 2026-12-26 (`lock-drift-checks-folders`, phase 1): `npm run move-decl` refuses a plain move when the moved code and the code left behind use different names of one import it carries by hand. `scripts/move-decl.ts` copies such an import whole into TO and drops it from FROM only when FROM uses none of its names, so each side keeps names it never reads and the type check refuses the move (`'lstatSync' is declared but its value is never read`). Seen on `import { existsSync, lstatSync, readFileSync, realpathSync, unlinkSync } from "node:fs"`, moving `lockDrift` and its helpers out of `scripts/lib/node-modules-sync.ts` at commit `330eb3f2e`. Keep on each side only the names it uses.

**Files:** `runner/src/fold-run-state.ts`, `scripts/lib/design-search/sweep.test.ts`, `scripts/lib/design-search/sweep.ts`, `scripts/lib/engine-diff-shard.ts`, `scripts/lib/forms-drill-shard.ts`, `scripts/lib/shares.ts`, `scripts/move-decl.ts`, `scripts/lib/node-modules-sync.ts`

## Dropped

- 2026-12-25 (`hook-shell-reader`, phase 2): `stdinReader` in `scripts/hooks/deny-stdin-read.mjs` denies a substitution in a later stage of a pipe: what it describes does not happen in zsh, which the Bash tool runs. `echo OUTER | zsh -c 'echo hi | echo "$(cat)"'` prints *OUTER*, where bash prints *hi*, so that `cat` would wait on the open stdin and the refusal is right; a test now holds it. A substitution inside a block that a pipe feeds (`a | { b "$(cat)"; }`) does read the pipe in both shells, and that false refusal is fixed.
- 2026-12-27 (retro of `planner-look-ahead.md`): the `nudge-truth-check` hook says that a branch *changed the solver*: the hook is gone, with its test, since `aa1995d56` reverted it.
- 2026-12-26 (retro of `degree-word-any-frame.md`): two test files have no current record in `scripts/lib/test-doc-reads.json`: both are recorded since; `npm run test-doc-reads` prints *962 of 962 test files recorded*.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix has a test that shows it, on a line of the kind the item quotes
- Part 1: `npm test -- runner/src/lib/token-report-parse.test.ts runner/src/lib/token-report-clusters.test.ts runner/src/lib/token-report-story.test.ts runner/src/lib/token-report-retro.test.ts runner/src/lib/backlog-sizes.test.ts` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each changed hook has a test of a call it now refuses or lets pass, and of one beside it that it must not
- Part 2: `npm test -- runner/src/hooks/grant-run-queue.test.ts runner/src/hooks/guard-long-output.test.ts runner/src/hooks/deny-stdin-read.test.ts runner/src/hooks/bash.test.ts` passes
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each fix of a script has a test that shows it
- Part 3: `npm test -- scripts/verify.test.ts scripts/lib/verify.test.ts scripts/release.test.ts scripts/lib/full-check-run.test.ts scripts/lib/truth-check-run.test.ts` passes
- Part 4: every item is fixed, or listed under `## Dropped` with its reason
- Part 4: each new test fails when the line it guards is broken
- Part 4: `npm test -- scripts/move-decl.test.ts runner/src/fold-run-state.test.ts scripts/lib/design-search/sweep.test.ts` passes
- `npm test` passes
- `npm run verify -- --changed`
