# Tips from the run of variant-ratchet-gate

**Status:** IDEA, 2026-12-17.

The run took one phase in one owner session (`a17498b2`, no subagents): $2.88, 990k weighted tokens and 16 min of critical path. Of that, 2.4 min was a wait on the heavy lock, and the 4.4 min gap after call 50 was the final `verify` running (253 s). No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable costs were these:

- The C1 edit script (call 23) asserted a wrong count after it had written its first file, so call 24 had to split it and run it again (about 23k).
- Two one-lookup chains came after the lookup-chain fire (calls 37-38 and 47-48).
- The folders table that `npm run procedure` repeats on every call cost under 5k over three calls.

Cluster growth was 5.14 against `CLUSTER_FACTOR` 3.25 over 3 spans. Effort high fitted: the work was a design across `verify`, the build job cache and the ratchet, and nothing was redone.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `$f`/`$n` variables and heredoc edit scripts that set their variables in the same command
OPT-051: helped, diagnose-background fired twice (near call 3 the baseline `verify`, near call 32 a `round-trip --variants --check`, each moved to the background and still running on CPU); the owner went on with its work and did not kill, rerun or poll either one; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-065: no effect, lookup-chain fired once (after call 15); later lookups were mostly batched (16-17 and 27-28 in parallel, call 36 chained three), but two two-turn chains remained (calls 37-38, a slice continued in the next turn, 37k; calls 47-48, 31k)
OPT-071: no effect, the one-lookup chains after the fire were two turns each (37k and 31k), with none of three or more turns; under the 50k trigger
OPT-092: not exercised, the one `verify -- --changed` (call 45) ran on a dirty tree before the commit in call 46
OPT-105: no effect, the mean ratio was 5.14 over 3 spans in 1 phase, above 3.25 (C1 5.4, C2 0.7, C4 9.3 on 2k); the owner did not hand off or split a cluster early, and its context ended at 146k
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
