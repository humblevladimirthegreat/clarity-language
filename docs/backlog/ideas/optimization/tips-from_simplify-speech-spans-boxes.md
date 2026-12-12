# Tips from simplify-speech-spans-boxes

**Status:** IDEA, 2026-12-12. Retro of the one-phase run of `simplify-speech-spans-boxes.md` (1.04M weighted, $3.02, 17 min). No cause reached 50k weighted tokens or 5 critical-path minutes: the costliest were the stale read-by block that cost C1 a second scoped verify (calls 35–37, about 27k and 2.4 min) and the whole `cat` of the epic at call 4 (43k carry). So this file holds only the ledger watch.

## Ledger watch

OPT-026: not exercised, a queue run with no runner transcript
OPT-076: not exercised, one phase, so no `HANDOFF` gate ran
OPT-078: helped, the `grammar-markdown` warning reached the P1 owner, who ran `lint:ageben` and `lint:agent-summaries` before the scoped verify in all 3 edit batches (calls 30, 43, 51); 3 scoped verifies for 5 clusters, and the 1 rerun came from a stale read-by block, not from a lint hit
OPT-011: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
OPT-051: not exercised, probe matched nothing
OPT-055: not exercised, probe matched nothing
OPT-059: not exercised, probe matched nothing
OPT-060: not exercised, probe matched nothing
OPT-061: not exercised, probe matched nothing
OPT-062: not exercised, probe matched nothing
OPT-064: not exercised, probe matched nothing
OPT-065: not exercised, probe matched nothing
OPT-066: not exercised, probe matched nothing
OPT-068: not exercised, probe matched nothing
OPT-069: not exercised, probe matched nothing
OPT-070: not exercised, probe matched nothing
OPT-071: not exercised, probe matched nothing
OPT-072: not exercised, probe matched nothing
OPT-073: not exercised, probe matched nothing
OPT-074: not exercised, probe matched nothing
OPT-075: not exercised, probe matched nothing
OPT-077: not exercised, probe matched nothing
OPT-080: not exercised, probe matched nothing
