# Tips from the run of trait-tables-boxes

**Status:** IDEA, 2026-12-18.

The run took one phase: $7.47, 2.67M weighted tokens and 33 min. The owner ran no subagents. It used 54 calls to map the work before its first edit, and its context grew from 23k to 198k in that time. The context hook first warned at about call 58, inside the first cluster, C2. The owner went on, did C1 and C3, and landed the story at 266k.

## Problem

Token findings:

1. **The preflight map read wide** (P1, owner a90caff4, calls 6, 14, 19-21, 27-28, 31). The owner listed the epic's headings (call 5), then read the whole epic anyway (call 6, 6k, carry 62k). It also read the `src/grammar/types.ts` outline down to line 80 (call 14, carry 35k), two slices of the traits audit idea `traits-scope.md` (calls 20-21, carry 27k), and the cheat-sheet and page readers (calls 27-28 and 31, carry 38k). The phase report's *Inefficient* line names these same reads. Together they carry about 160k weighted. The story's section of the epic, a `grep` of the type's fields, and the audit rows that the Definition of Done cites would have carried about 50k. **Avoidable: about 110k.** This context also put the owner past the threshold before C1, the largest cluster, had started.
2. **The owner looked up the phase forecast's inputs by hand** (P1, calls 46-49, about 105k). The procedure call at 46 was refused: `planning#phases --no-core` is not valid, because `--no-core` takes `PAGE TASK`. Call 47 repeated it without the flag. Call 48 grepped `.env*` and `scripts/lib` for `PHASE_OWNER_CONTEXT` and `phaseCap`. Call 49 listed `docs/plans/active/` and read `handoff-check --help`. The forecast needs the context threshold, and `outline --cluster` (call 45) prints a cluster's size but not the threshold it must fit under. One call would have done it. **Avoidable: about 80k.** These calls overlap the chains under OPT-071 below.

Time findings:

3. **`verify --changed` ran right before the full `verify`** (P1, call 92, then call 97). Between them came only a commit, a procedure read, `engine-diff` and `unassigned-rows`, with no code edit. The scoped run took about 3.4 critical-path minutes and found nothing the full run would not have found. This is the cause of the open opportunity `scoped-verify-before-full-verify`, seen again. On its own it falls under the 5-minute bar, but it adds to the opportunity's total.

## Sketch

1. In `.claude/agents/phase-owner.md`, tighten the *Forecast at phase 1* paragraph by one sentence. Map from `grep`, `outline` and `outline --cluster`. Read the epic only at the story's own section. Read an idea or audit only at the rows the Definition of Done cites. Leave a file that a later cluster edits for that cluster to read, so the map's reads are not carried through every cluster after it. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: read docs/backlog/epics/*.md` or `phase-owner: read docs/backlog/ideas/**`
2. In `scripts/lib/cluster-size.ts`, have `clusterLines` (run by `outline --cluster`) add one line: the phase owner's context threshold, taken from `PHASE_OWNER_CONTEXT` when it is set and otherwise from `DEFAULT_THRESHOLD` (`scripts/hooks/count-calls.mjs`). The forecast can then be read from the same output that gives the sizes. Update its test in `scripts/outline.test.ts`. Nothing parses this output. Confidence: medium.
   **Tier:** `unattended`
   **Probe:** `phase-owner: bash /PHASE_OWNER_CONTEXT|DEFAULT_THRESHOLD|phaseCap/`
3. This finding adds to the existing opportunity. The fix is already sized there: drop `--changed` for the last cluster when the full `verify` comes next (`conducting.md#quiet-verification`).
   **Tier:** `opportunity: scoped-verify-before-full-verify, about 3.4 critical-path minutes per run`

## Open questions

- Sketch 2 could also print how many phase contexts the given paths fill, against the threshold. That would be wrong for a phase that runs several clusters given in separate calls. **Recommendation:** print the threshold alone, medium confidence.

## Ledger watch

OPT-011: not exercised, no Bash call ran to its timeout and the owner was a driver subagent with no process exit to wait on; the probe matched `$f` and heredoc edit scripts that set their variables in the same command
OPT-051: helped, diagnose-background fired once (P1, about call 16, the start baseline it had backgrounded); the owner read its output once with `tail` (call 17) and went on without killing, rerunning or polling it; 0 deny-stdin-read fires; no heredoc call ran to a timeout
OPT-065: no effect, lookup-chain fired once on the owner at about call 30; one-lookup chains still came after it: calls 34-38 (140k), 43-46 (75k), 47-49 (61k), 276k weighted in total
OPT-071: promote, the trigger was met: after its lookup-chain fire, the P1 owner ran three one-lookup chains of three to five turns, 276k weighted (calls 34-38, 43-46, 47-49), far over 50k
OPT-092: not exercised, all three `verify --changed` runs (calls 60, 88, 92) came before their commits, so none ran on a clean tree
OPT-105: helped, mean ratio 2.92 over 2 spans in 1 phase, against 3.25; the forecast of one work phase held; the context warning at about call 58 came from the 175k preflight, not from a cluster growing past its `outline --cluster` size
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
OPT-101: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-106: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-108: not exercised, probe matched nothing

## Sizes

The writer sized the story at 3, the map forecast 2 (one work phase plus the close), and it ran in 1. Both the writer and the map over-sized it. The work was one scripted rewrite of the rows plus a derived table, with no per-item judgment.

- `trait-tables-carry-slots`: resized from 2 to 1. It is the same kind of work: a written table derived from per-slot classes with cited overrides, the written table kept as the test's fixture, and family-row fields derived.
- `trait-tables-word-kinds` (3) and `trait-tables-shared-rows` (2): left alone. They fold rows across many grammar files, with a recount first and a check on each row that every field moves without loss. That is a different cost.
- `trait-tables-impact` (1): left alone, already at the smallest size.
- The open stories outside the epic: none does this kind of work.
