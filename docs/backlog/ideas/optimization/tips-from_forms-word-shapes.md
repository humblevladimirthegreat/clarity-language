# Tips from the run of forms-word-shapes

**Status:** IDEA, 2026-12-19, the retro of `forms-word-shapes.md` (2 phases, $12.52, 4.3M weighted tokens, 56 owner minutes, no subagents).

## Problem

Token findings, most costly first. The run had no time finding: both phases' critical path was the owner alone. Its minutes went to reasoning, to the needed baselines and verifies, and to a 2.9 min wait on the heavy lock behind another run's baseline. The 37 min between the sessions was a driver relaunch.

1. **Phase 1 ran its implementation cluster on top of a 198k preflight** (a1bac16a, calls 46-106). The preflight (calls 1-45) took the context from 23k to 198k: the design reasoning (calls 32 and 38, 212k of output), `word.peggy` read whole (calls 22-24), and `conducting settle-decision` in two slices (calls 34-35, 94k). Then C2+C4 ran its 61 calls at 200k to 292k, about 1.74M weighted, near 30k a call. The rule held (198k plus the cluster's 84k growth stays under 300k), but a fresh owner starting from the handoff would have run the same calls at about 60k to 150k, for about 15k a call. Avoidable: about 300k after the cost of the restart. The owner's own *Inefficient* line names it.
2. **Edit-and-rerun churn at 260-280k context** (a1bac16a). Three test expectations written by hand were wrong and each took a rerun (calls 72-76, about 150k). The rewrite script for `word-shape-fns.ts` failed once on its regex and needed a fix call (call 83, 32k). Each turn cost about 30k only because of where the context stood. Avoidable: about 125k. It should have cost one run that printed what the matcher gave on the new inputs, judged against the rows, and Edit calls in place of the script.
3. **Phase 2 skipped the cluster's scoped check, then committed its lint fix before checking it** (aaadc179, calls 58-73). C3 was committed after `npm test` on its files alone, with no `verify --changed`, which the owner's rules ask for before each cluster commit (`phase-owner.md`). The full verify (call 62) then failed `grammar-literals.test.ts`. The fix was committed (call 69) before it was checked, so `verify --changed` had nothing to check, and the owner read `verify --help` three times looking for a check of a committed tree (calls 70, 71, 73, 61k, flagged `rerun`). Avoidable: about 100k. A `verify --changed` before the C3 commit would have caught the lint failure in seconds.
4. **Phase 1 searched the scripts for its context threshold and `phaseCap`** (a1bac16a, calls 28-30, 75k), to make the map forecast. `conducting.md` line 53 says `PHASE_OWNER_CONTEXT` sets the threshold, but a subagent owner (the session transport) has no such variable, so the owner grepped `.env`, `run-queue-settings.ts` and the queue folder. `npm run -s run-queue -- --status` prints both on its `settings:` line (`phaseCap 8, contextThreshold 300 (default)`), and the owner ran it at call 18 but cut its output with `head`. It should have cost one call, about 10k.

## Sketch

1. **Hand off after a heavy preflight.** In `.claude/agents/phase-owner.md`, *Hand off at a cluster boundary* (line 36): when the preflight leaves the context above about half the threshold and the first cluster has 40 or more calls ahead, commit the handoff and stop, so the cluster starts fresh. Confidence low: it trades a phase's restart (about 250k) for a cheaper cluster, and it counts against `phaseCap`. **Tier:** deferred: a later retro finds another phase 1 owner starting a cluster of 40 or more calls above 60% of the threshold. **Probe:** `report /preflight.*context|context before the first edit/i`
2. **Print what new code gives before pinning it.** One sentence in `.claude/agents/phase-owner.md`, beside the cluster's checks (line 61): when a test pins what new code gives on several inputs, run the code on those inputs once and check each result against the rows before writing the expectations, and change a file it already holds with Edit, not with a rewrite script. Confidence low: printing the results first can turn a test into a copy of the code. **Tier:** deferred: a later retro finds three or more reruns of one test file whose only edits were its expectations. **Probe:** `report /expectations? (were|was) wrong|took .* reruns/i`
3. **Check a verify fix before committing it.** In `docs/meta/procedures/conducting.md` line 333 (step 6, the phase's one full `verify`), make the check come before the commit: "check them, before committing the fix, with its `rerun: npm test -- …` line and `npm run verify -- --changed`; once the fix is committed, `npm run verify -- --since main`". Confidence medium. **Tier:** unattended (procedure wording on how an agent checks, one sentence tightened). **Probe:** `phase-owner: bash /verify -- --help/`
4. **Say where a subagent owner's threshold and cap are.** In `docs/meta/procedures/conducting.md` line 53 (*The context hook*): "In a run, the threshold is `PHASE_OWNER_CONTEXT` for a `-p` owner and its launch request's `contextThreshold` for a subagent owner; the `settings:` line of `npm run -s run-queue -- --status` gives it and `phaseCap`, so look them up nowhere else." Confidence medium. **Tier:** unattended (procedure wording on how an agent searches, one sentence tightened). **Probe:** `phase-owner: bash /PHASE_OWNER_CONTEXT|DEFAULT_CONTEXT_THRESHOLD|DEFAULT_PHASE_CAP/`

## Open questions

- Sketch 4 could instead go in the phase owner's launch prompt (`scripts/conduct.ts`, which already writes the final-phase line), with the threshold and `phaseCap` as numbers. That would save the lookup entirely, but it is runner machinery and needs the user. **Recommendation:** the wording now, and the prompt line if a later retro finds the search again. Confidence medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to a timeout and no background task was stopped in either phase
OPT-051: not exercised, 9 heredoc calls in the two owners all returned; no `deny-stdin-read` or `diagnose-background` fire
OPT-065: no effect, it fired once early in each owner, and P1 still ran one-lookup chains of three turns after it (calls 28-30, 75k; calls 78-80, 92k)
OPT-071: promote, P1's one-lookup chains after its fire cost 167k over two chains of three turns (calls 28-30, 78-80)
OPT-083: harm, the guard stopped P1's first baseline verify (50 processes, 18.3 GB) on the machine floor (2.4 GB left) while another run's baseline ran beside it; it was not a runaway, and the unchanged rerun passed, costing about 3 min
OPT-094: helped, it fired on both owners' saved `own-phase` print; each read it once with `limit` and made no slice or reread
OPT-098: not exercised, no leaf in either phase; the probe matched the phrase *context threshold* in a report
OPT-109: harm, in P1 it fired at about call 70, 25 calls after the map's commit, mid-C2, and only added context; in P2 it fired at about call 18 and no `outline --cluster` followed
OPT-114: helped, 10 calls with `sed -i` on watched files in the two owners, no Edit or Write refused afterwards, and the one read after them was a 22-line slice
OPT-116: helped, both owners ran `conducting own-phase` alone and read its saved print in one Read with `limit` (P1 calls 2-4, P2 the same), with no refusal, slice or rerun
OPT-024: not exercised, probe matched nothing
OPT-025: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
OPT-046: not exercised, probe matched nothing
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
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing

## Sizes

None resized. The story did not really run far from its size. Its first estimate of 6 came before two splits at the user's word, which resized it 6 to 5 to 3 by moving the templates, the generators, the harness and the number body to other stories. It ran its classification phase in an earlier run and 2 phases in this one: 3 phases against its size of 3, and phase 1 forecast 3. The epic's open stories (`forms-number-shapes`, `forms-word-gen-compounds`, `forms-word-gen-words`, `forms-word-diff`, `forms-fragment-check`, `forms-fragment-hand-tags`, `forms-role-letter-readers`) and those outside it were all left alone. The gap came from the splits, an incident they will not meet, not from a cost the writer misjudged.
