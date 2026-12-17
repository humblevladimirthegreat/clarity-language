# Tips from the run of forms-inventories

**Status:** IDEA, 2026-12-17.

The run took three phases, $11.28, 3.7M weighted tokens and 47 min of phase time. No phase waited on the heavy lock. Two causes reach 50k weighted tokens, and one costs more than 5 critical-path minutes. File closure cost 14 calls and 10k. Shared reads came to 13 calls and 63k carry, 40k of it on files the owner read first. Cluster growth averaged 9.40 over 6 spans in 2 phases, against `CLUSTER_FACTOR` 3.25. Effort `high` fitted.

## Problem

1. **P1 mapped by grepping the repo one lookup a turn, deep in its own context.** P1 (`a9c59244`) was a preflight only: it started no cluster and handed off at 159k context. Calls 18 to 29 and 31 to 37 were 19 one-off greps and slices, run while its context grew from 81k to 138k. They looked for who reads a `job`, the cheat-sheet and flashcard readers, the `grammar-sets` importers, the `.generated` files and `MEMBER_JOBS`. Together they cost about 480k weighted. Call 32 alone cost 104k: it rewrote the cache after a 2.7-minute idle gap. The `lookup-chain` nudge fired at call 23, but the chains went on afterwards (calls 31 to 33, 160k; 41 to 44, 57k). One `Explore` launch at `effort: low`, given the consumer questions, would have cost about 100k and returned a 3k summary. **Avoidable: about 350k weighted.** The forms-drill retro found the same shape in its P1 (about 150k). `AGENTS.md` (*Delegated searches*) and `phase-owner.md` already say a read-only search goes to `Explore`. The preflight paragraph of `conducting.md` says nothing about it, and that paragraph is where the owner looks while it maps.
2. **A leaf found grammar anchors for its table comments with nine greps in a row.** In P3, leaf C3b (`a33ca53f`) used calls 38 to 46 to find the `{#id}` or `<a id>` of each page its new form tables cite: `joins`, `plurality`, `word-endings`, `stance-bars` and the series sections. Each call cost about 11k at 88k to 92k context, about 100k weighted in all (the flagged chains of 55k and 22k, plus the calls around them). `npm run outline` lists headings but not their ids, so no tool answers *what is this section's anchor*. One outline call with ids over the six pages would have cost about 15k. **Avoidable: about 85k weighted.**

### Time

3. **P2 planned P3's two leaves to run one after the other.** P2's handoff split C3 (about 136k by `outline --cluster`) into C3a and C3b, *one after the other*, for two reasons: C3b's time sets name C3a's `parser.HOOK_EXTRA_NOUN` members, and both add imports to `src/forms/tables.ts`. In P3 (`afa93078`), the owner started C3a (call 11), waited 7.9 min for it, merged it, and only then started C3b (call 20), which took 7.5 min more. The shared import list is mechanical. The one real dependency, `TIME_JOINS` naming the `HOOK_EXTRA_NOUN` members, was fixed by the owner after C3b anyway (commit `6212c74cf`). If both leaves had started in one message, with the owner adding the imports and that cross-reference after merging them, P3 would have been about 8 min shorter. **Avoidable: about 8 critical-path minutes.** `conducting.md#leaves-and-specialists` says a cluster that shares a file is never split between two agents. The owner honoured that by running the leaves in sequence, which cost their sum.

## Sketch

1. In `docs/meta/procedures/conducting.md`, *Preflight* paragraph of *Owning a phase*, add one sentence: "A question the map needs answered across `src/` and `scripts/` (who reads a field, what imports a script, which files are generated) goes to one `Explore` launch at `effort: low` with every such question in it, not to a grep a turn in your own context. Each turn re-reads the whole context, and a preflight that greps its way past 100k can spend the phase." The *Delegated searches* rule exists but is general. This puts it at the step where the owner is mapping. The re-armed lookup-chain nudge (OPT-071, promoted below) covers the chain part. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /grep -r/`
2. In `scripts/outline.ts`, add a flag `--ids`: on a Markdown file, print each heading's anchor (`{#id}` or the `<a id>` under it) beside the heading line. Its `--help` names it as the way to find a section's id to cite. No output that other code reads changes. Confidence: medium.
   **Tier:** unattended
   **Probe:** `worker: bash /grep[^|]*\{#/` or `phase-owner: bash /grep[^|]*\{#/`
3. In `.claude/agents/phase-owner.md`, *Hand off leaves*, name the failure: "Two leaves run one after the other cost their sum on the critical path. When they share only an import or registration list, or one names the other's members, start both in one message, and do the shared list and the cross-reference yourself after merging." This touches the rule that a shared file is never split between agents, so make it only if the shape comes back. Confidence: low.
   **Tier:** deferred: a later retro finds a phase owner running two leaves of one cluster one after the other over a shared import or registration list, for 5 or more critical-path minutes
   **Probe:** `agent worker`

## Open questions

1. **Explore for the preflight, or a shared survey tool?** The consumer questions differed across the two P1s (respeller design there, readers of `job` here). **Recommendation:** use the `Explore` sentence, since no single script would answer both (medium confidence).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in the 3 owners; the 9 matches are heredoc and loop commands whose `$`-names are set in the same command
OPT-051: helped, diagnose-background fired once per owner (P1 and P2 call 8, P3 call 13), each on the start baseline still running; no owner killed, polled or reran it, 0 deny-stdin-read fires, and none of the 39 heredoc calls (owners and leaves C3a, C3b) ran to a timeout
OPT-059: helped, P2's scoped verify (call 34) failed 2 `lint meta docs` lines; the owner rechecked its fix with the printed `lint:meta-docs` line on the 3 files (call 37) before its next `verify --changed`
OPT-065: no effect, lookup-chain fired once per owner (P1 call 23, P2 call 19, P3 call 17); P2 and P3 made no one-lookup chains after it, but P1 went on with chains of 160k (calls 31-33) and 57k (calls 41-44)
OPT-071: promote, P1's one-lookup chains of 3 or more turns after its lookup-chain fire at call 23 cost 217k weighted (calls 31-33 160k, 41-44 57k), over the 50k trigger
OPT-085: not exercised, the 2 workers (C3a, C3b) ran one after the other, never over the leaf cap
OPT-092: not exercised, all `verify --changed` calls (P2 calls 34, 38, 43) ran with uncommitted changes, and P3 ran the full verify
OPT-094: harm, P3's owner was refused a whole read (call 3) of the saved output of its own `conducting own-phase` and handoff print, which it needed whole; it reread with `limit: 226` (call 4, 10k), one extra turn of about 5k
OPT-105: no effect, mean ratio 9.40 over 6 spans in 2 phases; the high ones are spans where the owner only merged leaves (C3a 9.2, C3b 13.6, C4+C5 21.6), while the owner's own clusters were C1 6.0 and C2 2.1; no owner passed the threshold inside a cluster, and the one split (C3 at about 136k) was needed, since each leaf peaked near 95k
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
