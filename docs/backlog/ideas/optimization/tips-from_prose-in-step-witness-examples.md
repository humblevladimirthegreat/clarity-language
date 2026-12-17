# Tips from the run of prose-in-step-witness-examples

**Status:** IDEA, 2026-12-17.

The run took two phases, $20.56, 7.2M weighted tokens and 56 min of phase time (P1 22 min, its owner alone; P2 34 min, owner 23 min plus the slowest of 7 leaves, C9, 12 min). P1 waited 1.1 min on the heavy lock. Three causes reach 50k weighted tokens. One open opportunity, `scoped-verify-before-full-verify`, came up again at about 2.6 critical-path minutes. File closure cost 20 calls and 23k: P2 reopened P1's teaching-witness code to add per-section `noTeaching` reasons, which its leaves showed were needed. Shared reads came to 23 calls and 154k carry, 73k of it on `src/grammar/teaching.ts`, which the owner read first. Cluster growth averaged 1.60 over 3 spans in 2 phases, against `CLUSTER_FACTOR` 3.25. Effort `high` fitted: P1 built tooling, and P2 settled how to word reasons and examples, with no phase redone.

## Problem

1. **The leaves derived the witness rules from the code that applies them.** All 7 P2 leaves (C3 to C9) read `src/grammar/teaching.ts`, and most also read `mark-teaching.ts`, the `noTeaching` lines of `types.ts`, or `grep noTeaching` across `src/` and `scripts/`. They wanted to know what counts as a witness and how a reason is written. Examples: C9 calls 5, 10 and 11 (29k carry); C3 calls 5, 7, 12, 27 and 28 (25k); C4 calls 11, 12 and 18; C8 calls 8 to 10; C7 calls 4, 17 and 18; C6 calls 7 and 10; C5 calls 7, 8, 12, 30 and 31. That is about 25 calls, 130k carry, and about 200k weighted with their turns. The *Recurring shapes* show `grep noTeaching` in 6 leaves (15 calls). The brief (`tmp/scratch/leaf-brief.md`) already stated the rules and the TSV format, and the owner's `--adopt-examples` and `--check` runs enforce them. It did not say that the leaves need not read the code. **Should have cost:** about 20k. **Avoidable:** about 180k weighted.
2. **The leaves made lookups one per turn.** 22 chains of three or more one-lookup turns ran in the 7 leaves, costing 559k weighted (C4 143k, C5 113k, C9 111k, C3 100k, C7 69k, C6 23k). Many were dependent probe refinements, such as C7 calls 41 to 43, which narrowed one `parse.mjs --constructions` set. Others were independent: C4 calls 5 to 7 (a row loop, `grammar-rows --help` and an outline), and C9 calls 40 to 42. No leaf got a `lookup-chain` nudge, because the hook fires only for phase owners. **Avoidable:** about 150k weighted, the turns that independent lookups would have saved.
3. **Both owners searched for the stale-stamp list before confirming.** In P1 (`ad7f778e`), calls 88 to 92 (5 turns, about 95k weighted) rendered to a scratch file, grepped it and `grammar-rows.txt` for `--confirm` lines, then grepped `scripts/grammar-rows.ts` for `STAMPS_LOG`. Only then did the owner find `tmp/logs/grammar-rows-stamps.txt`. Its *Inefficient* line names this. In P2 (`ae995b24`), calls 58 and 59 (about 31k) read `--help` and listed the same file again. `--render` names the list only in its header line. When the list overflows, its last line, which is what `tail` shows, says `… N more line(s) in the list` and names no path (`scripts/grammar-rows.ts` near line 768). **Should have cost:** one call a phase, about 40k. **Avoidable:** about 85k weighted.
4. **Time: a scoped verify ran right before the full verify** (open opportunity `scoped-verify-before-full-verify`). In P1, call 94 ran `verify --changed` (2.6 min). Calls 95 to 98 fixed one `grammar-literals.ts` comment, and call 100 ran the phase's full `verify` (3.1 min), which would have caught the same lint line. **Avoidable:** about 2.6 critical-path minutes. P2's `verify --changed` calls (83 and 87) each found or rechecked a real failure, so they were not waste.

## Sketch

1. In `docs/meta/procedures/conducting.md#running-with-subagents`, item 2 (*The prompt*), tighten the facts clause. After *so the leaf does not search for what the owner already knows*, add: "When the leaf's output goes to a tool the owner runs (an adopt, a check), the prompt states the format and rules that tool applies and says the leaf need not read the tool's code." Confidence: medium.
   **Tier:** unattended
   **Probe:** `agent worker`
2. Extend `chainDue` in `scripts/hooks/context-threshold.mjs` so it also fires for `worker` subagents, once per agent. This is the open opportunity's own fix. Confidence: medium.
   **Tier:** opportunity: worker-lookup-chains, about 150k weighted tokens per run with several leaves
3. In `scripts/grammar-rows.ts`, the stale-stamp report (near line 765) ends with a line that names the list's path and its count of distinct sections, in every case, not only on overflow. For example: `… 12 more line(s); the full list of 47 section(s) is in tmp/logs/grammar-rows-stamps.txt`. This is a stderr summary that no other code reads. Confidence: medium.
   **Tier:** unattended
   **Probe:** `phase-owner: bash /grammar-rows-stamps|STAMPS_LOG/`
4. Drop the last cluster's `verify --changed` when the phase's full `verify` comes next. This is the open opportunity's recorded fix. It removes a check run, so it is the user's.
   **Tier:** opportunity: scoped-verify-before-full-verify, about 2.6 critical-path minutes per run

## Open questions

1. **Where does the brief rule go: `conducting.md` or `.claude/agents/phase-owner.md` *Hand off leaves*?** Item 2 already holds the facts rule, and tightening a line already there is the preferred carrier. **Recommendation:** `conducting.md` item 2 (medium confidence).

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and no gap fell between the sessions; the 23 probe matches are `$f` and heredoc variables set in the same command
OPT-051: helped, diagnose-background fired 6 times (P2 owner, leaves C3, C4, C5, C8, C9); each leaf followed its moved `verify --changed` with one until-grep wait and reported, with no rerun; 0 deny-stdin-read fires
OPT-065: no effect, lookup-chain fired once per owner (near call 12 in each); P1 chained again at calls 66-68 (36k); P2's calls 50-52 (32k) were dependent retries of one grep
OPT-068: helped, the until-grep loops of 5 leaves each ended within a poll of the verify line; none ran to 170 s, and no gap over 2 min followed a loop
OPT-071: no effect, trigger not met: the largest one-lookup chain after a fire was 36k (P1 calls 66-68), under 50k
OPT-085: not exercised, 7 leaves started in one wave under the leaf cap of 8; nudge-leaf-cap did not fire, and memory did not run short
OPT-092: not exercised, every `verify --changed` (P1 call 94, P2 calls 83 and 87, the 7 leaves) ran with uncommitted changes
OPT-094: harm, guard-long-read refused the P2 owner's Read (call 3) of the saved output of `procedure conducting own-phase` (221 lines, 9k), which it needed whole; it read it again with `limit: 221` at call 4, one extra turn (about 5k)
OPT-097: not exercised, all 7 leaves started in one wave under the cap of 8, so no later wave ran
OPT-105: no effect, mean ratio 1.60 over 3 spans in 2 phases, well under 3.25 (the second run under it, after 1.70); no owner split or handed off a cluster for its size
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
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
