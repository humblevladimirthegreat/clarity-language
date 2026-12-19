# Tips from the run of realizer-follow-ups-2026-12-17

**Status:** IDEA, 2026-12-19.

The run had one phase: $17.76, 6.05M weighted tokens and 87 min. The owner ran six worker leaves (C1 to C6) in the foreground, then two more (C8, C9) for items that C1 and C6 stopped on. The critical path was the owner's 3 min plus 84 min of leaves. The heavy lock was waited on for 13.1 min, summed over 11 runs.

## Problem

**Token findings**

1. **A ten-minute `engine-diff -- --wait` call let the prompt cache lapse.** Five leaves gave their `engine-diff -- --wait` call the Bash tool's maximum `timeout` of 600000 ms: C2 call 66, C3 call 49, C4 call 51, C5 call 34 and C6 call 43. Each call blocked 10 to 11 minutes while the heavy lock served sibling leaves, and was then moved to the background. The cache had expired by the next call, so that call wrote the whole context again: C2 call 67 143k, C3 call 50 86k, C4 call 52 87k, C5 call 35 44k, C6 call 44 83k, 443k in all. Waiting in loops of at most 170 s, as the worker file already says for verify, keeps the cache warm for about 4 polls of 8k to 14k each, about 220k for the five. That puts about 220k weighted tokens above what was needed. `worker.md` also says a subagent's Bash call "always is" moved to the background after 180 s, "whatever timeout it asks for". This run shows that is false: the 600 s timeouts were honored.
2. **Worker lookup chains** (open opportunity `worker-lookup-chains`). Seven of the eight leaves made one small lookup per turn, in 14 chains of three to seven turns, 337k weighted in all:
   - C1: calls 14-16, 27-29 and 55-58, 75k
   - C2: calls 81-83, 37k
   - C3: calls 21-27, 51k
   - C4: calls 29-31 and 32-35, 46k
   - C5: calls 2-4, 13k
   - C6: calls 9-11 and 37-39, 31k
   - C8: calls 9-11, 18-22, 31-33 and 43-45, 84k

   Batched, they would have cost about 110k, so about 225k weighted tokens were avoidable.

**Time findings**

