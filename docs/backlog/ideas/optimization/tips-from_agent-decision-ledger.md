# Tips from agent-decision-ledger

**Status:** IDEA, 2026-12-15 (retro of `agent-decision-ledger.md`, a queue run of one phase in two sessions, `27d21c94` and `6dc7149a` after a 287-minute hold for the user's decisions, with leaves C2, C3 and C4)

No finding reached the threshold. 4.3M weighted tokens and a 31-minute critical path (owner 20 min plus leaf C2 at 11 min). The three leaves started in one message and waited 0.0 min on the heavy lock, and one full verify ran. C2 recorded `cli-backlog` again after finding the `refineReport` and `backlog-store-cli` callers late (calls 46 to 82), which cost under 50k avoidable. The resumed owner read `rulings.ts` and `backlog.ts` again before writing C1, which is the work itself. Shared reads carry 161k, 151k of it first read by the owner, and leaves had to read that code to edit it.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in either owner session or the three leaves
OPT-051: no effect, 3 `diagnose-background` fires, each on a baseline or full verify the owner started in the background on purpose and then read once (6dc7149a calls 10, 54); 0 `deny-stdin-read` fires, and none of the ~20 heredoc calls ran to its timeout
OPT-059: not exercised, no owner's scoped verify failed a meta-docs key; the owner ran `lint:meta-docs` once before its one full verify (6dc7149a call 52)
OPT-060: not exercised, no follow-ups refill; the owner read the top of `follow-ups.md` only for its item format (6dc7149a call 14)
OPT-064: no verdict, mean ratio 55.03 over 2 spans in 1 phase (C1 3.1 on 23k read; C3 107.0 is the owner moving five entries with 0k read) against 2.5. C2 and C4 had no file read; only C1 is an owner-built span
OPT-065: no effect, 27d21c94 still made one-lookup chains of 113k weighted after its 17:33:57 `lookup-chain` fire (calls 19 to 21, 32k; 26 to 28, 81k); 6dc7149a had no flagged chain after its 22:30:15 fire
OPT-071: promote, 27d21c94's one-lookup chains after its 17:33:57 `lookup-chain` fire cost 113k weighted (calls 19 to 21, 26 to 28), over the 50k trigger
OPT-085: no effect, the owner started 3 test-running workers in one message (6dc7149a calls 33 to 35) and no nudge fired; the heavy lock wait was 0.0 min over 2 runs
OPT-092: not exercised, each `verify -- --changed` (owner and leaves C2, C3, C4) ran on an uncommitted tree
OPT-096: not exercised, the owner's `Decided by agent` greps looked for entries for this story to migrate, not for the old entry format; no landing moved an entry into an epic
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
OPT-062: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
