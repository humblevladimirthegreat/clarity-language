# Tips from the run of forms-job-role-letters-structure

**Status:** IDEA, 2026-12-22

**Related:** `scripts/hooks/context-threshold.mjs` (its lookup-chain nudge), `scripts/unit-worktree.ts`

The run took one phase of a 2-point story: $7.68, 2.7M weighted tokens, 53 minutes, a 37-minute critical path (20 minutes of the owner's own plus the 17-minute C1 leaf). Nothing waited on the heavy lock. The two long gaps (17.5 and 16.5 min) are the owner waiting on C1 and then on C2. These two leaves ran one after the other, and rightly so: they edited the same files (`src/parse/types.ts`, `slot-match.ts`, `resolve.ts`, `resolve-pointers.ts`, `enforce-structure.ts`, `construction-trace.ts`, `read-terms.ts`), so running them together would have meant a merge fight. No cause reaches the threshold:

- The owner's one-lookup chains: four flagged chains, 185k weighted in all, perhaps half of it avoidable. They are judged under OPT-065 and OPT-071 below.
- The leaves' chains: about 100k flagged over six chains, perhaps 40k avoidable.
- The *Inefficient* line's late shims: about one typecheck round per leaf, roughly 25k.
- *Shared reads*: 145k carry, but only 20k of results, all of them reads of files the leaves went on to edit.

## Ledger watch

- OPT-011: not exercised, the probe matched only the owner's `f=` sed edit at call 36; no Bash call ran to its timeout and the report came at the end of the owner's last turn
- OPT-051: helped, one `diagnose-background` fire on C2's `verify --changed` (call 66, 15:07); the leaf waited on the task's output once (call 67, until-grep, 170 s cap) and read the PASS, with no rerun and no `deny-stdin-read` fire
- OPT-065: no effect, the owner had two `lookup-chain` fires (14:30, 14:33); after them it still made one-lookup chains at calls 30-33 (68k), 41-43 (34k) and 53-55 (38k)
- OPT-071: no effect, the nudge re-armed and fired a second time (14:33) during the calls 30-33 chain; the 3-turn chains at calls 41-43 and 53-55 (72k together) came after it with no further fire
- OPT-085: not exercised, the owner started its two workers one at a time (C2 after C1 merged), never past the leaf cap; the memory guard stopped nothing
- OPT-115: not exercised, the leaves' `engine-diff -- --diff` ran in under 2.5 min (C2 call 68), below the 5-minute trigger
- OPT-120: not exercised, no phase owner ran a runner test file; the one `diagnose-background` fire was on a worker's verify
- OPT-123: not exercised, the owner passed 150k context only at call 60, with no lookup run after it, below the trigger
- OPT-024: not exercised, probe matched nothing
- OPT-025: not exercised, probe matched nothing
- OPT-026: not exercised, probe matched nothing
- OPT-027: not exercised, probe matched nothing
- OPT-038: not exercised, probe matched nothing
- OPT-039: not exercised, probe matched nothing
- OPT-040: not exercised, probe matched nothing
- OPT-045: not exercised, probe matched nothing
- OPT-046: not exercised, probe matched nothing
- OPT-060: not exercised, probe matched nothing
- OPT-062: not exercised, probe matched nothing
- OPT-066: not exercised, probe matched nothing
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
- OPT-093: not exercised, probe matched nothing
- OPT-094: not exercised, probe matched nothing
- OPT-095: not exercised, probe matched nothing
- OPT-096: not exercised, probe matched nothing
- OPT-097: not exercised, probe matched nothing
- OPT-098: not exercised, probe matched nothing
- OPT-099: not exercised, probe matched nothing
- OPT-101: not exercised, probe matched nothing
- OPT-103: not exercised, probe matched nothing
- OPT-104: not exercised, probe matched nothing
- OPT-107: not exercised, probe matched nothing
- OPT-108: not exercised, probe matched nothing
- OPT-110: not exercised, probe matched nothing
- OPT-111: not exercised, probe matched nothing
- OPT-112: not exercised, probe matched nothing
- OPT-117: not exercised, probe matched nothing
- OPT-118: not exercised, probe matched nothing
- OPT-119: not exercised, probe matched nothing
- OPT-121: not exercised, probe matched nothing
- OPT-124: not exercised, probe matched nothing
- OPT-125: not exercised, probe matched nothing
- OPT-126: not exercised, probe matched nothing
- OPT-127: not exercised, probe matched nothing
- OPT-128: not exercised, probe matched nothing
- OPT-129: not exercised, probe matched nothing
- OPT-130: not exercised, probe matched nothing
