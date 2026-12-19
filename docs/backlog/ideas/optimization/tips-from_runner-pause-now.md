# Tips from the run of runner-pause-now

**Status:** IDEA, 2026-12-19.

The run had four phases, the fourth launched twice around a park on the user's by-hand check (the 71 min between its launches was the user's). It cost $28.89 and 10.2M weighted tokens over about 118 min of phase time. P3 waited 6.3 min on the shared heavy lock, which was another checkout's build. P1's second full `verify` (call 111, about 1.7 min) was the only other heavy rerun. Both are under the 5 minute bar.

## Problem

1. **One-lookup chains after each owner's single `lookup-chain` nudge** (about 720k weighted tokens, of which about 450k was avoidable). The nudge fired early in each owner: around call 14 in P1 (ad5bb8b1), call 14 in P2 (ae828c29) and call 8 in P3 (ad448264). It cannot fire again in the same agent. After it, the chains of one small lookup a turn kept coming:
   - P1: calls 34-39, 40-42 and 43-45, 321k.
   - P2: calls 19-21, 22-24, 41-43 and 54-57, 194k.
   - P3: calls 29-32, 38-40 and 44-46, 204k.

   Each extra turn re-read 90k to 160k of context. Batched, the independent lookups would have cost about a third of that. This is OPT-071's cause: its deferred trigger is met again (watch below).
2. **`record-git -- --all --check` run again only to filter its output** (about 160k weighted tokens and about 4.3 critical-path minutes). The check prints one `<module>: matches its recording` line per module and ends with no summary, so a `| tail -15` shows nothing useful. P2 ran it at call 33, then again at call 34 with `grep -v "matches its recording"`. P3 ran it three times (calls 126, 127 and 128), then grepped the saved log (calls 129 and 130) to find the one module that differed, `run-queue-parallel`. Each run takes 1.2 to 2.3 min. One run with a closing line that names the differing modules would have cost one call. The follow-up from the retro of `story-stop-controls.md` names the same missing summary, and it is still open.
3. **P2 built C3 by hand after its foreground leaf came back, not beside it** (about 5 critical-path minutes). Owner ae828c29 started C5's worker at call 40 and sat idle for 12.3 min until it returned. Then it built C3 itself (calls 47-68, about 6 min, at 160k-200k context). C3 (`run-queue-procs.ts`, `run-queue-stop-now.ts`, `run-queue-world.ts`) shared no file with C5 (`story-stage.ts`, `runner-status.ts`, `runner-api.ts`, the runner UI). An owner that runs as a driver subagent can do nothing while a foreground leaf runs. So a disjoint cluster it plans to build itself would have finished sooner, and at lower context, as a second leaf in the same message.

## Sketch

1. Apply OPT-071's change: `chainDue` in `scripts/hooks/context-threshold.mjs` allows a second fire per agent, after at least 15 more calls. Confidence medium.
   **Tier:** needs-user: a second fire per agent is outside the *Unattended* envelope (a nudge fires at most once per agent), which is why OPT-071 stays deferred
   **Probe:** `hook lookup-chain`
2. Under `--check`, `recordModules` in `scripts/lib/git-record.ts` ends its lines with one summary line. It names the modules that differ and the command that records them (`--check: 1 of 40 modules differ: run-queue-parallel; record with npm run record-git -- run-queue-parallel`), or says that all of them match. `scripts/release.ts` reads only the exit code. Then the store warning in `scripts/hooks/procedure-at-edit.mjs` (line 52) adds "its last line names them". About 10 lines plus the test. Confidence medium.
   **Tier:** unattended
   **Probe:** `bash /record-git -- --all --check/`
3. In `docs/meta/procedures/conducting.md#quiet-verification` (the driver-subagent paragraph, line 77), add one sentence. While a foreground leaf runs, the owner can do no work, so a cluster it would build itself that shares no file with the leaf's goes to a second leaf in the same message, within the leaf cap. Confidence low.
   **Tier:** needs-user: it changes how many workers a phase runs at once (spending)
   **Probe:** `phase-owner: bash /unit-worktree -- add/`

