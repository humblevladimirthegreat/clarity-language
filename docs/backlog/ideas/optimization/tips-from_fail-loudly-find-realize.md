# Tips from the fail-loudly-find-realize run

**Status:** IDEA, 2026-12-12. Written by the retro after the interactive build of `fail-loudly-find-realize.md` (session `4346cda0`, 11:54 to 12:58 UTC, then a resumed `--land` to 13:20). It was one session with no phases: the session did C1 and C6 and ran four `worker` leaves (C2 realize, C3 round trip, C4 retie and pegs, C5 English helper).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [lint-fallbacks.ts](../../../../scripts/lint-fallbacks.ts), [english-helper-recall.ts](../../../../scripts/english-helper-recall.ts), [english-helper.md](../../../meta/procedures/english-helper.md#regression-net)

## Problem

The run cost 4.4M weighted tokens ($11.99 priced, $11.00 recorded) over 63 minutes. C5 cost 1.2M of that, and from 12:08 to 12:31 the session sat idle waiting for it. No retro pack was written: the measurement below comes from `token-report --story fail-loudly-find-realize --retro`, run on a copy of the hook fire log with its NUL bytes removed (see the follow-ups). Three causes passed the bar, all on tokens; the applier applied the second and third as OPT-079 and OPT-080, so only the first is left here:

1. **The recall baseline is stale on `main`, so a failing check meant a rerun on `main`** (about 70k weighted tokens and about 6 critical-path minutes). The session's `english-helper-recall -- --check` on the merged branch (call 58, about 12 minutes) failed on 5 metrics: prompt chars median up about 24% on every set, *checkpoint construction recall page* 48.1 to 46.1, and *checkpoint verify precision* 91.6 to 90.9. To tell drift from a regression, the session read the output and the C5 diff (call 65), then ran the same check on `main` (call 66) beside the full verify, outlined `recall-check-in-runs.md` (call 68), and compared the two runs (call 73). `main` failed the same 5 metrics. From 12:51 to 12:57 the `main` run was the only thing running. The baseline dates from 2026-12-03 (`56042a4bc`), and the check has been paused in runs since 2026-12-07, so nothing has refreshed it. With a current baseline this would have cost nothing.

Left out: C3's two whole-corpus variant probes and C2's extra verify ran while C5 was still working, so they cost no critical-path time. The duplicate test-cost follow-up (calls 70 to 72) cost about 45k avoidable, under the bar. The early single-lookup turns are judged under OPT-067 below.

## Sketch

1. **Stale recall baseline.** One sentence goes in `follow-ups.md`: review `main`'s drift (find the commit that raised prompt chars about 24%), then either fix it or rewrite `src/generated/english-helper-baseline.json` and `english-helper-baseline-items.json` with `npm run english-helper-recall -- --write-baseline` on `main`. When `recall-check-in-runs.md` lands, the phase-start check catches the next drift. Confidence **high** that a current baseline removes the rerun. **Tier:** needs-user: a check's baseline under `src/`, and whether the prompt-size rise is wanted is a judgment. **Probe:** `bash /english-helper-recall[^|]*--check/`
