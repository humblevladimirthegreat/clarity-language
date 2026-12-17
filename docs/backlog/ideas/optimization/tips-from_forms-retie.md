# Tips from the run of forms-retie

**Status:** IDEA, 2026-12-17.

The run used one phase in three sessions: $11.45, 3.8M weighted tokens and 51 min of session time. The first session built C1 and C2 by two leaves at once and parked on the fragment marks. The second built C3 and the trial and parked on the trial (D6). The third closed the Definition of Done. The 58 and 49 min between sessions were waits for the user. No cause reaches 50k weighted tokens or 5 critical-path minutes. The largest avoidable costs:

- The second session read `scripts/retie-docs.ts` whole (call 13, 8k, carry 52k), although the parked handoff named `:76-150` and the other ranges it needed. A slice would have cost about 20k.
- The C2 leaf's flagged lookup chains (calls 21-26, 69k; 38-40, 31k). Most of those turns already held 2 to 4 lookups, and the later ones depended on the log the earlier ones read, so about 30k could have been saved by batching (the `worker-lookup-chains` cause, under its threshold here).
- Leaves read files again that the owner had read first: 127k carry over 8 files, mostly files the leaves edited.

Cluster growth was 7.44 against `CLUSTER_FACTOR` 3.25 over 4 spans in 1 phase. Effort high fitted: both parks were the user's decisions, not reasoning errors.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in any owner session; the probe matched `$h`/`$c`/`$T` variables set in the same command and heredoc edit scripts
OPT-051: helped, diagnose-background fired once in each of the three P1 sessions, each time when its start baseline `verify` moved to the background (a49dc83b near call 3, a808ad21 call 5, a9f9ecb1 call 6); each owner went on with its work and then waited with `verify --wait` (a9f9ecb1 call 8) rather than killing, rerunning or polling it; 0 deny-stdin-read fires; none of the 25+ heredoc calls ran to a timeout
OPT-059: helped, a808ad21's scoped verify (call 43) failed a `lint meta docs` key (a code cite to `retie.md#closed-forms`). The owner rechecked the fix with the printed `npm run lint:meta-docs -- docs/meta/procedures/retie.md scripts/retie-docs.ts` (call 44), not with another verify round
OPT-065: helped, lookup-chain fired once in each P1 session (17:47, 19:07, 20:22). a808ad21 made no flagged chain in its roughly 60 calls after the fire. a49dc83b's one later chain (calls 24-26, 28k) was dependent: it found a deleted handoff, then showed it. a9f9ecb1's fire came near its end
OPT-071: no effect, the only owner one-lookup chain after a fire cost 28k (a49dc83b calls 24-26), under the 50k trigger
OPT-085: not exercised, the owner started two leaves at once (a49dc83b calls 32-33, after `unit-cap` at call 31), within the cap; no nudge fired and memory did not run short
OPT-092: not exercised, every `verify --changed` ran with uncommitted changes (C1 calls 46 and 50, C2 call 58, a808ad21 calls 39 and 43); none ran on a clean tree
OPT-101: no effect, the first session still looked for an earlier handoff to copy before it wrote its preflight handoff (calls 24-26: `ls docs/plans/active/`, `git log --diff-filter=D`, `git show c6b49fb0d^:…variant-ratchet-gate.md`; 28k flagged). That preflight did not park, and the `#consolidate` sentence names only *a preflight that parks*. `handoff-check` passed each draft (calls 28, 39-40; a808ad21 call 63) and failed no id range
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-105: not exercised, probe matched nothing
