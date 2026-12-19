# Tips from the run of story-stop-controls

**Status:** IDEA, 2026-12-19.

The run used a preflight (parked on two decisions for the user) and four working phases: $27.49, 9.8M weighted tokens, and about 101 min of phase time. Every owner ran from about 200k to 280k context, so each late call cost 25k to 35k weighted. No time cause reaches 5 critical-path minutes. P1's 10.9 min wait on leaf C3 (call 87) is the foreground-leaf rule for a driver-session owner. P2 waited 4.5 min on the heavy lock.

## Problem

1. **The preflight map left out the hub files its clusters ran through, so the forecast missed by about 4x** (about 560k weighted tokens). The preflight (a2f9ea3a, calls 25 and 28) sized each cluster with `outline --cluster` on the files the cluster edits. Its forecast was C1 ~40k, C4 ~71k and C5 ~78k, with "two working phases after this one". The clusters grew 185k, 245k and 119k, and C1 read 59k of files. The owners also read the call paths those edits are threaded through (`scripts/backlog.ts`, `scripts/run-queue.ts`, `scripts/lib/run-queue-phases.ts`) and the test world their tests build on (`scripts/lib/run-queue-world.ts`). P1's *Inefficient* line and P3's both name this, and P3 names the hub files. The run took four working phases where the map said two. Each extra phase boundary cost a handoff write (P2 calls 73-75 about 115k, P3 calls 100-103 about 170k) and a new owner's start (about 7 calls to 47k-64k context, about 150k). Two extra boundaries cost about 560k. A forecast that counted those ranges would have put C2 in its own phase from the start, and C4 and C5 would still have fit one phase each. The map would have cost the same.
2. **P3 found the test world's limits by trial** (about 300k weighted tokens). Owner a6a644bc, calls 72-93, made about 20 API calls at 240k-260k context, about 30k each, about 600k in all. Over them it found four things the fake world does not model: the handoff check's landable marks, a fake merge that does not carry a moved story file, a retro that `checkStop` ends, and `commitFiles`' git argument order. It wrote a debug test for one of them (call 73). If each of these were named at the top of `scripts/lib/run-queue-world.ts`, about half of those calls would not have been needed.
3. **P1 hid verify's new keys from itself, and `record-git --all --check` named nothing** (about 220k weighted tokens). Owner a1cb0ef1, calls 60-79. The raise of the store version broke 39 test keys. The owner piped verify's output, and `verify --last`, through `grep -v "^ test | "` (calls 60, 61 and 79), which removes exactly the lines that list the new keys. It then searched `tmp/logs/verify-last.log` for them over seven calls (62-66, 71-72). The store warning in `scripts/hooks/procedure-at-edit.mjs` sent it to `record-git -- --all --check`, which it ran three times (calls 68-70). None of the runs named a differing module, though eleven recordings held the old store version. It then picked the eleven modules from the log by hand (calls 74-75). Calls 61-73 cost about 290k. Reading verify's own list once, plus a `--check` that named the modules, would have cost about 70k.
4. **The procedure sections the edit-time hook delivers stay in context for the rest of each phase** (up to about 1.1M weighted tokens; the avoidable share is not measured). `procedure-at-edit` fired 47 times across 5 owners and 1 worker. Reminders account for 148k tokens and 12.2% of the main sessions' spend, 82% of it from the first quarter of each transcript. P1's *Inefficient* line puts its context at 208k before C1's commit, so C2 did not fit. This run does not show how much of that text the owners had already read through `own-phase`.

## Sketch

1. In `.claude/agents/phase-owner.md`, *Forecast at phase 1*, add one sentence: a cluster's `outline --cluster` also names, as ranges, the call sites its edits are threaded through and the test world or fakes its tests build on, because a forecast from the edited files alone misses by several times. Confidence medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /outline -- --cluster/`
2. Add a header comment to `scripts/lib/run-queue-world.ts`, about 6 lines, naming what the fake world does not model: the landable marks the handoff check needs, a merge that does not carry a moved story file, a retro that `checkStop` ends, and `commitFiles`' argument order. Each line names the helper to use instead. Confidence medium.
   **Tier:** needs-user: runner machinery (`scripts/lib/run-queue-*.ts`)
   **Probe:** `phase-owner: bash /run-queue-world\.ts/` or `phase-owner: read scripts/lib/run-queue-world.ts`
