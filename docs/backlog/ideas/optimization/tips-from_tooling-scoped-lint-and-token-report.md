# Tips from the tooling-scoped-lint-and-token-report run

**Status:** IDEA, 2026-12-07. Written by the retro after `npm run run-queue` ran `tooling-scoped-lint-and-token-report.md` (planner, phase P1, 2026-12-07 18:39 to 18:50 UTC). The run cost about 0.8M weighted tokens over 10 minutes (planning 1.9, P1 8.3) and has no finding: no cause reached 50k weighted tokens or 5 critical-path minutes. This file holds only the watch lines.
**Related:** [optimization-ledger.md](../../../meta/optimization-ledger.md), [worker.md](../../../../.claude/agents/worker.md)

## Ledger watch

- OPT-003: not exercised, no rows unit (2 units, both on scripts and a lint)
- OPT-011: not exercised, no conductor Bash call ran to its timeout, and the P1 conductor's process exited 0.4 s after it wrote its report
- OPT-016: not exercised, no continuation and no unit that runs `engine-diff`
- OPT-017: not exercised, neither unit (21 and 20 tool calls) corrected a move target or an anchor
- OPT-018: not exercised, the planner (20 calls) made no trial in the worktree, and no check went on a count from one
- OPT-019: no effect, 1 of 2 workers had an Edit refused (*has not been read yet*): unit A read its three files only with `sed -n` and `cat`, its first Edit (call 6) was refused, and it made 3 Reads and the same Edit again, about 8k weighted tokens. Unit B also read its ranges with `sed -n`, but made a short Read of each file before its Edits: 0 refused. Before the change it was 5 of 13 workers at about 7k each
