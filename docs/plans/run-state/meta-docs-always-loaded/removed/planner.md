# Removed from `planner.md`

| Old line | Text | Carrier |
|----------|------|---------|
| `planner.md:15` | The code and pages they point to you survey through research units, as *Research* below says | deleted: reworded into the kept sentence before it, which now names research units without the *Research* section |
| `planner.md:20` | First look for a kept plan. When `docs/plans/ready/<id>.md` is already committed | `docs/meta/procedures/queues.md#the-planner`, line 174 (moved) |
| `planner.md:20` | Run `npm run -s plan-check` and `brief --phase` on it, and `git diff --stat` | `docs/meta/procedures/queues.md#the-planner`, line 174 (moved) |
| `planner.md:20` | When the diff shows a change under those files, research only the units | `docs/meta/procedures/queues.md#the-planner`, line 174 (moved) |
| `planner.md:22` | Otherwise, before you write the plan, survey the code and pages the story | `docs/meta/procedures/queues.md#the-planner`, line 176 |
| `planner.md:24` | List the questions the plan depends on, each one answerable without the others | `docs/meta/procedures/queues.md#the-planner`, line 176 (examples moved) |
| `planner.md:25` | Start one research unit per question, all in one message so they run | `docs/meta/procedures/queues.md#the-planner`, line 176 |
| `planner.md:25` | Each unit's description starts with *read-only*. Its prompt gives the worktree | `docs/meta/procedures/queues.md#the-planner`, line 176 (moved) |
| `planner.md:25` | A unit edits nothing. | `docs/meta/procedures/queues.md#the-planner`, line 176 (moved) |
| `planner.md:25` | While the units run, read none of the files you named in their prompts | `docs/meta/procedures/queues.md#the-planner`, line 176 (moved) |
| `planner.md:26` | Write the plan from the answers. Read source yourself only where two answers disagree | `docs/meta/procedures/queues.md#the-planner`, line 176 |
| `planner.md:28` | A story whose part is one file or one short section needs no research units | `docs/meta/procedures/queues.md#the-planner`, line 176 (moved) |
| `planner.md:28` | A second round of units is for questions the first round raised | `docs/meta/procedures/queues.md#the-planner`, line 176 (moved) |
| `planner.md:32` | Its **Epic:** line names the epic by filename in backticks and the part | `docs/meta/procedures/planning.md#what-a-plan-holds`, line 39 |
| `planner.md:32` | Copy **Decisions:** *audited* from the epic when the epic has it. | `docs/meta/procedures/planning.md#what-a-plan-holds`, line 42 |
| `planner.md:33` | Items cite the epic's design (a lone story's body) as `name.md#id` | `docs/meta/procedures/planning.md#cites`, line 51 |
| `planner.md:34` | A story whose body names proof commands (its **Definition of Done:**, such as | `docs/meta/procedures/planning.md#the-plan-section`, line 187 (moved; also `docs/meta/procedures/standing-epics.md#kinds`, line 60) |
| `planner.md:35` | The runner writes the carryover story's file. | `docs/meta/procedures/queues.md#the-planner`, line 170 |
| `planner.md:37` | The phase list and units keep the shape `npm run brief` parses. | deleted: merged into the kept sentence after it, *Check the shape `npm run brief` parses* |
| `planner.md:38` | Size a read-only survey or census by the code it reads. When its items | `docs/meta/procedures/planning.md#when-a-unit-splits`, line 194 |
| `planner.md:38` | Items that depend on each other (one reads what another writes) stay one unit. | `docs/meta/procedures/planning.md#when-a-unit-splits`, line 194 |
| `planner.md:38` | The `brief` command warns `survey` on a unit that needs this split | `docs/meta/procedures/planning.md#when-a-unit-splits`, line 194 |
| `planner.md:39` | the runner runs the same script on your commit, sends an issue back to you once | `docs/meta/procedures/queues.md#the-loop`, line 83 |
| `planner.md:39` | No other agent reads the plan before its first phase runs, so the counts | `docs/meta/procedures/queues.md#the-planner`, line 178 |
| `planner.md:40` | When the whole of the story's part is one phase of units, within the unit cap | `docs/meta/procedures/queues.md#small-stories`, line 202 |
| `planner.md:40` | the runner starts that phase at once, with no plan budget check. | `docs/meta/procedures/queues.md#small-stories`, line 202 |
| `planner.md:40` | A story that needs a second phase, an order between its units, or a carryover | `docs/meta/procedures/queues.md#small-stories`, line 202 |
| `planner.md:41` | When your prompt names the plans under way in other slots and their footprints | `docs/meta/procedures/queues.md#the-planner`, line 172 (the prompt states it too) |
| `planner.md:41` | (`HUB_PATHS` in `scripts/lib/run-queue-slots.ts`) | `docs/meta/procedures/queues.md#footprints`, line 145 |
| `planner.md:41` | `AGENTS.md` and the `merge=union` files of `.gitattributes` never overlap | `docs/meta/procedures/queues.md#merge-safe-paths`, line 157 |
| `planner.md:41` | Name grammar pages one by one; list the folder `docs/grammar/` only when | `docs/meta/procedures/queues.md#the-planner`, line 172 |
| `planner.md:41` | When the story cannot be done without them, plan it anyway and report | `docs/meta/procedures/queues.md#the-planner`, line 172 |
| `planner.md:42` | in the file where it is in `docs/backlog/epics/ready/` | `docs/meta/procedures/planning.md#definition-of-ready`, line 87 (the prompt names the folder) |
| `planner.md:42` | the runner moves the epic to `docs/backlog/epics/refining/` on `main` itself | `docs/meta/procedures/planning.md#definition-of-ready`, line 87 |
| `planner.md:47` | A line that starts with a backticked path is a note: correct the path, add it | deleted: the note rule is kept once, under *Writing the plan*, and *Revise* points to it |
| `planner.md:62` | Never link to a file under `docs/backlog/` or `docs/plans/`; name it by filename | rules file `no-backlog-links` |
| `planner.md:62` | A plan cites its epic, or its lone story, as `name.md#id` | `docs/meta/procedures/planning.md#cites`, line 51 |
| `planner.md:63` | Before reading a long file, list its headings with `npm run -s outline` | rules file `outline-long-files` |
| `planner.md:63` | A search that would read more than about 15k tokens goes to an `Explore` subagent | rules file `explore-delegation` |
| `planner.md:64` | If a Bash call fails because the auto-mode classifier gave no verdict, retry it | rules file `classifier-retry` (the `blocked` result stays under *Stop and report*) |
