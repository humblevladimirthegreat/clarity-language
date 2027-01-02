---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": false,
  "target": "runner",
  "areas": [
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes 12 follow-ups in what the runner measures and keeps: the token report, the retro pack and the cluster sizes, and the backlog's tools with the optimization ledgers.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It changes the runner, whose code is another repository's, so its frontmatter needs `"target": "runner"`: with it, the phase owner gets a worktree of the runner's clone. The version installed here refuses that key, and the one on the runner's `main` (`87a1fef`) knows it. Set it once `npm run update` has moved the pin, before this story gets a priority. The files below are named as the items name them, by their installed path; the edits go in the clone, never in the installed copy ([the runner's edge](../../meta/code-layout.md#runner-edge)). It is not cloud-safe for the same reason, and since items of Part 1 are checked against local transcripts.

It shares no file with `runner-machinery-follow-ups-2026-12-29`. `agent-event-log` and `agent-guards` name two of its files and have no priority yet, so it does not wait on them; the one built second rebases.

Parts, in order: Part 1, The token report, the retro pack and the cluster sizes; Part 2, The backlog's tools and the ledgers.

## Part 1: The token report, the retro pack and the cluster sizes

**Items:**

- 2026-12-28 (retro of `follow-ups-refill-2026-12-25.md`): the token report's `timeout` flag fires on a Bash call that did not time out: `flagResult`'s test of `TIMED_OUT` in `scripts/lib/token-report-parse.ts` (line 609) searches the whole result, so a call that prints a text quoting `Command timed out` is flagged (phase 1 call 8, a `head` of the follow-up items). Test only a result that is an error, or only its first or last line, with a test. `tooling-follow-ups-2026-12-28` widens the same pattern.
- 2026-12-28 (retro of `runner-own-rules.md`): the token report's `heavy-in-unit` flag fires on a leaf that ran nothing heavy: `flagBashCall` in `scripts/lib/token-report-parse.ts` (line 580) tests `isHeavy` on the whole command, a heredoc's body included, so call 12 of leaf C3g, which wrote a script and pages that quote `npm run verify` and ran only `lint:meta-docs`, was flagged. Test only the commands outside heredoc bodies, with a test.
- 2026-12-28 (`runner-project-settings`, phase 5): two readers of the runner's code still know this repo by name, and no setting covers them. `CHECK`, `PROBE`, `QUERY_TOOL` and `RERUN_CHECK` in `scripts/lib/token-report-parse.ts` sort a transcript's commands by this repo's script names, and `sourcePath` in `scripts/lib/backlog-standing.ts` takes only a file under `src/` or `scripts/` for a source file. Another project's token report would count its checks as other commands, and its refill would find no clusters.
- 2026-12-28 (retro of `forms-tree-trade-trial-9.md`): in a cloud session's clone, `token-report -- --story` and `optimization-ledger -- --triage` exit 1 with `there is no backlog store`, so the runner's retro pack fails and the retro measures by hand: `storyState` in `.runner/node_modules/story-runner/src/lib/token-report-story.ts` (line 141) falls back only to the story's state file, though the run's record is in `docs/plans/run-state/<id>/record.json` and its sessions are in `tmp/state/full-runs.jsonl`. Have it read that record when the store is missing for the reason `cloud`, with a test.
- 2026-12-28 (retro of `parser-follow-ups-2026-12-28.md`): the retro pack's *Cluster growth* counts a whole cluster as a session's start when the owner edits only through scratch scripts: `writesWork` in `.runner/node_modules/story-runner/src/lib/token-report-clusters.ts` sees no write to a repo file in `cat > tmp/scratch/c1-edit.mts …` and the `tsx` run after it, so `sessionGrowth` finds no first edit, and `endsStart` takes the cluster's own first commit for the end of the start. Phase 5 got a start of 98 calls and a C1 span of 5. Have a commit that names a cluster not end the start, with a test.
- 2026-12-28 (retro of `runner-and-procedure-follow-ups-2026-12-28.md`): the retro pack's *Cluster growth* takes an edited file whole, however long: `spanReadTokens` in `.runner/node_modules/story-runner/src/lib/token-report-clusters.ts` (line 126) counted all 2.3 MB of `docs/meta/optimization-ledger.md` for a script that changed a few of its lines, so C3+C4 read 597k at a ratio of 0.1, which pulled the run's mean down to 3.43 from about 5.1. `CLUSTER_FACTOR` is set from that mean. Leave a span out of the mean when one edited file is larger than the context threshold, or count only the lines the edit touched, with a test.
- 2026-12-29 (retro of `runner-changes-anywhere.md`): the retro pack cannot measure a story that changes the runner. *Cluster growth* leaves out what the owner reads in the worktree of the runner's clone (`spanReadTokens` in `src/lib/token-report-clusters.ts` of the runner's repository), so four phases that built there showed a mean ratio of 16.68 against 3.25. *File closure* said that no handoff lists a closed file, though each listed those of that worktree, without backticks, since `handoff-check` looks each path up in the project's checkout. Take that worktree as a second root in all three.
- 2026-12-28 (retro of `engine-follow-ups-2026-12-28.md`): `npm run -s outline -- --cluster` stops at the first path that is no file and prints no size for the others (`clusterMain` in `scripts/lib/cluster-size.ts`, and its copy in `.runner/node_modules/story-runner/src/lib/cluster-size.ts`), so one wrong name leaves a cluster unsized. Size the files that exist, name each wrong path, and still exit 1.

**Files:** `.runner/node_modules/story-runner/src/lib/token-report-parse.ts`, `.runner/node_modules/story-runner/src/lib/backlog-standing.ts`, `.runner/node_modules/story-runner/src/lib/token-report-story.ts`, `.runner/node_modules/story-runner/src/lib/token-report-clusters.ts`, `docs/meta/optimization-ledger.md`, `scripts/lib/cluster-size.ts`, `.runner/node_modules/story-runner/src/lib/cluster-size.ts`

## Part 2: The backlog's tools and the ledgers

**Items:**

- 2026-12-28 (`follow-ups-refill-2026-12-25`, phase 1): an item with a relative link can't be quoted word for word: a link that holds in `docs/backlog/follow-ups.md` is one folder short in `docs/backlog/stories/`, where `lint anchors` fails on it, and `itemKey` in `scripts/lib/backlog-standing.ts` compares the text with its links, so a story with the link corrected no longer counts as quoting the item. Have `itemKey` leave out the leading `../` of a link's target, with a test.
- 2026-12-29 (`runner-repository`, session build): the runner's doctor, run from a run worktree, says that another story's worktree is missing though it is there: it looks under the worktree's own folder and not the main checkout's. `doctor` in `.runner/node_modules/story-runner/src/lib/backlog-doctor.ts` should resolve the worktree's path from the main checkout. The change is made in the runner's own repository.
- 2026-12-29 (retro of `agent-ideas-refill-2026-12-29.md`): nothing compares a new story's `areas` with the files its body lists, so the auditor finds the mismatch and moves the story to the user's review. It did so for four stories of this refill (`ageben-marked-in-tests`, `family-member-by-slot`, `marker-holds-on-its-row`, `pair-truth-by-reach`, whose `areas` still need `npm run backlog -- areas <id> --set`), and for six of earlier refills since 2026-12-18. `scripts/backlog-data.test.ts`, which a refill runs before its commit, could print a warning that names each area owning a path under a story's **Files:** that the story leaves out, by `areaOf` in `src/lib/story-areas.ts` of the runner's repository. A warning and not a failure, since a minor change names no area.
- 2026-12-29 (`runner-changes-anywhere`, phase 5): 60 verdicts of the retro of `solver-wrong-answers-follow-ups-2026-12-28` are in neither optimization ledger. Commit `224c69525` wrote them in `docs/meta/optimization-ledger.md` while that story moved their entries to the runner's ledger, `docs/optimization-ledger.md` in its repository, whose copy is older. Take the lines from `git show 224c69525` and add each under **Runs:** of the `RUN-NNN` with its number, with no name of a project in it. Five are more than `not exercised`: OPT-051, OPT-152 and OPT-276 (*helped*), OPT-065 and OPT-071 (*no effect*). RUN-276 says `dormant (was trial)` for want of its line, and goes back to `trial`. The change is made in the runner's own repository.

**Files:** `.runner/node_modules/story-runner/src/lib/backlog-standing.ts`, `.runner/node_modules/story-runner/src/lib/backlog-doctor.ts`, `scripts/backlog-data.test.ts`, `.runner/node_modules/story-runner/src/lib/story-areas.ts`, `docs/optimization-ledger.md` of the runner's repository, `docs/meta/optimization-ledger.md`

## Dropped

- *two readers of the runner's code still know this repo by name, and no setting covers them* (Part 1): both are fixed. `74e7b7d85` has `CHECK`, `PROBE`, `QUERY_TOOL` and `RERUN_CHECK` take the project's own commands from `report` in `.runner/project.json`, and `90d93bcef` has `sourcePath` take a source file in any folder of the project. The version installed here has both.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each fix has a test that shows it, on a line of the kind the item quotes
- Part 1: `npm test -- scripts/lib/cluster-size.test.ts` passes
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: each fix of code has a test that shows it
- Part 2: every verdict of `224c69525` is under **Runs:** of its entry in the runner's ledger
- Part 2: `npm test -- scripts/backlog-data.test.ts` passes
- the runner's own check (`npm run check`, in the worktree of its clone) passes
- `npm test` passes
- `npm run verify -- --changed`

## Open decisions

1. **How this story gets a runner that can build it.** Eleven of its twelve items are open, and ten of those change the runner's own repository. The twelfth is already fixed and is dropped. The version installed here (`eeeef65`) gives a story no worktree of that repository and can't land a change there, and a phase owner may not push. The runner's `main` (`87a1fef`) does both. `runner-machinery-follow-ups-2026-12-29` is parked on the same question, and one update serves both stories. No code is changed yet, and the work map is on the run branch.
   - (a) Update first, then go on with this story in place. You do three things, in this order. First, `npm run update`: the runner starts no new story, and updates once the stories under way have merged; a parked one does not hold it back. Second, once the update is in, add `"target": "runner"` to the frontmatter of both stories on `main` and commit. Third, answer this decision and the other story's. The next owner then makes the runner's worktree by hand, at the place and on the branch the handoff names, since the updated runner makes it only for a story it takes up anew. The runner lands both parts. This story is parked now, so its priority can stay, whatever the first step of the other story's option (a) says.
   - (b) Update first, then start this story over. The first two steps are those of (a). Then, in place of an answer here, `npm run backlog -- abort runner-reports-follow-ups-2026-12-29 "waits for the updated runner"`, which keeps its priority. The updated runner takes it up anew and makes the worktree itself. The work map stays only under the tag that the abort sets, so phase 1 maps again.
   - (c) Build it with the version installed now, in a worktree of the clone made by hand. You push the runner's part yourself at the end, as for `runner-changes-anywhere`, which costs one more park, and nothing rehearses the changed runner.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is the order the story asks for, it keeps the map, and the runner checks and lands its own change with no push by hand. (b) is right if you would rather have no worktree made by hand. For (a) and (b), check first that the runner can push to its repository: I did not test the login. `git -C ~/.local/state/story-runner/clone push --dry-run origin origin/main:main` in a terminal shows it, where *Everything up-to-date* means that it may.

   **User decision (2026-12-30):** (a). It is the order the story asks for, it keeps the map, and the runner checks and lands its own change with no push by hand. (b) is right if you would rather have no worktree made by hand. For (a) and (b), check first that the runner can push to its repository: I did not test the login. `git -C ~/.local/state/story-runner/clone push --dry-run origin origin/main:main` in a terminal shows it, where *Everything up-to-date* means that it may.

2. **How the runner gets updated, now that its update failed.** You chose to update first and then go on in place. The runner tried the update on 2026-12-30 and put the old version back. It made the update while it was itself running, and the upgrade of the backlog's store refuses while a runner is alive. The newest version has the same fault, so asking again while the runner runs fails again. With the runner stopped, `npm run update` makes the update at once and does not meet that refusal. I read this in the code and did not try the update. What is left of this story changes the runner's own repository, so it waits on the update. `runner-machinery-follow-ups-2026-12-29` waits on it too.
   - (a) Update by hand with the runner stopped, then go on in place. You do five things, in this order. First, `npm run run-queue -- --stop after-story`, and wait until the runner has exited. Second, `npm run update` in a terminal. It should say that the runner went from `eeeef652d1` to a newer version. If it says instead that the update waits, a story that was never parked is still under way: run `npm run update -- --cancel`, let that story merge, and try again. Third, add `"target": "runner"` to the frontmatter of this story and of `runner-machinery-follow-ups-2026-12-29` on `main`, and commit. Fourth, answer this decision, and the other story's if it has one open. Fifth, `npm run run-queue -- --stop clear`, and start the runner again. An answer before the update only launches the story again with nothing it can build.
   - (b) Build it with the version installed now, in a worktree of the runner's clone made by hand. No update is needed first. You push the runner's part yourself at the end, which costs one more park, and nothing rehearses the changed runner.

   **Class:** blocking, Process.
   **Recommendation (medium):** (a). It is what you chose before, with a way round the fault that stopped it, and the runner then checks and lands its own change. The same update lets the other story go on. (b) is right if you need the runner to keep running without a stop.

   **User decision (2027-01-01):** (a). The runner was updated by hand to `87a1fef` on 2027-01-01, and both stories have `"target": "runner"` on `main`. Go on in place.
