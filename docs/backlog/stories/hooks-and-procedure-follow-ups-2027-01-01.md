---
{
  "epic": "follow-ups.md",
  "after": [
    "runner-reports-follow-ups-2026-12-29"
  ],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "target": "runner",
  "areas": [
    "workflow"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes 15 of the 16 follow-ups it quotes, in what an agent is told while it works: the runner's hooks, its agent files and procedure pages with this project's own rules, and the recipes of the standing epics.

*Its items are quoted as they were found: phase 1 [checks each one](../../../.runner/node_modules/story-runner/docs/conducting.md#check-items) before its work map.*

It changes the runner, whose code is another repository's, so it has `"target": "runner"`. The files below are named by their installed path; the edits go in the worktree of the runner's clone, never in the installed copy ([the runner's edge](../../meta/code-layout.md#runner-edge)).

Every item is a fix that an optimization refill left for the user, each with its *Needs-user reason*: giving this story a priority is that word. Two of them let an owner skip a check that a rule or a Definition of Done asks for today, and the user approved both on 2027-01-01: in Part 2, the full check of a story that changes only Markdown since its fix is on `main` already, and in Part 3, the `--changed` check of a refill that runs `--since main` right after it. A third, on the last cluster, the user turned down (`## Dropped`).

Four items change `context-threshold.mjs`, each to speak at one more moment. Design them together, so that an owner still gets one short note at a time.

It waits on `runner-reports-follow-ups-2026-12-29`, which changes the runner's `docs/conducting.md` and `agents/phase-owner.md`, and settles how a quoted item's links are compared, on which the last item of Part 3 rests.

Parts, in order: Part 1, Hooks; Part 2, Agent files and procedure pages; Part 3, The standing epics' recipes.

## Part 1: Hooks

**Items:**

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_claims-intermediate-rest.md` sketch 2): an owner whose cluster betters a measure step by step (a time, a memory use) went on through four commits past the context warning, since the rule says to finish the cluster (about 250k weighted tokens). Say that such a cluster ends at its next commit after the warning, with the measurements so far in the handoff: in the warning of `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs`, or in `.runner/node_modules/story-runner/agents/phase-owner.md`, *Hand off at a cluster boundary*. Needs-user reason: "the warning of runner/src/hooks/context-threshold.mjs, which the owner gets at that moment, can carry it, so the sentence in the agent file fails the carrier rule: choose the warning or the sentence".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_runner-changes-anywhere.md` sketch 1): an owner that commits in another checkout gets no *Context after this commit* line, since `committed` in `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs` reads only the HEAD of the owner's own: two owners read on for a cluster they then handed over (about 230k weighted tokens). Have it also take a `git commit` in the checkout that the command's `cd` or `git -C` names, told by that checkout's reflog. Needs-user reason: "a hook of the runner that speaks after each commit is not on the unattended list, and the installed version cannot land a change in the runner's repository".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_runner-own-folder.md` sketch 5): four phases ran the scoped check on their last cluster and then the full `verify` on the same code, though `phase-owner.md` says to skip it (about 20 critical-path minutes avoidable). A note in time would come from `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs`, once per owner, at the first call with less than about 60k left before the threshold: this is likely the phase's last cluster, so if the full check comes next, skip the scoped one and run the cluster's tests by name and the lints. Nobody has tried it; the sketch's own design, a nudge before the Bash call (`nudge-last-cluster-check.mjs`), comes too late. Needs-user reason: "a note given before a Bash call reaches the owner only with that call's result, and the checks of P3, P4 and P6 started in the foreground, so this nudge comes after most or all of the time is spent".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_solver-unread-sentences-2026-12-28.md` sketch 1): a session build gets no note on its context, and one did most of its work past 150k and sent no lookup to a subagent (about 800k weighted tokens, low confidence on the saving). Have `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs` give a session that holds a story's claim (`sessionBuild` names it) one note when its context first passes 150k, and one after each compaction: send a question of more than two dependent lookups to `Explore`, and put independent lookups in one call. Needs-user reason: "it changes the runner in its own repository, and gives a session build a note that its procedure now leaves out ("the context hook" is absent)".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_pair-truth-by-reach.md` sketch 7 and `tips-from_solver-unread-sentences-2026-12-28.md` sketch 4): the edit-time hook gives each warning once a context, and a compaction drops it from the context, so it never comes again: in one session two compactions cost about 9 minutes and 200k weighted tokens of whole checks run before the small ones. Have `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs` clear its state file (`stateFile`, keyed by session and agent) once that context is compacted. A `SessionStart` hook with the `compact` source shows it, or a boundary line in the transcript later than the record; find out first how it shows inside a subagent. The test: a warning, a compaction, and the next matching call gets it again. Needs-user reasons: "it changes a hook of the runner, whose files are an installed package that nobody edits here" and "it changes when an existing hook of the runner speaks, in the runner's own repository".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_parser-and-writers-follow-ups-2026-12-29.md` sketch 7): the edit-time hook (`.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`) warns too late when an agent edits repo files through a script it writes under `tmp/scratch/`. Have it take as edited the repo paths that are keys of an `export default {…}` in a heredoc written there, when the same command runs a script on that file (medium confidence). Needs-user reason: "it changes a hook of the runner, whose files are an installed package that git does not track and nobody edits here".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_parser-and-writers-follow-ups-2026-12-29.md` sketch 3): the nudge of `.runner/node_modules/story-runner/src/hooks/count-calls.mjs` stays silent when the turn's last call fails, since `hooks.json` registers it for `PostToolUse` alone (about 128k weighted tokens in one run). Register it for `PostToolUseFailure` too, and print the event's own name as `hookEventName`. First check in a trial that this event runs after a Bash call that exits 1 and takes `additionalContext`. The test: a turn of two waits whose last call fails gets the nudge (medium confidence). Needs-user reason: "it changes a hook of the runner, whose files are an installed package that git does not track and nobody edits here".

**Files:** `.runner/node_modules/story-runner/src/hooks/context-threshold.mjs`, `.runner/node_modules/story-runner/agents/phase-owner.md`, `.runner/node_modules/story-runner/src/hooks/procedure-at-edit.mjs`, `.runner/node_modules/story-runner/src/hooks/count-calls.mjs`, `.runner/node_modules/story-runner/hooks.json`

## Part 2: Agent files and procedure pages

**Items:**

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_agent-ideas-refill-2026-12-29.md` sketch 1): a long call sent after a foreground `Agent` call in the same message waited for the agent, was dropped when its report arrived, and was written again (about 100k weighted tokens and 1.2 critical-path minutes in one run; 15 other transcripts hold the same error). In `.runner/node_modules/story-runner/agents/phase-owner.md`, *Driver worktree*, add: in a message with a foreground `Agent` call, put any other call before it, or send it in the next message. Needs-user reason: "the file it names is the queue runner's, an installed package that git does not track and nobody edits here"; for this project alone it can go in `.runner/agents/phase-owner.md`.
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_solver-wrong-answers-follow-ups-2026-12-28.md` sketch 1): clusters of separate solver faults grew to 2.3 to 7 times the context the map gave them, since `outline --cluster` sizes them by their files (about 1M weighted tokens avoidable, low confidence on the amount). In `.runner/node_modules/story-runner/agents/phase-owner.md`, *Choosing your work*, add: a cluster of separate faults takes about 50k of context a fault, whatever its files come to, so size it by the larger of the two; and commit each fault once its tests pass, so that the context warning finds a boundary. Needs-user reason: "the file it names is the queue runner's, an installed package that git does not track and nobody edits here"; for this project alone it can go in `.runner/agents/phase-owner.md`.
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_rulings-claims-hope-should.md` sketch 3): a story whose audit found two decisions to be the user's was still ready, since they stood in its **Audit:** line and not under **Open decisions**: a first session spent about 200k weighted tokens and parked, and the story waited 29.6 minutes. In `.runner/node_modules/story-runner/docs/standing-epics.md#auditor`, and `.runner/node_modules/story-runner/agents/auditor.md` if it needs the same step: when a story fails its audit because a decision is of the blocking class, the auditor also writes it under the story's **Open decisions**, in the shape of `decisions.md#open-decisions` (medium confidence). Needs-user reason: "it changes how decisions of the blocking class reach the user, and when a story is ready".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_rulings-nouns-and-describing-words.md` sketch 1): after a failed full `verify`, two owners checked the fix with scoped checks alone, so the runner's gate had no passing full run to reuse and checked everything itself (about 14 critical-path minutes avoidable). Have `scripts/verify.ts` end a failed full run with one line: fix it, run its named tests, commit everything, and run `npm run verify` again, not `--changed`. Say the same for every failure in `.runner/rules/conducting.md` (*When the phase's full `verify` fails*) and `.runner/agents/phase-owner.md`, and first settle it with step 4 of the checks after the last merge in the runner's `docs/conducting.md`, which says otherwise. Check that nothing parses the end of that output (medium-high confidence). Needs-user reason: "it contradicts a standing rule".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_family-member-by-slot.md` sketch 2): *The checks here* in `.runner/agents/phase-owner.md` has a last cluster that runs `engine-diff` before the full `verify` take the scoped check first: 6.6 critical-path minutes in one run, to guard a rerun of about 1 minute. Narrow it: a last cluster that runs only `engine-diff` or `round-trip -- --check` first takes no `--changed`, but typecheck, the tests of the code it changed and the quick lints; a drill, which takes much longer, keeps the scoped check before it (medium confidence, one run). Needs-user reason: "it drops a check that a standing rule asks for".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_solver-say-contrary.md` sketch 2): an owner that found its fix and its test already on `main` still ran two full `verify` runs for a story that changed only Markdown (about 5 critical-path minutes). In `.runner/node_modules/story-runner/docs/conducting.md#docs-only`, add: when the map shows that `main` already holds the fix and its test, the story is docs-only; the owner proves the items about behavior with their own commands, and `npm run verify -- --since main` stands for its `npm test` and full `verify` items (medium confidence). Needs-user reason: "it lets a phase skip a full check that its Definition of Done names".

