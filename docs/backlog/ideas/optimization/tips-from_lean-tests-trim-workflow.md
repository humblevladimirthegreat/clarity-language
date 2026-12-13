# Tips from the lean-tests-trim-workflow run

**Status:** IDEA, 2026-12-13. Written by the retro of `lean-tests-trim-workflow.md`. Phase 1 (owner 5bf040d9, eight worker leaves) ran from 15:35 to 15:58 ET on 2026-12-12 and ended in a container crash. The session build 9aaee414 took it over at 07:44 ET the next day, ran twelve leaves (C1 to C8 resumed, C9 to C12 new), and landed it in 73 minutes. In total: $82, 24.3M weighted tokens. `--land` skipped the retro, so this one was read from the two sessions by id.
**Related:** [testing.md](../../../meta/testing.md#lean-tests), [conducting.md](../../../meta/procedures/conducting.md#resuming), [planning.md](../../../meta/procedures/planning.md#the-unit-cap), [unit-worktree.ts](../../../../scripts/unit-worktree.ts); the epic `lean-tests.md#trimming`

## Problem

Token findings:

1. **Leaves merged independent tests to reach the one-third cut, then split them back.** The epic's trim rule (`lean-tests.md#trimming`) asks for a cut of a third or more and lists the folds it allows. Nothing said that merging cheap, independent branch tests into one long test does not count. P1's eight leaves reached the target mostly that way. The session owner ruled it out at call 48, writing the rule into its scratch brief only. Every resumed leaf (C1 to C8) then spent about a third of its run splitting the merges back. Examples: C1 resumed, calls 57 to 73; C5 resumed, "split the null report back"; C8 resumed, calls 13 and 32. All eight then landed short of the target (16 to 19%), with a file-by-file explanation. **Cost:** about 2.0M weighted tokens (a third of the resumed leaves' 5.9M, leaving out their conflict tails) and about 10 critical-path minutes (a third of the two-lane schedule from 12:46 to 13:20). P1's leaves spent more making the merges; the crash hides how much. **Should have cost:** nothing. The four trim stories left in the epic (engine, language, learner, tooling) will meet the same target with the same rule.
2. **Eight test-running leaves at once crashed the container.** P1 started C1 to C8 in one message at 20:42 UTC (calls 29 to 36). Its leaves' scoped verifies took over 5 minutes each (C1 and C2 call 55, C6 call 62), and the machine went down at 20:58. **Cost:** about 1.5M weighted tokens to get going again:
   - about 330k for the session's takeover (calls 1 to 24), which included reading the crashed transcripts back with Python to recover the leaf prompts (calls 18 to 23);
   - about 150k for each resumed leaf to re-read its worktree, diff and rule before going on.

   There was also a 15.8-hour outage before anyone restarted it. The rule *Leaves that run tests start two at a time* (`planning.md#the-unit-cap`, commit 12cadc8e8) landed 17 minutes after this crash. The session build followed it, except at call 100, where it let three conflict-resolving leaves run at once on purpose. No new fix now (sketch 2 is deferred).
3. **Unit worktrees stayed on the pre-crash base, so five leaves came back only to settle rebase conflicts.** At call 8 the session rebased the story's branch onto `main`, 66 commits ahead, and left C1 to C8 on the old base.
   - **The overlap check missed.** Call 12 checked main's changes against each unit's files with `git diff --name-only $OLD main -- $f`. Under zsh an unquoted `$f` is one argument, so the newline-joined list matched nothing and every unit read as clear. AGENTS.md already names this, and the session itself hit it again at call 37.
   - **The resumed leaves worked on the old base.** Every scoped verify warned that the baseline was from f33e0d8 while the unit forked from d728f57. The session took the whole-area "before" coverage again at the new base (calls 36 to 41).
   - **The merge stopped with conflicts.** At call 87 the cherry-pick conflicted. The session rebased each unit by hand (call 89) and sent C1, C3, C4, C5 and C6 back to resolve their conflicts (calls 90 to 106). Each of those leaves woke after 35 to 45 idle minutes, with a cold cache on 96k to 161k of context.

   **Cost:** about 1.85M weighted tokens:
   - the five leaf tails: C1 calls 75 to 84 (370k), C3 calls 54 to 62 (323k), C4 calls 59 to 76 (341k), C5 calls 58 to 66 (272k), C6 calls 63 to 73 (225k);
   - about 250k of the session's own conflict handling;
   - about 80k for the second coverage base.

   It also added about 4 critical-path minutes beyond C12. **Should have cost:** about 250k, with each unit rebased before its leaf resumed and the leaf settling any conflict in its first calls, on one base.
4. **A scratch coverage diff gave false losses, and every leaf ran it.** P1 wrote `tmp/scratch/cov.ts` (calls 8 to 15, about 150k), and 19 leaves ran it 108 times (*Recurring shapes*). Its `diff` compared reached branch entries line by line, and V8 moves those between runs. So leaves chased losses that were not real with awk over the lcov files. The flagged chains alone cost 589k: C3 calls 56 to 59, C7 calls 59 to 62, C4 calls 56 to 59 and 64 to 66, C8 resumed calls 83 to 86, and seven more. The session then wrote `diff2` (calls 70 to 75, about 130k), which counts a branch as lost only when a newly unreached block appears on a line that still runs. **Cost:** about 0.6M weighted tokens over what a correct shared tool would have cost (one run and one diff per leaf). The tool is gone with the run worktree, so each of the four remaining trim stories will write it again, for about 150k each.

## Sketch

1. **Merging is not cutting.** Add one sentence to the *No test that restates another* bullet of `docs/meta/testing.md#lean-tests`: *Never merge cheap, independent tests into one to cut the count. One test may check several outcomes of one command only when they share a costly setup (a repo, a spawn).* Add a clause to the cut sentence of `lean-tests.md#trimming`: *the third counts tests deleted, not tests merged.* The section is tagged `task=write-test`, so the edit-time hook brings it to every leaf that edits a test file. Confidence: high.
   **Tier:** needs-user: it changes a test-design rule and the epic's trim target, both the user's.
   **Probe:** `report /merg\w* .*tests|split .*back/i`
2. **A nudge at the third running leaf.** Add an advisory `PreToolUse` hook on `Agent` in phase-owner and session transcripts. When the transcript shows two background `worker` launches with no completion notice yet, it adds context naming the *two at a time* rule (`planning.md#the-unit-cap`). It never denies, and it fires once per agent. Confidence: medium.
   **Tier:** deferred: a later retro finds an owner that ran three or more test-running leaves at once after 12cadc8e8, other than on purpose for short checks.
3. **Rebase the units before resuming their leaves.**
   - **a.** Add `npm run unit-worktree -- list --overlap` (`scripts/unit-worktree.ts`). For each unit it gives how many commits of the current branch its fork point lacks, and the files that both the branch (since that fork point) and the unit (committed and uncommitted) change. That replaces a hand-written loop that zsh breaks. `list` is read by no other code. Confidence: medium.
     **Tier:** unattended
     **Probe:** `bash /git -C \S*worktrees\S* rebase/` or `bash /unit-worktree -- list --overlap/`
   - **b.** Add one sentence to `docs/meta/procedures/conducting.md#resuming`: *When the branch moved on since its units forked (a rebase after a crash or stop), commit each unit's uncommitted edits, rebase it onto the branch (`list --overlap` names those that conflict), and resume its leaf after that; the leaf settles any conflict first, and its checks share the branch's baseline.* Confidence: high.
     **Tier:** needs-user: a procedure step on resuming, not wording about how an agent reads, searches or waits.
     **Probe:** `bash /git -C \S*worktrees\S* rebase/`
4. **A shared coverage diff tool.** Port the run's `cov.ts`, with `diff2`'s rule, to `scripts/coverage-diff.ts` and add an npm script:
   - `run NAME FILE…` saves lcov under `tmp/scratch/`, splitting the `test-process: own` files out as the scratch tool did;
   - `diff A B` lists each source line where a newly unreached block appears on a line that still runs.

   Name it in the guard paragraph of `lean-tests.md#trimming`. The scratch source survives in P1's transcript: its `Write` at call 13, the patch at call 15, and the session's `Edit` at call 71. Confidence: high.
   **Tier:** needs-user: a new script.
   **Probe:** `bash /scratch\/cov\.ts|experimental-test-coverage/`

## Open questions

- **Sketch 3: report or act?** `list --overlap` only reports. A `unit-worktree rebase <ID>…` command would commit a work-in-progress, rebase, and list the conflicts itself. That saves the owner more, but it changes git state, and it is past the unattended envelope. **Recommendation:** the report flag now, and the command only if a later retro finds a hand-run unit rebase again (medium).
- **Sketch 1: where does the rule go?** It could go only in the epic, which reaches just the four remaining trim stories, or in `testing.md`, which reaches every test edit. **Recommendation:** `testing.md`, since any leaf told to cut tests meets the same pull (high).

## Ledger watch

OPT-011: not exercised, the probe matched heredocs and loops; no phase owner call ran to its timeout, and P1 crashed before any final report
OPT-025: not exercised, the one match is a C10 heredoc of test source; no worker searched the verify log for a no-verdict line
OPT-026: not exercised, no runner session (a crashed phase, then a session build)
OPT-051: harm, 2 `deny-stdin-read` fires (P1 leaves C6 and C7) blocked `grep -c … $F` / `$f` although the same command set the variable to a literal path first; 2 resent calls. Also 8 `diagnose-background` fires.
OPT-065: helped, P1's 20:37 `lookup-chain` fire was followed by no one-lookup chain in its 17 later calls (23 to 39); the session build's 150k of chains after its 12:44 fire (calls 43 to 45, 49 to 51, 115 to 118) is not a phase owner's
OPT-066: not exercised, the matches are C9's scoped runs of its own test files and a brief that names them; no full verify waited on the `token-report` shard on the critical path
OPT-068: not exercised, three wait loops (P1's C1, C2 and C6) started on backgrounded `verify --changed` runs, and the container crash cut each off before it ended
OPT-070: not exercised, every `verify --changed` ran on uncommitted edits; the session ran `--since main` once, for D6, after its full verify
OPT-071: not exercised, P1 had no one-lookup chain after its fire; the session build's 150k after its fire is the shape the trigger names, but not a phase owner's
OPT-073: not exercised, no leaf timed a file old against new; the `git show HEAD:` copies (C1, C4, C11) were coverage probes and restores
OPT-076: not exercised, no runner gate ran (P1 crashed before a HANDOFF, and the session build landed with `--land`)
OPT-077: not exercised, no edit under `docs/grammar/`; the match is a C6 heredoc
OPT-078: not exercised, no grammar page; the match is a C11 heredoc of hook tests
OPT-082: helped, P1 read main's times with `test-times -- --dir` (call 16) when its worktree had none, with no `find` or copy; calls 19 to 22 (54k) then looked for the base's own times, which the snapshot baseline does not keep
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
