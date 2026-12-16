# Tips from hygiene-dedupe-engine

**Status:** IDEA, 2026-12-15. Retro of the run of `hygiene-dedupe-engine.md` (one phase, two launches around user decision 1; 0.66M weighted tokens, 16 min). No cause reached 50k weighted tokens or 5 critical-path minutes: the costliest avoidable step, phase 1's five log greps after a full verify whose summary named a passing test (calls 25-29 of c4f41292, ~48k), went to `follow-ups.md`.

## Ledger watch

OPT-011: not exercised, the probe matched a heredoc's `${…}`; no Bash call ran to a timeout and both owners exited at their report
OPT-051: helped, diagnose-background fired twice (once per launch, on the backgrounded baseline); both owners kept working beside it, the second waited with `verify --wait`, and no heredoc call ran to its timeout (9 heredoc calls, 0 deny-stdin-read fires)
OPT-064: no effect, Cluster growth mean ratio 13.19 over 3 spans in 1 phase (3.5, 19.9, 16.2 against CLUSTER_FACTOR 2.5); the C3 spans read only ~1k of file tokens through sed slices and scripted edits, so their ratios overstate growth
OPT-065: no effect, lookup-chain fired in c4f41292 after call 22, then calls 25-31 still came one lookup a turn (7 turns, ~67k weighted); in 28ad15d3 it fired at call 13 with no lookup after it
OPT-071: promote, after its lookup-chain fire c4f41292 ran a one-lookup chain of 7 turns, calls 25-31, ~67k weighted (most of it dependent greps of verify's log)
OPT-077: not exercised, the matched `sed -i` edited `src/parse/morph-gloss-tables.ts` and only named a docs/grammar path; no docs/grammar file was edited
OPT-092: helped, 28ad15d3 call 13 ran `verify --changed` on a clean tree after a passing full verify; it read the FAIL as nothing to check and landed, with no rerun (1 call, ~7k)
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
