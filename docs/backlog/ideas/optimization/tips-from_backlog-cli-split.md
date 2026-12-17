# Tips from the run of backlog-cli-split

**Status:** IDEA, 2026-12-16.

The run used one phase in two sessions, $2.94, 1.0M weighted tokens and 11 min of owner time. The first session parked on a blocking decision (where `backlog`'s `defineCli` spec may live: widening `lint:cli-entries` and `repoSpecs` is a check change), and the 12 min between sessions was the wait for the user. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable costs were the resumed owner's overflowing first read (procedure, handoff and story in one command, then the saved output read back: calls 2-3, about 33k carry), a one-lookup chain in the first session (calls 19-21, 24k), and a procedure miss (`conducting#a-plan-that-lands` left out of `land-story`, fetched in call 27, about 14k). Cluster growth was 4.8 against `CLUSTER_FACTOR` 2.5 over one span. Effort medium fitted.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in either owner session; the probe matched `$f` loops and heredoc edit scripts that set their variables in the same command
OPT-051: helped, diagnose-background fired once per owner (P1 first session near call 3, resumed session call 5, the start baseline `verify` moved to the background); each owner went on with its work and did not kill, rerun or poll it; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-065: no effect, lookup-chain fired once per owner (first session after call 7, resumed session after call 24); the first session's later one-lookup chain (calls 19-21) still cost 24k, the resumed session's later lookups (calls 26-27) were dependent, 25k
OPT-071: no effect, one-lookup chains after the fire cost 24k (first session) and 25k (resumed), under the 50k trigger
OPT-092: not exercised, both `verify -- --changed` runs (first session call 24, resumed call 24) were on a dirty tree before the commit