3. **The memory guard stopped two healthy scoped verifies while they waited on the heavy lock.** C1's `verify --changed` (call 75, 13:23) was still queued on the parent checkout's heavy lock at about 13:45 (`flock -s …/heavy.lock` in the guard's list). The machine then fell under its 2.5 GB floor, and the guard's floor rule stopped the queued verify: 5 processes holding 1.1 GB (`FLOOR_SHARE_MB` is 1024 in `scripts/lib/mem-guard.mjs`). The job was not what had used up the memory. C4's verify (call 54) was stopped the same way. Both leaves ran the verify again (C1 calls 82-84, C4 calls 61-63), and C1 then ran `engine-diff`, so C1 finished at 13:58. C1 was the last leaf of the first wave, and the second wave (C8, C9) could start only once it returned. Without the two stops, the wave would have ended at about 13:49, with C2. That is about 9 critical-path minutes, plus about 70k weighted tokens of reruns and polls. A verify blocked on a lock holds its startup memory and does not grow, so stopping it frees little and loses its place in the queue.
4. **Leaves' engine-diffs ran one after another, and the scoped verifies waited behind them** (open opportunity `unit-engine-diff-queue`). Each of the six first-wave leaves ran `engine-diff -- --diff` in its worktree, and each run took the parent checkout's single heavy slot. The heavy lock ran for 26 min and was waited on for 13.1 min over 11 runs. C1's scoped verify queued about 22 min behind those diffs (13:23 to 13:45) before the stop in finding 3. The brief asked every leaf to report what its own change moved, so the per-leaf diffs did some real work. Still, the queue held the last leaf by about 10 critical-path minutes (medium-low confidence: part of that overlaps finding 3).

## Sketch

1. In `.claude/agents/worker.md`, the waiting bullet (line 28): replace "as a subagent's Bash call always is after 180 s, whatever timeout it asks for" with "after its Bash timeout". Then add: "Give `engine-diff -- --wait` and any other wait the same 175000 ms timeout, never more. A call that blocks past about 5 minutes lets the prompt cache lapse, and the next call writes your whole context again (80k to 140k)." This tightens the line OPT-106 wrote. A hook cannot carry it: the nudge would arrive after the long call, and each leaf made that call once. Confidence high.
   **Tier:** unattended
   **Probe:** `worker: bash /engine-diff -- --wait/`
2. Same cause as `worker-lookup-chains`: `chainDue` in `scripts/hooks/context-threshold.mjs` fires once per worker transcript.
   **Tier:** opportunity: worker-lookup-chains, about 225k weighted tokens per run with six or more leaves
3. In `scripts/lib/mem-guard.mjs`, make the floor rule (`verdict`, the `availableMb < floorMb` branch) skip a job whose processes are all blocked on a lock: its process tree holds a `flock` that has not yet run its command. Such a job keeps its place in the queue. Leave the process and memory limits as they are. Test it in `scripts/lib/mem-guard.test.ts` with the stopped verify's process list. Another shape, raising `FLOOR_SHARE_MB` from 1024 to 1536, would also have spared both verifies, but it would let a real 1.2 GB runaway through on a full machine. Confidence medium.
   **Tier:** needs-user: changes when the user-applied memory guard stops a job (OPT-083, judged `harm` below)
   **Probe:** `worker: bash /mem-guard/` or `report /mem-guard/i`
4. Same cause as `unit-engine-diff-queue`.
   **Tier:** opportunity: unit-engine-diff-queue, about 10 critical-path minutes per run whose leaves each run `engine-diff -- --diff`

## Open questions

- Sketch 3: skip a job that is waiting on a lock, or raise the floor share? **Recommendation:** skip the waiting job. It spares exactly the job that holds memory without growing, and keeps the floor rule for every job that is running (medium).

## Ledger watch

OPT-011: not exercised, no Bash call in the owner ran to its timeout (0 timeout flags); the probe matched loops and `sed -i` edits that set their variables in the same command
OPT-025: not exercised, no `grammar rows` job gave a `no verdict` line; C3's 4 calls on `verify-last.log` (41-44, about 40k) confirmed that only the `questions.md#fill-ask` stamp was stale
OPT-046: not exercised, the start baseline reached every job; C1's and C3's searches of `verify-last.log` were about coverage keys and a stale stamp, not unbaselined keys
OPT-051: no effect, diagnose-background fired 21 times across the 8 workers, each on a scoped verify or engine-diff moved to the background after its timeout, and each was followed by the usual wait loop; 0 deny-stdin-read fires; no heredoc call ran to its timeout
OPT-065: no effect, lookup-chain fired once on P1 at about call 12; one 3-turn chain came after it (calls 14-16, 23k), then none in the owner's last 60 calls
OPT-068: helped, workers' `until grep` loops ended once the verify line was written (C1 call 84, C4 call 63); loops ran their full 170 s only while the verify was still queued on the heavy lock
OPT-071: not exercised, trigger not met: P1's one-lookup chains after its fire cost 23k (calls 14-16), under 50k
OPT-083: harm, the floor rule stopped two healthy scoped verifies (C1 at about 13:45, C4 call 54), each 5 processes and 1.1 GB, queued on the heavy lock while the machine had 2.5 GB free; both reran once without raising a limit, costing about 9 critical-path minutes (finding 3)
OPT-085: not exercised, P1 started 6 leaves and then 2, under the cap of 8, in the foreground; no nudge-leaf-cap fire, though the machine went under its memory floor at about 13:45
OPT-097: not exercised, the 6 first-wave leaves were under the cap of 8 and all started in one wave
OPT-106: helped, none of the 8 leaves wrapped `verify` or `engine-diff` in a shell `timeout`, and each ran one `engine-diff -- --diff` after its last edit; 5 leaves still gave `--wait` a 600 s Bash timeout (finding 1)
OPT-109: not exercised, size-before-reading never fired; P1 ran `outline --cluster` (call 16) before choosing leaves
OPT-113: helped, P1 ran no `verify --changed`; its one full verify (call 64) failed only on the expand-rows golden, fixed with a scoped test run (calls 65-66)
OPT-114: helped, nudge-read-before-edit fired 11 times across the 8 workers and P1; no Edit was refused as changed since read (the one edit-fail, C1 call 35, was a no-match), and no whole-file Read followed
OPT-115: not exercised, trigger not met: each leaf's engine-diff copied its fork's base record from the parent's record, with no compute
OPT-116: helped, P1 ran `conducting own-phase` alone (call 2), then read the saved print once with `limit` 214 (call 5), with no slice or rerun
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
