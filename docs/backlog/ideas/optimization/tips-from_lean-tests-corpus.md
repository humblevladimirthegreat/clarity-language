# Tips from the lean-tests-corpus build

**Status:** IDEA, 2026-12-14. Retro of `lean-tests-corpus` (epic `lean-tests.md`), a session build in two sessions: `c3e8127a` (2026-12-13, 3.84M weighted tokens, released after a machine crash) and `670a15c2` (2026-12-14, 1.91M, 23 min, one compaction). Calls 62 to 136 of `c3e8127a` were side work the user asked for (the heavy-lock memory wait `f5f9dc5df`, and `--release` back to `todo` `e7e533bd5`), about 2.2M; this retro leaves them out.

**Related:** `scripts/token-report.mjs`, `scripts/hooks/procedure-at-edit.mjs`, `scripts/lib/verify-snapshot.ts`

## Problem

1. **The crash forensics were done by hand (about 0.9M weighted tokens, calls 23 and 25 to 61 of `c3e8127a`).** The user asked for the crash's cause (Problem 3). To find what was running when the machine went down, the session wrote two throwaway scripts over transcript JSONL (`calls.mjs`, `ids.mjs`), grepped the editor's logs, `heavy-runs.jsonl`, `mem-guard.log` and the task outputs, and followed false matches into week-old transcripts (calls 50 to 58, about 230k). A tool that listed, around a given time, every session's last calls, the heavy runs and the memory-guard lines would have answered it for about 150k. Now that a heavy run waits for free memory (`f5f9dc5df`), such crashes should be rarer.
2. **A read-only `run-queue -- --status` gets the runner's procedure sections (about 108k weighted tokens).** Each session's first call ran `npm run -s run-queue -- --status`. The edit-time hook matched `runs=run-queue` and delivered `queues.md#starting-stopping-resuming`, `backlog.md#story-state-files` and `#the-doctor` (about 4.2k tokens, saved to a file because it was too large to show). Each session then read that file whole: `c3e8127a` call 3 (carried 58k) and `670a15c2` call 2 (about 50k of its 86k carry). None of those sections applies to a session that only reads the status: a session never starts the runner, and the run-queue hook denies it. It should cost nothing.
3. **A snapshot baseline keeps no test times, so the story ran a second full `npm test` for its "before" measures (about 21 critical-path minutes and about 670k weighted tokens in this run, most of it from the crash that run set off).** `TEST_BUDGETS=1 npm run verify -- --baseline --reuse --snapshot` runs the full suite in `tmp/worktrees/<checkout>.baseline` and removes it with its `tmp/logs/test-times-*.json`; it copies back only `verify-last.log`.
   - Session `c3e8127a`: calls 21 and 22 looked for the snapshot's times (30k), the second with a `find /` that ran 133 s before it was stopped. The session then started a second full `npm test` in the background at 12:44:37 local. The machine was already short of memory (4.8 GB free earlier that day), and it went down at 12:44:55, as the five shards built the parser. The session lost about 17 min (the VM was back at 12:53, and the user resumed it at 13:01). Call 24 rebuilt the cache after the gap (191k). The user had the session find the crash's cause (Problem 1) and then release the claim. Its story work, calls 1 to 22 (about 360k), was done again in `670a15c2` calls 1 to 30.
   - Session `670a15c2`: calls 26 to 30 searched again for the snapshot's times (about 90k), and call 31 ran `TEST_BUDGETS=1 npm test` on the unchanged tree. That took 3 to 4 min, partly covered by the lookups in calls 32 to 37.
   - It recurs: `lean-tests-trim-workflow` calls 19 to 22 (54k) and `lean-tests-shard-load` call 44 (`find /`) searched for the same files. The fix has been in `follow-ups.md` since 2026-12-14 and has not been made.
   - It should cost nothing: the snapshot's full run has already timed the base.

## Sketch

1. **A crash-window view in `token-report`.** Add `npm run -s token-report -- --around <ISO time> [--minutes N]` to `scripts/token-report.mjs`. It would print every transcript's Bash calls in that window, across sessions and subagents, with their task ids, plus the `heavy-runs.jsonl`, `mem-guard.log` and `machine-load.txt` lines from the main checkout and the run worktrees. Confidence medium.
   **Tier:** deferred: a later retro finds a session again searching transcripts or editor logs by hand for what ran before a machine crash.
   **Probe:** `bash /cursor-server\/data\/logs|dmesg -T/`
2. **A status read gets no runner sections.** In `scripts/hooks/procedure-at-edit.mjs`, when every `run-queue` invocation in the command is `--status` (which `deny-run-queue.mjs` lets a session run), leave `run-queue` out of the `runs` names (`runNames`). Test it with the transcript's command, `npm run -s run-queue -- --status; npm run -s procedure -- session-builds`, in `scripts/hooks/procedure-at-edit.test.ts`. Confidence medium.
   **Tier:** needs-user: it narrows which calls the edit-time hook delivers sections to, which is not an advisory path warning or another unattended kind.
   **Probe:** `bash /run-queue -- --status/`
3. **Copy the snapshot's test times back.** In `scripts/lib/verify-snapshot.ts`, after the build, copy each `tmp/logs/test-times-*.json` from the snapshot worktree into the checkout's `tmp/logs/`, the way `verify-last.log` is copied at line 245. Name the copy in the `baseline … written` line, so a session knows `test-times --areas` and `--tests` now read the base's times. Confidence high.
   **Tier:** needs-user: it changes which files `verify --snapshot` leaves in the checkout, and `test-times` reads them; that is not one of the unattended kinds.
   **Probe:** `bash /find .*test-times-/`

## Open questions

- **Where should sketch 2 narrow the match?** The options are the hook (skip `--status`), or the tags (drop `runs=run-queue` from `queues.md` lines 29 and 42 and from `backlog.md` lines 99 and 218, since only the user runs the runner). **Recommendation:** the hook. The tags may still serve a user's session that runs `--doctor` or `--stop`. Confidence medium.

## Ledger watch

OPT-026: not exercised, a session build with no runner transcript; its procedure reads were all sections through `npm run procedure`
OPT-051: helped, 0 `deny-stdin-read` fires; the `diagnose-background` fires (both baselines, the backgrounded `npm test` at `670a15c2` call 31, the full verify at call 85, and a `find`) were each followed by other work and one read of the output, with no rerun or kill and one `sleep 1` check (`c3e8127a` call 30)
OPT-065: not exercised, no phase owner; both `lookup-chain` fires were in session builds. After its fire, `670a15c2` had no flagged chain; `c3e8127a` had one 3-turn chain (calls 40 to 42, 53k) in the crash forensics
OPT-070: not exercised, every `verify --changed` ran on staged or unstaged edits; after the C4 commit, call 98 ran `verify -- --since main` directly
OPT-071: not exercised, trigger not met: no phase owner. The 53k chain after the fire (`c3e8127a` calls 40 to 42) was a session build's
OPT-073: helped, C1 timed `fast-first.test.ts` old against new with `test-times -- --compare --runs 2` (`670a15c2` call 58), with no `git show` copy or hand loop
OPT-076: not exercised, a session build has no gate
OPT-082: helped, `c3e8127a` call 17 read main's times with `test-times -- --dir` at once, with no copy. The `find` calls (`c3e8127a` 22, `670a15c2` 27 and 28) looked for the snapshot base's own times, which `--dir` cannot give (Problem 3)
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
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
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-078: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
