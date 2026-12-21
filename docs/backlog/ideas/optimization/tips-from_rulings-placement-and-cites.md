# Tips from the run of rulings-placement-and-cites

**Status:** IDEA, 2026-12-21

One phase, 41 min, 3.54M weighted ($9.71). The phase owner (a784db9d) ran three leaves at once: C1 (a33dfba6), C2 (a8311844) and C3 (aa4c2330). The critical path was the owner's 14 min plus C3's 26 min.

## Problem

Token findings, most costly first:

1. **One-lookup chains in the leaves** (open opportunity `worker-lookup-chains`). The pack flags 10 chains in the leaves, 33 turns in all:
   - C1: calls 5-7 and 32-34, 24k
   - C2: calls 10-13, 32-35 and 54-56, 61k
   - C3: calls 9-12, 21-23, 24-27, 40-42 and 69-71, 151k, most of it at 60k to 120k of context

   They cost 236k weighted. Batched into one turn each, they would have cost about 80k, so about 155k was avoidable. The `lookup-chain` nudge still fires only for phase owners (`chainDue` in `scripts/hooks/context-threshold.mjs`).
2. **Leaves sorted out expected stale stamps and blocks from their own failures.** Each leaf edited grammar pages whose row blocks, read-by blocks and section stamps the owner refreshes after the merge. `passedBlockKeys` (`scripts/lib/changed-scope.ts`) passes a stale grammar-rows block only when the change leaves that block's page alone, and it never passes a stale section stamp. So each leaf's `verify --changed` said `FAIL, 35 new` (C1) or similar, and the leaf went through `verify --last` and `verify-last.log` to learn that the keys were the merge's:
   - C1: calls 42-43, 19k
   - C2: call 62, 12k
   - C3: calls 113, 129 and 130, 57k at 160k to 172k of context

   About 88k weighted in all. A verdict line that named these keys as the merge's would have cost nothing past the check itself. C3's calls 96-97 and C2's call 49 found real failures, so they are left out.

Time: no cause reached 5 critical-path minutes. C3's three scoped verifies (calls 93, 112, 128) each came after edits. The heavy lock was waited on for 1.9 min, and the shared holds for 1.8 min. The owner's 27-minute gap was its wait on the three leaves, and its 4-minute gap was the phase's full `verify`.

## Sketch

1. **Leaf chains.** This needs no new fix. Add this run as a further retro of the opportunity, whose fix (fire `chainDue` once per worker transcript, keyed by agent id) is queued as `worker-lookup-chain-nudge`.
   **Tier:** `opportunity: worker-lookup-chains, about 155k weighted tokens per run with three mapping leaves`
2. **Say which stale keys are the merge's.** In a unit worktree, `verify --changed` would count the stale grammar-rows blocks, read-by blocks and section stamps on the pages the leaf changed, and put that count in its verdict line beside `stale generated block(s) (refreshed after the merge)`. Two shapes are possible. One leaves them failing and only names them, so the verdict stays the same. The other passes them as expected, but then nobody checks a stamp's prose until the owner's `--confirm`. The fix would touch `scripts/verify.ts` and `scripts/lib/changed-scope.ts` (`passedBlockKeys`, `STAMP_KEY`). Confidence: medium on the cost, low on which shape.
   **Tier:** `opportunity: leaf-verify-own-page-stale-keys, about 90k weighted tokens per run whose leaves edit grammar pages`

## Open questions

- **Pass, or only name, a leaf's stale stamps on its own pages?** Passing them would let a leaf's scoped check go green with prose the stamp should hold it to. Naming them keeps the check as it is and still saves the lookups. **Recommendation:** name them in the verdict line, and leave the pass and fail logic alone (medium confidence).

## Ledger watch

OPT-011: not exercised, its probe matched only loops and heredocs whose variables were set; no Bash call ran to its timeout, and the owner ended at its report (call 63)
OPT-025: not exercised, the leaves' `verify --last` and `verify-last.log` lookups (C1 42-43, C2 49 and 62, C3 96, 113, 129-130) looked for stale stamps, real failures and the verdict line, never for a `no verdict` sentence
OPT-046: not exercised, the start baseline reached every job (`baseline only: lint anchors`), and the leaves searched `verify-last.log` over stale stamps and blocks, not over keys left out of the baseline
OPT-051: helped, `diagnose-background` fired 4 times in the leaves (C1 1, C2 2, C3 1), and after each the leaf waited on the moved task's output once (C1 41, C2 48 and the `engine-diff --wait` at 59, C3 94), with no rerun; no heredoc ran to its timeout
OPT-065: helped, `lookup-chain` fired for P1's owner at the calls 12-14 chain (16:18) and at calls 38-41 (16:48); after the first fire it batched its reads (calls 15-17 and 30-31), and no flagged chain came after either fire
OPT-068: helped, the three `until grep` wait loops (C1 41, C2 48, C3 94) each ended on the verify line within about 2 min, and none ran its full 170 s
OPT-071: helped, the second `lookup-chain` fire came at P1's calls 38-41 at 113k, and the owner's one-lookup chains after it cost 0
OPT-085: not exercised, the owner checked `unit-cap` (call 18) and started its three leaves in one message, within the cap; no nudge fired, and the memory guard stopped nothing
OPT-094: not exercised, the one `guard-long-read` fire refused C1's whole Read of `of-relations.md` (call 9), a page and not a saved tool output; C1 then read lines 14-140
OPT-097: not exercised, the owner started all three leaves in the first wave
OPT-115: not exercised, C2's and C3's `engine-diff -- --diff` took the parent checkout's record, and C2's 3.3-minute diff wait was off the critical path
OPT-120: not exercised, its probe matched only the leaves' `diagnose-background` fires; no phase owner ran a runner test file
OPT-122: helped, `lookup-chain` first fired at P1's calls 12-14 chain after the opening, not at call 3, and no one-lookup chain came after the fire
OPT-123: not exercised, P1's owner peaked at 141k of context, below the 150k trigger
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
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
