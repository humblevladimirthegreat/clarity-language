# Retro between phases

**Status:** IDEA, 2026-12-04. Builds on `optimization-ledger.md` (the retro's tier labels, `npm run optimize`, the applier, the ledger, the hook-fire log), which has to land first, and uses the terms of `workflow-terminology.md`.
**Related:** `runs.md`, `queues.md`, `.claude/agents/retro.md`, `.runner/node_modules/story-runner/src/run-queue.ts`, `.runner/node_modules/story-runner/src/conduct.ts`, `.runner/node_modules/story-runner/src/token-report.mjs`

## Problem

The retro runs once, after a run merges, so its fixes reach the run after next at the earliest. In a long run whose phases repeat one shape (a batch of grammar-table rows per phase, a checkpoint per phase), the same waste is paid in every phase. The knowing-frames run paid it over five phases. A fix landed on `main` mid-run doesn't help either: the run worktree keeps the tooling it was cut with (the numeric-prefix-bodies run, phase 2).

A fix committed on the run branch does help. Each conductor is a fresh `claude -p` process that loads the run worktree's hooks and agent files when it starts. So a fix applied after phase N is in force from phase N+1.

## Sketch

After each phase, after its phase budget check, the runner (the session or the queue script) does a cheap check over what the phase left behind, using no model tokens. When one of these signs shows and at least two phases are left, it runs the retro on that phase alone, then the applier on the run branch, and only then starts the next conductor:

- the phase report's *Inefficient* line is not *none*
- a worker reached its 40-call reminder having written nothing (the hook-fire log)
- a hook fired more than about 5 times in the phase
- a transcript has a gap of more than 5 minutes (the token report's last section)
- the phase cost more than about 1 times the forecast's phase price

The retro and applier work as they do at the end of a run, with three differences:

- **Scope:** the retro measures that phase's sessions only: the conductor and its workers.
- **Where fixes land:** the applier commits to the run branch, not to `main`. Its fixes and ledger entries merge with the run.
- **Skips:** a plan whose own **May edit** lists touch the paths an unattended fix may change (`scripts/hooks/`, `scripts/brief.ts`, `.claude/agents/`) skips the check. Its units and the fixes could edit the same file.

The end-of-run retro stays. It covers the planning sessions and the whole run, and it leaves out what an in-run retro already applied.

**Example:** in the knowing-frames run, KN1 reached the 40-call reminder with nothing written in phase 2. A check after P2 would have run a retro on P2. The no-write nudge from that run's tips would then have been in force for P3 to P5, three phases of rows units.

## Non-goals

- **Not optimization units inside the phases.** A unit that measures phase N runs in phase N+1, so its fixes help from phase N+2 at the earliest. It also takes one of the phase's four places, and it can clash with the plan's files, which the planner can't foresee.
- **Not a retro after every phase.** Both retros so far found one qualifying cause per run, so most phases would come back with *no findings*.

## Open questions

1. **Which signs, at what thresholds?** The list above is a first guess.
   **Recommendation:** start with the list, and record each trigger and whether its retro found anything in a ledger line, so the thresholds can be set from data. Confidence **low**: nothing has been measured yet.
2. **Does the next phase wait for the retro and applier?**
   - **Wait:** the fix is in force from phase N+1, and the time is on the critical path, roughly 10 to 20 minutes when it triggers.
   - **Run it beside phase N+1:** no wait, but the fixes help from phase N+2, so only in plans of four phases or more.

   **Recommendation:** wait. It runs only when a sign shows, and a fix that reaches the next phase is the whole point. Confidence **medium**.
3. **Should the phase budget check count it?**
   **Recommendation:** yes. Forecast the retro and applier's cost from the ledger's history of triggered retros, and skip the check when the phase budget check leaves no room. Confidence **medium**.
4. **Who runs it?** The runner, as a step between phases, or the conductor, as its phase's tail.
   **Recommendation:** the runner. The conductor's context would pay for the retro's report, and a tail can't measure the conductor's own session before it ends. Confidence **high**.
5. **What if a fix on the run branch conflicts with a ledger change on `main` at merge?** Another run's applier may have written the ledger in the meantime.
   **Recommendation:** treat the ledger as a file a tool writes. Its entries are separate H3s, so the run merger keeps both sides and renumbers clashing `OPT-NNN` ids. Confidence **medium**.
6. **How many phases left make it worth it?**
   **Recommendation:** two or more after the current phase. Confidence **low**.
