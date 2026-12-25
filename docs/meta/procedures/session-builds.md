# Session builds (editors)

How the session the user talks to builds one whole story in its own context, with no phases: a session build. It does everything the [queue runner](queues.md) does for a story: the checks before take-up, the run worktree, the take-up, the build, the merge, the done step, and the retro. Build a story in session only when the user asks for it: *Build story `<id>` in session*, or any request to build a story in session. A request to run a story's phases one owner after another (*Run all of story `id`*) belongs to [runs.md](runs.md), and owning one phase belongs to [conducting.md](conducting.md#in-session).

| Task | Load it with `npm run -s procedure -- session-builds <task>` when you |
|------|------|
| `build` | take a story up and build it in this session, through its merge and done step |
| `land` | finish a story this session built: the merge, the done step, the retro |
| `stop` | stop a build with work left, so that a later session or the runner can carry on |
| `resume` | carry on with a build that an earlier session stopped |

## One session, no phases
<a id="no-phases"></a>

The session works as a phase owner would, but as the owner of a single phase that ends only when the story's Definition of Done holds. Nothing passes from one phase to the next, so these parts of a run are absent: `npm run conduct` and its launch log, phase reports, the handoff check and the gate, the context hook, the phase cap with its cut ([the cut at the phase cap](final-phase.md#cap-cut)) and the ceiling check. The session runs at its own effort, not the story's [`effort`](backlog.md#frontmatter-fields), and its session lines in `tmp/state/full-runs.jsonl` record none, since that effort is not known. The session does not stop when its context grows. It commits each cluster as it closes it, so that a summary of the conversation loses nothing git does not hold. It hands each cluster that shares no file with the rest to a leaf, which keeps that cluster's files out of its context ([leaves and specialists](conducting.md#running-with-subagents)).

The build claims the story in the store: `npm run run-story -- <id> --session` gives its record a `sessionBuild` part naming the session ([a session build's claim](cloud-runs.md#a-session-build-claim)). While the claim stands, the runner's pick, `next` and the cloud launch count the story as under way and pass it over, the claim counts against `parallel`, so the runner starts one story fewer beside it but ends none under way for it, and `--status` shows it. Run the claim's commands from any checkout of the clone; they work on the main checkout's store and worktrees.

The user is present, so a decision that is theirs is asked about at once, with its write-up ([open decisions](decisions.md#open-decisions)). The work that the answer could waste waits for it. Nothing is parked in the store.

## Before the take-up
<a id="before-take-up"></a>
<!-- when: task=build, resume -->

1. **The story.** `npm run backlog -- show <id>` prints the story's record and its blocks. The user's request stands in for a priority, so a story with no priority may be built. For any other block, tell the user and wait for their word before going on: an `after` story not done, an open decision with no **User decision** line, a park, an epic that is not `READY` or whose **Depends on:** has not landed, or no Definition of Done. The user's answer to an open decision goes into its file with [`decide`](backlog.md#decide), never by hand. A story that is done already, or that is in the cloud, is not built. When the story's [`effort`](backlog.md#frontmatter-fields) is higher than this session's own, tell the user before the claim: the build runs at the session's effort, never the story's ([one session, no phases](#no-phases)).
2. **The claim.** Run `npm run run-story -- <id> --session` (on a resumed build, `--session --again`) as a command of its own, with no `cd`, pipe or redirect: only then does the session hook hand it this session's id ([a session build's claim](cloud-runs.md#a-session-build-claim)). It refuses (exit 2) a story that is done, in the cloud, claimed already, under way in the runner, or not ready but for its priority; a refill story may be claimed. It runs the doctor and refuses on a `stop` line about the story: settle it with the user, then claim again. It runs the slot checks against every story under way, and when one blocks the claim, it prints each blocking story and the step that clears it. When the claim leaves the runner no room under `parallel`, it says so in one line, naming the stories under way, which run on. Show the user those lines.
3. **Forcing a claim.** `--session --force "<reason>"` claims past every block, a global story on either side included, and records the stories and the reason on the claim, where `--status` and the retro see them. Forcing is the user's decision: ask, and pass their reason in their words. A claim never waits for its blockers; a user who wants the story built once they land launches it in the cloud instead.

## The run worktree and the take-up
<a id="worktree"></a>
<!-- when: task=build -->

1. **The worktree.** The claim made and seeded the run worktree on branch `run/<id>` at `.claude/worktrees/<id>`, and synced its packages ([dependency sync](queues.md#dependency-sync)); it keeps a worktree already at that path, commits included, and prints the path. That is the path the runner uses, so `backlog done` and the runner both find it. For a refill story, the claim also did the take-up commit on the run branch: each item a story already quotes removed from the standing epic's **Source:** file ([the loop](queues.md#the-loop), step 2).
2. **Work from it.** `cd` into the worktree once. The worktree guard refuses only a `cd` into a unit worktree. Give every Read and Edit a path under the worktree, and never edit the main checkout's copy of a file. A leaf's unit worktree is named and placed as step 3 of [running in a worktree](runs.md#running-in-a-worktree) says.

## Building
<a id="building"></a>
<!-- when: task=build, resume -->

First read the phase owner's rules: `sed -n '/^## Rules that hold/,/^## Preflight/p' .claude/agents/phase-owner.md`. Then load [conducting.md](conducting.md) one stage at a time, as its *Stages* list says: `own-phase` at the start (with `resume` on a resumed build), `run-leaf` when a leaf or a specialist would help, `commit` before your first commit, and `settle-decision` of [decisions.md](decisions.md) when an open decision comes up (`audited-epic` at the start when the epic says **Decisions:** *audited*). Wherever those sections speak of phases or the handoff, these rules apply instead:

- **The work map.** Map the open Done items into clusters as the preflight says. Do not write a handoff: the map is the session's own task list. Before the first edit, ask the user about each decision the story leaves open that is theirs.
- **The footprint warning.** Once the map is made, run `npm run run-story -- <id> --session --footprint <path…>` with the files the map plans to change. It prints each story under way whose handoff's footprint overlaps them, with the paths, and exits 0 either way. Show any overlap to the user before the first edit; it never blocks the build.
- **The baseline.** Start `npm run verify -- --baseline --reuse --snapshot` once, at the start, in the worktree, with `--harness` when the Definition of Done names `npm run engine-diff -- --diff` ([quiet verification](conducting.md#quiet-verification)), unless the story is [docs-only](conducting.md#docs-only). Edit at once: the first scoped check waits for the baseline.
- **Settled decisions.** A decision that its class lets the owner settle is settled as [settling a decision](decisions.md#settling-a-decision) says. A review-later decision's line of the [agent decisions ledger](refinement.md#agent-decisions) goes in the commit that applies the decision, as in a run.
- **No hand-off.** Do not stop at a cluster boundary because the context has grown. Since it keeps growing and each turn reads all of it again, past about 150k put independent lookups in one call, and send a question that needs more than two dependent lookups to an `Explore` subagent that returns the lines that answer it. Stop only when the Definition of Done holds ([landing](#landing)), when the user stops the build ([stopping with work left](#stopping)), or when a finding changes the story ([stop and alert](conducting.md#stop-and-alert), its *In a session* branch).
- **Follow-ups.** Fix and commit each small fix you noticed outside the story that lies in a file the branch already changes ([fix it instead](backlog.md#follow-ups)); append the rest to `docs/backlog/follow-ups.md`. This includes the fixes the leaves name in their reports.

## Landing
<a id="landing"></a>
<!-- when: task=build, land -->

When the Definition of Done holds:

1. **Check.** In the worktree, rebase onto `main` when it has moved (`[ -n "$(git rev-list -1 HEAD..main)" ] && git rebase main`, settling conflicts as [rebasing onto main](conducting.md#rebasing-onto-main) says), then check each Done item against the tree and run the full `npm run verify` once in the worktree, with `run_in_background` and a Bash timeout of 3600000 ms, as for [the baseline](conducting.md#quiet-verification) (a [docs-only](conducting.md#docs-only) story runs `npm run verify -- --since main`). When it fails, fix and check as [commits](conducting.md#commits) step 6 says, without a second full run: `--land` runs one. Commit the follow-ups. On a resumed build, the last commit also `git rm`s the handoff and the run-state folder ([a story that lands](conducting.md#a-plan-that-lands)).
2. **Audit,** for a [refill](standing-epics.md#refill) story only, as the runner does before its merge ([the loop](queues.md#the-loop), step 6). When the refill added stories whose `audit` is `auto`, start the `auditor` agent in the foreground with `model: opus` and `effort: high`. Its prompt gives the worktree's absolute path, the standing epic's file and each new story's id. It commits in the worktree and gives each story that passes its priority. Do not land before it has reported.
3. **Land.** In the main checkout, run `npm run run-story -- <id> --land`. It records the build's cost, runs the [retro gate](#retro) and writes the retro pack when the gate runs the retro, then, under the landing lock and the merge lock, lands the claim as the runner's [merge](runs.md#merging-the-run-branch) does: it rebases onto `main` and verifies, moves the story file to `docs/backlog/done/`, closes the story's ledger opportunity and an epic the story finishes, makes the `--no-ff` merge, records the story `done`, folds the worktree's run state and removes the worktree and `run/<id>`. Then it pushes `main`, deletes `run/<id>` on `origin` if it is there, drops the claim and runs the backlog's backup. A failure exits 3 and is recorded as the claim's stop; the story stays claimed. Fix what it names and run `--land` again: it goes on after its last step done, so it never merges twice. When the user says not to push, add `--no-push`: the landing then pushes nothing and makes no backup, and drops the claim all the same.
4. **Retro and optimize**, unless they are skipped ([retro and optimize](#retro)).
5. **Tell the user** what landed, the decisions settled and where they are recorded, the merge commit and the new head of `main`, whether the retro is running, and anything that looked inefficient.

## Retro and optimize
<a id="retro"></a>
<!-- when: task=build, land -->

[The retro gate](queues.md#the-retro-gate) applies with this build counted as one phase: `--land` runs it, and says whether it runs or skips the retro. Skip the retro and the optimize unless the gate runs it or something unusual happened: the build was stopped and resumed, a leaf failed or was started again, a closed file had to be reopened to fix it, or a procedure page disagreed with another. Also run them when the user asks for a retro. The story's `skipRetro` (shown by `show <id>`) skips them whatever else holds.

When the retro runs, start the `retro` agent in the main checkout, in the background, and do not wait for it. In its prompt, name the story's filename, the retro pack `--land` printed, and the session's notes on what was wasteful. When `--land` wrote no pack (the gate skipped the retro but something above happened, or the user asked), name the ids of every session that worked on the build instead: a session's id is the name of its transcript under `~/.claude/projects/<slug>/`, and the newest transcript there is this session's. When the retro reports, start `npm run optimize -- <id>` in the background in the main checkout, and relay its lines as [ending the run](runs.md#ending-the-run) says.

## Stopping with work left
<a id="stopping"></a>
<!-- when: task=stop -->

When the user stops the build before the Definition of Done holds, or wants to answer a decision later:

1. **Leave the tree green.** Commit the work that is complete and green. Revert any half-done item or leave it uncommitted, and say which ([stop and alert](conducting.md#stop-and-alert), step 2).
2. **Write the handoff.** Do steps 2 to 5 at a phase's end ([ending the phase](conducting.md#phase-end)): the full verify, the handoff `docs/plans/active/<id>.md` with every section, the follow-ups, `handoff-check`, and the commit on the run branch. Open decisions go under its **Decisions for the user**.
3. **Record the stop.** Run `npm run run-story -- <id> --session --stop`. It records what the build cost so far (a `spent` entry on the record and each session's line in `tmp/state/full-runs.jsonl`) and marks the claim stopped. The claim stays, so the runner still passes the story over. When the user hands the story to the runner instead, run `--session --release`: it records the cost the same way and drops the claim, leaving the story at its phase with the handoff on `run/<id>`. It refuses commits with no handoff. A claim with no commits on `run/<id>` has nothing to carry on: its release puts the story back to `todo` and removes its worktree and branch, and refuses while the worktree holds uncommitted work. The runner UI's release does the same.
4. **Keep the worktree** and the branch. Tell the user the branch, the worktree's path, which Done items hold and which clusters are left, whether the claim stays, and the prompt that resumes the build: *Resume the session build of story `id`*.

Once the claim is released, the runner's next pick or a cloud launch carries the story on. The runner's take-up keeps a worktree it finds at that path, commits included, and its first phase owner starts from the handoff's map.

## Resuming a build
<a id="resuming"></a>
<!-- when: task=resume -->

1. Do the checks of [before the take-up](#before-take-up) again, claiming with `--session --again`: it takes a stopped claim on from this session, with a fresh reading, and on a released story it makes a new claim.
2. Rebase `run/<id>` onto `main` in the worktree ([rebasing onto main](conducting.md#rebasing-onto-main)).
3. Read the handoff ([resuming](conducting.md#resuming)) and build from it as [building](#building) says. Its **Clusters left** and **Open files** are the work map, and its **Facts** stand in for the files it lists as closed.
4. Land as [landing](#landing) says. The handoff goes in the last commit.

## Keeping in step
<!-- when: edits=docs/meta/procedures/session-builds.md, scripts/run-queue.ts, scripts/lib/run-queue-planning.ts, scripts/lib/run-queue-phases.ts -->

This page repeats, step for step, what the runner does for one story ([the loop](queues.md#the-loop)). When a step is added to or removed from the runner's loop, change this page in the same commit.

A story a session build has claimed takes no pause, cut or abort mark: `npm run backlog -- pause`, `cut` and `abort` refuse it, naming what to do instead, to stop the build (`--session --stop`) or hand the story to the runner (`--session --release`), then run the command ([cutting a story](stops.md#cutting-a-story)).
