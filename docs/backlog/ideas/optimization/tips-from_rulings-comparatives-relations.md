# Tips from rulings-comparatives-relations

**Status:** IDEA, 2026-12-16 (retro of `rulings-comparatives-relations.md`, a `run-queue` run: four phase owners as driver subagents, `78e9a8a3` P1, `a505762f` P2, `a2fbbc1f` P3 and `a0128692` P4, each alone on its critical path)

**Related:** `scripts/hooks/guard-long-read.mjs`, `docs/meta/procedures/conducting.md`, `docs/meta/optimization-ledger.md` (OPT-065, OPT-071)

The run: about 4.4M weighted tokens, $23.63, phases of 14, 19, 16 and 4 minutes, no heavy-lock wait. The 109 minutes between P1 and P2 were the runner finishing `rulings-numbers` first, not this run's cost. The one-lookup chains after each owner's `lookup-chain` fire are the deferred entry OPT-071; this retro promotes it under *Ledger watch* instead of listing a finding. P4 was a landing with no edit (301k). It came about because P1 to P3 each ended at 186k to 193k context, mostly on design work the items needed. That cost is not counted here.

## Problem

1. **Phase owners read long grammar and meta pages whole, or in 500-line ranges, to map work** (about 130k weighted of carry; with sliced reads, about 45k).
   - P1 call 18: `docs/grammar/advanced/as-of.md` lines 1 to 505 (9k result, 54k carry), only to map C1. Its report says so: "read all of `as-of.md` § `#as-of` and its 150-line generated block to map". The section's prose without the generated block would have been about 15k.
   - P2 call 10: `docs/grammar/beginner/social-ties.md` whole (372 lines, 42k carry). The owner then edited three paragraphs (the lead, one in § `#genitive`, one in § `#social-relations`), which `outline` at call 9 had already located.
   - P2 call 8: `docs/meta/grammar-tables.md` whole (36k carry). P3 got the same answer from `sed -n 103,137p` for 11k.
   - Why: `guard-long-read` exempts `phase-owner`, so it can read procedure sections. The rule in `phase-owner.md`, "read no file whole until you edit it", has nothing at the moment of the Read to bring it to mind.

2. **Each phase's last cluster was checked by `verify --changed` and then, a few minutes later, by the phase's full `verify` on the same change** (about 8.5 critical-path minutes; without the scoped runs, none).
   - P1 calls 60 and 62 (2.8 and 1.5 minutes; call 62 followed a `page-readers --write`), then the full `verify` at call 64 (1.4 minutes).
   - P2 call 76 (2.1 minutes), then the full `verify` at call 79.
   - P3 call 66 (2.1 minutes), then the full `verify` at call 74 (57 s).
   - Why: `conducting.md#quiet-verification` has the owner check each cluster with `verify -- --changed` before its commit, and also run the phase's one full `verify` at the end. `--changed` runs the lint jobs one at a time, so it took longer than the full build, which runs them in parallel (57 to 89 s in `heavy-runs.jsonl`). When nothing comes between the last cluster's commit and the full `verify`, the full run checks everything the scoped one checked.

## Sketch

1. **Nudge a phase owner's long read of a non-procedure page once.** In `scripts/hooks/guard-long-read.mjs`, when `agent_type` is `phase-owner`, the path is under `docs/` but not `docs/meta/procedures/`, and the Read has no `limit` on a page over `LIMIT` lines or a `limit` over `LIMIT`, return an `additionalContext` once per agent and never deny. It names `npm run -s outline -- <file>` and a ranged Read of the section the owner will edit. Log the fire as `guard-long-read`, kind `nudge`. Add a test with P1's call (`as-of.md`, offset 1, limit 505). This nudge would have caught P1 call 18 and P2 call 10, about 60k of the waste. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: hook guard-long-read`

2. **Skip `--changed` for the cluster the full `verify` follows.** In `docs/meta/procedures/conducting.md`, in the paragraph that starts *The owner checks each cluster*, add: for the phase's last cluster, when the phase has no leaf merges or style tail still to come, commit after its `npm test -- FILE` and let the phase's full `verify` check it. A failure is fixed in a commit of its own, as step 6 says. Confidence: medium.
   **Tier:** needs-user: it drops a check step before a commit
   **Probe:** `phase-owner: bash /verify -- --changed/`

## Open questions

- **Skip the scoped check, or make it faster?** (a) Skip it for the last cluster, as sketched. (b) Have `verify --changed` run its lint jobs in parallel, as the build does, which helps every cluster but is a change to `scripts/verify.ts`. **Recommendation:** (a) now, since it costs one sentence and saves the whole run. Consider (b) if later retros show `--changed` slow on clusters in the middle of a phase. Confidence: medium.

## Ledger watch

OPT-011: not exercised, the probe matched only `f=` path variables in heredoc edit scripts; no Bash call ran to its timeout, and the phase owners are driver subagents with no process of their own to exit
OPT-051: helped, 5 `diagnose-background` fires and 0 `deny-stdin-read`. P2, P3 and P4 each read the baseline's saved output once after their fire, with no poll or rerun. P1 (2 fires) kept `engine-diff` in the background at call 59 against the advice, but polled nothing. No heredoc call timed out.
OPT-064: no effect, mean ratio 3.09 over 4 spans in 3 phases (P1 C1 3.3, P2 C2 5.0, P2 C3 1.5, P3 C4 2.5) against `CLUSTER_FACTOR` 2.5. C3 is under half the mean, and every phase owner passed the context threshold near its end (10 `context-threshold` fires).
OPT-065: no effect, 4 `lookup-chain` fires, one per owner. After its fire, P2 still ran a one-lookup chain at calls 58 to 60 (46k), and P3 ran two, at calls 39 to 41 and 52 to 54 (93k). P1 and P4 had no chain after theirs.
OPT-071: promote, one-lookup chains after the fire cost 46k in P2 (calls 58 to 60) and 93k in P3 (calls 39 to 41, 52 to 54), 139k against the 50k trigger. Not applied: a second fire per agent is outside the *Unattended* envelope (*at most once per agent*), so it stays deferred for the user.
OPT-092: not exercised, each `verify --changed` ran on a dirty tree before its cluster's commit (P1 calls 60 and 62, P2 calls 27 and 76, P3 call 66)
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
