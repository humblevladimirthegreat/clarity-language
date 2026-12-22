# Tips from forms-job-role-letters-close

**Status:** IDEA, 2026-12-22.
**Related:** `.claude/agents/phase-owner.md`, `scripts/lib/cluster-size.ts`, the optimization ledger (OPT-098, opportunity `leaf-sized-past-its-context`).

Two phases, 65 min, 5.0M weighted, $16.00. Phase 1 mapped the work, built C1 itself and ran leaves C2, C3 and C4 at once. Phase 2 built the realizer (C2a to C2c) alone.

## Problem

1. **A leaf was given a cluster four times the split size and stopped with no edit (tokens, about 400k; no critical-path time, since C4 ran longer beside it).** Phase 1, leaf C2 (`aa600463`, calls 1-27).
   - **What the owner knew:** `outline --cluster` gave it `src/realize/` as 75 files, about 123k tokens read, size about 400k (call 28). An earlier call had printed `over ~100k: split it at a seam where the tests still pass` (call 25). The work map kept the cluster whole, on the guess that it would be "read by slices at the sites the type checker lists, so ~100k".
   - **What went wrong:** the brief (call 49) gave neither that size nor the instruction to read by slices. C2 printed nearly every file of `src/realize/` (calls 4-21), passed 200k and handed back at 210k. It never ran the type checker.
   - **What it should have cost:** close to nothing in phase 1. Phase 2 did the same work in its own context: it grepped the sites, read about 47k tokens of files and converted the folder with one AST script (call 24). It took some facts from C2's report, so a little of the 400k was not lost.

## Sketch

1. **Hold every leaf to the split size, and say what to do when a cluster cannot be split.** In `.claude/agents/phase-owner.md`, *Hand off leaves*, add before the sentence on leaves that trim or rewrite tests: "Give no leaf a cluster over the 100k split size on the guess that it will read by slices: a leaf reads the files it is given. When the types of such a cluster flip together, so that it has no seam, keep it for an owner with a fresh context, who greps the sites and converts them with one script." This is the source-conversion half of the opportunity `leaf-sized-past-its-context`; its test-conversion half stays open. Confidence: medium (one run, though phase 2 shows the other way working).
   **Tier:** `unattended`
   **Probe:** `report /leaf .*context threshold/i`

## Open questions

1. Should the fix sit in the agent file or in the line `outline --cluster` prints over the split size (`scripts/lib/cluster-size.ts`)? The owner saw that line and overrode it, so a longer line may be overridden too. **Recommendation:** the agent file, since it answers the reason the owner gave. Confidence: medium.

## Ledger watch

OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: helped, `diagnose-background` fired 3 times in leaves (C4 twice, C3 once); each was followed by one `until grep` wait and one read, with no kill or rerun; the 1 `deny-stdin-read` fire (C3, 17:50:32) stopped `grep … $f` with an unquoted `$f` set from a search that could have come back empty, and the next turn went on; no heredoc call ran to its timeout
OPT-060: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-065: helped, `lookup-chain` fired once for the P2 owner (18:37:54, after calls 40-42, about 97k); no chain of three one-lookup turns came after it
OPT-066: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-071: helped, the P2 owner's one-lookup chains of three or more turns cost 0 after its fire (calls 43-57)
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
OPT-081: not exercised, probe matched nothing
OPT-082: not exercised, probe matched nothing
OPT-083: not exercised, probe matched nothing
OPT-084: not exercised, probe matched nothing
OPT-085: not exercised, P1 started 3 leaves in the foreground, under the leaf cap of 8; the memory guard stopped no job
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
OPT-098: not exercised, no leaf trimmed or rewrote tests; the probe matched the report's line on C2, a source conversion (sketch 1)
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, no owner parked; the matched `git log` and `git show` calls looked up earlier stories' handoffs in an ordinary preflight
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
OPT-120: not exercised, no runner test file was run; the probe matched `diagnose-background` fires on leaves' other checks
OPT-121: not exercised, probe matched nothing
OPT-123: not exercised, the P2 owner made about 5 lookup turns past 150k (calls 40-43 and 46), under the trigger's 10
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
