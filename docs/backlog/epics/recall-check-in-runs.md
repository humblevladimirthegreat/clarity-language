# Recall check in runs: fast enough, run by the right agent, and waited on safely

**Superseded in part, 2026-12-31:** the check this epic turns back on is gone. The English helper's prompt now shows every closed word and root, and [a test of a few seconds in `npm test`](../../meta/procedures/english-helper.md#regression-net) holds that, with no baseline, so parts 1, 2 and 4 have nothing left to build. Only part 3 is open (`run-background-waits`): it is about any long call that outlives a turn, and the recall check is its example.

**Status:** READY, 2026-12-07. Written at the user's request after `agent-summaries` phase 2 stopped with *report missing*. User decisions, 2026-12-07: the recall check is paused in runs until this epic lands (commit `b53a2910e`); the conductor alone runs the check in a run (decision 1); the in-run check stays the full check (decision 2); `conduct` resumes a conductor that exits without a report once, and a second miss names the dirty unit worktrees (decision 3).

**Related:** [english-helper.md](../../meta/procedures/english-helper.md#regression-net) (*Regression net*), [planning.md](../../../.runner/node_modules/story-runner/docs/planning.md#what-a-plan-holds) (*How a story is built*), [conducting.md](../../../.runner/node_modules/story-runner/docs/conducting.md#running-with-subagents) (step 5, the recall paragraphs), [stops.md](../../../.runner/node_modules/story-runner/docs/stops.md#stops) (*Stops*), `.claude/agents/conductor.md` (the background-Bash and recall items), `.claude/agents/worker.md`, `scripts/english-helper-recall.ts`, `.runner/node_modules/story-runner/src/lib/heavy-lock.mjs` (the recall lock), `.runner/node_modules/story-runner/src/conduct.ts`, `.runner/node_modules/story-runner/src/unit-worktree.ts` (`merge` waits on the recall lock). Stories `harness-diff-wait.md` (the same `--wait` pattern for `engine-diff`) and `heavy-build-machine-cap.md` (machine load across runs).

**Areas:** `workflow`

**Design authority:** *none* (tooling, agent rules and runner; the check's metrics, tolerances and baseline files unchanged).

## Problem

`npm run english-helper-recall -- --check` is the English helper's regression net ([english-helper.md](../../meta/procedures/english-helper.md#regression-net)). Runs used it in two places: the conductor at a phase's start and end, and, by the `agent-summaries` plan's digest, every unit that edits `src/english-helper/`. Three problems met in one phase:

1. **The check got slow.** Foreground `--check` calls in session transcripts took about 70 s on 2026-11-11 to 11-13, 110-170 s on 11-18 and 11-24, about 400 s on 12-01 (nine calls, 376-439 s), and 383-668 s on 12-02 and 12-03. On an idle machine it now sits near the Bash tool's 600 s cap; with six units and the conductor's own check running on 12 cores, the conductor's start check took 13 minutes (16:01 to 16:14 on 2026-12-07). The jump falls between 11-24 and 12-01; `english-helper-closed-forms.md` landed its phases 2 and 3 on 11-30, which is a lead, not a finding.
2. **Every helper unit ran its own copy.** The recall lock is per checkout (`.runner/node_modules/story-runner/src/lib/heavy-lock.mjs`), so a unit worktree's check and the conductor's run side by side and load the same machine.
3. **A wait inside `claude -p` killed the phase.** Unit S5 ran the check in the foreground with a 600000 ms timeout; it ran past it, the harness moved it to the background, and S5 ended its turn to wait. The harness marked S5 finished and told the conductor it was *waiting on its own background work* and *may resume on its own*. The conductor ended its turn to wait, and one second later its `claude -p` process exited 0: print mode waits for running agents (`CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS=0` in `.runner/node_modules/story-runner/src/conduct.ts`), not for a finished agent's own background call. The check was killed, S5's edits were left uncommitted in its worktree, no report was written, and the runner stopped with `phase 2 failed: conduct: FAIL report missing`. `.claude/agents/conductor.md` already forbids a conductor to end its turn with only its own background Bash running; nothing covers a worker's, or a unit that says it is waiting.

## Goals

- The full `--check` finishes in under 2 minutes on an idle machine, with the same report, log and exit code as today for the same tree.
- In a run, the check runs only where decision 1 puts it, at most one at a time per run, and every agent that runs it waits for it in a way that survives `claude -p`.
- No agent in a run ends its turn while a call of its own still runs in the background; and when a conductor's process exits without a report anyway, the phase is recovered or stopped with a reason that names the cause (decision 3).
- The pause notes added in `b53a2910e` are removed, and the procedures say how runs use the check.

## Non-goals

- Changing what the check measures, its tolerances, or the baseline files (unless decision 2 says otherwise for the in-run check).
- The paid model eval (`english-helper-eval`).
- Capping heavy builds across checkouts (`heavy-build-machine-cap.md`).

## Design

### Part 1: speed

Profile one `--check` on an idle machine by set (doc, checkpoint, wild) and by stage (analyzer, prompt build, coverage, `--verify` on checkpoint answers), and record the split in this epic. Then make it faster without changing any number it prints: the candidates are work repeated per sentence that can be done once per run (loading pages, building the prompt's shared sections, parser warm-up), the sets run in parallel processes, and caches keyed by input. Proof: on a fixed commit, the report, `tmp/logs/english-helper-check.log` and `tmp/out/english-helper-recall.csv` are byte-for-byte the same before and after, and the wall time is logged in the check's summary line from now on, so the next slowdown shows.

### Part 2: who runs it in a run

The conductor alone runs the check in a run (decision 1): the start check when `main` moved the helper's inputs, and the end check after the merge, as `conducting.md` step 5 says. A unit that edits the helper's inputs runs its tests (`analyze.test.ts` runs `cases.tsv`) and no recall check. The planning rule (*The plan section*), conducting step 5, `.claude/agents/conductor.md` and the brief digest say so, and a plan's digest never tells a unit to run the check. The in-run check stays the full check (decision 2).

### Part 3: waiting safely in `claude -p`

- `.claude/agents/worker.md`: never end your turn while a call of yours runs in the background. A long check that may pass the Bash cap is run so it cannot: for the recall check, start it in the background and block on `npm run english-helper-recall -- --wait` in the foreground, rerunning `--wait` when it times out (the conductor's pattern today).
- `.claude/agents/conductor.md`: a unit whose notification says it is waiting on its own background work counts as no running worker. The conductor does not end its turn on it; it sends the unit a message to block on that work in the foreground and report.
- `.runner/node_modules/story-runner/src/conduct.ts` (decision 3): when the process exits with no report written during the run, it resumes the same session once (`claude -p --resume <session>`, same agent, model, effort and environment) with a prompt that says the process ended without a report and the phase's units may have been cut off, so the conductor checks each unit worktree, relaunches or continues what is unfinished, and writes its report. The resume appends its own line to `tmp/state/full-runs.jsonl`, so the retro counts it. When the report is still missing, the result line, and so the runner's stop reason, also names each unit worktree of the run with uncommitted changes (`unit-worktree list`). [stops.md](../../../.runner/node_modules/story-runner/docs/stops.md#stops) and the launcher's header say so.

### Part 4: turn it back on

Remove the pause notes from `planning.md` (*The plan section*), `conducting.md` (step 5), `.claude/agents/conductor.md` and `english-helper.md` (*Regression net*), with the rules parts 2 and 3 set. Runs after parts 1 to 3.

## Open decisions

1. **Who runs the check in a run.**
   - (a) The conductor only: the start check when `main` moved the helper's inputs, and the end check after the merge, as `conducting.md` step 5 says today. Units run their tests (`analyze.test.ts` runs `cases.tsv`) and no recall check.
   - (b) Also each unit that edits the helper's inputs, in its worktree, before it reports (the `agent-summaries` digest).
   - (c) Units run a smaller check (one set, or the sentences whose inputs the unit changed), the conductor the full one.

   **Recommendation (medium):** (a). Per-unit checks multiply the slowest step of a phase by the number of helper units and all run at once; the end check after the merge still names the sentences that dropped, which points at the unit that caused it. (c) needs a sentence-to-input map the check does not have.

   **User decision (2026-12-07):** (a).

2. **If part 1 cannot bring the check under 2 minutes**, may the in-run check score less?
   - (a) No: the in-run check stays the full check, and runs wait for it.
   - (b) Yes: in a run it skips the doc set, which is in-sample and guards only breakage ([english-helper.md](../../meta/procedures/english-helper.md#regression-net)); the full check stays for hand runs and baselines.

   **Recommendation (low):** (a) until part 1's profile says where the time goes; the doc set is about 1,940 of 2,700 sentences (430 of them new since the baseline), so if it is the bulk, (b) is the cheap fallback. Part 1's numbers settle this.

   **User decision (2026-12-07):** (a). If part 1 misses the target, its numbers go to the user as a new decision rather than to a plan.

3. **The launcher when a conductor exits without a report.**
   - (a) Rules only (part 3); `conduct` stays as is, and the runner stops as it did here.
   - (b) `.runner/node_modules/story-runner/src/conduct.ts` resumes the same session once (`claude -p --resume <session>`) with a prompt that says the process ended without a report and the phase's units may have been cut off, so the conductor checks each unit worktree, relaunches or continues what is unfinished, and writes its report; a second miss stops the runner as today.
   - (c) As (b), and the stop reason also names each unit worktree with uncommitted changes.

   **Recommendation (medium):** (c). Rules depend on the model reading a harness note the way the rule means it, and this failure came from a conductor that followed the note; one resume costs a cold start, against a stopped run and a manual resume. Naming the dirty worktrees makes a second miss quick to diagnose.

   **User decision (2026-12-07):** (c).
