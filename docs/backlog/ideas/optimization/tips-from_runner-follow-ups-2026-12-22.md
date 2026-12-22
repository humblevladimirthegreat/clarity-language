# Tips from runner-follow-ups-2026-12-22

**Status:** IDEA, 2026-12-22, retro of `runner-follow-ups-2026-12-22.md` (1 phase, $11.16, 3.9M weighted, 55 min)

## Problem

1. **The owner kept its longest cluster for itself and did it at 134k to 224k context, after it had sat idle while its first leaves ran (about 600k weighted, about 6 min on the critical path).** In P1 the owner's map (calls 1-37) planned C3 and C4 as leaves "started together, before C1", and kept C1 Part 1 (the `run-queue.ts` split, which shares no file with C3 or C4) for itself. It started the two leaves in the foreground at calls 38-39 and waited 6.0 min (12:50 to 12:56) with nothing of its own running. Only after merging them (calls 40-43) did it start Part 1, which took calls 44-125: 50 API calls at 134k to 224k context, 1.22M weighted, about 24k a call. Parts 2 and 4 went to the C1b and C1c leaves only after Part 1 was committed at 13:09. Had Part 1 gone out as a third leaf in the call-38 message, as `.claude/agents/phase-owner.md` (*Driver worktree*) and `conducting.md#quiet-verification` say for a driver-subagent owner's longer clusters, it would have run beside C3 and C4. A leaf starting at about 15k context does the same 50 calls for about 500k to 600k weighted, rereads included, and C1b and C1c could have started about 5 min sooner. The owner's turns, the C3 and C4 merge and the leaves' reports cost about the same either way.

## Sketch

1. In `.claude/agents/phase-owner.md`, the *Driver worktree* bullet (line 81): after "starting your own longer clusters as leaves in the same message (within the leaf cap)", add that a cluster later leaves will wait on still goes out as a leaf in that message, and that its report briefs them. Add that a cluster you keep while leaves run leaves you idle until they all return, and that your turns at a large context cost about twice what a leaf's do. Keep a cluster only when it is short, or when it waits on the leaves' results. Confidence: medium. The rule is there already but the owner did not apply it to a cluster that later leaves depended on, so naming that case is the likely gap.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /git -C \S+worktrees\S+\.C\d+ (status|diff)/`

## Open questions

1. Should the runner check the map instead, flagging at the `handoff-check` a plan whose owner keeps a cluster (`the owner's`) that shares no file with the leaves started beside it? Options: (a) the agent-file sentence only; (b) a `handoff-check` warning as well, which touches the run's machinery and so needs the user. **Recommendation:** (a) first, and (b) only if a later retro finds the same idle wait. Confidence: medium.

## Ledger watch

OPT-011: not exercised, 3 phase-owner commands with a file variable, none empty, 0 timeouts; the owner ran as a driver subagent, so there was no report-to-exit lag
OPT-051: not exercised, 0 deny-stdin-read or diagnose-background fires; 4 heredocs (owner 3, C1b 1), none ran to its timeout
OPT-065: no effect, lookup-chain fired 2 for the owner (about calls 17 and 30) and 5 in workers C3, C1b and C1c; the owner still made 2 three-turn chains after (calls 40-42 and 66-68, 81k weighted), and the C3 leaf 1 (calls 13-15, 16k); no leaf halted early
OPT-071: no effect, the owner's 2 fires were followed by 2 one-lookup chains of 3 turns (calls 40-42 and 66-68, 81k weighted), the second at 163k context
OPT-085: not exercised, at most 2 leaves ran at once under a leaf cap of 8; no nudge fired, and the memory guard stopped nothing
OPT-110: not exercised, no session raised the store version; C1c ran `record-git -- --all --check` once (call 31, 10k) after re-recording one module
OPT-117: not exercised, phase 1 was a fresh start, not a resume; the matches were Part 6 lookups in `scripts/conduct.ts`
OPT-118: helped, 10 test-file edits (owner 3, C3 3, C1b 2, C1c 2), with no scoped verify failing the cite-backlog lint or `epic-folders.test.ts`, no `sed -i` on JSON, and the full verify passing
OPT-120: helped, the owner's first run of six runner test files carried `--test-timeout=20000`, as did all 3 of C1c's runs; none ran to its Bash timeout
OPT-123: not exercised, trigger unmet: past 150k context the owner made no run of 10 one-search lookup turns (its chains were 3 to 4 turns)
OPT-127: helped, the owner ran `verify -- --changed` before its cluster commits (calls 54, 115-116, 121, 124) and one full verify, at the phase's end (call 137, 321 s); no `verify --since main`
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-083: not exercised, probe matched nothing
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
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
