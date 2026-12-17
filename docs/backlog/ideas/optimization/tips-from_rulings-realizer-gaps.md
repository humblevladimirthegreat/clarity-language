# Tips from rulings-realizer-gaps

**Status:** IDEA, 2026-12-17 (retro of `rulings-realizer-gaps.md`, a queue run of 5 phases with one style-editor, 5.2M weighted tokens, $29.15)

**Related:** [procedure-at-edit.mjs](../../../../scripts/hooks/procedure-at-edit.mjs), [realize.ts](../../../../scripts/realize.ts), [conducting.md](../../../meta/procedures/conducting.md), [optimization-ledger.md](../../../meta/optimization-ledger.md)

## Problem

1. **Every phase owner carried a second copy of `AGENTS.md`** (about 300k weighted tokens). The owners run as subagents of the driver session, so their first Read under the run worktree adds that worktree's `AGENTS.md` as nested memory. P4's context went from 27k to 55k over calls 3 to 5, with 11k of results. P5's went from 27k to 56k the same way. Each of P1 to P4 carried about 15k to 17k extra for about 45 API calls, about 70k weighted each, and P5 about 30k. Four of the five *Inefficient* lines name it. It also helped push P3 and P4 to the threshold after one cluster each (194k and 206k at their ends). It should have cost nothing. This is the open opportunity `worktree-agents-md-reloaded`, found for the third time.
2. **Owners traced a variant-ratchet drift that `main` already had** (about 280k weighted tokens; about 80k would have done). In P1, calls 39 to 47 (9 calls at 153k to 160k context, ~184k) ran `--variants --lower`, `--detail` and `--texts` on `joinSeries:u:standalone`. They then searched `tmp/logs`, an earlier run's phase report and `follow-ups.md` (call 46), and found the rise was `main`'s, as follow-ups lines 36 and 37 say. Call 47 wrote `tmp/scratch/keep-gone.mjs` to put back the 12 `numeric-derivation.md` ok lines that `--lower` dropped as gone. P3, calls 42 to 45 (~97k at 179k context), ran `--lower` and `--check` and then `--variants --lower`. It then copied the ok list back from a saved copy, because the same 12 lines were dropped again. P1 had filed that drift as a follow-up (`follow-ups.md`, line 55). Nothing at the `round-trip` call says that a rise or a gone line on a page the story did not touch is `main`'s, or that `follow-ups.md` is where to look first.
3. **`realize -- view` printed whole meaning-view JSON in its first probes** (about 75k weighted tokens carried; about 15k would have done). The probes were P1 calls 14 and 19 (2k and 5k results, 38k carried), P3 call 14 (3k, 17k carried) and P4 call 17 (3k, 19k carried). P2 call 18 and P3 calls 24 and 40 then piped the output through `grep` to keep only the realization and verdict. That is what the owners needed when mapping each gap. The command has no mode that leaves out the JSON lines.
4. **The one cluster of each phase was verified twice on the same tree** (about 14 critical-path minutes). Every phase had one cluster, so the `verify --changed` before the cluster's commit and the phase's full `verify` checked the same tree: P1 calls 48 (2.5 min) and 52 (2.9 min) before call 56; P2 call 46 (3.2 min) before call 51; P3 call 45 (2.8 min) before call 51; P4 call 55 (2.9 min) before call 58. P1's call 48 also failed first on a stale read-by block, and `page-readers --write` (call 51) refreshed it. With the full `verify` alone, each phase would have spent one run. This is the open opportunity `scoped-verify-before-full-verify`, found for the third time.

## Sketch

1. Keep the opportunity open, with this run's measurement added. Its fixes are a `claudeMdExcludes` pattern in `.claude/settings.json`, or launching the driver's owners with the run worktree as their cwd (`scripts/lib/launch-requests.ts`). Either one is the user's, as the ledger says. Confidence high on the cause.
   **Tier:** opportunity: worktree-agents-md-reloaded, about 300k weighted tokens per run of 5 driver-launched phases
2. Extend the `round-trip` path warning in `scripts/hooks/procedure-at-edit.mjs` (about line 154) with one sentence: *A key that rose or an `ok` line dropped as gone, on a page your story did not change, is `main`'s drift: grep `docs/backlog/follow-ups.md` for the key or page before tracing it, and keep the ratchet files' diff to your story's own lines.* It fires once per agent, at its first `round-trip` run. That is before P1's call 39 and P3's call 42. Confidence medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /round-trip -- --variants --(detail|texts)|variant-ratchet-ok\.before|keep-gone/`
3. Add a `--brief` flag to `realize view` in `scripts/realize.ts`. It prints each text's gloss, realization and verdict line, leaves out the meaning-view JSON lines, and leaves the default output as it is. Its help line names it for a first probe. Confidence medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /realize -- view(?![^;|&]*--brief)/`
4. Keep the opportunity open, with this run's 14 minutes added. When the cluster is the phase's last and the full `verify` comes next, drop its `verify --changed`, as the ledger's fix size says. That removes a check run, so it is the user's. Confidence medium.
   **Tier:** opportunity: scoped-verify-before-full-verify, about 14 critical-path minutes per run of one-cluster phases

## Open questions

1. Sketch 2: should a story keep the ok lines that `--lower` drops as gone (what P1 and P3 did), or let them go? Restoring them keeps the story's diff small but leaves the list behind `main`. Dropping them once on `main` would end the restore for every later story. **Recommendation (low):** have the nudge say only "keep the diff to your own lines", and drop the 12 lines on `main` through the follow-up already filed (line 55).

## Ledger watch

OPT-011: not exercised, the probe matched only heredocs and `$f` variables; no Bash call of the 5 owners ran to its timeout
OPT-025: not exercised, the style-editor grepped `verify-last.log` once (call 13), for a render line, not a no-verdict sentence
OPT-051: no effect, 5 diagnose-background fires, one per owner on its start baseline run in the background; no heredoc call timed out and no deny-stdin-read fired
OPT-065: helped, 5 lookup-chain fires, one per owner in its first 2 minutes; after them the pack flags one chain (P2 calls 16 to 19, 4 turns, 49k) and none in P1, P3, P4 or P5
OPT-071: no effect, P2's one-lookup chain after its fire cost 49k (calls 16 to 19), under the 50k trigger; no other owner chained
OPT-092: not exercised, all 7 `verify --changed` runs of P1 to P4 were on a dirty tree, before the commit
OPT-094: not exercised, its one fire was the phase-owner long-page nudge in P3, and no saved tool output was refused
OPT-105: no effect, mean ratio 3.63 over 5 spans in 5 phases against 3.25; P3 and P4 each reached the threshold inside their one cluster (ratios 4.4 and 4.6), and no owner split a cluster that would have fit
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
