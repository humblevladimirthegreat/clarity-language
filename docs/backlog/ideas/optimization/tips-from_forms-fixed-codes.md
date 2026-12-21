# Tips from the run of forms-fixed-codes

**Status:** IDEA, 2026-12-21 (retro of `forms-fixed-codes.md`: 3 phases and a gate-fix session, 16.0M weighted, $42.25, 160 min)

**Related:** `scripts/verify.ts`, `scripts/lib/heavy-lock.mjs`, `.claude/agents/worker.md`, `.claude/agents/phase-owner.md`

## Problem

1. **A scoped check's lints wait for a heavy run's memory floor, then give up** (tokens and time; the run's costliest cause). `verify --changed` calls `waitForMemory("a scoped check's lints")` (`scripts/verify.ts:487`). That wait uses the floor a heavy run needs (`HEAVY_MIN_FREE_MB`, 50% of the machine, 15.6 GB here). Yet the comment above it says a scoped check peaks at about 7.0 GB. In P1 six worker leaves (C2 to C7) ran side by side, under the leaf cap of 8. Free memory stayed between 10 and 14 GB, so nearly every scoped check waited the full 10 min (`HEAVY_MEMORY_WAIT_MS`) and then *gave up; a scoped check's lints did not run*. There were about 18 give-ups across C2, C4, C5, C6 and C7. Each worker then reran the check, and it waited again. Each wait took three or four 170 s polls: 88 poll calls in the P1 leaves at 12 to 24k each, about 1.3M weighted, plus about 18 reruns of the check. On the critical path, C5 (the slowest leaf) spent about 30 of its 52 min in these waits, and the P1 owner sat idle for 52.6 min. The checks' lints never ran at all, so the waits bought nothing. **Should have cost:** a scoped check that starts within a minute or two and needs one or two polls, about 300k weighted for the polls and a C5 of about 20 min. **Avoidable:** about 1.0M weighted and about 30 critical-path minutes.
2. **A flip handed off red, apart from its test expectations** (tokens and time). P1's map put the flip (C8: a word's ending becomes its job) and the test expectations it breaks (C9) in separate clusters. This follows the respell rule in `phase-owner.md` *Choosing your work*: when the files holding the old form are not the cluster's own, *make their respell its own cluster*. P2 (`ae5b806b`) committed the flip at `fcbb3356a` and debugged its run-time misses up to the context threshold (first warning at call 115, hand-off at call 136). It handed off with verify at 2900 new errors. The handoff gate failed on it (3.6 min between sessions), and the gate-fix session (`a048488f`) spent calls 9 to 38 finding the failures again from `test-last.log` and the verify log before it started C9. **Avoidable:** about 150k weighted and about 4 min. **Should have cost:** nothing extra. Once the flip was committed, P2 could have started the C9 test-expectation leaves that the fix session later ran (C9a to C9e), and handed off green.

## Sketch

1. **Size the lint wait to a scoped check, and give scoped lints a slot.** In `scripts/verify.ts` and `scripts/lib/heavy-lock.mjs`, a scoped check's lints would wait for a floor sized to the check's measured peak (about 8 GB, as `MEM_GUARD_PEAKS=1` measured), not the heavy floor. So that several leaves cannot all pass that lower floor at once, they would take a slot shared across checkouts, as `TEST_SLOTS` does for test runs (say `LINT_SLOTS`, default 2). A leaf that waits would then wait in a queue that moves, rather than give up and start over. Confidence: medium. **Tier:** needs-user: it changes the memory guards that keep the machine from crashing (spending, how many leaves' checks run at once), in check machinery. **Probe:** `report /memory gate|waiting (on|for) memory/i`
2. **The worker's wait loop also stops on a give-up.** A refinement of OPT-068. In `.claude/agents/worker.md` (the scoped-check bullet, line 29), the loop pattern would become `verify[^:]*: (PASS|FAIL)|gave up`, with half a sentence: a check that gave up waiting for memory printed no verify line, so do not wait for one. With the given pattern, each give-up ran its poll the full 170 s; C5 and C6 added `|gave up` themselves after their first give-ups. Saves up to 170 s and a poll (12 to 24k) per give-up. Confidence: high. **Tier:** unattended (procedure wording about how an agent waits; one line in an agent file). **Probe:** `worker: bash /until grep -qE? "verify/`
3. **A respell cluster that a flip breaks goes in the flip's phase.** In `.claude/agents/phase-owner.md` *Choosing your work*, tighten the respell sentence: when the respell's files are not the cluster's own, make their respell its own cluster *and take it in the same phase, starting its test-file leaves once the cluster commits: the old form's tests fail until it lands, and a phase ends green*. Confidence: medium. **Tier:** unattended (a sentence in the `phase-owner` agent file that names a failure; it tightens a line already there). **Probe:** `report /tests red|gate failed/i`

## Open questions

1. **Sketch 1: a lint slot, a lower floor, or both?** The options:
   - (a) a lower floor alone, which lets six leaves start at once and can overrun memory;
   - (b) a slot alone at the heavy floor, which still starves while six leaves run;
   - (c) both;
   - (d) a lower leaf cap (`MAX_WORKERS`) on this machine.

   **Recommendation (medium):** (c). The slot bounds the sum, and the floor fits the measured peak. (d) would also slow leaves that do no checks.

## Ledger watch

OPT-011: not exercised, no phase-owner Bash call ran to its timeout and none was left running after a final report; the probe matched shell variables only
OPT-025: not exercised, no worker searched for a `no verdict` sentence; C7's two reads of `verify-last.log` looked for a memory give-up
OPT-046: not exercised, C7's `tail` of `verify-last.log` read a lint give-up, not an unbaselined note
OPT-051: harm, 1 `deny-stdin-read` fire (C9a) blocked `grep -nE "…[\"']…" $(cat …/files.txt) | cut …`, which had file arguments: the guard read the `'` inside the double-quoted regex as opening a single-quoted span and lost the files; 1 redo. Its 18 `diagnose-background` fires across 11 workers were each followed by polls, with no check restarted
OPT-065: no effect, the `lookup-chain` nudge fired 6 times in 4 owners, and P1, P2 and the fix session still made one-lookup chains after it, about 616k weighted (P1 133k, P2 269k, fix 214k)
OPT-068: helped, every wait loop ended within one 5 s poll of its check's PASS or FAIL line in the 11 workers; a give-up printed no such line and ran the loop its full 170 s (refined by sketch 2)
OPT-071: no effect, the re-armed fires (fix session about call 75, P3 about call 40) did not stop the chain: the fix session's calls 76-78 (37k) followed at once, and P3's C10 still took four one-per-turn lookups
OPT-080: not exercised, no run of `english-helper-recall`; the probe matched greps naming its file
OPT-085: not exercised, P1 started six worker leaves and the fix session five, under the leaf cap of 8 (foreground leaves in a driver worktree); memory still ran short, with about 18 scoped-lint give-ups in P1 (sketch 1)
OPT-097: not exercised, no phase started more leaves than the cap of 8
OPT-120: not exercised, no phase owner ran runner test files; the probe matched only workers' `diagnose-background` fires
OPT-122: helped, the first `lookup-chain` fire in each of the 4 owners came at calls 12 to 15, after the opening, none at call 3
OPT-123: promote, the P2 owner past 150k context (calls 60-135) made about 50 one-search lookup turns at 20 to 33k each, about 1.2M weighted, then handed off red
OPT-127: no effect, P1 and P3 checked clusters with `verify --changed` or named tests and ran a full verify only at the end, but P2 ran a full `verify` at call 117, mid-cluster, 4 min before its end verify at call 130
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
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
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
