# Tips from the run of prose-in-step-table-checks

**Status:** IDEA, 2026-12-16.

The run took two phases, $9.40 and 3.0M weighted tokens. P1 took 14 min, $7.84, of which $4.50 went to four researchers working at once. P2 took 15 min and $1.56. One cause reaches the threshold. The rest of the run's costs came from the work itself: the owner read `lint-cheat-sheets.ts` and `page-contracts.ts` to build a new lint on their pattern, and P2's final `verify` waited 1.9 min on the heavy lock. P1's *Inefficient* line names repeated procedure sections from the edit-time hook, about 15k of context. Only part of that repeated what the owner had read, which is under 50k weighted, so it gets no sketch.

## Problem

1. **Parallel leaves each built the same probe, and they collided on scratch names** (tokens). P1 started four researchers on one brief (`tmp/state/table-survey/BRIEF.md`, calls 59-64), one band or half-band each. The brief named `lint-table-sources.ts --list` but gave no way to show one table's body, or to try a proposed marker without editing the page. So each researcher read the tool's sources and wrote its own probe for both:
   - `a4af0df4`: `table-survey-beginner-probe.ts`, call 18, 52k
   - `ae3de14d`: `table-survey-int1.ts` plus `-show.sh`, calls 10, 12 and 17, 41k
   - `adf27005`: `table-survey-i2.ts`, call 7, 18k
   - `a5f95cab`: `table-survey-advanced-probe.ts`, call 11, 12k

   The probe writes cost about 125k. Reading `scripts/lint-table-sources.ts` and `src/lint/table-sources.ts` again to build them carried another 41k (*Shared reads*). The researchers also all wrote into the session's shared scratchpad under generic names (`list.txt`). `ae3de14d` read another leaf's `list.txt`, checked it (calls 3-5) and listed its pages again (call 6), about 50k. `a4af0df4` redid its list under a unique name (calls 3-6), about 35k. **Total about 250k.** One probe written by the owner, or a flag on the tool it had just written, with per-leaf file names in the brief, would have cost about 40k.

## Sketch

1. **`.claude/agents/phase-owner.md`, *Hand off leaves.*** Add a sentence or two: "Leaves you start at once on the same task share your session's scratchpad and `tmp/scratch/`. Give each one a file prefix in its brief. When each will need the same probe, such as a printer for one table or a dry run of a check, write it once (or add it as a flag to the tool) and name it in the brief." Confidence: high.
   **Tier:** unattended
   **Probe:** `researcher: edit tmp/scratch/**` or `worker: edit tmp/scratch/**`
2. **`scripts/lint-table-sources.ts`:** a `--try FILE` flag that checks `PAGE:LINE | MARKER` lines without editing the pages, and a `--show PAGE:LINE` flag that prints one table. Later stories of `prose-in-step.md` will survey tables again for the generated tier. Confidence: medium.
   **Tier:** deferred: a later retro finds leaves writing their own table-marker probes under `tmp/scratch/`
   **Probe:** `bash /tmp\/scratch\/table-/`

## Open questions

1. Should sketch 1 be backed by a hook that warns a second subagent writing a generic name (`list.txt`) into a shared scratchpad? Options: the agent-file sentence alone, or the sentence plus an advisory nudge. **Recommendation:** use the sentence alone until a later retro finds the collision again. Confidence: medium.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout; the probe matched `$f` variables and heredoc edit scripts set within one command
OPT-051: no effect, diagnose-background fired 2× (once per phase owner, on the start baseline `verify` run in the background, call 3); no heredoc ran to a timeout; 0 deny-stdin-read fires
OPT-059: not exercised, no scoped verify failed a `lint meta docs` key; the matches were a package.json grep and an edit script
OPT-065: no effect, lookup-chain fired once per owner; P1's one-lookup chain at calls 20-24 (about 53k) ran on past the fire, and P2 still chained calls 19-21 (about 32k)
OPT-071: no effect, trigger not met: the one-lookup chains after each owner's fire cost about 20k (P1) and 32k (P2), under 50k
OPT-092: not exercised, P1's `verify -- --changed` (call 54) ran on uncommitted edits; the other matches were commit and edit text
OPT-101: no effect, P1's preflight still ran `git log` and `git show` for an earlier story's handoff to copy (calls 30-31, about 47k), but the handoff was not parked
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
OPT-102: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
