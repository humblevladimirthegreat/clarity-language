# Tips from the run of rulings-bare-acts-and-questions

**Status:** IDEA, 2026-12-21.

The run took one phase in two sessions: the owner stopped for the user's decisions after 7 min (a5cf4e1a, 906k weighted), then resumed for 32 min (ab4159e6, 2.77M weighted). Together that is $9.83, 3.7M weighted tokens and 40 critical-path minutes, with no subagents. Cluster growth stayed low (mean ratio 1.38 over 2 spans, against `CLUSTER_FACTOR` 3.25). No cause costs 5 critical-path minutes: the only gaps over 2 min are the two full verifies and one scoped test. The one-lookup chains after the `lookup-chain` fires (about 304k flagged) belong to OPT-071, and its watch line below covers them.

## Problem

1. **The full verify's summary buries its real failures under the grammar-rows frame lines** (about 56k weighted). The resumed owner's first full verify (ab4159e6 call 149) failed. Its summary showed 12 `grammar rows | grammar-rows --prose <page> (judged)` lines and then `... 250 more new`. These are the per-page tally lines the grammar-rows job prints whenever it fails. Here it failed only because its blocks were stale (the owner had edited row cites and had not yet run `grammar-rows -- --render --write`). They are no finding. To see the real failures (five test files with period-less test strings, the `expand-rows` golden, stale blocks), the owner reread `verify -- --last` twice, filtered with `grep -v "grammar-rows --prose .*(judged)$"` (calls 150-151, 23k + 33k). On a `--changed` run, `passedBlockKeys` (`scripts/lib/changed-scope.ts`) already passes these frame keys, and `staleBlockFixes` prints a `fix:` line naming the generator to run. The full run does neither (`scripts/verify.ts` around line 785: `const fixes = changed && !unit ? staleBlockFixes(...) : []`). The rerun line in call 149 already named the failing test files, so a summary without the frame keys would have needed no further call. It should have cost 0k. The second full verify was still needed for the real test failures.

## Sketch

1. In `scripts/verify.ts`'s summary, keep the grammar-rows frame keys (`ROWS_FRAME_KEY` in `scripts/lib/changed-scope.ts`) out of the shown list of new keys on a full run as well, with one line counting them (`N grammar-rows frame lines, no finding: npm run verify -- --last`). Also print `staleBlockFixes` on a full run that is not in a unit worktree, so the `grammar-rows -- --render --write` line appears beside the failures. Leave the log and `--last` unchanged, and add a test in `scripts/lib/changed-scope.test.ts` or verify's own test. Confidence: medium.
   **Tier:** needs-user: it changes the default summary of a full `npm run verify`, not a new flag, and the runner and phase reports quote that summary.
   **Probe:** `phase-owner: bash /verify -- --last.*grep -v/`

## Open questions

1. Fold the frame keys only on the console, or also keep them out of the "new" count (`0 new` vs `272 new`)? Keeping them in the count but out of the shown lines changes less and still lets a reader find them with `--last`. **Recommendation:** shown lines only, since the count is what phase reports and the baseline compare. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call in either owner session ran to its timeout, and ab4159e6 ended with its hand-back (call 181) right after writing its report
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; none of the owner's 9 heredoc calls ran to a timeout
OPT-065: no effect, `lookup-chain` fired once per session (a5cf4e1a after call 15, ab4159e6 near call 29), yet one-lookup chains after the fires cost 94k in a5cf4e1a (calls 38-40, 42-44) and 210k in ab4159e6 (calls 40-42, 57-59, 89-91, 101-103, 111-114)
OPT-071: promote, after their fires the owner's chains of three or more one-lookup turns cost 94k (a5cf4e1a calls 38-40, 42-44) and 210k (ab4159e6, five chains, the costliest 111-114 at 65k greps of the test log), each over the 50k trigger
OPT-094: not exercised, its one fire was a nudge on a 155-line sliced Read of `more-turn-words.md` (ab4159e6 call 66), not a saved tool output; the owner went straight on to its edits
OPT-117: helped, the resumed owner's first procedure call (ab4159e6 call 2) named `apply-user-decision` (the story holds three **User decision** lines), and it never pulled `conducting#open-decisions` later
OPT-122: helped, both `lookup-chain` fires came after the opening (a5cf4e1a after call 15, ab4159e6 near call 29), not at call 3
OPT-123: no effect, trigger not met: past 150k context ab4159e6 made runs of at most 7 one-search turns (calls 99-105, 111-116), below the 10-turn trigger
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
OPT-115: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing
