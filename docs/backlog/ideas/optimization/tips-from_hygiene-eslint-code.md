# Tips from the run of hygiene-eslint-code

**Status:** IDEA, 2026-12-15. Retro of `hygiene-eslint-code.md`: no finding. One phase, two launches (parked on the user's `no-floating-promises` decision, then resumed), 0.9M weighted tokens, 21 min on the critical path, 2.4 min on the heavy lock. No cause reached 50k weighted tokens or 5 minutes. The longest one-lookup chain was calls 9 to 15 of b9723e0c (about 35k avoidable). The 2.2- and 2.6-minute gaps were a scoped and a full verify the owner needed.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in either owner; the probe matched only heredoc `${…}` text
OPT-051: no effect, `diagnose-background` fired 2 times (b9723e0c call 2, 6f7fd2e0 call 3, both `verify --baseline`); each owner went on without a rerun; none of the 13 heredocs hung; no `deny-stdin-read` fire
OPT-064: no verdict, mean ratio 2.42 over 2 spans in 1 phase (C2 1.2, C4 3.6; C1 read no file) against 2.5
OPT-065: helped, `lookup-chain` fired 2 times; b9723e0c's chain stopped one lookup after the fire (call 15, 6k) and had no later chain of 3 or more; 6f7fd2e0's fire came at its last lookup (call 21)
OPT-071: not exercised, after either fire no one-lookup chain ran 3 turns (0k); trigger not met
OPT-077: not exercised, no edit under `docs/grammar/`; the matches were `eslint.config.js` edits that name the components glob
OPT-092: not exercised, all 4 `verify --changed` runs (b9723e0c calls 22, 32, 40; 6f7fd2e0 call 17) had uncommitted work
OPT-096: helped, the landing owner moved both *Decided by agent* entries to the epic in one call (6f7fd2e0 call 22), with no grep of the epics or `backlog.md` for their format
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
