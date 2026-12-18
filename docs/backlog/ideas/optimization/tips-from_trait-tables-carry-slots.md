# Tips from the run of trait-tables-carry-slots

**Status:** IDEA, 2026-12-18. Retro of `trait-tables-carry-slots.md`: one phase, one phase owner (`ad5358bd`, no subagents), 81 tool calls, 1.78M weighted tokens, $5.01, 19 min.

## Problem

1. **A scripted edit asserted on a line it never looked at** (phase 1, owner `ad5358bd`, calls 37 and 43 to 46): about 75k weighted tokens. Call 37 cut lines 113-284 of `src/parse/discourse-slots.ts` into `tmp/scratch/written-table.txt` with `sed -n` and printed only its line count. Call 43, a `python3 - <<'EOF'` stdin script that built the test's fixture, guessed that file's first line in a `replace` and an assert, and stopped. Calls 44 (`head -3`) and 45 (a `sed` on line 1) found and fixed the line, and call 46 sent the whole script again, this time from a file. Each call ran at about 175k of context, so each extra turn cost 20-30k. It should have cost one script run: printing the head and tail of the cut range in call 37 costs nothing extra and makes the anchor known. `conducting.md#script-bulk-work` already says a script that edits files goes in a file under `tmp/scratch/` and asserts on its anchors, and the assert did its job; the miss was guessing the anchor text, which no rule names. This is one slip in one run, so the fix waits until it happens again.

No time finding: the critical path was the owner alone (19 min), the heavy lock waited 0.6 min, and the one gap over 2 min was the closing full `verify`, which the landing needs.

## Sketch

1. Add one clause to the *Script file* bullet of `docs/meta/procedures/conducting.md` (line 88, the bullet that says to assert each anchor matches exactly once): take each anchor from text the agent has printed (for a range cut with `sed -n`, print its first and last lines in the same call), never from memory of the file. Confidence: low (one slip, about 4% of the run).
   **Tier:** deferred: a later retro finds another scripted edit that stopped on its own assert against text the agent never printed, costing 50k weighted tokens or more.
   **Probe:** `report /assert/i`

## Open questions

- Should this be a sentence at all, or should the edit-time hook print a cut range's first and last lines on its own? A hook would be the first carrier on the list, but the cut here was a `sed -n ... >` redirect, and spotting that safely is a lot of hook for one slip. **Recommendation:** the sentence, only if the trigger is met; confidence medium.

## Ledger watch

OPT-011: not exercised, no Bash call reached its timeout and the run had no gap after the owner's final report (phase 1, 81 calls)
OPT-051: helped, diagnose-background fired once, on the baseline `verify` (call 6). The owner got on with other work and did not rerun the baseline, and none of its 17 heredoc calls hit a timeout
OPT-060: not exercised, the owner read `follow-ups.md` only to add one item (call 78), not in a follow-ups refill
OPT-065: helped, lookup-chain fired at call 29 after the 3-turn chain at 27-29 (46k). Calls 30-32 each chained several lookups into one command, and no later chain was flagged
OPT-071: not exercised, no chain of one-lookup turns came after the lookup-chain fire (0k after call 29)
OPT-108: not exercised, no leaves ran; the report's "fixture" is a test fixture in a Python edit, not a `find.mjs` case
OPT-109: no effect, size-before-reading fired near call 20. The owner ran no `outline --cluster` and kept all three clusters itself (a 1-point story, which is right), and it read only slices afterwards (calls 22-23, 40). The fire changed nothing and cost nothing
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
OPT-105: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
