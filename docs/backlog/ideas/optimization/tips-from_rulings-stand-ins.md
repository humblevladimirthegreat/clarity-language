# Tips from rulings-stand-ins

**Status:** IDEA, 2026-12-16 (retro of `rulings-stand-ins.md`, a `run-queue` run with phase owners as driver subagents: `a090635b` P1 preflight, parked; `af9205ac` P1 resumed; `ab3dc576` P2; `a65014dc` P3. Each owner was alone on its critical path except P3, whose one `style-editor` ran for 1 minute)

**Related:** `docs/meta/procedures/conducting.md`, `docs/meta/optimization-ledger.md` (OPT-065, OPT-071, OPT-100)

The run used about 5.3M weighted tokens and cost $29.43. Its phases took 30, 13 and 16 minutes, with no wait on the heavy-build lock. The 42.5 minutes between the preflight and the resumed P1 were the user's decision on item 10, which the run could not avoid. The one-lookup chains after each owner's `lookup-chain` fire cost 228k. They are the deferred entry OPT-071, so this retro promotes it under *Ledger watch* and does not list them as a finding. Each session read `stand-in-vowels.ts` and `grammar-tables.md` again. Every phase edited those files, so those reads were needed.

## Problem

1. **The P1 preflight owner looked for the shape of a parked handoff outside its procedure** (about 100k weighted; it needed about 20k).
   - `a090635b` call 45 ran `procedure conducting commit` and `handoff-check --help`. Calls 46 and 47 searched `git log` for an earlier `docs/plans/active/rulings-*.md` to copy, and found none. Call 48 grepped the check's source for its section names and for `parked`. These four one-lookup turns cost 62k weighted (the pack's chain flag).
   - Call 50 then failed the check because the work map named `D10 to D16` as a range. Call 51 fixed it, one more turn at 181k context (41k).
   - Why: the owner had `conducting.md#consolidate` from its `own-phase` load (it is tagged `own-phase`). The section's table gives each section, but it never says that a parked preflight handoff has the same shape plus `Decisions for the user`. It also never says that the check reads ids only when each is named, and the check's `--help` says neither. So the owner went looking for an example and for the check's rules, and the check caught the range only after the handoff was written.
2. **A scoped `verify --changed` ran right before the phase's full `verify`, and it failed first on a stale read-by block** (about 5.8 critical-path minutes; without those scoped runs, none). This is the same cause as finding 1 of `tips-from_rulings-comparatives-relations.md`, which is still waiting for the user.
   - P1 (`af9205ac`): call 61's `verify --changed` (2.1 min) failed on a stale read-by block. Call 62 ran `page-readers --write` and `--changed` again (1.6 min). The full `verify` ran at call 66 (1.1 min), with no edit in between beyond the commit.
   - P2 (`ab3dc576`): call 61's `--changed` (2.1 min) failed the same way, and the full `verify` followed at call 63, after `page-readers --write` at call 62. P2's *Inefficient* line names it.
   - Why: `conducting.md#quiet-verification` asks for `--changed` before each cluster's commit and one full `verify` at the phase's end, so the phase's last cluster is checked twice. Both scoped runs also tripped on a block that only `page-readers --write` refreshes. The same paragraph counts such a block as expected *until the owner runs its `--write`*, so the owners ran the slow check first and the `--write` second.

## Sketch

1. **Say what a parked handoff holds, and that ids are named one by one.** In `docs/meta/procedures/conducting.md#consolidate`, tighten the `Work map` row: "…with its cluster and state; name each id, since the check reads no range (`D10 to D16`)". After the table, add one sentence: "A preflight that parks writes this same handoff, with `Decisions for the user`; write it from this table and run `handoff-check` on the draft rather than looking for an earlier handoff or the check's source." Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /git (?:log|show)\b[^;&|]*docs\/plans\/active/` or `phase-owner: bash /grep[^;&|]*handoff-check[^;&|]*scripts/`
2. **Let the phase's full `verify` check its last cluster, and refresh generated blocks before any scoped check.** The fix is the first sketch of `tips-from_rulings-comparatives-relations.md`: drop `--changed` for the last cluster when the full `verify` comes next, in `conducting.md#quiet-verification`. Add to it: run `page-readers --write` (and every other `--write` the change touches) before `verify --changed`, not after it fails. This run is the second retro to find the cause.
   **Tier:** opportunity: scoped-verify-before-full-verify, about 6 critical-path minutes per run

## Open questions

- **For sketch 1, a sentence in the procedure or a range in the check?** (a) The sentence, as sketched. (b) Have `handoff-check` expand `D10 to D16` itself. That changes what the check accepts, so it is the user's call. **Recommendation:** (a). The check already names the issue clearly; what cost the most was the search for an example, and only a sentence can head that off. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no phase owner's Bash call ran to its timeout and each owner ended at its handback; the probe matched only commands holding a `$var`
OPT-051: helped, 4 `diagnose-background` fires, one per owner, each on the baseline `verify --baseline --reuse --snapshot --harness` moved to the background; each owner was told it was still running and went on working with no poll or rerun; no `deny-stdin-read` fire
OPT-064: no effect, mean ratio 3.84 over 3 spans in 3 phases (P1 C1+C2 4.1, P2 C3 1.3, P3 C3b 6.1; C4 read 0k, no ratio) against `CLUSTER_FACTOR` 2.5; C3 is under half the mean
OPT-065: no effect, `lookup-chain` fired in every owner within about 1.5 to 3 minutes of its start; later one-lookup chains still cost the P1 preflight 141k (calls 31 to 34, 79k; 45 to 48, 62k) and P2 87k (calls 44 to 48); the resumed P1 and P3 made no flagged chain
OPT-071: promote, trigger met: after their `lookup-chain` fires, the P1 preflight owner's one-lookup chains cost 141k (calls 31 to 34 and 45 to 48) and P2's 87k (calls 44 to 48), each over 50k
OPT-092: not exercised, every `verify --changed` (P1 calls 61 and 62, P2 two runs, P3 call 57) ran on uncommitted edits, so none hit the clean-tree FAIL
OPT-094: not exercised, the 2 `guard-long-read` fires were the phase-owner page nudge of OPT-100 on ranged reads, not a refused saved tool output
OPT-100: helped, it fired twice, both on ranged reads of `stand-in-vowels.md` (preflight call 26, lines 23 to 262, 24k carry; resumed P1 call 28, lines 104 to 263, 19k, beside call 29 in the same turn); after each fire the owner read pages by grep or in ranges of 72 lines or fewer, and read no long page whole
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
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
