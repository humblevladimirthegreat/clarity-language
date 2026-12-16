# Tips from the run of rulings-speech-dependents

**Status:** IDEA, 2026-12-16. Retro of `rulings-speech-dependents.md` (epic `grammar-rulings.md`), run by `npm run run-queue` in three phases, no subagents: $21.05, 3.9M weighted tokens, 44 min of phase time. No finding reached 50k avoidable weighted tokens or 5 critical-path minutes. Phase 3's *Inefficient* items are each under the bar: a second full verify on the baseline's commit in the relaunched Close took about 2 min, and a 9k diff read. P3's flagged chains (calls 32-35 and 40-42) put 3 to 4 lookups in each turn, and each turn depended on the one before. The 71 min between P3's launches was a hold for the user's decision. Effort `high` fitted: items needing judgement, nothing redone.

## Ledger watch

OPT-011: not exercised, no Bash call ran to a timeout and no phase owner left a background task running; the probe matched only `$var` uses in commands that finished
OPT-051: helped, 6 `diagnose-background` fires (P1 1, P2 2, P3 3) on a baseline, `engine-diff --diff` and `verify`; each owner kept working, then waited with `engine-diff --wait`, `verify --wait` or `tail --pid` (P2 calls 63-70, P3 calls 47-55); no heredoc ran to its timeout, no `deny-stdin-read` fire
OPT-064: no effect, mean ratio 3.30 over 3 spans in 3 phases (C1a 0.9, C1 4.3, C2 4.7) against `CLUSTER_FACTOR` 2.5; C1a falls under half the mean
OPT-065: helped, 3 `lookup-chain` fires (one per owner, early); afterward each owner's lookups came 3-6 commands to a turn (P2 calls 20-35, P3 calls 29-35); P3's two flagged chains (79k, 43k) were batched, dependent turns, not one-lookup turns
OPT-071: no effect, trigger not met: after the fire, no phase owner had a chain of one-lookup turns; P3's flagged chains (calls 32-35, 40-42; 122k) held 3-4 lookups a turn
OPT-077: helped, the `grammar-markdown` warning reached P1, P2 and P3 before each one's first scoped verify; each cluster passed its page checks on one `verify --changed` (P2 call 54, P3 call 44)
OPT-092: helped, P1 call 57 ran `verify --changed` after committing and got the clean-tree FAIL; the owner did not rerun it or read it as a broken change, and went on to `engine-diff` and the full verify (calls 58-59)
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
