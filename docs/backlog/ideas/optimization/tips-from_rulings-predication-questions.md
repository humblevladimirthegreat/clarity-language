# Tips from the run of rulings-predication-questions

**Status:** IDEA, 2026-12-16. Retro of `rulings-predication-questions.md` (epic `grammar-rulings.md`), run by `npm run run-queue` in four phases: $30.08, 5.6M weighted tokens, 66 min.

## Problem

1. **One sentence set probed by three tools in three turns.** The owners asked about the same sentences with `rejection-of`, then `parse.mjs --check-lexicon --constructions`, then `reading.mjs`, one tool per turn at 75-130k context. This happened in P1 at calls 28-30 (57k, a flagged chain), in P3 at calls 19, 20 and 23 (56k), and in P2 at calls 15 and 23 (30k). That is about 143k in total. One call for each set would have cost about 50k, so about 90k was avoidable. `conducting.md#probe-in-batches` says to write one probe file, but `reading.mjs` prints no rejection key and no construction ids. An owner that needs all three still needs three tools.
2. **Probe tools learned from `--help`, again in each phase.** In P2, call 13 ran `find.mjs --help` (11k), and calls 19 to 21 ran `reading.mjs --help`, `probe --help` and `log --help`, one per turn (about 51k). P3's call 22 was `reading.mjs --help` (33k), and P1's call 55 was `round-trip --help`, inside a flagged chain (about 15k). That is about 110k in total. Each later phase looked up the same usage again. Knowing the probe-file case format and the `probe` and `log` subcommands in advance would have saved all but about 20k.

The lookup chains in general (flagged chains: 168k in P1, 40k in P2, 62k in P3, 30k in P4) came after each owner's `lookup-chain` fire. They are judged under OPT-071 below rather than as a new finding. No time finding: no phase waited on the heavy lock (0.0 min over 9 runs), every phase's critical path was its owner alone except P4's 4-min style tail, and the run's one long gap (3.9 min, P4) had the style-editor running. File closure cost 7 calls and 5k. Effort `high` fitted: no phase was redone and no decision was overturned.

## Sketch

1. Add a `--rejection` flag to `scripts/reading.mjs`, for `reading` and `probe` alike. Above each sentence's reading, it prints the rejection key, or `parses` with the construction ids that `parse.mjs --constructions` gives. Output without the flag stays unchanged. Then add a clause to the *One probe file* bullet of `docs/meta/procedures/conducting.md#probe-in-batches` naming the flag, so one call answers what the three tools answered. Confidence medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /rejection-of/`
2. In the same bullet of `docs/meta/procedures/conducting.md#probe-in-batches`, give the probe-file case format in one line (the `---` header, the context lines, the `?` line) and name `reading.mjs log` for a trace. Then the owner runs `--help` only for a flag the line does not name. Confidence medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /(reading|find)\.mjs( probe| log)? --help/`

## Open questions

1. **A flag, or a probe-file option?** Sketch 1 could instead be a `# rejection` line in a probe file. **Recommendation:** the flag. It covers both `reading` on the command line and `probe` files, and its test is one fixture (medium confidence).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched 29 owner calls only on shell variables
OPT-025: not exercised, the style-editor's 3 `verify-last.log` calls looked for a stale render stamp, not a `no verdict` sentence
OPT-046: not exercised, the full verify's failure (`reserved.identityPlural`, round-trip ratchet) was a real new error, with no unbaselined jobs
OPT-051: helped, `diagnose-background` fired 4 times (each owner's baseline verify moved to the background), and no owner ran `ps` or polled after it; there was no `deny-stdin-read` fire and no heredoc timeout
OPT-064: no effect, mean ratio 3.49 over 4 spans in 4 phases (C1 2.9, C2 3.7, C3 2.6, C4 4.8) against `CLUSTER_FACTOR` 2.5, no span under half or over twice the mean; P2's cluster was planned at about 45k and grew 176k, and P1, P2 and P3 each reached the threshold after their one cluster
OPT-065: no effect, `lookup-chain` fired once per owner (4 fires, each early in the phase), and flagged chains after it still cost 168k (P1, 3 chains), 40k (P2), 62k (P3) and 30k (P4)
OPT-071: promote, P1's chains after its 19:46 fire cost 168k (calls 21-23 66k, 28-30 57k, 55-57 45k), and P3's chain at calls 33-35 after its fire cost 62k, each over the 50k trigger
OPT-092: not exercised, each of the 9 matched `verify -- --changed` calls ran on uncommitted edits, before its commit
OPT-094: not exercised, both `guard-long-read` fires were on phase owners, and no subagent was refused a saved output
OPT-098: not exercised, no leaf rewrote tests; the probe matched P2's report line on its own threshold
OPT-100: helped, after P2's fire the owner took an outline and then 19- and 24-line ranges of `topic.md` (calls 29-31); after P3's fire its reads of `docs/` were ranged but still 106 to 250 lines (calls 14, 24, 25)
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
OPT-085: not exercised, probe matched nothing
OPT-086: not exercised, probe matched nothing
OPT-087: not exercised, probe matched nothing
OPT-088: not exercised, probe matched nothing
OPT-089: not exercised, probe matched nothing
OPT-090: not exercised, probe matched nothing
OPT-093: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
