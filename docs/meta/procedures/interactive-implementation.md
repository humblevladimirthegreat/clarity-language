# Interactive implementation (editors)

How the session the user talks to builds one whole story in its own context, with no phases. It does everything the [queue runner](queues.md) does for a story: the checks before take-up, the run worktree, the take-up, the build, the merge, the done step, and the retro. Build a story this way only when the user asks for it (*Implement story `id` here*, *build story `id` interactively*). A request to run a story's phases one owner after another (*Run all of story `id`*) belongs to [runs.md](runs.md), and owning one phase belongs to [conducting.md](conducting.md#in-session).

| Task | Load it with `npm run -s procedure -- interactive-implementation <task>` when you |
|------|------|
| `build` | take a story up and build it in this session, through its merge and done step |
| `land` | finish a story this session built: the merge, the done step, the retro |
| `stop` | stop a build with work left, so that a later session or the runner can carry on |
| `resume` | carry on with a build that an earlier session stopped |

## One session, no phases
<a id="no-phases"></a>

The session works as a phase owner would, but as the owner of a single phase that ends only when the story's Definition of Done holds. Nothing passes from one phase to the next, so these parts of a run are absent: `npm run conduct` and its launch log, phase reports, the handoff check and the gate, the context hook, the phase cap and the ceiling check. The session does not stop when its context grows. It commits each cluster as it closes it, so that a summary of the conversation loses nothing git does not hold. It hands each cluster that shares no file with the rest to a leaf, which keeps that cluster's files out of its context ([leaves and specialists](conducting.md#running-with-subagents)).

The store records no part of the build. Nothing marks the story as under way, and its status stays as it was until the done step records it `done`. So the session itself makes sure that no runner takes the story while it works ([before the take-up](#before-take-up), step 2).

The user is present, so a decision that is theirs is asked about at once, with its write-up ([open decisions](conducting.md#open-decisions)). The work that the answer could waste waits for it. Nothing is parked in the store.

## Before the take-up
<a id="before-take-up"></a>
<!-- when: task=build, resume -->

1. **The story.** `npm run backlog -- show <id>` prints the story's record and its blocks. The user's request stands in for a priority, so a story with no priority may be built. For any other block, tell the user and wait for their word before going on: an `after` story not done, an open decision with no **User decision** line, a park, an epic that is not `READY` or whose **Depends on:** has not landed, or no Definition of Done. A story that is done already, or that is in the cloud, is not built.
2. **The runner.** Read `npm run run-queue -- --status` (the hook lets `--status` through). If a live runner holds the story, stop: the story is the runner's. If a runner is alive and the story is ready, the runner could take it up beside the session and reuse its run worktree. Ask the user to take the story's priority away for the build, or to stop the runner, before you go on.
3. **The doctor.** Run `npm run backlog -- doctor`, as the runner does at its start. Settle any `stop` line about this story with the user before going on.

## The run worktree and the take-up
<a id="worktree"></a>
<!-- when: task=build -->

1. **The worktree.** Make and seed the run worktree as steps 1 and 2 of [running in a worktree](runs.md#running-in-a-worktree) say: branch `run/<id>` at `.claude/worktrees/<id>`. That is the path the runner uses, so `backlog done` and the runner both find it. Then check its packages ([dependency sync](queues.md#dependency-sync)). Skip this step when the session is already on a branch other than `main`, or when the user said to work in `main`. The work then stays in that checkout.
2. **Work from it.** `cd` into the worktree once. The worktree guard refuses only a `cd` into a unit worktree. Give every Read and Edit a path under the worktree, and never edit the main checkout's copy of a file. A leaf's unit worktree is named and placed as step 3 of [running in a worktree](runs.md#running-in-a-worktree) says.
3. **A refill story.** Remove from its standing epic's **Source:** file each item that a story already quotes, and commit that file alone on the run branch, as the runner's take-up does ([the loop](queues.md#the-loop), step 2). For the follow-ups epic, `npm run backlog -- follow-ups-prune --write` does this. For any other standing epic, remove the items by hand.

## Building
<a id="building"></a>
<!-- when: task=build, resume -->

First read the phase owner's rules: `sed -n '/^## Rules that hold/,/^## Preflight/p' .claude/agents/phase-owner.md`. Then load [conducting.md](conducting.md) one stage at a time, as its *Stages* list says: `own-phase` at the start (with `resume` on a resumed build), `run-leaf` when a leaf or a specialist would help, `commit` before your first commit, and `settle-decision` when an open decision comes up (`audited-epic` at the start when the epic says **Decisions:** *audited*). Wherever those sections speak of phases or the handoff, these rules apply instead:

- **The work map.** Map the open Done items into clusters as the preflight says. Do not write a handoff: the map is the session's own task list. Before the first edit, ask the user about each decision the story leaves open that is theirs.
- **The baseline.** Start `npm run verify -- --baseline --reuse` once, at the start, in the worktree ([quiet verification](conducting.md#quiet-verification)), unless the story is [docs-only](conducting.md#docs-only). The rule against editing before the baseline ends still applies.
- **Settled decisions.** A decision that its class lets the owner settle is settled as [settling a decision](conducting.md#settling-a-decision) says. Its *Decided by agent* entry goes where a landing phase would move it: onto the epic's **Status:** line, or, for a lone story, into the [agent decisions](backlog.md#agent-decisions) log. It goes in the commit that applies the decision.
- **No hand-off.** Do not stop at a cluster boundary because the context has grown. Stop only when the Definition of Done holds ([landing](#landing)), when the user stops the build ([stopping with work left](#stopping)), or when a finding changes the story ([stop and alert](conducting.md#stop-and-alert), its *In a session* branch).
- **Follow-ups.** Fix and commit each small fix you noticed outside the story that lies in a file the branch already changes ([fix it instead](backlog.md#follow-ups)); append the rest to `docs/backlog/follow-ups.md`. This includes the fixes the leaves name in their reports.

## Landing
<a id="landing"></a>
<!-- when: task=build, land -->

When the Definition of Done holds:

1. **Check.** Check each Done item against the tree, then run the full `npm run verify` once in the worktree (a [docs-only](conducting.md#docs-only) story runs `npm run verify -- --since main`). Commit the follow-ups. On a resumed build, the last commit also `git rm`s the handoff and the run-state folder, after moving the handoff's *Decided by agent* entries ([a story that lands](conducting.md#a-plan-that-lands)).
2. **Merge.** Do substeps 1 to 3 of [merging the run branch](runs.md#merging-the-run-branch): rebase onto `main`, run the full verify when `main`'s new commits reach the build (a docs-only story runs `npm run verify -- --since main` whenever `main` moved), then make the `--no-ff` merge in the main checkout. Their stop conditions apply as written there.
3. **The done step.** In the main checkout, run `npm run backlog -- done <id> "built in an interactive session"`. It moves the story file to `docs/backlog/done/`, records the story `done`, folds the worktree's run state, and removes the worktree and `run/<id>` ([marking a story done](backlog.md#marking-a-story-done)). When it says the story's epic is finished, run `npm run backlog -- close-epic <name>`. When the story names a ledger opportunity, run `npm run -s optimization-ledger -- --set <key> done`.
4. **Push.** As the runner does after its merge ([the merge](queues.md#the-merge)): push `main` when it is ahead of `origin/main`, never with force, then run `npm run backlog -- backup`. A push or a backup that is refused is reported, and it does not undo the landing.
5. **Retro and optimize**, unless they are skipped ([retro and optimize](#retro)).
6. **Tell the user** what landed, the decisions settled and where they are recorded, the merge commit and the new head of `main`, whether the retro is running, and anything that looked inefficient.

## Retro and optimize
<a id="retro"></a>
<!-- when: task=build, land -->

[The retro gate](queues.md#the-retro-gate) applies with this build counted as one phase. Skip the retro and the optimize unless something unusual happened: the build was stopped and resumed, a leaf failed or was started again, a closed file had to be reopened to fix it, or a procedure page disagreed with another. Also run them when the user asks for a retro. The story's `skipRetro` (shown by `show <id>`) skips them whatever else holds.

When the retro runs, start the `retro` agent in the main checkout, in the background, and do not wait for it. In its prompt, name the story's filename, the ids of every session that worked on the build, and the session's notes on what was wasteful. There is no retro pack, since the pack is built from the store's record of a run. A session's id is the name of its transcript under `~/.claude/projects/<slug>/`; the newest transcript there is this session's. When the retro reports, start `npm run optimize -- <id>` in the background in the main checkout, and relay its lines as [ending the run](runs.md#ending-the-run) says.

## Stopping with work left
<a id="stopping"></a>
<!-- when: task=stop -->

When the user stops the build before the Definition of Done holds, or wants to answer a decision later:

1. **Leave the tree green.** Commit the work that is complete and green. Revert any half-done item or leave it uncommitted, and say which ([stop and alert](conducting.md#stop-and-alert), step 2).
2. **Write the handoff.** Do steps 2 to 5 at a phase's end ([the handoff](conducting.md#consolidate)): the full verify, the handoff `docs/plans/active/<id>.md` with every section, the follow-ups, `handoff-check`, and the commit on the run branch. Open decisions go under its **Decisions for the user**.
3. **Keep the worktree** and the branch. Tell the user the branch, the worktree's path, which Done items hold and which clusters are left, and the prompt that resumes the build: *Resume the interactive build of story `id`*.

The runner can take the story up from there. Its take-up keeps a worktree it finds at that path, commits included, and its first phase owner starts from the handoff's map.

## Resuming a build
<a id="resuming"></a>
<!-- when: task=resume -->

1. Do the checks of [before the take-up](#before-take-up) again.
2. Rebase `run/<id>` onto `main` in the worktree ([rebasing onto main](conducting.md#rebasing-onto-main)).
3. Read the handoff ([resuming](conducting.md#resuming)) and build from it as [building](#building) says. Its **Clusters left** and **Open files** are the work map, and its **Facts** stand in for the files it lists as closed.
4. Land as [landing](#landing) says. The handoff goes in the last commit.

## Keeping in step
<!-- when: edits=docs/meta/procedures/interactive-implementation.md, scripts/run-queue.ts, scripts/lib/run-queue-planning.ts, scripts/lib/run-queue-phases.ts -->

This page repeats, step for step, what the runner does for one story ([the loop](queues.md#the-loop)). When a step is added to or removed from the runner's loop, change this page in the same commit.
