# Tips from the grammar-tables-roles-intention run

**Status:** IDEA, 2026-12-05. Written by the retro after `npm run run-queue` ran `grammar-tables-roles-intention.md`: a planner trial (tag `a` and `trial`, each plan checked, then the judge), then phases P1 to P3, 2026-12-05 13:35 to 14:35 (about 60 min of wall time, about 10.0M weighted tokens). No cause reached 50k weighted tokens or 5 critical-path minutes. The largest were the P2 second full verify after a late pending-entry deletion (about 2 min), P2's whole-suite `npm test` (1.1 min, see OPT-012), the P1 background harness diff that was stopped and rerun (1.3 min), and the `rej.ts` probe that 8 workers wrote again from the brief (a few k tokens each).
**Related:** [conductor.md](../../../../.claude/agents/conductor.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Ledger watch

OPT-003: not exercised, no rows unit came near its cap on engine code: R1 to R4 made 25 to 41 tool calls with 1 to 3 engine-code calls each, and first wrote at calls 10 to 17
OPT-004: harm, its 1 fire (P1 conductor, call 55) denied `pgrep -f 'engine-diff-shard' | head; for p in 1684254 1684255; do kill $p …; done`, a one-shot `pgrep -f` next to a `for` loop that kills, not a wait loop; the retry without `pgrep` cost 1 call (about 13k tokens, 3 s)
OPT-011: not exercised, no Bash call ran to its timeout, and the 3 conductors exited 4.5 s to 5.6 s after their last call
OPT-012: helped, P1 and P3 ran no whole-suite `npm test` between the merge and the full verify. P2 ran one (call 46, 1.1 min) because `.claude/agents/conductor.md` line 38 still says to, which contradicts line 41. The P1 conductor named the contradiction too. P2's second full verify came from a stale read-by block, not a test, so it is no harm
