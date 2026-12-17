# Tips from the run of rulings-pages-and-data

**Status:** IDEA, 2026-12-17.

The queue ran six phases, each with one owner at effort high, plus three rebase mergers and one phase 3 fix session: $48.92 and 9.2M weighted tokens. Each phase took 16 to 21 minutes. Every phase's critical path was its owner alone, except P6, where a 3-minute style-editor ran beside it. No phase waited on the heavy lock for more than 0.4 min. The 184-minute gap before P3 falls between sessions (queue holds after the gate failure), not inside any transcript. No time cause reaches 5 critical-path minutes. Measured with `token-report --story` (the run's pack failed: `token-report` stops with `EISDIR` in `scripts/lib/token-report-clusters.ts`, now a follow-up) from a scratch copy that skips the directory read.

## Problem

1. **A variant-ratchet rise that came in through a rebase, traced by the owner by hand** (about 120k weighted tokens). The rebase merger before P5 (`a8add802`) took main's engine commits. It ran no round-trip, because `conducting#rebasing-onto-main` asks for none, so nobody saw the variant ratchet rise on the rebased tree (`edge:force` 53 to 70). P5's owner (`a80a9fa0`) saw the rise after C8, then spent calls 45 to 50 proving it was not C8's: it read the check log twice, grepped `verify` and the ratchet's history, set C8's diff aside with `git apply -R`, reran `round-trip -- --variants --check` and compared merge-bases. Those calls cost about 122k at a context of 132k to 141k. The merger before P6 (`a728b58f`) then ran `round-trip -- --lower` and `--variants --lower` on its own initiative (calls 24 to 29), so the two mergers did different things. If the merger had reported the rise, P5's owner would have needed one line, about 15k.
2. **`CLUSTER_FACTOR` (2.5) is below the growth clusters actually show** (about 60k weighted tokens of context carried past the threshold). In this run the mean ratio was 3.54 over 9 spans in 6 phases. C6 read files of about 48k (`outline --cluster` put it at about 36k before it began) and grew P4's context by 210k (ratio 4.4). P4 ended at 250k, with calls 46 to 67 all above about 208k. P1 passed the threshold too (5 `context-threshold` fires). OPT-064's runs from 2026-12-15 onward for the rulings stories (`rulings-clause`, `rulings-speech-dependents`, `rulings-numbers`, `rulings-comparatives-relations`, `rulings-stand-ins`, `rulings-predication-questions`, `rulings-numbers-special-values`, this one) cover 36 spans. Their span-weighted mean ratio is about 3.26, 30% over the factor. OPT-064's watch says to propose that mean once the gap passes 20%. With 3.25, C6 would have been sized at about 156k instead of 120k, and the owner would have known before starting it that P4 could hold C6 alone.

## Sketch

1. In `docs/meta/procedures/conducting.md#rebasing-onto-main`, add a step after a rebase that brought commits touching `src/realize/`, `src/interpret/` or `src/parse/` from main: run `npm run -s round-trip -- --lower` and `npm run -s round-trip -- --variants --check`. Commit a lowered ratchet as main's side. Name each rise in the merger's hand-back line ("inherited from main") so the next owner reads it as baseline. Confidence medium.
   **Tier:** needs-user: it adds a step, with a slow check, to the run merger's work.
   **Probe:** `phase-owner: bash /git apply -R[\s\S]*round-trip/` or `phase-owner: bash /git stash[\s\S]*round-trip/`
2. In `scripts/lib/cluster-size.ts`, move `CLUSTER_FACTOR` from 2.5 to 3.25 (30%, within the 50% envelope) and update its doc comment's evidence. `cluster-size.test.ts` reads the constant and needs no change. Confidence medium: the rulings runs cluster at 3.1 to 3.8, but a few other kinds of story run far higher, on spans that read their files before the span began.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /outline -- --cluster/`

## Open questions

1. Where should the inherited rise be checked? **(a)** By the merger, as sketched. **(b)** By `verify -- --baseline`, which would record the variant ratchet's counts so a rise reads as old; the variant run is too slow for every phase start. **(c)** By an owner step after a rebase. **Recommendation (medium):** (a). Only a rebase brings in main's engine changes, and the P6 merger already did it unasked in 6 calls (about 60k at its small context).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout in the 7 owner sessions; the probe matched `$f` and heredoc scripts that set their variables in the same command, and each background run (baselines, P3's `engine-diff`) ended before its owner's report
OPT-051: helped, diagnose-background fired 8 times across the 6 owners, each on a run they moved to the background on purpose (`verify --baseline`, one `engine-diff --diff`), shown running and using CPU; each owner went on without killing, polling or rerunning it; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-060: not exercised, no follow-ups refill ran; owners read `follow-ups.md` only to append an item (P4 call 63)
OPT-065: helped, lookup-chain fired once in each of the 7 owner sessions (P1 after about 33 calls, P2 about 45, P3 19, P3 fix 11, P4 33, P5 27, P6 27); no one-lookup chain was flagged after any fire; P2's two chains (calls 37-39 and 43-45, 107k) came before its fire
OPT-071: not exercised, one-lookup chains after the 7 lookup-chain fires cost 0k, below the 50k trigger
OPT-092: not exercised, no `verify -- --changed` run in the 7 owner sessions met a clean tree (no "nothing uncommitted" line)
OPT-094: not exercised, the one guard-long-read fire was the owner's long-doc nudge (P6 call 20, `notional.md`), not a refused read of a saved output
OPT-102: helped, 5 of 6 owners probed with `reading.mjs log` and ran no `--help` for it; P1 ran `find.mjs --help` once, grepped for a `find` flag, before its 2 probes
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
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
