# Tips from the run of rulings-hooks-and-joins

**Status:** IDEA, 2026-12-17

**Related:** `.claude/agents/phase-owner.md`, `docs/meta/procedures/conducting.md#audited-runs`, `scripts/hooks/context-threshold.mjs`

The run: 11 phases, 17.7M weighted tokens, $92.09. Each phase owner's critical path was its own minutes (13 to 27 min), plus P8's 7-minute worker. No phase lost 5 or more critical-path minutes to an avoidable cause. The P2 fix session (219k, 4 min) came from another story's decision written without its bold title, and `78db345d3` on `main` already fixes that.

## Problem

Token findings, most costly first:

1. **The audited-epic rules loaded by owners who settled no ruling.** `phase-owner.md` *Stages* tells an owner of an audited epic's story to load `settle-decision audited-epic --no-core` at the start. Every owner did, and the print (about 5k to 6k tokens) was carried to the end of each phase. P8 (a80d18de call 9), P9 (a5ecf8f9 call 7) and P11 (a456bf10 call 7) took clusters that only carried out rulings already settled: C7a, C7b and C7c from the P7 handoff's D14, C7t, and the style tail C8b. None of them added a line to `agent-rulings.tsv`. Their carry was 34k, 36k and 37k, about **105k weighted tokens** in total, and it should have been 0. P11's report names this under *Inefficient*. P7 is not counted: it designed D14.
2. **Worker lookup chains** (open opportunity `worker-lookup-chains`). Subagents still make one small, independent lookup per turn. The `lookup-chain` nudge fires only in main sessions. C7c (ad6f8f82) did so at calls 8-11, 36-38 and 39-45 (61k), and the style editor (a28efacf) at calls 22-24 and 34-36 (47k). That is **108k** in all; batched, it would have cost about 35k.

## Sketch

1. In `.claude/agents/phase-owner.md` *Stages*, the audited-epic clause becomes: *when the story's epic says **Decisions:** audited, `settle-decision audited-epic --no-core` at the start if the clusters you take hold a ruling not yet settled; if they only carry out rulings the handoff's **Decisions settled** lists, load it at your first new decision.* This tightens a line already there. Confidence: medium. An owner that skips the rules may miss a ruling that turns up mid-cluster, but the *open decision comes up* trigger still covers that.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /settle-decision audited-epic/`
2. Wait on the user's call on the regressed OPT-065, as the opportunity says.
   **Tier:** opportunity: worker-lookup-chains, about 70k weighted tokens per run

## Open questions

- Should the `audited-epic` section print on its own, without the `settle-decision` section it is loaded with, so that a phase owner whose clusters do hold a ruling pays about 2k rather than about 6k? **Recommendation:** no for now; the ruling rules lean on the classes in `settle-decision`. Low confidence.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in any phase owner and no owner had a leftover background task; the probe matched only on `${` in scratch scripts
OPT-025: not exercised, the workers' searches of `verify-last.log` (C7b1 2 calls, C7b2 1, C7c 3) looked for grammar-rows stale-quote findings, not for a `no verdict` sentence
OPT-046: not exercised, no unbaselined note; the workers' `verify-last.log` searches were for grammar-rows findings their own page edits caused
OPT-051: helped, `diagnose-background` fired 11 times, once per owner, when the start baseline `verify --baseline` was moved to the background; no owner ran `ps` or polled afterwards, no heredoc call timed out, and `deny-stdin-read` never fired
OPT-065: no effect, 12 `lookup-chain` fires (one per owner); one-lookup chains after the fires still cost 40k (P1 abc66772 calls 62-64), 86k (P7 a08be684 calls 38-41) and 28k (P11 a456bf10 calls 29-31)
OPT-071: promote, P7 a08be684's chain at calls 38-41 cost 86k after its `lookup-chain` fire on its first chain (calls 27-30)
OPT-085: no effect, the P8 owner a80d18de started workers C7b1, C7b2 and C7c in one message (calls 21-23), and each ran `verify --changed`; no `nudge-leaf-cap` fire, no memory trouble, heavy-lock wait 0.2 min
OPT-092: not exercised, the 8 phase-owner `verify --changed` calls and the workers' calls all ran on a dirty tree before a commit
OPT-094: harm, the one `guard-long-read` deny (P2 a692df36 call 4) refused the owner's saved story-and-plan output, which it needed whole; it read the whole file with `limit 253` (10k) one turn later, at about 21k extra
OPT-102: no effect, 6 phase-owner calls still ran `find.mjs --help` or `reading.mjs --help` before their probes (P8 a80d18de call 9 among them); no probe file was malformed
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
