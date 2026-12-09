# Tips from the mind-map-gloss-fixes run

**Status:** IDEA, 2026-12-08. Written by the retro after the `npm run run-queue` run of `mind-map-gloss-fixes.md` (planning and phases P1 and P2, 2026-12-09 01:51 to about 02:12 UTC).
**Related:** [planner.md](../../../../.claude/agents/planner.md), [planning.md](../../../meta/procedures/planning.md), [brief.ts](../../../../scripts/brief.ts)

## Problem

The run took about 20 minutes and 2.4M weighted tokens ($7.63). Planning took 6 minutes and $3.24, P1 6 minutes and $1.84, and P2 7 minutes and $2.55. No time cause reached 5 critical-path minutes. Each long gap was a conductor waiting on a running worker. The P2 browser tail (V), which unpacked Chromium's libraries by hand, held the phase up for about 2 minutes, and that gap is already in `follow-ups.md`. Both findings are in the planner (`a9ca69cb`, 983k weighted).

1. **The planner wrote units that `brief` then warned `split` on, and restructured them** (`a9ca69cb` calls 31 to 51, 01:56:27 to 01:57:51). The first draft gave A1 five items, B1 four, B2 three and B3 four, each over more than one file outside the editor notes. `brief --phase` (call 31) warned `[split]` on A1, B1, B2 and B3. The planner spent 13 API calls, at 114k to 132k of context, merging items: A1 went from 5 items to 2 (its `types.ts` fields moved to A2), B1 from 4 to 2 and B2 from 3 to 2. It also split B3 into B3 and B4, rewrote the phase lines, the ownership lines and *Commits*, and ran `plan-check` and `brief` again. That cost about 200k weighted tokens and 1.2 minutes. A plan drafted to the rule from the start would have cost only a slightly larger Write, about 20k, so about 180k was avoidable. This is the cause of OPT-032 (deferred) again: the third planner with it, after `scope-traits-row-fields` (55k) and `md-balance-headless-editor` (46k). The rule is in `planning.md` (line 191), which the planner read (call 4, lines 1 to 199), but nothing told it to apply the rule while drafting. After the merge, A1 took 31 calls, past the 25-call checkpoint, which is the harm OPT-032 watches for.
2. **The planner ran small probes one call at a time at 80k to 94k of context** (`a9ca69cb` calls 17 to 20 and 23 to 28, 01:53:32 to 01:54:45). It launched four research units (calls 11 to 14). While they ran, it made 10 separate calls on questions that were independent and too small to hand off: `plan-check.ts` fields, a `mind-map.md` grep, `HUB_PATHS`, `git log`, `page-readers.ts`, `vue-tsc` in `follow-ups.md`, `browser-checks.md`, Playwright in `scripts/`, the Playwright cache and `ldconfig`, and `plan-check.ts` again. Each result was under 2.3k characters, and each call paid about 10k for its context alone. Together they cost about 150k weighted tokens. Two batched calls would have cost about 30k, so about 120k was avoidable. `planner.md` already says to survey "all at once and not in turn", but only for questions given to research units. It does not cover the planner's own small questions.

## Sketch

1. **Apply OPT-032's change.** In `.claude/agents/planner.md`, next to the `brief --phase` check (line 37), add one rule: a unit that edits more than one file outside the editor notes gets at most two items in the first draft. Answer a `split` warning by splitting the unit, or by one clause on the unit's line saying why it stays whole. Confidence **medium**: three planners have now shown the cause, the largest one at about 180k. **Tier:** needs-user: an edit to `.claude/agents/planner.md`, which is not among the agent files the unattended kinds allow. This is OPT-032's change, whose trigger this run met again. **Probe:** `planner: bash /(^|&&|;|\bdo|\bthen)\s*(npm run (-s )?brief|npx --no-install tsx scripts\/brief\.ts)\b[^\n]*--phase/`
2. **Batch the planner's own small questions.** In `.claude/agents/planner.md`, survey step 2 or 3: the questions too small to hand off go in one Bash call, made in the same message as the research units' launch or right after it, never one call per question while the units run. Confidence **medium**. **Tier:** needs-user: an edit to `.claude/agents/planner.md`, which is not among the unattended kinds' agent files. **Probe:** `agent planner`

## Open questions

1. **Where should sketch 2's rule go?** (a) `planner.md`, survey step 3, which the planner always reads. (b) A sentence in `planning.md`, as procedure wording about how an agent searches, which would be within the unattended envelope; but the planner reads `planning.md` only up to *Writing the plan*, and no section there covers its research. **Recommendation:** (a), medium confidence.
2. **The triage ruled out entries this run exercised.** The retro pack typed all three sessions `unknown`, with no phase sessions and no phase reports (the `loadStoryRun` item already in `follow-ups.md`, retro of `verify-worktree-fixes.md`). So the `planner:` and `conductor:` probes could not match. OPT-032's trigger was met (finding 1), and the P1 conductor ran a consolidation (`consolidate-mmgf-p1.py`, calls 26 and 27), which OPT-036's probe names. The watch lines below copy the triage's verdicts unchanged, as the retro procedure requires. **Recommendation:** the user should rejudge OPT-032 (`promote`) and OPT-036 for this run. Confidence: medium.

## Ledger watch

OPT-025: not exercised, the 5 matched worker calls (A2 1, B3 2, B4 2) looked up `tsc` or `vue-tsc` errors in `verify-last.log`, not a `no verdict` sentence
OPT-026: not exercised, a queue run has no runner session; the planner read `queues.md` by its outline and one 36-line range
OPT-003: not exercised, probe matched nothing
OPT-011: not exercised, probe matched nothing
OPT-016: not exercised, probe matched nothing
OPT-017: not exercised, probe matched nothing
OPT-018: not exercised, probe matched nothing
OPT-023: not exercised, probe matched nothing
OPT-024: not exercised, probe matched nothing
OPT-027: not exercised, probe matched nothing
OPT-030: not exercised, probe matched nothing
OPT-031: not exercised, probe matched nothing
OPT-032: not exercised, probe matched nothing
OPT-034: not exercised, probe matched nothing
OPT-035: not exercised, probe matched nothing
OPT-036: not exercised, probe matched nothing
OPT-037: not exercised, probe matched nothing
OPT-038: not exercised, probe matched nothing
OPT-039: not exercised, probe matched nothing
OPT-040: not exercised, probe matched nothing
