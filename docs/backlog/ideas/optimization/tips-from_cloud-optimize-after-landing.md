# Tips from the run of cloud-optimize-after-landing

**Status:** IDEA, 2026-12-21. Written by the retro of `cloud-optimize-after-landing.md` (one phase, two launches, 2.9M weighted, 54 min of phase time plus a 28.6 min park).

## Problem

1. **A memory wait that names no holder (time, about 15 min on the critical path).** In P1 (`a17b12fd`), call 115's `verify --changed` waited the full `HEAVY_MEMORY_WAIT_MS` (10.4 min gap) and gave up with "Free memory (a stray test shard, probe or language server)". The owner's `ps ... --sort=-rss | head -8` (call 116) showed an editor's tsserver at the top and judged the memory not its own, wrote C4's docs, and ran the same scoped check again at call 125, which waited and gave up again (10.1 min gap). Only after that (calls 126 to 130) did it find the cause: 40 leaked `run-story --watch cloud-push-probe` processes, about 290 MB each and 11 GB together, none high enough on an RSS sort to show. With the cause in hand it lowered `HEAVY_MIN_FREE_MB` and the check passed in 65s (call 133). Had the wait's own lines named the biggest holders grouped by command, the owner would have seen the watchers at the first wait's 5 min mark: about 5 min for the first wait and 10 for the second were avoidable. The leak also got this story's full verify stopped by the memory guard (14:20), which parked the phase and cost the 28.6 min gap and the relaunch (`ab1937b2`, $0.93). That part was an incident: the leak's own fix (`pid-start-ticks`, "end a replaced watcher") has since merged on `main`, so it is left out of the total.

Below the bar, and not findings: P1's chain at calls 78 to 81 (66k weighted at 187k context, two of its three turns already batched), and the resume's second full verify after `runner-status.test.ts` failed (228s plus 88s; about 2 to 4 min avoidable). The scoped check missing that test is a follow-up.

## Sketch

1. **List the biggest memory holders, grouped by command, in the memory wait's lines.** In `scripts/lib/heavy-lock.mjs`, the `still waiting after ... for memory` and `gave up after ... waiting for memory` lines (in `waitForMemory` and the heavy slot's wait) add the machine's top three commands by summed RSS, with a count and total, as `mem-guard: its most common commands` already does for one job (`commonCommands` in `scripts/lib/mem-guard.mjs`), but read from every process in `/proc`. A line would read like `the most memory: 40 × run-story.ts --watch cloud-push-probe (11.2 GB), 1 × tsserver (3.8 GB), ...`. The hook does the diagnosis itself, as *Tiers* asks, so no agent needs to run `ps`. Confidence: medium (the grouping is what found the cause here; one run).
   **Tier:** unattended (a summary on an existing script; the lines are read by agents and the log, not parsed by other code)
   **Probe:** `phase-owner: bash /HEAVY_MIN_FREE_MB=/` or `report /waiting for memory|memory guard/i`

## Open questions

1. Should the second wait be cut short instead: when a heavy run already gave up waiting for memory in this checkout within the last few minutes and available memory has not risen, give up at once? **Recommendation:** no, not yet. With the holders named, the owner can act on its own, and a quick give-up could fail a check that was about to get its memory back. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout, and P1 handed back at 14:22:41 with its session ending within a minute
OPT-051: not exercised, P1's 4 heredoc calls each returned, with no `deny-stdin-read` or `diagnose-background` fire
OPT-065: no effect, after P1's fire at call 7 its chain at calls 78-81 still cost 66k weighted at 187k context, and the resume's calls 14-16 after its fire at call 12 were three one-lookup turns (about 30k)
OPT-071: no effect, trigger not met: P1's one chain after its fire (calls 78-81, 66k) had two of its three turns batched, so no one-lookup chain reached 50k
OPT-111: not exercised, P1 edited `scripts/runner-ui.test.ts`, no test replaced a global, and every scoped verify passed
OPT-117: harm, the resume (`ab1937b2`) followed a park with no decisions (its handoff says "Decisions for the user: none") and still named `apply-user-decision` at call 4, carrying about 2k tokens of sections it never used over 22 calls (under 10k weighted); the runner names the step after any park "the user's decisions", so the agent line's trigger fires on every resume
OPT-118: helped, `procedure-at-edit` fired on 10 test edits in P1, no fixture named a real epic or story, no `sed -i` ran, and every scoped verify passed its lints
OPT-120: helped, P1's first run of five runner test files carried `--test-timeout=20000` and ended in 8s, and no test run sat to its Bash timeout
OPT-122: helped, the fires came after each owner's opening (P1 at call 7, the resume at call 12), not at call 3
OPT-123: not exercised, P1 past 150k context made no run of 10 one-search turns (its longest, calls 78-81, was 3 turns)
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
OPT-068: not exercised, probe matched nothing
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
OPT-085: not exercised, probe matched nothing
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
OPT-110: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
