# Tips from the simplify-hooks-relations-landmarks run

**Status:** IDEA, 2026-12-11. Written by the retro of `simplify-hooks-relations-landmarks.md`, which `npm run run-queue` ran in four phases (20:52 to 23:09 UTC, $23.72, 8.9M weighted tokens): P1 1.19M, P2 1.79M, P3 3.87M, P4 1.93M with one `style-editor`, and a run-merger before P4. The pack's *Ledger triage* matched no session, so the watch lines below judge the entries whose probes the transcripts and the run worktree's `tmp/state/hook-fires.jsonl` do match (see `follow-ups.md`).
**Related:** [phase-owner.md](../../../../.claude/agents/phase-owner.md), [conducting.md, bulk edits](../../../meta/procedures/conducting.md), [cluster-size.ts](../../../../scripts/lib/cluster-size.ts)

## Problem

Token findings:

1. **A hand-written respell regex ran over string literals without a dry run first.** In P3, `tmp/scratch/c3-respell.mjs` (calls 88 and 89) also changed English text ("or both", "in backticks"). The owner reverted it with `git checkout` (call 90), fixed the regex twice (calls 93 and 94) and ran it again (call 92), then re-checked the diff (call 95). Calls 89 to 95 cost 209k, plus 47k of carry from call 89's output. A dry run that printed the changed lines, and one read of a sample of them, would have cost about 60k. **About 190k weighted avoidable.**

## Sketch

1. **Dry-run a pattern rewrite before it writes.** In `docs/meta/procedures/conducting.md`, add one clause after the bulk-edit paragraph's *Have the script assert that each anchor matches exactly once*: *a rewrite by pattern rather than anchor (a respell across string literals) gets a `--dry` mode that prints each changed line, and you read a sample before writing.* The same section already sends words found by parse through `find.mjs --map/--replace --write --tests`. Confidence **medium** for the clause, **low** on how often it recurs (one occurrence).
   **Tier:** deferred: a later retro finds another scripted rewrite that was reverted or rerun because it changed text it should not have
   **Probe:** `phase-owner: report /revert\w* .{0,40}(script|respell)|respell script|ran it again stricter/i`

## Open questions

- **`CLUSTER_FACTOR`** (`scripts/lib/cluster-size.ts`, 2.5). OPT-064's runs now hold 9 phases. Their span-weighted mean ratio is about 5.1, or about 4.0 without this run's C4, whose 24.0 comes from a span that read 0k. Options: raise the factor to 3.75, the most an unattended threshold move allows; or hold it now that OPT-074 (this file's former sketch 1, sizing a respelling cluster by grep) has landed, since this run's spread (C1 2.0, C3 6.4, C5 1.2) is too wide for any one factor and C3's overrun is OPT-074's cause. **Recommendation:** hold, and judge it again once two runs have sized respelling clusters by grep (**low** confidence).
