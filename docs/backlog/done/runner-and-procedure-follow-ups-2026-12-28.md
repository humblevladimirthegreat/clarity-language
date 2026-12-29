---
{
  "epic": "follow-ups.md",
  "after": [
    "runner-project-settings"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "workflow"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 26 follow-ups in the runner, in the procedure pages and the hooks that repeat them, and in the standing epics, the optimization ledger and the notes.

*Its items are quoted as they were found: phase 1 [checks each one](../../../runner/docs/conducting.md#check-items) before its work map.*

It runs at `xhigh` for Part 1: the runner is on the always-review list, and a fault in its stops or its spend shows only in a later run.

It is not cloud-safe, since the advice on `parallel` reads this machine's own load.

It waits on `runner-project-settings`, which changes the same runner files and is under way. The stories behind that one (`runner-own-rules`, `runner-own-folder` and later) change or move them too, and `run-background-waits` and `recall-check-back-on` name `conducting.md`, `planning.md` and `phase-owner.md`; it does not wait on those, and the one built second rebases.

In Part 1, take the failed abort first: it stops the whole runner.

Most items of Part 2 and two of Part 3 come from a retro whose applier left them for the user, with its reason quoted. The user's priority on this story is the word they waited for; an item that still needs a choice of its own is sent on.

The item on the scratch branches of `origin` is the user's to do, since no phase owner pushes.

Parts, in order: Part 1, The runner; Part 2, Procedures and the hooks that repeat them; Part 3, The standing epics, the ledger and the notes.

## Part 1: The runner

**Items:**

- 2026-12-27 (host-sleep-and-the-runner P1): the advice on `parallel` counts a stop of the machine as calm time: `weight` in `scripts/lib/machine-load-report.ts` gives a sample its whole `intervalS`, so the first sample after a two-hour sleep adds two hours at its number of stories, by itself nearly the two hours (`ADVICE_MIN_SECONDS`) a `raise` needs. A sample whose `intervalS` is over `STOP_INTERVAL_S` (`scripts/lib/machine-stops.ts`) should weigh nothing; the fixture of `scripts/lib/parallel-advice.test.ts` stands each sample for ten minutes and needs shorter ones.
- 2026-12-27 (retro of `solver-keeps-clingo-runs.md`): a story that ends with no code, as its Definition of Done allows, still closes its ledger opportunity as fixed: `closeOpportunity` in `scripts/lib/run-queue-standing.ts` sets `done` for every merged story. So `solver-change-asks-every-question` in `docs/meta/optimization-ledger.md` will read `done` once that story merges, though nothing was built and a solver change still costs about 4 minutes in `solver-laws` and `truth-check`. Have such a story say so in a form the function reads, so that it sets `open` or `dismissed`, and correct that opportunity's status and estimate.
- 2026-12-27 (`runner-recordings`, phase 2): an abort that the runner can't carry out (git refuses its tag) stops the whole runner, where `stops.md` says it stops the story alone. The abort's mark stays on the record, and `pickNext` takes a story with that mark up even while it is stopped (`aborting` in `scripts/run-queue.ts`), so the runner tries again at once, fails again, and the second story stop with no merge between ends the run with exit 3. `scripts/lib/run-recordings/scenes/stop-abort.jsonl` shows it, marked with what should happen: pass a story over whose abort has failed until the user resumes it
- 2026-12-27 (`runner-recordings`, phase 2): a story resumed after its `npm ci` failed, or after the runner died during one, starts its next phase with packages that do not match its lockfile: `syncWorktree` in `scripts/lib/run-queue-phases.ts` runs only after the worktree is made and after a rebase, and the branch holds all of main by then. `stop-install.jsonl` and `restart-install.jsonl` under `scripts/lib/run-recordings/scenes/` show it, marked with what should happen: check the packages before each phase too
- 2026-12-27 (`runner-state-table`, phase 2): a runner that dies in the gate or in a gate fix loses what the phase's owner and the fix cost: `phase-started` says that the owner returned, but its spend is written only with `phase-ended`, and the rest of the phase then measures from its own start (`recordEnd`, `scripts/lib/run-queue-phases.ts`). The work is not lost, only its `spent` entry, so the story reads cheaper than it was. Write the owner's spend as it returns.

**Files:** `runner/src/lib/machine-load-report.ts`, `runner/src/lib/machine-stops.ts`, `runner/src/lib/parallel-advice.test.ts`, `runner/src/lib/run-queue-standing.ts`, `docs/meta/optimization-ledger.md`, `runner/src/run-queue.ts`, `runner/src/lib/run-recordings/scenes/stop-abort.jsonl`, `runner/src/lib/run-queue-phases.ts`

## Part 2: Procedures and the hooks that repeat them

**Items:**

- 2026-12-24 (retro of `solver-interpreter-follow-ups-2026-12-24-2.md`): `.claude/agents/phase-owner.md` (*Check a cluster scoped*, line 15) cites `conducting.md#checks`, a section that page does not have: `npm run -s procedure -- conducting#checks` exits 2. The scoped check is described under `#quiet-verification`.
- 2026-12-25 (`one-bash-hook`, phase 1): `docs/meta/procedures/optimizations.md` lets the applier register a new nudge-only hook in `.claude/settings.json`; for a Bash call that is now a rule in `RULES` of `scripts/hooks/bash.mjs` (`docs/meta/code-layout.md#hook-launcher`), and `launch.test.ts` fails on a second hook wired there. Say so on the page, or keep `bash.mjs` out of what the applier may change unasked.
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_form-guess-runs.md` sketch 3): *Stop and alert* in `docs/meta/procedures/conducting.md` does not say which check shows that a parking phase's tree is green, so one ran a full `verify` right after its scoped check had passed: 7.9 critical-path minutes. Say that in a run `npm run verify -- --since main` is enough, and that the phase that lands the story runs the full one. The retro would keep the full `verify` for a park that changed `src/` or `data/` (medium). Needs-user reason: "it skips a full check at a park".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_forms-trade-source-text.md` sketch 3): seven leaves that edited only test files each ran a scoped check side by side, waited for memory and test slots, and three failed on `tsc` alone; the owner then checked the merged work anyway. About 12 critical-path minutes. In *The prompt* (`docs/meta/procedures/conducting.md#running-with-subagents`), let the brief of such leaves say *no `verify -- --changed`* when several run at once: each ends with `npm run -s typecheck` and `npm test -- FILE`, and the owner runs one scoped check after the merge. The page allows this now only for a change that one tool writes. Needs-user reason: "it drops a check each leaf runs now".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_hygiene-reword-queue-pages.md` sketch 1 and `tips-from_summaries-templates.md` sketch 3): a phase with one cluster left, whose next check is the full `verify`, starts a baseline and waits for it, though nothing later reads it: 5.6 and about 6 critical-path minutes in two runs. In *Quiet verification* and the last sentence of *Resuming* (`docs/meta/procedures/conducting.md`), let such a phase start none. When the full `verify` fails on an error outside the lines the story changed, it runs `npm run verify -- --baseline --reuse` then and checks again, as a docs-only story does. A story whose Definition of Done names `engine-diff -- --diff` keeps its start save. Both retros recommend it, the wider rule for every one-cluster phase at low confidence. Needs-user reason, in both: "it drops the start baseline, a step of the procedure, for some phases".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_page-parser-differences.md` sketch 3): scoped and full verifies after parser edits failed on checks that take seconds: about 10 critical-path minutes and 150k weighted tokens in one run. Add to the `parser-with-grammar` warning in `scripts/hooks/procedure-at-edit.mjs`: before the cluster's first scoped check, run `npm run -s unassigned-rows -- --write`, then `npm test -- src/parse/construction-registry.test.ts src/interpret/predicate-fns.test.ts src/grammar/word-shapes.test.ts`, then `npm run verify -- --changed --lints` until it passes. Needs-user reason: "its `--lints` step extends OPT-154, which is `regressed` and waits for the user (most of its `harm` lines are lint rounds that caught nothing), and the warning also reaches leaves, which never run a `--write`". Without the `--lints` step, and with the `--write` for owners alone, neither objection holds.
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_parser-gloss-follow-ups-2026-12-24.md` sketch 4 and `tips-from_summaries-sound-lexicon.md` sketch 2): `npm run test-doc-reads -- --write` with no file records every test: about 10 critical-path minutes in each of two runs, stopped both times with nothing kept, after a third run (OPT-125) had led to clearer help. Add `--all` to `scripts/test-doc-reads.ts`, and have `--write` with no FILE, no `--since` and no `--all` exit 2 at once and name the choices; correct the help's "about 4 minutes". Step 1 of *At the phase's end* in `docs/meta/procedures/conducting.md` names `--write --since main`, which ends at once when no test changed. Check first that no script calls the bare form. Needs-user reasons: "it makes a command that works today refuse, which is not on the unattended list", in both.
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_solver-group-words.md` sketch 1): after a full `verify` that failed only on stale read-by blocks, a Done item's `verify -- --since` had no pass to reuse and ran whole, 9.8 critical-path minutes, where the full `verify` again takes about 5.2 and then serves the item through `--reuse`. Say in the closing steps of `docs/meta/procedures/conducting.md` and in *Check a cluster scoped* of `.claude/agents/phase-owner.md`: when the full `verify` failed only on stale generated blocks and a Done item names `verify -- --since`, regenerate, commit, run the full `verify` again, then the item with `--reuse`. Needs-user reason: "it changes the rule that a phase runs the full verify again only when no later step runs one".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_solver-interpreter-follow-ups-2026-12-24-2.md` sketch 3): a last cluster's failed scoped check was run again in full just before the full `verify`: about 4.4 critical-path minutes in one run. In *Check a cluster scoped* of `.claude/agents/phase-owner.md`: when the last cluster's scoped check fails after `engine-diff` has run, fix it, run the failed tests and lints by name, commit, and let the full `verify` be the rerun. The retro is not sure (low): it would first see whether the `interpret-tests` warning (now OPT-213) makes such failures rare, so drop this item if it has. Needs-user reason: "it drops a scoped check, though the full `verify` that follows covers it".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_solver-laws.md` sketch 3): a phase ran the full truth check and every law on a solver that the next phase was going to change, and any solver change asks every question again: about 14 critical-path minutes. In `docs/meta/solver.md` (*The truth check*, *The laws*) and the solver warnings of `scripts/hooks/procedure-at-edit.mjs`, say: while a later cluster or phase will still change the solver, run `truth-check -- --rows ID…` and `solver-laws -- --sentences FILE` on what the change touches, and both checks whole once, after the story's last solver change; the handoff says that they are still to come. Needs-user reason: "it moves a full check from each phase to the story's last solver change".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_solver-small-readings.md` sketch 1): a phase owner has no tool to stop its own background task: `scripts/hooks/deny-pattern-kill.mjs` (line 66) tells it to use `TaskStop`, which the `tools:` line of `.claude/agents/phase-owner.md` does not list. One run spent about 78k weighted tokens stopping two tasks by process group. Add `TaskStop` to that line. No run has yet tried the tool in a phase owner. Needs-user reason: "it changes which tools an agent may use".
- 2026-12-27 (retro of `hygiene-wrong-findings.md`): `docs/meta/procedures/planning.md` (lines 24 and 40) has the last phase of each story that lands add *story `x.md` landed <date>* to its epic's Status line, but the Status line of the standing epic `hygiene.md` names only 2 of its 42 stories in `docs/backlog/done/`, and this run's owner added none for that reason. *A story that lands* in `docs/meta/procedures/conducting.md` does not name the step. Say in `planning.md` that a story of a standing epic adds no clause, since `docs/backlog/done/` lists it.

**Files:** `.claude/agents/phase-owner.md`, `runner/docs/optimizations.md`, `.claude/settings.json`, `runner/src/hooks/bash.mjs`, `docs/meta/code-layout.md`, `runner/docs/conducting.md`, `runner/src/hooks/procedure-at-edit.mjs`, `scripts/test-doc-reads.ts`, `docs/meta/solver.md`, `runner/src/hooks/deny-pattern-kill.mjs`, `runner/docs/planning.md`

## Part 3: The standing epics, the ledger and the notes

**Items:**

- 2026-12-24 (`solver-word-test`, phase 5): a change to a build job's entry leaves its record in `scripts/lib/build-job-reads.json` out of date, and no check says so: phase 1 changed `scripts/page-readers.ts`, and until phase 5 every build ran the `page readers` job with no key, named only in a `build cache:` line of `tmp/logs/build-last.log`. `npm run verify -- --since main` fails on a changed test with no current record; have it fail the same way on a build job whose entry the branch changed, naming `npm run build-job-reads -- --write "<label>"`.
- 2026-12-24 (retro of `form-guess-test.md`): the *Cost* table of `docs/backlog/stories/form-guess-runs.md` is out of date: it says about $35, $85 and $105 for `shortlist`, `strong` and `possible`, where the command's dry runs estimate $83, $147 and $165. `shortlist` is over twice its figure, which the story reads as a fault in the batches to find before running, but the cause is known: each taught form needs its own summaries, so taught forms can't share calls. Put the new figures and that cause in the table before the story starts, and say that `strong` and `possible` need `--over-cap`.
- 2026-12-25 (retro of `hygiene-split-conducting-backlog-tables.md`): the probe of `OPT-083` in `docs/meta/optimization-ledger.md`, `report /mem-guard|crash|out of memory/i`, misses a phase report that says *the memory guard stopped the first full verify*, so the triage ruled the entry out in a run where the guard did stop a job. Add `memory guard` to its pattern.
- 2026-12-25 (retro of `hygiene-reword-queue-pages.md`): the scratch branches `probe/cloud-push-probe` and `probe/cloud-push-probe-p1` are still on `origin`, for the user to delete. `docs/meta/procedures/cloud-runs.md` was the page that said so of the first, and the story's rewording dropped the note.
- 2026-12-25 (retro of `forms-trade-source-text.md`): the probe of OPT-132 in `docs/meta/optimization-ledger.md` (`report /leaf .*context threshold/i`) misses a report line about *leaves* (`leaves L7 … and L8 … stopped at their context threshold`), so the triage ruled the entry out for a run that may have exercised it. Match `/lea(?:f|ves) .*context threshold/i`.
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_hygiene-refill-2026-12-25.md` sketch 2): the hygiene refill read the evidence of findings before it ruled their groups out: about 70k weighted tokens. In `docs/backlog/epics/hygiene.md`, `## Refill`, *The stories*, step 3 (**Rank**): choose the groups from the counts and messages alone, before reading code; print `smells` as a count per rule and `soft-target` as a count; take one command for `one-reader`, since each such story edits `scripts/lib/command-readers.ts`; before outlining a file to split, ask whether an open story's change belongs in it, even when the story does not name the path. Needs-user reason: "it changes a standing epic's spec".
- 2026-12-26 (optimization-refill-2026-12-25, tips `tips-from_optimization-refill-2026-12-23-2.md` sketch 2): the lookup scout timed whole runs again and again for gains too small to see in the machine's noise: about 45 critical-path minutes. In `docs/backlog/epics/optimization.md`, `## Refill`, lenses S1 and S2: for a candidate whose expected gain is under about 10% of the command's run, the evidence is the call count, the time inside the function old and new, and a CPU profile. Whole runs are timed once, at the end, with every prototype in, at most three pairs a command, and a disturbed pair is repeated once at most. Needs-user reason: "it changes a standing epic's spec, and what evidence an `auto` story rests on".
- 2026-12-26 (retro of `cache-records-fresh.md`): `cache-records-fresh` deleted `scripts/build-job-reads.ts` and `scripts/lib/build-job-reads.json`, since each build job now records what it reads as it runs, but three texts still ask for them. Remove two items of this file, which have nothing left to fix: `solver-word-test`, phase 5 (a check on a build job's out-of-date record) and the retro of `claims-solver-in-shares.md` (record `grammar exceptions` and `page readers`). Close `OPT-203` in `docs/meta/optimization-ledger.md`, which watches `build-job-reads -- --write`.
- 2026-12-27 (`hygiene-trim-solver-layout-pages`, phase 1): one open opportunity of `docs/meta/optimization-ledger.md` names `docs/meta/solver.md` (*Gaps and known wrong answers*) as the place for its fix, and that section is now `docs/meta/truth-check.md#truth-gaps`. Only the applier and the user edit the ledger, so whoever next applies from it points the **Change:** line at the new page.

**Files:** `scripts/page-readers.ts`, `docs/meta/optimization-ledger.md`, `runner/docs/cloud-runs.md`, `docs/backlog/epics/hygiene.md`, `scripts/lib/command-readers.ts`, `docs/backlog/epics/optimization.md`, `docs/meta/solver.md`, `docs/meta/truth-check.md`

## Dropped

- *an abort that the runner can't carry out (git refuses its tag) stops the whole runner*: fixed by `afaff81ea` (`runner-state-table` C2, C3), after which a failed abort stays stopped until the user resumes it. `stop-abort.jsonl` holds the runner to that, and no scene marks a fault any more; this story corrects the scene's description, which still told the old behavior.
- *a story resumed after its `npm ci` failed, or after the runner died during one*: fixed by `afaff81ea` too. The runner checks the packages before each phase, and `stop-install.jsonl` and `restart-install.jsonl` hold it to that.
- *`.claude/agents/phase-owner.md` (`Check a cluster scoped`, line 15) cites `conducting.md#checks`*: the citation went with `de91b1794`, and the file now cites `conducting.md#quiet-verification`.
- *a change to a build job's entry leaves its record in `scripts/lib/build-job-reads.json` out of date*: `788bf1ef1` (`cache-records-fresh` C1) deleted that file, and each build job records what it reads as it runs.
- *the `Cost` table of `docs/backlog/stories/form-guess-runs.md` is out of date*: that story is done (`6c3e54373`), so nobody plans a run by its table any more.
- *the scratch branches `probe/cloud-push-probe` and `probe/cloud-push-probe-p1` are still on `origin`*: for the user to do, since no phase owner pushes: `git push origin --delete probe/cloud-push-probe probe/cloud-push-probe-p1`. The clone's last fetch still lists both.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix has a test or a recorded scene that shows it
- Part 1: `npm test -- runner/src/run-queue.test.ts runner/src/lib/run-queue-standing.test.ts runner/src/run-queue-standing.test.ts runner/src/lib/parallel-advice.test.ts` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: no two pages say two things about a step a fixed item changed
- Part 2: `npm test -- runner/src/hooks/procedure-at-edit.test.ts runner/src/hooks/deny-pattern-kill.test.ts` passes
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: `npm test -- runner/src/backlog.test.ts scripts/backlog-data.test.ts` passes
- `npm run verify -- --changed`