3. a. In `scripts/hooks/procedure-at-edit.mjs`, add a `verify` warning (`runs: (name) => name === "verify"`). Its text: verify's `  test | <name>` lines are the new keys, so never filter them out with `grep -v`; the `rerun:` line names their files. Confidence medium.
   **Tier:** unattended
   **Probe:** `bash /grep -v "\^ +test \| "/`
   b. Make `record-git -- --all --check` name a recording that a store-version raise made stale, the same difference that makes `replay` fail, in `compareRecordings` or `recordScenes` in `scripts/lib/git-record.ts`. The follow-up added beside this file records the symptom. Confidence medium.
   **Tier:** needs-user: it changes what a check reports
   **Probe:** `bash /record-git -- --all --check/`
4. Measure what share of the `procedure-at-edit` sections an owner had already received through `procedure conducting own-phase`, and drop those from the hook's delivery, or deliver only a section's first line with its `PAGE#ID`. Confidence low.
   **Tier:** opportunity: procedure-at-edit-carry, up to about 1.1M weighted tokens of reminder carry per four-phase run (avoidable share not measured)

## Open questions

- **Where the hub-file rule goes (sketch 1).** The options are the phase-owner agent file, or the `size-before-reading` nudge's text, which fires at the moment of sizing but is the trial OPT-109, so a change would confound its watch. **Recommendation:** the agent file. Confidence medium.

## Ledger watch

- OPT-011: not exercised, no Bash call in 5 owners or the worker ran to its timeout on an empty variable, and no leftover background task was flagged
- OPT-051: no effect, `diagnose-background` fired 2 times (P1's two launches) on calls moved to the background, and neither was followed by a timeout or a rerun; `deny-stdin-read` fired 0 times; no heredoc call ran to its timeout in 5 owners and 1 worker
- OPT-065: no effect, `lookup-chain` fired once in each of 5 owners, and one-lookup chains still cost about 377k (P1 68k, P2 44k, P3 41k and 119k, P4 32k and 41k, preflight 32k)
- OPT-071: promote, P3 (a6a644bc) ran a 5-turn one-lookup chain at calls 66-70 costing 119k after its `lookup-chain` fire at its earlier chain (calls 27-29)
- OPT-085: not exercised, one worker (C3) ran alone under the leaf cap
- OPT-093: not exercised, `full-runs.jsonl` appeared only inside heredoc test text, and no session read a stale worktree copy
- OPT-094: no effect, `guard-long-read` refused P3's whole read of its saved `own-phase` output once; the owner then read the whole file in three slices (calls 4, 5 and 7, about 13k, about the cost of one whole read)
- OPT-101: helped, the parked preflight (a2f9ea3a) wrote its handoff with no `git log` search or grep of `handoff-check`'s source, ran `handoff-check` once on the draft (call 32), and committed
- OPT-109: helped, `size-before-reading` fired 2 times; P1's second launch ran `outline --cluster` for C3 (call 84) and handed it to a leaf having read 0k of its files
- OPT-110: harm, the store warning led P1 to run `record-git -- --all --check` 3 times (calls 68-70, about 66k), and none named a module, though 11 recordings were stale; the owner then found them in the log by hand (calls 71-75)
- OPT-113: helped, in all 4 phases the owners ran `test-doc-reads -- --write` before `verify --changed` (P1 calls 60 and 79, P2 call 70, P3 call 94), and no full verify failed on a stale read-by block; P4 ran one `verify --changed` that had nothing uncommitted to check (about 1 min)
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-055: not exercised, probe matched nothing
- OPT-059: not exercised, probe matched nothing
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
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-106: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
