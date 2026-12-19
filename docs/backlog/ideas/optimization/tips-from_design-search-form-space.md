# Tips from design-search-form-space

**Status:** IDEA, 2026-12-19. Retro of the run of `design-search-form-space.md` (2 phases, $8.28, 2.9M weighted tokens).
**Related:** [scripts/lib/heavy-lock.mjs](../../../../scripts/lib/heavy-lock.mjs), [scripts/lib/mem-guard.mjs](../../../../scripts/lib/mem-guard.mjs), [.claude/agents/phase-owner.md](../../../../.claude/agents/phase-owner.md)

## Problem

Time findings (no token cause reached 50k on its own; this one has both):

1. **A full verify that mem-guard stopped for the machine's floor, run again twice with the machine unchanged.** P1 (ada7e701), calls 88-96: the phase-end `npm run verify` was stopped three times (13:31, 13:37, 13:42 in `tmp/logs/mem-guard.log`). Each time the verdict was the floor: "the machine has 2.4-2.5 GB of memory left, under the floor of 2.5 GB", with the verify itself healthy (45-48 processes, 12.5-14.8 GB) and about 13 GB held outside this checkout. The verify was let in because the heavy lock's start floor (`DEFAULT_MIN_FREE_SHARE`, 40%, 12.4 GB of 31 GB) is set to a verify's peak alone. It leaves out mem-guard's own 2.5 GB floor, and today's gate verify peaked at 16.0 GB. After the first stop the owner checked `free`, the guard's code and its log (calls 90, 93-95). Then it reran at once (call 91, 5.6 min) and after `sleep 60` (call 96, 5.2 min), and both were stopped the same way. It then handed off on `verify --changed`, which it could have done after the first stop. Cost: about 15 critical-path minutes over the three attempts, about 11 of them avoidable. Calls 89-96 cost about 190k weighted tokens, about 150k of them avoidable. Because no full run of the owner's passed, the queue's gate after P1 could not reuse one: it ran `verify --since main --reuse` (5.0 min) and then the full `npm test` (8.4 min). With an owner's full run that passed, it would have skipped that `npm test` (`phaseGate` in `scripts/lib/run-queue-phases.ts`). Should have cost: one attempt that waits for memory before starting (the lock already waits up to 10 min), or one stopped attempt and a handoff, about 5 min and 50k.

## Sketch

1. **Make the heavy lock's start floor cover a verify's peak plus mem-guard's floor.** In `scripts/lib/heavy-lock.mjs`, raise `DEFAULT_MIN_FREE_SHARE` from 0.4 to 0.5 (12.4 GB to 15.5 GB of 31 GB) and change its doc comment to say why: a full verify peaks at 12.5-16 GB, and mem-guard stops a job that holds 1 GB or more once the machine has under 2.5 GB left. A run that would be stopped then waits for memory (`waitForMemory`, up to `DEFAULT_MEMORY_WAIT_MS`) instead of starting and dying 3-5 minutes in. Update any test that pins 40%. Confidence: medium. The move is 25%, inside the 50% envelope, and on a busy machine it trades a doomed run for a wait.
   **Tier:** unattended
   **Probe:** `report /mem-guard/i` or `phase-owner: bash /sleep \d+;.*npm run verify/`

2. **Name the floor stop in the phase-owner agent file.** One sentence beside its phase-end verify rule in `.claude/agents/phase-owner.md`: "When mem-guard stops your full verify because *the machine has … left, under the floor* (not the job's own process or memory limit), the verify is healthy and the machine is short: do not run it again in this phase. Hand off on your scoped checks and name the stop under Incidents; the queue's gate runs the full suite." Confidence: medium. The guard's own report is the first carrier that could hold this (see Open questions), but it is not a kind on the unattended list.
   **Tier:** unattended
   **Probe:** `report /mem-guard/i`

## Open questions

1. **Where the "do not rerun on a floor stop" advice lives.** Options: (a) the phase-owner sentence above; (b) the guard's report (`report()` in `scripts/lib/mem-guard.mjs`), which on the floor verdict could print that the job is not a runaway, how much memory processes outside it hold, and that a rerun before memory frees will be stopped again. Today the report's advice is about runaways only ("Look for a process that starts itself again"), which is wrong for a floor stop. (b) reaches every session that hits the stop, a worker or the runner too, and the owner read that report before each rerun. **Recommendation:** do (a) now, and give (b) to the user as a `needs-user` change to the guard's report wording. Confidence: medium.

## Ledger watch

- OPT-011: not exercised, the probe matched only `$var` uses in heredocs; no Bash call ran to its timeout and no background task was left over in P1 or P2
- OPT-051: not exercised, no `deny-stdin-read` or `diagnose-background` fires; the owners' 24 heredoc calls all returned with none running to a timeout
- OPT-065: helped, 2 fires (one each owner); later lookups came as chained commands of 2-4 lookups a call (P2 calls 13-20, P1 calls 18-21), with no one-lookup chain of three turns
- OPT-071: not exercised, trigger not met: no one-lookup chain of three or more turns after either lookup-chain fire (0 of 50k)
- OPT-083: harm, the guard stopped a healthy full verify 3 times in P1 (45-48 processes, 12.5-14.8 GB, floor verdict at 2.4-2.5 GB left with about 13 GB held outside the checkout), about 15 min; the owner neither raised a limit nor set `MEM_GUARD=0`, but ran it again twice (sketches 1 and 2)
- OPT-094: helped, 1 fire in P1; the owner went on to sliced Reads with `limit` (call 6, epic with `limit` 305) and never reread a whole file
- OPT-109: no effect, 2 fires; P1 ran `outline --cluster` at call 22 after about 15 exploration calls (context 112k), and P2 never ran it, making 8 code reads (calls 9-20) after its fire
- OPT-113: helped, P1 ran the `test-doc-reads --write` before its scoped check (calls 56, 86), and no full verify failed on a stale read-by block or stamp
- OPT-114: not exercised, P1's 6 `sed -i` calls on watched files were followed by no refused Edit or Write, and it made no whole-file Read in answer
- OPT-116: helped, P2 ran `conducting own-phase` alone (call 2) and read its saved print in one Read with `limit` 180 (call 4, 9k), after a `wc -l`; no refusal, slice or rerun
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
- OPT-084: not exercised, probe matched nothing
- OPT-085: not exercised, probe matched nothing
- OPT-086: not exercised, probe matched nothing
- OPT-087: not exercised, probe matched nothing
- OPT-088: not exercised, probe matched nothing
- OPT-089: not exercised, probe matched nothing
- OPT-090: not exercised, probe matched nothing
- OPT-093: not exercised, probe matched nothing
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
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-115: not exercised, probe matched nothing
- OPT-117: not exercised, probe matched nothing
