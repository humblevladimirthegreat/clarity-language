# Tips from engine-follow-ups-2026-12-17

**Status:** IDEA, 2026-12-19

**Related:** `.claude/agents/phase-owner.md` (*Hand off leaves*), `docs/meta/procedures/conducting.md#running-with-subagents`

## Problem

1. **The owner kept four clusters and sat blocked while its leaves ran** (about 0.8M weighted tokens, rough, and about 9 critical-path minutes). Phase 1's owner (`a50d58cd`, a subagent of the driver session, so its leaves run in the foreground and block it) started leaves C4, C5, C6, C8 and C9 in one message at call 25 and kept C1, C2, C3 and C7 "after they merge". Those four share no file with any leaf (only the generated `scripts/lib/test-doc-reads.json`), and the leaf cap is 8, so three more leaves could have run. The owner sat through a 10.1-minute gap (calls 29 to 30) with nothing of its own running. Then it built its four clusters one after another at 150k to 235k context (calls 49 to 109, about 25k weighted a call, about 1.5M). The phase's critical path was the owner's 31 minutes plus the slowest leaf's 9, one after the other. Call 30 also rewrote the expired cache at 104k (53k). As one leaf beside C8, the four clusters (forecast ~34k of files, growth 79k) would have cost about 0.5M at 30k to 110k context and overlapped the 9-minute leaf wave.

## Sketch

1. In *Hand off leaves* of `.claude/agents/phase-owner.md`, add a sentence for a driver-transport owner: since its leaves block it in the foreground, it hands its own landable clusters that share no file with the leaves to leaves as well while the leaf cap has room (one leaf for several small ones), and keeps only the integration, the decisions and the phase's checks. The same clause goes in `conducting.md#running-with-subagents` step 1, beside the driver paragraph at line 77. Confidence: medium.
   **Tier:** needs-user: it changes how many workers a phase runs at once (spending)
   **Probe:** `phase-owner: bash /unit-worktree -- add/`

## Open questions

1. Which shape removes the blocked wait? (a) The owner's disjoint clusters go to one more leaf (the sketch). (b) The driver transport lets an owner start its leaves with `run_in_background` and block later on a `--wait` for agents, as `verify -- --wait` does for the baseline, so the owner builds its own clusters meanwhile. That is runner machinery. **Recommendation:** (a). It needs no machinery, and it also keeps the four clusters' files out of the owner's context, which (b) does not. Confidence: medium.

## Ledger watch

OPT-011: not exercised, the owner's variable commands (`$f`, `$W`, `$S`) all had values and no owner Bash call ran to its timeout
OPT-051: helped, 5 `diagnose-background` fires (C4, C5, C6, C8, C9), each after a `verify --changed` passed its 175 s timeout. Each worker then waited on that task and started no second copy. No `deny-stdin-read` fire, and C9's 4 heredoc scripts ran without a hang
OPT-065: helped, 1 `lookup-chain` fire on the owner at about call 10. Its later lookups came as chained commands (calls 31 to 33 chain several greps each), and no one-lookup chain of 3 or more turns followed
OPT-068: helped, 5 worker wait loops, each ending at the verify line (C8's about 23 s after it started, the gap 198 s against the 175 s timeout). None ran its full 170 s
OPT-071: not exercised, the trigger was not met: after the fire the owner's flagged chain (calls 30 to 33, 77k) was multi-lookup commands, not one-lookup turns
OPT-085: not exercised, 5 leaves under the cap of 8, no nudge, and the memory guard stopped nothing
OPT-094: no effect, 1 `guard-long-read` fire on the owner at its opening. It still read the 180-line saved `conducting own-phase` output (9k) and the 209-line story (7k) whole, both needed for preflight, with no extra turns
OPT-097: not exercised, the owner started 5 leaves in one wave under the cap of 8
OPT-118: not exercised, the owner's `scripts/lib/sweep.test.ts` edit named no backlog fixture, its `sed -i` touched only that file's import, and no scoped verify failed on it
OPT-120: not exercised, no runner test file ran. The owner's `npm test` runs (calls 108, 137, 138) carried `--test-timeout` from the first, and the probe matched only workers' verify timeouts
OPT-122: helped, the owner's one `lookup-chain` fire came at about call 10, after its opening (launch prompt, procedure, saved output, story, baseline), not at call 3
OPT-123: promote, the owner past 150k context made 12 one-search lookup turns hunting C2's pointer-adjective match (calls 89 to 91 and 95 to 103, at 214k to 231k), about 316k weighted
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
