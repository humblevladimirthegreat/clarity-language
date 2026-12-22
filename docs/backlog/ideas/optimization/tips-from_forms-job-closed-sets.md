**Status:** IDEA, 2026-12-22 (retro of `forms-job-closed-sets.md`, 6 phases, $41.08, 14.9M weighted)

**Related:** [grammar-rows.ts](../../../../scripts/grammar-rows.ts), [phase-owner.md](../../../../.claude/agents/phase-owner.md)

## Problem

### Token findings

1. **Hunting the stale section stamps one page at a time** (about 345k weighted avoidable, about 7 critical-path minutes). `grammar-rows --render` prints the stale-stamp detail capped at 60 lines (`MAX_PRINTED * 2`, `scripts/grammar-rows.ts:886`), and each stale section takes several lines (its head line, then the row diffs), so on a many-page run only the first page or two of sections show; the rest are in `tmp/logs/grammar-rows-stamps.txt`, which nothing points the owner to by section. P2's owner (a5c98c68, calls 108-125, about 18 calls at about 24k each and 200k context) ran three scoped `verify --changed` rounds (108, 113, 121), filtered `verify --last` for `PAGE#ID`s (109, 114, 115), and ended with two loops of `--render` over every grammar page (123, 124, 2.3 to 2.4 minutes each) before it found the other 26 sections to `--confirm` (its *Inefficient* line). P3's owner (a63ce09d, calls 21-26, about 60k) grepped `--render` output for a `confirm:` line that does not exist, page by page. One line naming every stale `PAGE#ID` would have cost about 3 calls and 3 minutes in P2 and one call in P3.
2. **`verify --changed` run after the cluster's commit** (about 100k weighted, under a minute). On a committed tree it runs nothing and fails. P3 (a63ce09d 31, then 32 to read `--help` on `--changed` and `--since`), P5 (adda7e13, one run before its `--since 68dc1683f` at 75) and P6 (abd30686, two runs, its *Inefficient* line) each paid one or two calls at 90k to 220k context for it. `phase-owner.md` line 15 names `verify --changed` as the cluster check but not that it must come before the commit (only `conducting.md#checks` says so).

No time finding apart from the minutes in finding 1: every other gap over 2 minutes was a full `verify`, a leaf running in the background, or the runner's gate between phases.

## Sketch

1. In `scripts/grammar-rows.ts`, after the capped stale-stamp lines, print one line naming every stale section across all named pages, ready to paste: `confirm (N): npm run grammar-rows -- --confirm as-of.md#as-of causation.md#if …`, from the head lines of `stampProblems`. The line must not match a stale stamp's line (`STAMP_KEY` in `scripts/lib/changed-scope.ts`), so verify's keys stay as they are. Confidence **medium**.
   **Tier:** `unattended` (a new summary line on an existing script, leaving the lines other code reads as they are)
   **Probe:** `phase-owner: bash /for p in [^;]*; do npm run -s grammar-rows -- --render/` or `report /stale stamps|section stamps/i`
2. In `.claude/agents/phase-owner.md` line 15 (*Check a cluster scoped*), tighten the sentence to say the check runs before the cluster's commit: once committed, `verify --changed` checks nothing, and committed work is checked with `verify --since <the phase's first commit>^`. Confidence **medium**.
   **Tier:** `unattended` (a sentence in the `phase-owner` agent file that names a failure, replacing a line already there)
   **Probe:** `report /--changed[^.]*(committed|checked nothing|did nothing)/i`

## Open questions

1. Where should the full list of stale sections go: (a) the one `confirm (N):` line after the capped detail, (b) lift the cap for head lines only and keep capping the diff lines, or (c) print the stamps log's path with a count of sections? **Recommendation:** (a): the owner needs exactly the `--confirm` arguments, and (b) can still run long on a sweep of 30 sections. Confidence **medium**.

## Ledger watch

OPT-011: not exercised, no Bash call in the 6 owners ran to its timeout (0 `timeout` flags)
OPT-025: helped, C5a (call 32) and C5b (call 72) each found the failed `grammar rows` key (`resolve.topic.bound`) in one grep of `verify-last.log`, under the 3 calls it watches for
OPT-046: not exercised, the two workers' one log grep each was for a real new key their phase caused, not an unbaselined job
OPT-051: not exercised, 0 `deny-stdin-read` or `diagnose-background` fires, and none of the ~94 heredoc calls ran to its timeout
OPT-060: not exercised, no follow-ups refill phase; the one read of `follow-ups.md` was P6 appending items
OPT-065: no effect, 12 fires over 6 owners, and one-lookup chains after the fires still cost about 370k weighted (P1 calls 35-42 102k, P2 calls 44-74 171k, P4 117-119 50k, P5 59-61 48k)
OPT-071: no effect, each owner's second fire came early in its phase, and the same chains (about 370k over P1, P2, P4, P5) followed it
OPT-085: not exercised, at most 2 workers ran at once (P3, P6)
OPT-101: not exercised, P1's `git show` of the `forms-job-series` plan was a model read, and no parked handoff was written
OPT-108: not exercised, the `resolve.topic.bound` break was the owner's C4, and no leaf stopped on fixtures
OPT-123: not exercised, trigger not met: no owner past 150k context made 10 or more one-search turns in a row (longest 3, P4 calls 117-119, 50k)
OPT-024: not exercised, probe matched nothing
OPT-026: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
OPT-045: not exercised, probe matched nothing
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
OPT-094: not exercised, probe matched nothing
OPT-095: not exercised, probe matched nothing
OPT-096: not exercised, probe matched nothing
OPT-097: not exercised, probe matched nothing
OPT-098: not exercised, probe matched nothing
OPT-099: not exercised, probe matched nothing
OPT-103: not exercised, probe matched nothing
OPT-104: not exercised, probe matched nothing
OPT-107: not exercised, probe matched nothing
OPT-110: not exercised, probe matched nothing
OPT-111: not exercised, probe matched nothing
OPT-112: not exercised, probe matched nothing
OPT-115: not exercised, probe matched nothing
OPT-117: not exercised, probe matched nothing
OPT-118: not exercised, probe matched nothing
OPT-119: not exercised, probe matched nothing
OPT-120: not exercised, probe matched nothing
OPT-121: not exercised, probe matched nothing
OPT-124: not exercised, probe matched nothing
OPT-125: not exercised, probe matched nothing
OPT-126: not exercised, probe matched nothing
OPT-127: not exercised, probe matched nothing

## Sizes

- `forms-job-role-letters`: 3 to 5. It has the same Definition of Done as this story (no reader by letters, a typed field, a trade test, learner-facing spellings), which took 6 phases for four groups. Its one set is read across the parser, the reader and the realizer, and `set-jobs.ts` is already built, so 5 and not the ratio's 6. The map's forecast (5) came close to the 6 phases run, so the miss was in the first estimate.
- `forms-degree-words`: left alone at 1. It is a drill of one small set settled by its decision, not a sweep of readers.
- `forms-trade-retie-gaps`: left alone at 2. It is work on the retie tool, a different cost.
- `forms-tree-trade-trial`: left alone at 1. It is a scratch trial, with nothing built.
- The open stories outside the epic (Effect, recall, simplify-joins, TypeScript, the nudge story): left alone, since none does this kind of work.
