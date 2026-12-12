# Tips from the fail-loudly-find-realize run

**Status:** IDEA, 2026-12-12. Written by the retro after the interactive build of `fail-loudly-find-realize.md` (session `4346cda0`, 11:54 to 12:58 UTC, then a resumed `--land` to 13:20). It was one session with no phases: the session did C1 and C6 and ran four `worker` leaves (C2 realize, C3 round trip, C4 retie and pegs, C5 English helper).
**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [lint-fallbacks.ts](../../../../scripts/lint-fallbacks.ts), [english-helper-recall.ts](../../../../scripts/english-helper-recall.ts), [english-helper.md](../../../meta/procedures/english-helper.md#regression-net)

## Problem

The run cost 4.4M weighted tokens ($11.99 priced, $11.00 recorded) over 63 minutes. C5 cost 1.2M of that, and from 12:08 to 12:31 the session sat idle waiting for it. No retro pack was written: the measurement below comes from `token-report --story fail-loudly-find-realize --retro`, run on a copy of the hook fire log with its NUL bytes removed (see the follow-ups). Three causes passed the bar, all on tokens:

1. **The recall baseline is stale on `main`, so a failing check meant a rerun on `main`** (about 70k weighted tokens and about 6 critical-path minutes). The session's `english-helper-recall -- --check` on the merged branch (call 58, about 12 minutes) failed on 5 metrics: prompt chars median up about 24% on every set, *checkpoint construction recall page* 48.1 to 46.1, and *checkpoint verify precision* 91.6 to 90.9. To tell drift from a regression, the session read the output and the C5 diff (call 65), then ran the same check on `main` (call 66) beside the full verify, outlined `recall-check-in-runs.md` (call 68), and compared the two runs (call 73). `main` failed the same 5 metrics. From 12:51 to 12:57 the `main` run was the only thing running. The baseline dates from 2026-12-03 (`56042a4bc`), and the check has been paused in runs since 2026-12-07, so nothing has refreshed it. With a current baseline this would have cost nothing.
2. **Leaves spent calls telling `lint fallbacks` drop keys apart from rises** (about 100k weighted tokens, about 65k of it avoidable). Each leaf removes fallbacks and leaves `scripts/lint-fallbacks-baseline.json` to the owner. So its scoped verify fails `lint fallbacks`, printing one `<file>: <rule>: N hits, baseline M; lower the baseline with …` key for each file and rule. The brief (`common.md`, line 19) already said such drops were expected. The leaves still searched the output to make sure no key was a rise:
   - **C4:** calls 44 to 47, four `verify --last` and log greps, about 29k.
   - **C5:** calls 74 to 76 (about 40k), plus calls 96 and 97 (a `verify --changed` rerun after a pass, flagged `rerun`, and one more grep, about 29k).
   
   `lint-fallbacks.ts` already words the two cases differently: a rise ends `fix the new one or mark it …` and a drop ends `lower the baseline with …`. So one grep per leaf (about 10k) would have answered it. `tips-from_fail-loudly-checks.md` left this as open question 2, recommending *leave it until a later retro finds a leaf still spending calls on them*. This is that later retro.
3. **C5 ran the recall check under a 265 s timeout, and it was killed** (about 57k weighted tokens and about 4.5 critical-path minutes). C5's first `english-helper-recall.ts --check` (call 78) ran under `timeout 265` because the worker's rules cap a wait at 270 s. A run takes 6 to 12 minutes, so it was killed before it finished. Calls 79 and 80 read the empty result, and call 81 started the run over in the background. C5 was the run's slowest leaf, so those minutes held up the session. Had C5 started the run in the background straight away, this would have cost nothing. The two later `--json` runs (calls 81 and 90) found a real throw in `src/english-helper/verify.ts` and the `<code>` answers that became C6. In a fail-loudly story that is the task, not waste.

Left out: C3's two whole-corpus variant probes and C2's extra verify ran while C5 was still working, so they cost no critical-path time. The duplicate test-cost follow-up (calls 70 to 72) cost about 45k avoidable, under the bar. The early single-lookup turns are judged under OPT-067 below.

## Sketch

1. **Stale recall baseline.** One sentence goes in `follow-ups.md`: review `main`'s drift (find the commit that raised prompt chars about 24%), then either fix it or rewrite `src/generated/english-helper-baseline.json` and `english-helper-baseline-items.json` with `npm run english-helper-recall -- --write-baseline` on `main`. When `recall-check-in-runs.md` lands, the phase-start check catches the next drift. Confidence **high** that a current baseline removes the rerun. **Tier:** needs-user: a check's baseline under `src/`, and whether the prompt-size rise is wanted is a judgment. **Probe:** `bash /english-helper-recall[^|]*--check/`
2. **Say which `lint fallbacks` keys are drops, where leaves edit.** Add an advisory path warning `lint-fallbacks` to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`. It applies to an edit of a path that has an entry in `scripts/lint-fallbacks-baseline.json`, which `applies` reads once per hook run. Its text: *"lint-fallbacks: removing a fallback makes the scoped verify fail `lint fallbacks` with one `… N hits, baseline M; lower the baseline with …` key per file and rule. That is a drop, which the phase owner lowers after the merge. Only a key ending `fix the new one …` is a rise to fix: `npm run -s verify -- --last | grep 'fix the new one'` prints none when all are drops. Never run `--write-baseline` in a unit worktree."* Add a case to `scripts/hooks/procedure-at-edit.test.ts`, with a path the baseline lists today (`scripts/backlog.ts`; the story lowered its own folders to zero, so C4's `src/retie/derived.ts` is no longer listed), and one it does not. Confidence **medium**: the brief's plain *expected* did not stop the checking, and the exact grep gives the check in one call. **Tier:** unattended. **Probe:** `worker: bash /hits, baseline/`
3. **Say how long a recall run takes, where helper editors and the script's runners see it.** Add an advisory warning `english-helper-recall` to `WARNINGS` in `scripts/hooks/procedure-at-edit.mjs`. It applies to edits under `src/english-helper/` and `scripts/english-helper-` (`applies`) and to `npm run english-helper-recall` (`runs`); C5 ran the script through `npx tsx`, which `runs` cannot see, so `applies` is the one that would have reached it. Its text: *"english-helper-recall: a run takes 6 to 12 minutes, past a 270 s wait. Start it with `run_in_background`, never under a shorter `timeout`, and wait on its output in polls of at most 270 s. In a unit worktree, leave `--check` to the phase owner after the merge unless your prompt asks for it."* That last clause follows the user's decision 1 in `recall-check-in-runs.md`. Add a case to `scripts/hooks/procedure-at-edit.test.ts`. Confidence **medium**. **Tier:** unattended. **Probe:** `bash /english-helper-recall/`

## Open questions

1. **Drop keys: a warning, or a check that passes on drops?** The options:
   - (a) The path warning of sketch 2.
   - (b) `lint:fallbacks` passes when counts only fall, under `verify --changed` in a unit worktree, while the full verify still fails until the baseline is lowered. That weakens a check, so it needs the user.
   - (c) Leave it again.

   **Recommendation:** (a), medium confidence. Choose (b) if a later retro finds leaves still searching after the warning.
2. **Recall in leaves: a warning now, or build `recall-check-in-runs.md`?** The epic is READY and moves the check to the owner for good, but it touches `scripts/conduct.ts`, so it is the user's to schedule. Sketch 3 is a stopgap that agrees with the epic's decision 1, and the epic's `worker.md` text can replace it when the epic lands. **Recommendation:** sketch 3 now, medium confidence.

## Ledger watch

OPT-026: not exercised, interactive build with no runner session
OPT-051: no effect, 10 `diagnose-background` fires: the session 5, on the recall checks, full verify and landing it started in the background on purpose, each followed by one read of the saved output; C5 5, on its background recall runs, followed by 5 poll calls of 170 to 270 s (about 75k); 0 `deny-stdin-read` fires, no heredoc call timed out
OPT-061: not exercised, no phase owner
OPT-064: not exercised, no phase owner; the interactive session's *Cluster growth* (`token-report --session`: mean ratio 14.73 over 2 spans, C1 7.9 and C6 21.5, in 1 session) includes the user conversation and is left out of the factor
OPT-065: not exercised, `lookup-chain` fired only in the interactive session (11:56:44) and the run-merger (13:00:41), no phase owner
OPT-066: not exercised, the landing's full verify shards ran 8 to 18 s, no wait on the `token-report` shard
OPT-067: no effect, `lookup-chain` fired at 11:56:44 after the session's first one-lookup turns (calls 3 to 5); calls 6 to 19 then grouped several lookups per call, but a 3-turn chain came later (calls 48 to 50, 43k at 157k to 160k context)
OPT-068: not exercised, no worker waited on a backgrounded verify; C5's `until grep` loops waited on recall output
OPT-069: not exercised, no `move-heading` run
OPT-070: not exercised, no `verify --changed` on a clean tree and no `verify -- --since`
OPT-071: not exercised, no phase owner
OPT-072: not exercised, no test timing
OPT-073: not exercised, no `test-times --compare`
OPT-074: not exercised, no phase owner and no respelling
OPT-075: not exercised, no phase owner; no scripted rewrite was reverted or rerun
OPT-076: not exercised, no runner `HANDOFF` gate
OPT-077: not exercised, no edit under `docs/grammar/`
OPT-078: not exercised, no `grammar-markdown` warning
