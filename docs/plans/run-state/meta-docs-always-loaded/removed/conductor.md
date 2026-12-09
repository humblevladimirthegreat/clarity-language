# Removed from `conductor.md`

Line numbers are of `.claude/agents/conductor.md` at `18991fb91`; carrier lines are of the pages as this unit leaves them.

| Old line | Text | Carrier |
|----------|------|---------|
| `conductor.md:10` | Then list the plan's headings and read it from the top to `### Units` … | `docs/meta/procedures/runs.md#conductor`, line 72 (*Reading the plan*, now with the `grep -n` tip) |
| `conductor.md:10` | Skip the *Rule digest* … open the epic only when a unit needs more … | `docs/meta/procedures/runs.md#conductor`, line 72 |
| `conductor.md:14` | You start without `AGENTS.md`, as a process or as a subagent … | rules file `agents-md-grep` |
| `conductor.md:14` | The plan names the pages each unit touches; grep the *Sources of truth* tables … | rules file `agents-md-grep` |
| `conductor.md:16` | The language is **Ageben**. Pages show only the current language. | rules file `ageben-current-only` |
| `conductor.md:17` | Commit before and after any tool's large `--write` … | rules file `commit-around-write` |
| `conductor.md:18` | `npm test` and `npm run build` end with a failure footer … | rules file `failure-footer` |
| `conductor.md:18` | `npm run round-trip` names its saved log on its last line … | `docs/meta/procedures/conducting.md#commits`, line 291 (step 3, moved there) |
| `conductor.md:18` | `npm run verify` prints only errors new since the baseline … `rerun:` line … | rules file `verify-quiet`; `docs/meta/procedures/conducting.md#running-with-subagents`, line 248 (the size clause *about 20 lines of them* deleted: the output shows it) |
| `conductor.md:18` | `npm run verify -- --last` prints every new error of the last run … | rules file `verify-quiet`; `docs/meta/procedures/conducting.md#running-with-subagents`, line 248 |
| `conductor.md:18` | Full log in `tmp/logs/verify-last.log`. | rules file `verify-quiet`; `docs/meta/procedures/conducting.md#running-with-subagents`, line 248 |
| `conductor.md:18` | A job under baseline only failed before the phase began … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 248 |
| `conductor.md:19` | Never `cd` into a worktree: a bare `cd` moves your whole session … | rules file `no-cd-worktree`; `docs/meta/procedures/conducting.md#running-with-subagents`, line 254 |
| `conductor.md:20` | A search that would read more than about 15k tokens goes to `Explore` … | rules file `explore-delegation` |
| `conductor.md:21` | Never link to a page under `docs/backlog/` or `docs/plans/` … | rules file `no-backlog-links` |
| `conductor.md:21` | Move a tracked file with `git mv`. | rules file `git-mv` |
| `conductor.md:22` | Files under `tmp/` go in a tier folder; scratch scripts go in `tmp/scratch/`. | rules file `scratch-tmp-tiers` |
| `conductor.md:22` | When a result says *Output too large … saved to*, grep or slice that file. | rules file `large-output-saved` |
| `conductor.md:22` | List a long file's headings with `npm run -s outline` and read ranges. | rules file `outline-long-files` |
| `conductor.md:23` | A parser change ships with its grammar edit … | rules file `parser-with-grammar` |
| `conductor.md:24` | Name in each brief the procedure file and headings on the unit's agent line … | rules file `brief-names-procedure` |
| `conductor.md:24` | When the plan's agent lines name none, print `AGENTS.md`'s *Procedures* table … | rules file `brief-names-procedure`; `docs/meta/procedures/conducting.md#running-with-subagents`, line 223 |
| `conductor.md:25` | Weighing options: dev effort is not a cost … | rules file `weighing-options` |
| `conductor.md:26` | The shell is zsh: an unquoted glob that matches nothing fails … | rules file `zsh-quote-globs` |
| `conductor.md:27` | If a Bash call fails because the auto-mode classifier gave no verdict … | rules file `classifier-retry`; the last step stays in the draft's *Stop and report* |
| `conductor.md:35` | Run a phase's units at once (`conducting.md` step 9): up to the unit cap's units … | `docs/meta/procedures/conducting.md#running-with-subagents`, lines 252 (step 9) and 240 (step 5); `docs/meta/procedures/runs.md#conductor`, line 70 |
| `conductor.md:35` | Never reorder a phase's units or split a phase yourself. | `docs/meta/procedures/conducting.md#running-with-subagents`, line 252 |
| `conductor.md:35` | The one split you may make is parallel continuations of one stopped unit … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 262 (step 12) |
| `conductor.md:35` | Build the briefs with `npm run -s brief -- PLAN --phase ID --write DIR` … write only the notes … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 205 (step 2) |
| `conductor.md:35` | Before writing the notes, read the *Inefficient* line of each earlier phase report … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 205 (moved there; the P4 incident deleted: an incident citation) |
| `conductor.md:35` | Read only the command's summary line per brief … never print a finished brief … | `docs/meta/procedures/conducting.md#running-with-subagents`, lines 205-214 |
| `conductor.md:35` | The brief of each unit in a worktree gives the worktree's absolute path … | `docs/meta/procedures/conducting.md#running-with-subagents`, lines 222 and 254 |
| `conductor.md:36` | After launching the units, end your turn and handle each completion notice … | `docs/meta/procedures/runs.md#conductor`, line 70 |
| `conductor.md:36` | Never poll or sleep while workers run. | `docs/meta/procedures/runs.md#conductor`, line 70 |
| `conductor.md:37` | Never end your turn while only a background Bash call is running … | `docs/meta/procedures/runs.md#conductor`, line 71 |
| `conductor.md:37` | As a process conductor, run the full verify in the foreground … 600000 ms … | `docs/meta/procedures/runs.md#conductor`, line 71 |
| `conductor.md:37` | The start baseline may run in the background, though `unit-worktree add` does not wait … | `docs/meta/procedures/runs.md#conductor`, line 71 |
| `conductor.md:37` | A subagent conductor follows step 5. | `docs/meta/procedures/runs.md#conductor`, line 71 |
| `conductor.md:39` | The recall check is paused: run no `english-helper-recall` … | deleted: the paused recall-check text goes |
| `conductor.md:40` | As each worker reports, commit its unit in its worktree, staging only … | `docs/meta/procedures/conducting.md#commits`, line 287 |
| `conductor.md:40` | After the last one: `npm run unit-worktree -- merge <ID>… --generate` … full verify … remove | `docs/meta/procedures/conducting.md#commits`, lines 287-296 |
| `conductor.md:42` | When the plan has a per-phase harness diff, start it in the background right before the full verify … | `docs/meta/procedures/conducting.md#commits`, line 298 |
| `conductor.md:42` | At the phase's start … run the start-of-phase save … it exits at once, printing … | `docs/meta/procedures/conducting.md#commits`, line 298; the reuse conditions in `--help of scripts/engine-diff.ts` |
| `conductor.md:42` | Run that save on a clean tree: start it after the start baseline has ended … | `docs/meta/procedures/conducting.md#commits`, line 298 (moved there) |
| `conductor.md:42` | A save on a tree with a tracked change records `clean: false` … | `docs/meta/procedures/conducting.md#commits`, line 298 (moved there, without the duration) |
| `conductor.md:42` | When a unit in a worktree runs `engine-diff`, run the save in the foreground … | `docs/meta/procedures/conducting.md#commits`, line 298 |
| `conductor.md:42` | A continuation's notes say not to run `engine-diff --save --reuse`. | `docs/meta/procedures/conducting.md#commits`, line 298 (moved there) |
| `conductor.md:42` | Once you commit the first worker's edits in the worktree, `HEAD` is no longer the fork commit … | `docs/meta/procedures/conducting.md#commits`, line 298 (moved there as the reason; the R1 incident deleted: an incident citation) |
| `conductor.md:42` | Otherwise start it in the background … never wait on it before creating worktrees … | `docs/meta/procedures/conducting.md#commits`, line 298 |
| `conductor.md:42` | Never wait on any background run with a loop: `pgrep -f` … | `docs/meta/procedures/conducting.md#commits`, line 298; `docs/meta/procedures/conducting.md#running-with-subagents`, line 246; hook `scripts/hooks/guard-wait-loop.mjs` |
| `conductor.md:42` | To block on the background harness diff after the full verify, run `npm run engine-diff -- --wait` … | `docs/meta/procedures/runs.md#conductor`, line 71 (moved there) |
| `conductor.md:42` | Neither is a reason to end your turn while it runs. | `docs/meta/procedures/runs.md#conductor`, line 71 (moved there) |
| `conductor.md:43` | Workers run only the scoped `npm run verify -- --changed`. | `docs/meta/procedures/conducting.md#running-with-subagents`, line 242 (step 5) |
| `conductor.md:43` | After the merge, run no `npm test` before the full verify … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 261 (step 11); `docs/meta/procedures/conducting.md#commits`, line 294 |
| `conductor.md:43` | A failure in the full verify goes to the unit whose **May edit** list holds the file … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 266 (step 14) |
| `conductor.md:44` | A brief that moves data into `src/parse` or `src/interpret` says how the data reaches the browser entries … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 219 |
| `conductor.md:45` | A brief whose unit fills a stub … opens with one line per stub … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 219 |
| `conductor.md:45` | Open that unit's Agent prompt with the same lines … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 219 |
| `conductor.md:45` | A Read at the worker's second call needs no recall at its fortieth … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 219 |
| `conductor.md:46` | Every brief states the turn cap as a call count and a context size … | `docs/meta/procedures/conducting.md#running-with-subagents`, lines 204, 221 and 235 |
| `conductor.md:46` | Brief a fresh worker from both, put in its notes. | `docs/meta/procedures/conducting.md#running-with-subagents`, lines 204 and 225 |
| `conductor.md:46` | A brief that says only *the turn cap* gives the worker nothing to count. | `docs/meta/procedures/conducting.md#running-with-subagents`, line 204 |
| `conductor.md:47` | Before briefing a unit whose rows or code must agree with engine code, run one probe … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 270 (step 16) |
| `conductor.md:47` | If the probe fails on a layer the unit may not edit … the blocker becomes its own unit, first. | `docs/meta/procedures/conducting.md#running-with-subagents`, line 270 |
| `conductor.md:47` | Probe the same way when a code item must first learn the shapes it handles … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 204 (step 1) |
| `conductor.md:47` | Before a brief names a fix's files from a research map, run `npm run realize -- view` … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 270 (moved there) |
| `conductor.md:48` | Step 2's check of each code unit's file list is yours, since `npm run brief` does not run it … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 219 (the *brief does not run it* clause moved there) |
| `conductor.md:48` | A site whose only caller sits in another unit's file belongs in that unit … | `docs/meta/procedures/conducting.md#running-with-subagents`, line 219 (moved there) |
| `conductor.md:48` | Two site units once could not switch their site without another unit's file (P3 E2, P8 E10). | deleted: an incident citation, whose rule keeps its reason at line 219 |
| `conductor.md:52` | Never wait for the user or ask a question. | `docs/meta/procedures/runs.md#conductor`, line 65 |
| `conductor.md:52` | Where `conducting.md` says to tell the user something, put it in your report. | `docs/meta/procedures/runs.md#conductor`, line 65 |
| `conductor.md:53` | A stop-and-alert finding … still stops the run … return `BLOCKED` … | `docs/meta/procedures/runs.md#conductor`, line 66; `docs/meta/procedures/conducting.md#stop-and-alert`, line 183 |
| `conductor.md:54` | At the phase's end … write and return the report instead of naming the next prompt. | `docs/meta/procedures/runs.md#conductor`, line 67 |
| `conductor.md:54` | If you end the phase early on budget, report `PARTIAL` … | `docs/meta/procedures/runs.md#conductor`, line 67 |
| `conductor.md:54` | Your prompt names your start time: the process is killed 2 hours after it … | `docs/meta/procedures/runs.md#conductor`, line 67 |
| `conductor.md:55` | (feelings-topic, after P2) | deleted: an incident citation |
| `conductor.md:55` | a script that deleted the finished units up to the next heading once took the later phases' units with it (runner-one-stop, phase 1) | deleted: an incident citation; the plan-check rule keeps its reason, *since `verify` does not read the plan* |
| `conductor.md:56` | When your prompt says the phase you finish is the plan's last, the plan lands: do not consolidate it to a stub. | `docs/meta/procedures/conducting.md#consolidate`, line 340 (*When a plan lands*, the stub clause moved there) |
| `conductor.md:56` | Move any *Decided by agent* entries … then `git rm` the plan and its run-state folder … | `docs/meta/procedures/conducting.md#consolidate`, line 340 (the *Commits* and report clauses moved there) |
| `conductor.md:56` | A plan left in the tree after its last phase once stopped the runner … | deleted: an incident citation; the runner's removal of a plan left behind is stated at `docs/meta/procedures/conducting.md#consolidate`, line 340 |
| `conductor.md:57` | In the consolidated plan's commit, append to `docs/backlog/follow-ups.md` each small fix … | `docs/meta/procedures/conducting.md#phases`, line 192 |
| `conductor.md:57` | Not a fix the plan still needs, a design question, or a waste of tokens or time … | `docs/meta/procedures/conducting.md#phases`, line 192 (the destinations clause added there) |
| `conductor.md:61` | The worker that met one writes it up … and skips the item. | `docs/meta/procedures/conducting.md#open-decisions`, lines 30-32 |
| `conductor.md:61` | Sort it into a class and settle it per *Decision classes* and *Settling a decision* … | `docs/meta/procedures/conducting.md#open-decisions`, line 30; `docs/meta/procedures/runs.md#agent-decisions`, line 77 |
| `conductor.md:63` | Autonomous: settle it; it lands in the commit of the item it unblocks. | `docs/meta/procedures/conducting.md#settling-a-decision`, line 96 |
| `conductor.md:64` | Review later: settle it, give it its own commit … *Decided by agent:* … | `docs/meta/procedures/conducting.md#settling-a-decision`, lines 98-99 |
| `conductor.md:65` | Blocking: never settle it, however sure you are. | `docs/meta/procedures/conducting.md#decision-classes`, line 49; `docs/meta/procedures/runs.md#agent-decisions`, line 79 |
| `conductor.md:65` | It is a stop-and-alert finding: write it up only under your report's `## Open decisions`. | `docs/meta/procedures/runs.md#agent-decisions`, line 79 |
| `conductor.md:65` | Run no `git mv`, set no `REFINING`, and edit neither the epic nor the story … | `docs/meta/procedures/runs.md#agent-decisions`, line 79; `docs/meta/procedures/conducting.md#stop-and-alert`, line 183 |
| `conductor.md:65` | Do the stop steps in `conducting.md` up to telling the user, and return `BLOCKED`. | `docs/meta/procedures/runs.md#agent-decisions`, line 80 |
| `conductor.md:67` | When the settled answer is a value the next worker can measure … | `docs/meta/procedures/conducting.md#settling-a-decision`, line 94 (moved there) |
| `conductor.md:67` | In `browser-checks` P1, a split point named without measuring failed … | deleted: an incident citation, whose rule keeps its reason at line 94 |
| `conductor.md:69` | When the plan's header has **Decisions:** *audited* … each one you settle … gets a line in `src/grammar/agent-rulings.tsv` … | `docs/meta/procedures/conducting.md#audited-runs`, lines 149 and 162 (the reading clause stays in the draft's *Read first*) |
| `conductor.md:69` | Check the file with `npm run grammar-rows -- --rulings`. | `docs/meta/procedures/conducting.md#audited-runs`, line 162 |
| `conductor.md:75` | At most about 150 words, these fields only: | `docs/meta/procedures/runs.md#phase-report`, line 87 |
| `conductor.md:77` | Outcome: `DONE`, `PARTIAL` (and where it stopped) or `BLOCKED` | `docs/meta/procedures/runs.md#phase-report`, line 89 |
| `conductor.md:78` | Phase: which phase, and the point reached | `docs/meta/procedures/runs.md#phase-report`, line 90 |
| `conductor.md:79` | Commits: hashes, one line | `docs/meta/procedures/runs.md#phase-report`, line 91 |
| `conductor.md:80` | Decided by agent: each review-later decision's topic, confidence, flagged or not … | `docs/meta/procedures/runs.md#phase-report`, line 92 |
| `conductor.md:81` | Blocked: only when `BLOCKED`: the decisions, named in one line | `docs/meta/procedures/runs.md#phase-report`, line 93 |
| `conductor.md:82` | Checks: the final verify line, and the recall check when the phase ran it | `docs/meta/procedures/runs.md#phase-report`, line 94 (the recall clause deleted: the paused recall-check text goes) |
| `conductor.md:83` | Units: how many ran | `docs/meta/procedures/runs.md#phase-report`, line 95 |
| `conductor.md:84` | Incidents: each continuation briefed, each unit that failed or was started again … | `docs/meta/procedures/runs.md#phase-report`, line 96 |
| `conductor.md:85` | Inefficient: anything wasteful in the run, or none | `docs/meta/procedures/runs.md#phase-report`, line 97 |
| `conductor.md:87` | On `BLOCKED`, end the report, after the fields, with an `## Open decisions` section … | `docs/meta/procedures/runs.md#phase-report`, line 101 |
| `conductor.md:87` | A stop-and-alert finding goes there too, as a decision with the options you see. | `docs/meta/procedures/runs.md#phase-report`, line 101 |
| `conductor.md:87` | The section does not count toward the 150 words; the runner copies it as it stands … | `docs/meta/procedures/runs.md#phase-report`, line 101 |
