# Tips from forms-role-letters

**Status:** IDEA, 2026-12-19 (retro of `forms-role-letters.md`)

**Related:** `scripts/hooks/context-threshold.mjs` (the `lookup-chain` nudge), `docs/meta/procedures/queues.md`

No cause of avoidable cost reached 50k weighted tokens or 5 critical-path minutes. The first launch (`a980f902`, $1.78, 584k weighted, 6 min) ended when the user aborted the story from the UI to split it, and the 72-minute gap before the second launch was that hold; both are left out as the user's choice. The phase that ran (`ae26648a`, 32 min, 2.16M weighted) did four clusters itself with no leaves, ran `verify --changed` per cluster, and fixed the one full-verify failure (`src/forms/drill.test.ts`, a fixture the realizer's output reached and no scoped check selected) without a second full verify. Its two named inefficiencies were small: the repo-wide grep at call 26 (6k result, 62k carry, of which roughly half could have been saved by leaving out `scripts`) and the `JOIN_BY_POS` drill run before (call 18) and after (call 94), about 70 s and 25k each.

## Ledger watch

OPT-011: not exercised, no Bash call of the owner ran to its timeout, and the owner's report (call 110) was followed at once by its hand-back
OPT-051: not exercised, the owner's 17 heredoc calls all returned, none ran to a timeout, and neither `deny-stdin-read` nor `diagnose-background` fired for it
OPT-065: no effect, `lookup-chain` fired once for the owner after calls 15-17 (38k); after it came the chain at calls 23-25 (31k, call 24 rerunning part of call 23's `outline --cluster`) and calls 61-63 (40k, dependent lookups chasing one test failure)
OPT-071: no effect, after the owner's one fire its flagged chains came to 71k, but calls 61-63 depended on each other, so the independent part (calls 23-25, 31k) is under the 50k trigger
OPT-108: not exercised, the phase ran no leaves; the match is the owner's report of the `drill.test.ts` fixture it fixed itself
OPT-109: not exercised, `size-before-reading` did not fire for the owner; it ran `outline --cluster` at calls 23-24 after reading `code-table.ts` and `word-codes.ts` whole (calls 9, 12) and `gloss-inverse.ts` lines 1-136 (call 21)
OPT-113: helped, the owner ran the `--write`s before its scoped checks (`page-readers --write` at call 45 before `verify --changed` at 46, `test-doc-reads --write` at 86 before 87), and its full `verify` (call 99) came after edits and failed on no stale block, only on a test no scoped check selects
OPT-114: not exercised, the owner's one `sed -i` (call 54) rewrote its own scratch script in `tmp/scratch/`, not a watched file, and no Edit was refused
OPT-116: helped, the owner ran `conducting own-phase` alone (call 2) and read its saved print in one Read with `limit: 180` (call 4, 9k), with one `wc -l` before it and no refused Read, slice or rerun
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
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing

## Sizes

The story ran far only against its first estimate: it was sized 4 before the user split its readers off as `forms-role-letter-readers` and resized it to 2, and phase 1's map forecast two phases where it landed in one, on about 105 template sites done by script. The miss came from the split, which no other story will meet, so nothing was resized.

- `forms-role-letter-readers` (size none): left alone; its readers are not surveyed, its cost is threading role letters through parser and interpreter readers against 1312 drill differences, not writing template sites, and its phase 1 map sizes it.
- `forms-fragment-check` (1), `forms-fragment-hand-tags` (3), `forms-fragment-tags` (2), `forms-number-shapes` (4), `forms-shape-terms` (2), `forms-word-diff` (1), `forms-word-gen-compounds` (3), `forms-word-gen-words` (2), `forms-word-shapes`: left alone, none writes a code through the table at each builder, the cost that drove this run.
- The open stories outside the epic: left alone, none does this kind of work.
