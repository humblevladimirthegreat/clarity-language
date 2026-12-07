# Tips from the lint-line-index run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `lint-line-index.md`: one planner (2026-12-07 04:42 to 04:45 UTC, 2.8 min) and phase P1 (04:45 to 04:57 UTC, 11.4 min), a small story with one unit. The run used about 0.7M weighted tokens. No cause reached 50k weighted tokens or 5 critical-path minutes, so this file holds only the ledger watch.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [conductor.md](../../../../.claude/agents/conductor.md)

## Ledger watch

- OPT-003: not exercised, its trigger did not happen: the run had no rows unit (1 unit, L1, a code change that first edited at call 3 of 11).
- OPT-011: not exercised, no Bash call ran to its timeout (the longest, the start-of-phase `engine-diff --save --reuse`, took 104 s of a 600 s timeout), and the 1 conductor's process exited about 1 s after its last transcript line.
- OPT-015: helped, the 1 conductor listed the steps with `grep -no` in its first call (1.8k characters of result with two outlines, about 3k weighted of carry, against about 25k before), read the steps `conductor.md` names by range in one call, and read `conducting.md` again only for 20 lines at the landing (call 33). That one range call printed 38k characters, over the inline limit, so its output was saved and took two more calls to read (calls 4 and 5, about 11k weighted): below the threshold, and not from the listing.
