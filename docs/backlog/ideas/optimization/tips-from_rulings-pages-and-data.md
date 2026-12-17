# Tips from the run of rulings-pages-and-data

**Status:** IDEA, 2026-12-17.

The queue ran six phases, each with one owner at effort high, plus three rebase mergers and one phase 3 fix session: $48.92 and 9.2M weighted tokens. Each phase took 16 to 21 minutes. Every phase's critical path was its owner alone, except P6, where a 3-minute style-editor ran beside it. No phase waited on the heavy lock for more than 0.4 min. The 184-minute gap before P3 falls between sessions (queue holds after the gate failure), not inside any transcript. No time cause reaches 5 critical-path minutes. Measured with `token-report --story` (the run's pack failed: `token-report` stops with `EISDIR` in `scripts/lib/token-report-clusters.ts`, now a follow-up) from a scratch copy that skips the directory read.

## Problem

1. **A variant-ratchet rise that came in through a rebase, traced by the owner by hand** (about 120k weighted tokens). The rebase merger before P5 (`a8add802`) took main's engine commits. It ran no round-trip, because `conducting#rebasing-onto-main` asks for none, so nobody saw the variant ratchet rise on the rebased tree (`edge:force` 53 to 70). P5's owner (`a80a9fa0`) saw the rise after C8, then spent calls 45 to 50 proving it was not C8's: it read the check log twice, grepped `verify` and the ratchet's history, set C8's diff aside with `git apply -R`, reran `round-trip -- --variants --check` and compared merge-bases. Those calls cost about 122k at a context of 132k to 141k. The merger before P6 (`a728b58f`) then ran `round-trip -- --lower` and `--variants --lower` on its own initiative (calls 24 to 29), so the two mergers did different things. If the merger had reported the rise, P5's owner would have needed one line, about 15k.

## Sketch

1. In `docs/meta/procedures/conducting.md#rebasing-onto-main`, add a step after a rebase that brought commits touching `src/realize/`, `src/interpret/` or `src/parse/` from main: run `npm run -s round-trip -- --lower` and `npm run -s round-trip -- --variants --check`. Commit a lowered ratchet as main's side. Name each rise in the merger's hand-back line ("inherited from main") so the next owner reads it as baseline. Confidence medium.
   **Tier:** needs-user: it adds a step, with a slow check, to the run merger's work.
   **Probe:** `phase-owner: bash /git apply -R[\s\S]*round-trip/` or `phase-owner: bash /git stash[\s\S]*round-trip/`

## Open questions

1. Where should the inherited rise be checked? **(a)** By the merger, as sketched. **(b)** By `verify -- --baseline`, which would record the variant ratchet's counts so a rise reads as old; the variant run is too slow for every phase start. **(c)** By an owner step after a rebase. **Recommendation (medium):** (a). Only a rebase brings in main's engine changes, and the P6 merger already did it unasked in 6 calls (about 60k at its small context).
