# Tips from optimization-refill-2026-12-18

**Status:** IDEA, 2026-12-18 (retro of `optimization-refill-2026-12-18.md`)

**Related:** `docs/backlog/epics/optimization.md` (`### The scouts`), `.claude/agents/researcher.md`, `scripts/hooks/context-threshold.mjs`

## Problem

Tokens:

1. **The owner did S4's file work by hand, because S4 ran as a read-only `researcher`** (about 200k weighted tokens). The epic's `### The scouts` says S4 appends follow-up items, `git rm`s tips files and commits them, and in the same paragraph says the owner "may run the four as read-only research subagents". A `researcher` changes no file but its report and commits nothing, so the owner's brief had S4 write an actions file to the scratchpad and left the owner to apply it. Owner calls 16-28 (at 82k-104k context) checked S4's sorting again with greps of the tips files' tier lines (17-22), read `conducting#settle-decision` (23), appended the follow-ups, `git rm`ed the tips files, extended `S4.md` and committed: about 227k weighted. Those calls also left about 22k more context in the owner for its last 22 calls (synthesis and landing at 109k-154k), about another 50k. If S4 had been a `worker` with `docs/backlog/follow-ups.md` and the tips folder on its list, it would have done the same work in its own context in about 5 calls (about 60k), and the owner would only have read its report. The run should have cost about 70k here, not 270k.
2. **Researcher subagents' one-lookup chains, which the `lookup-chain` nudge does not reach** (about 140k weighted flagged, about 85k avoidable). The `chain` flags show S1 calls 39-43 (43k), S4 calls 25-27 (22k) and 36-39 (40k), S3 calls 11-13 (18k) and S2 calls 41-43 (17k). Each is three to five turns, each turn one small independent grep or `sed -n`, at 50k-90k context. Batched, they would have cost about 55k. `chainDue` (`scripts/hooks/context-threshold.mjs:207`) returns early for any call that has an `agent_id` and is not a phase-owner subagent, so no scout was nudged. This is the open opportunity `worker-lookup-chains`; this run adds a fourth source, and these were researchers, not workers.

There was no time finding. The 10.5-minute gap in the owner was its wait on the four scouts it started in one message, which the slowest scout (S1, 10 minutes) needed. The owner's `verify --changed`, which hit the 120 s timeout, then `verify --wait` (it returned at once because no baseline was running) and `sleep 60`, cost about 3 minutes in all. That is under the bar.

## Sketch

1. **S4 runs as a worker.** In `docs/backlog/epics/optimization.md` `### The scouts`, replace "So the owner may run the four as read-only research subagents in parallel, or scout each lens itself" with: run S1-S3 as read-only `researcher` subagents and S4 as a `worker` whose file list holds `docs/backlog/follow-ups.md`, the tips files it may delete and its `S4.md`, all in parallel; or scout a lens yourself. Then S4 settles its own deletions as its lens already says, and the owner reads its report and `git show --stat`. Confidence: medium (a worker at medium effort judges which sketch is still live, which the owner judged again here).
   **Tier:** needs-user: it changes which agent type and which write permissions the standing epic's refill gives a scout, in the epic's refill rules, which the user owns
   **Probe:** `phase-owner: bash /git rm[^|;&]*tips-from_/`
2. **Nudge researcher and worker chains too.** As the open opportunity says: `chainDue` fires once per subagent transcript, keyed by agent id, for every `agent_id` call (the researcher's and the worker's as well as the phase owner's), and its test in `scripts/hooks/context-threshold.test.ts` changes with it.
   **Tier:** opportunity: worker-lookup-chains, about 85k weighted tokens per run of four research scouts (80k to 220k per run with leaves, as the entry says)

## Open questions

1. Should S4 be a `worker`, or should a researcher be allowed to `git rm` and append to one named file? **Recommendation:** a `worker`. The researcher's single-file write rule is what keeps it read-only, and the other refills' scouts rely on that rule. Confidence: medium.

## Ledger watch

OPT-011: not exercised, the one Bash timeout (owner call 41) was `verify --changed` still running, not a command with an empty file variable or stdin
OPT-051: no effect, `diagnose-background` fired once (owner call 41) and correctly showed verify still running with nothing stuck, but the owner then ran `verify --wait`, which returned at once, and `sleep 60; cat` of the output file (calls 42-43, about 1 minute) instead of waiting for the notice
OPT-065: helped, `lookup-chain` fired once for the owner (21:15, before the scouts started), and the owner made no flagged one-lookup chain after it: its later lookups came several to a call (calls 17-22, 29-33), with only one 2-turn pair (45-46, about 43k)
OPT-071: not exercised, no owner one-lookup chain of three or more turns after the fire (0 tokens), so the trigger is not met
OPT-080: not exercised, no session ran `english-helper-recall`; the two researcher matches were greps of scripts that name it
OPT-094: not exercised, the one `guard-long-read` fire was its advisory on the owner's Read of `S4.md` (161 lines), not a refused read of a saved tool output by a subagent; the owner's next Read was sliced (call 27, offset 136, about 1k)
OPT-113: not exercised, the owner's `verify --changed` (call 41) was followed by `verify --since main` (call 48) after an edit (the decisions-ledger line and commit), not by a full `verify`, and a docs-only refill has no `--write` to run
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-109: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
