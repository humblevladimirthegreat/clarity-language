# Tips from the run of design-search-dossier

**Status:** IDEA, 2026-12-20.

The run took one phase in one owner session (`a7c79fa8`, two `worker` leaves run at once): $8.94, 3.1M weighted tokens and 33 min of critical path (owner 25 min plus the slower leaf's 8 min). The heavy lock cost no wait. The 9.3 min gap after call 43 was the two foreground leaves running; the owner ran as a driver subagent, so it could not do its own work while it waited. The 2.8 min gap after call 96 was the phase's full `verify`.

No new cause reaches 50k weighted tokens or 5 critical-path minutes. Only one cost reaches the bar, and the ledger already covers it: the owner's one-lookup chains after the `lookup-chain` fire. Calls 27-30 cost 62k and calls 89-91 cost 82k, 144k in all, which meets OPT-071's trigger (promoted below). Smaller costs:

- The leaves' briefs cited the `#dossier` anchor before C2 wrote it. Both scoped checks failed on it, and both leaves reported it without a rerun, for a few k.
- The two smoke-test audits took about 8 s each.
- *Shared reads* came to 48k carry over 7 files, 21k of it on files the owner read first.

Cluster growth was 2.14 against `CLUSTER_FACTOR` 3.25 over 1 span. Effort `high` fitted: the design was settled in the epic, the owner chose how to build it (new modules with their tests), and nothing was redone. The story was sized 2 and ran in 1 phase, which is not far from its size.

## Ledger watch

OPT-011: not exercised, the probe matched only `$u` loops and python heredocs; no Bash call ran to its timeout, and the owner exited at its report
OPT-051: not exercised, heredocs in both leaves and the owner but no `deny-stdin-read` or `diagnose-background` fire, and no call ran to its timeout
OPT-065: no effect, one `lookup-chain` fire on the owner (chain at calls 24-26, 48k), and one-lookup chains after it still cost 144k (calls 27-30 62k, calls 89-91 82k)
OPT-071: promote, the owner's one-lookup chains after its `lookup-chain` fire cost 62k (calls 27-30) and 82k (calls 89-91), each over the 50k trigger
OPT-085: not exercised, two leaves started in one message under the cap, no third leaf, and the memory guard stopped nothing
OPT-088: helped, both leaves ended with `verify -- --changed` (C1D call 54, C1L call 29), which caught the early `#dossier` cite, and the owner's full verify (call 96) found nothing in leaf files
OPT-101: no effect, the owner ran `git log --all` on an earlier handoff in `docs/plans/active/` once (call 30, 33k) before writing its preflight handoff; `handoff-check` passed it (calls 32, 35)
OPT-118: not exercised, test files edited by the owner and both leaves, but no fixture named a real epic or story, no scoped verify failed the cite-backlog lint, and no `sed -i` rename ran
OPT-122: helped, the owner's single `lookup-chain` fire came on the chain at calls 24-26, after its opening (calls 2-4, the procedure and its saved output), not at call 3
OPT-123: no effect, the owner made 16 one-search lookup turns past 150k context (about 440k weighted), but at most 3 in a row, each one feeding the edit right after it; a reader hunt to delegate did not come up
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
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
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
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
