**Status:** IDEA, 2026-12-20. Retro of the run of `highlight-inspect.md`: one phase, 1.33M weighted, 15 min, $3.84. No finding reached 50k avoidable weighted tokens or 5 critical-path minutes. The 3.9 min gap is the closing full verify (232 s, no lock wait), which the landing needs. The saved `own-phase` print (call 4, 71k carry) is the owner's procedure. GlossViewer.vue and GlossOverlay.vue (calls 19 and 20, 78k carry) were read whole before being edited throughout C1. The cluster ratio was 1.8 against `CLUSTER_FACTOR` 3.25. The `conducting.md#decision-classes` miss (call 24, about 38k) is under the threshold, and earlier tips files already name it.

## Ledger watch

OPT-051: no effect, 0 `deny-stdin-read` and 0 `diagnose-background` fires; the owner's 2 heredoc calls (calls 74, 88) both returned at once and neither ran to a timeout
OPT-065: no effect, `lookup-chain` fired once for P1 (02:26:05, about call 10), and the owner's next turn batched six reads (calls 13 to 18); later it still made one-lookup chains of about 203k weighted (calls 24 to 26, 75k; 29 to 31, 77k; 57 to 59, 51k), most of them dependent greps and slices
OPT-071: promote, after P1's 02:26:05 fire its one-lookup chains of three turns cost about 203k (calls 24 to 26, 29 to 31, 57 to 59), over the 50k trigger; a second fire per agent is outside the *Unattended* envelope, so it stays for the user
OPT-122: helped, P1's fire came after its opening (launch read, `own-phase` procedure, saved-output read at calls 1 to 4), on the map's lookups at about call 10 rather than call 3; chains after it cost about 203k (see OPT-065)
OPT-123: not exercised, trigger not met: past 150k context (calls 75 to 89) P1 made 2 lookup turns (calls 75, 81), not 10
OPT-011: not exercised, probe matched nothing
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
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
