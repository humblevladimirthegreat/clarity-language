# Tips from summaries-rehome-intermediate-2

**Status:** IDEA, 2026-12-23 (retro of `summaries-rehome-intermediate-2.md`).

One phase, one phase owner (`05e87a54`), no subagents: 43 tool calls, 26 API calls, 1.01M weighted, $3.29, 20 min. The story's size and effort (`xhigh`) fitted.

## Problem

Tokens:

1. **The generated views refreshed one step a turn** (P1 owner, calls 35 to 37, at 213k to 215k context): **about 54k weighted avoidable** of 82k, where one turn of about 28k would do.
   - After the cites were committed, the owner updated the `expand-rows` golden (35), compared it with the old one and rendered the row blocks (36), then wrote the read-by blocks and compared the pages (37), each in a turn of its own.
   - No result changed what came next: each writer succeeded, and both comparisons found no difference outside the cites and the generated comments.
   - The `grammar-row-edit` warning names the golden and the render as separate commands and does not name `page-readers -- --write`.

Time:

2. **Waits for the one heavy slot** (P1, calls 38 and 41): **5.4 critical-path minutes**, where a free slot costs none.
   - `engine-diff -- --diff` waited 150 s, first behind a build in `forms-composed-members`, and ran 64 s.
   - The full `verify` waited 174 s; a build in `design-search-letters-and-landing` had asked for the slot while the engine diff waited.

## Sketch

1. **Chain the view writers after a cite-only row edit.** In the `grammar-row-edit` warning of `scripts/hooks/procedure-at-edit.mjs`, add a sentence: when the edit only adds cites or verdicts, run the golden update, `npm run -s grammar-rows -- --render --write` and `npm run -s page-readers -- --write` in one Bash call joined with `&&`, each followed by its own commit, and check at the end of that call that the golden differs only in `cite` and the pages only in generated comments. In a unit worktree, leave the last two to the merge. Extend that warning's test in `scripts/hooks/procedure-at-edit.test.ts`. Confidence: medium (the turns are certain; how far a sentence changes them is not).
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /grammar-rows -- --add-verdicts/`
2. **Count the slot wait under its known cause.** No new fix: the ledger holds this cause, with its status `done`, and this run adds to its total. Confidence: high on the minutes; no basis for a further fix.
   **Tier:** `opportunity: heavy-slot-wait, 5.4 critical-path minutes`

## Open questions

- **Where should the chain live (sketch 1)?** Either as a sentence in the warning, or as a flag on `grammar-rows` that writes the three views, commits each and makes both comparisons. **Recommendation:** the sentence now, and the flag only if a later rehoming story still takes one turn a step. Confidence: medium.

## Ledger watch

OPT-051: not exercised, 9 calls matched the probe; 0 `deny-stdin-read` and 0 `diagnose-background` fires, and none ran to its timeout
OPT-060: not exercised, no follow-ups refill; the owner read parts of `follow-ups.md` (call 40) to add one item
OPT-065: not exercised, the 1 `lookup-chain` fire came on calls 35 to 37, which write and commit generated files and are no lookups; no one-lookup chain of three turns followed
OPT-071: not exercised, the same single fire, with no later chain for a second one to catch
OPT-101: not exercised, no handoff was parked; call 4's `git log` looked up earlier stories' handoffs in an ordinary preflight
OPT-123: not exercised, trigger not met: past 150k context the owner made no run of 10 one-search turns
OPT-138: helped, the row check ran with its output redirected (call 38) before the full `verify`, which passed; no verify failed on `grammar rows` or the golden, and no scoped verify needed the chain
OPT-140: helped, every edit but the handoff's deletion came before the full `verify` (call 41), no `--changed` ran before it, and the `--since origin/main --reuse` after it took 6 s with no build
OPT-141: not exercised, the sections' prose came with the `--by-section` list, so the owner did not need `outline -- --prose`; it printed one page section with `awk` (call 27, 5k carry)
OPT-144: helped, the owner used `--by-section` and wrote no layout script; reading the list (calls 18 to 24) carried about 180k, against about 231k for the pairs file of `summaries-rehome-intermediate-1`. It was read whole and carried to the phase's end, as the Harm line describes, but so was that story's own file, so the change did not add that cost
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
OPT-128: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-139: not exercised, probe matched nothing
OPT-142: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
