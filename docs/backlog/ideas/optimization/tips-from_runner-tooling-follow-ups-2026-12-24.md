# Tips from runner-tooling-follow-ups-2026-12-24

**Status:** IDEA, 2026-12-24 (retro of `runner-tooling-follow-ups-2026-12-24.md`).

One phase in one session (`99d581b0`), with no subagents: $4.72, 1.53M weighted tokens, 20 min. No avoidable cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the watch lines. The nearest was wide greps while mapping (calls 9 and 10), an estimated 35k avoidable. The start baseline's 4.4 min wait on the heavy lock ran in the background while the owner worked.

## Ledger watch

OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; no heredoc call ran to its timeout
OPT-065: helped, `lookup-chain` fired once, after calls 50 to 52 (114k weighted at 237k to 244k of context); no one-lookup chain followed, and the owner's next lookups were chained into its edit calls (53 and 54)
OPT-071: not exercised, one `lookup-chain` fire and no later chain, so the second nudge never came due
OPT-123: not exercised, trigger not met: past 150k context the longest run of lookup-only turns was 4 (calls 48 to 52, about 157k)
OPT-152: not exercised, no *Machine stops* section; `heavy-runs.jsonl` accounts for the 266 s lock wait (the baseline of `page-parser-differences`), and the 4.6 min gap is the owner's own full `verify`
OPT-154: not exercised, no scoped check failed on a lint job; C5 edited docs and the owner ran no `--lints` round, and its one scoped check (call 60, 64 s) passed first time
OPT-161: not exercised, trigger not met: the full `verify` after the recording steps passed
OPT-193: not exercised, no page sentence was hunted to quote; the probe matched the text of an edit to OPT-141's entry (call 58)
OPT-195: not exercised, trigger not met: no list of examples was sorted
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
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-129: not exercised, probe matched nothing
OPT-130: not exercised, probe matched nothing
OPT-131: not exercised, probe matched nothing
OPT-132: not exercised, probe matched nothing
OPT-135: not exercised, probe matched nothing
OPT-136: not exercised, probe matched nothing
OPT-137: not exercised, probe matched nothing
OPT-143: not exercised, probe matched nothing
OPT-145: not exercised, probe matched nothing
OPT-150: not exercised, probe matched nothing
OPT-151: not exercised, probe matched nothing
OPT-153: not exercised, probe matched nothing
OPT-158: not exercised, probe matched nothing
OPT-162: not exercised, probe matched nothing
OPT-165: not exercised, probe matched nothing
OPT-169: not exercised, probe matched nothing
OPT-173: not exercised, probe matched nothing
OPT-174: not exercised, probe matched nothing
OPT-176: not exercised, probe matched nothing
OPT-179: not exercised, probe matched nothing
OPT-180: not exercised, probe matched nothing
OPT-182: not exercised, probe matched nothing
OPT-183: not exercised, probe matched nothing
OPT-184: not exercised, probe matched nothing
OPT-185: not exercised, probe matched nothing
OPT-186: not exercised, probe matched nothing
OPT-187: not exercised, probe matched nothing
OPT-188: not exercised, probe matched nothing
OPT-189: not exercised, probe matched nothing
OPT-190: not exercised, probe matched nothing
OPT-191: not exercised, probe matched nothing
OPT-192: not exercised, probe matched nothing
OPT-194: not exercised, probe matched nothing
OPT-196: not exercised, probe matched nothing
OPT-197: not exercised, probe matched nothing
OPT-198: not exercised, probe matched nothing
OPT-199: not exercised, probe matched nothing
OPT-200: not exercised, probe matched nothing