**Files:** `.runner/node_modules/story-runner/agents/phase-owner.md`, `.runner/node_modules/story-runner/docs/standing-epics.md`, `.runner/node_modules/story-runner/agents/auditor.md`, `.runner/node_modules/story-runner/docs/conducting.md`, `scripts/verify.ts`, `.runner/rules/conducting.md`, `.runner/agents/phase-owner.md`

## Part 3: The standing epics' recipes

**Items:**

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_cache-folders-listed-by-git.md` sketch 2): step 3 of *The stories* in `docs/backlog/epics/full-check.md` asks a story's Definition of Done for the check's run on the failing cases, and does not say that for `read-records` this is `npm run full-check -- --check read-records --only FILE`, so a story can ask for the whole check. Add it. (The sketch's other half, an item of `cache-unread-marks.md`, is moot: that story is done.) Needs-user reason: "it changes an epic's recipe and an open story's Definition of Done".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_optimization-refill-2026-12-25.md` sketch 5): a refill's owner runs `npm run verify -- --changed` and right after it `npm run verify -- --since main`, which covers it. In the *Refill* section and the Definition of Done of `docs/backlog/epics/optimization.md`, have the owner remove the scouts' worktrees and run `verify -- --since main` once in place of both; the refill sections of `agent-ideas.md`, `follow-ups.md`, `full-check.md` and `hygiene.md` name `--changed` too (medium confidence). Needs-user reason: "it removes a check the recipes and their Definitions of Done name".
- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_follow-ups-refill-2026-12-25.md` sketch 1): `docs/backlog/epics/follow-ups.md`, *The stories*, steps 2 and 3, says to quote each item verbatim, which `lint anchors` refuses for an item with a relative link (about 67k weighted tokens in one refill). Say there that a link's target gains one `../` in a story, and as many as the folder needs in `S.md` or an idea. Make it together with the item above of 2026-12-28 (`follow-ups-refill-2026-12-25`, phase 1) on `itemKey`, which must first leave out the leading `../`. Needs-user reason: "it changes an epic's step, and which items a prune removes".

**Files:** `docs/backlog/epics/full-check.md`, `docs/backlog/epics/optimization.md`, `docs/backlog/epics/agent-ideas.md`, `docs/backlog/epics/follow-ups.md`, `docs/backlog/epics/hygiene.md`

## Dropped

- 2026-12-31 (`optimization-refill-2026-12-29`, tips `tips-from_family-member-by-slot.md` sketch 2), *The checks here*: turned down by the user on 2027-01-01. The scoped check before `engine-diff` stays: one run is thin evidence for dropping a check, and it would have saved about 6 minutes.

## Definition of Done

- Part 1: every item is fixed, or listed under `## Dropped` with its reason
- Part 1: each changed hook has a test of a call it judged wrongly before, and of one beside it that it still judges as it did
- Part 2: every item is fixed, or listed under `## Dropped` with its reason
- Part 2: no page or agent file says otherwise than a sentence this part adds or changes
- Part 2: a failed full `verify` ends with the line the item asks for, shown by a test
- Part 3: every item is fixed, or listed under `## Dropped` with its reason
- Part 3: each recipe and its Definition of Done name the same checks
- the runner's own check (`npm run check`, in the worktree of its clone) passes
- `npm test` passes
- `npm run verify -- --changed`