## Open questions

- **Sketch 2: a summary line, or only the warning's text.** One option is a closing summary line from `recordModules`. The other is the store warning naming `| grep -v "matches its recording"`. The summary line also fixes `npm run release`'s output and the open follow-up, while the warning text helps only the sessions it fires for. **Recommendation:** the summary line. Confidence medium.

## Ledger watch

- OPT-011: not exercised, no Bash call in 6 owner launches or the worker ran to its timeout on an empty variable; the probe matched only heredoc scripts
- OPT-051: not exercised, `deny-stdin-read` and `diagnose-background` fired 0 times, and none of the worker's 17 heredoc calls ran to its timeout
- OPT-065: no effect, `lookup-chain` fired once in each of 5 owner launches, and P1-P3's one-lookup chains after it still cost about 720k weighted (P1 321k, P2 194k, P3 204k); the two P4 launches made none
- OPT-071: promote, after their `lookup-chain` fires P1's chains cost 321k (calls 34-45), P2's 194k (calls 19-24, 41-43, 54-57) and P3's 204k (calls 29-32, 38-40, 44-46), each over the 50k trigger; a second fire is outside the *Unattended* envelope, so it goes to the user
- OPT-085: not exercised, P2 ran one worker (C5) alone under the leaf cap
- OPT-109: helped, `size-before-reading` fired once in P1, around call 34, and the owner ran `outline --cluster` at calls 38 and 41 and settled its map with no more code reads of whole bodies
- OPT-110: helped, P2's `record-git -- --all --check` (calls 33-35) found `backlog-store-backup` stale after P1's raise to version 17, which P1's grep-based re-record had missed, and no later verify failed on a recording; its output still cost 4 reruns over P2 and P3 (problem 2)
- OPT-111: not exercised, trigger not met: the C5 worker edited `scripts/runner-ui.test.ts` 5 times and no test in its shard broke on a replaced global
- OPT-114: helped, owners ran `sed -i` on watched files 5 times (P1-P3), no Edit or Write after them was refused as changed since read, and P3 read 3 lines (call 124) before its next Edit, not the whole file
- OPT-116: helped, all 5 owner launches ran `conducting own-phase` alone, read its saved print in one Read with a `limit` (about 9k-11k), with no refused Read, slice or rerun
- OPT-117: helped, the resumed P4 owner (accc3a3d) loaded `conducting own-phase resume apply-user-decision` first and pulled `conducting#open-decisions` no later
- OPT-118: helped, test files were edited in P1 (backlog and backlog-commands tests), P2's worker (runner-status, story-stage, runner-ui tests) and P3, and no scoped verify failed the cite-backlog lint or `epic-folders.test.ts`; no rename touched `scripts/lib/*.json`
- OPT-120: helped, P1 (call 98), P3 (calls 118, 121, 134) and the others ran runner test files with `--test-timeout=20000` from the first run, and no test run sat to its Bash timeout or was bisected
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
- OPT-068: not exercised, probe matched nothing
- OPT-069: not exercised, probe matched nothing
- OPT-072: not exercised, probe matched nothing
- OPT-073: not exercised, probe matched nothing
- OPT-074: not exercised, probe matched nothing
- OPT-075: not exercised, probe matched nothing
- OPT-080: not exercised, probe matched nothing
- OPT-081: not exercised, probe matched nothing
- OPT-082: not exercised, probe matched nothing
- OPT-083: not exercised, probe matched nothing
- OPT-084: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-106: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-115: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing

## Sizes

The run went first estimate 1, map forecast 3, ran 4. The map came close, and the fourth phase was a park on the user's by-hand check plus the landing. The cost came from threading `pause --now` through the runner's phase loop (`run-queue-phases.ts`, `run-queue-stop-now.ts`, its fake world) and from a store-version raise. Neither open runner story does that work:

- `runner-now-row` (size 1): left alone. It changes the live-stats summary and the UI's `now` row, with no store raise and nothing threaded through the runner loop.
- `runner-ui-read-only` (size 2): left alone. Its work is the UI server's process, signal and route handling, not the runner's phase loop or the store.
