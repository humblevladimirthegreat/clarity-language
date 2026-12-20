# Tips from hygiene-test-cost-runner-spawns

**Status:** IDEA, 2026-12-20. A retro with no findings: one phase, 747k weighted, 14 min. No cause reached 50k weighted or 5 critical-path minutes. The closest were the full `verify` at call 46, run before the `verify --since main` the Definition of Done asks for (about 2.5 min, 16k), the two stack-logging runs at calls 13 and 16 that could have been one, and the lookup turns at calls 32 to 39 (about 118k in all, most of it needed and each turn chaining several searches).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the probe's matches (the call 13 heredoc, `$d` at call 34) set their variables; no `kill` or `tail -f`
OPT-051: not exercised, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the one heredoc (P1 call 13) finished in seconds
OPT-065: helped, `lookup-chain` fired once at P1 call 10, after the opening; the next lookups (calls 11 and 12) went in one turn, and later lookups mostly chained 2 or 3 searches per command (calls 17 to 20, 32, 34 to 37)
OPT-071: no effect, trigger not met: after the call 10 fire, the one-lookup turns (calls 33, 38, 39) cost about 43k and formed no chain of three, below the 50k trigger
OPT-083: not exercised, the memory guard stopped no job; the probe matched only a grep for `MEM_GUARD_LOG` (call 37)
OPT-120: not exercised, the one `npm test --` run of a runner file covered a single file (call 31); the ten-file runs went through `test-processes` (calls 30, 41), and no test run sat until its Bash timeout
OPT-122: helped, the one `lookup-chain` fire came at P1 call 10, on the chain after the opening (calls 1 to 5), not at call 3
OPT-123: not exercised, the P1 owner's context peaked at 119k, below 150k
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
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
