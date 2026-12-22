---
{
  "epic": "follow-ups.md",
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "other",
  "audit": "review"
}
---
Fixes nine runner and procedure follow-ups: `run-queue.ts` back under its size ceiling, the cloud's rebase on resume after a park, the fake world's header, the forms drill at the merge gate, `decide` on a Scope decision's cut, and three procedure and epic wordings.

Parts, in order: Part 1, `run-queue.ts` under the size ceiling; Part 2, Cloud rebase on resume after a park; Part 3, The fake world's header; Part 4, Runner merge gate: the forms drill; Part 5, The backlog's decide command; Part 6, Procedure and epic wording.

Effort `xhigh`: Parts 1, 2 and 4 change the runner's machinery (`scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts`), on the always-review list.

## Part 1: `run-queue.ts` under the size ceiling

**Group:** **Kind:** `move`. **Tier:** `review` (runner machinery, `scripts/run-queue.ts` and `scripts/lib/run-queue-*.ts`). **Cloud:** safe. **After:** none; no open story edits `scripts/run-queue.ts`, `scripts/lib/run-queue-taken-up.ts` or `docs/meta/procedures/queues.md` (`model-providers`, under way, may touch the runner's model choice: check `git log --oneline -5 -- scripts/run-queue.ts` before starting and rebase after it if it landed).

**Items:**

- 2026-12-20 (`hygiene-split-run-queue`, phase 1): `scripts/run-queue.ts` sits at 1486 lines, 14 under the 1500-line ceiling, after only seven of the *Order taken up* methods moved to `scripts/lib/run-queue-taken-up.ts`: `move-decl --method` refuses the other nine (`stop`, `spend`, `checkStop`, `park`, `giveUpSlot`, `writeTakenUp`, `resumable`, `skip`, `gitMain`), since `scripts/lib/run-queue-phases.ts`, `run-queue-planning.ts`, `run-queue-park.ts`, `run-queue-stop-now.ts`, `run-queue-split.ts`, `git-scenes/run-queue-rebase.ts` and three tests call them as `tr.name(…)`. Moving them means rewriting those call sites to `name(tr, …)`, or teaching `move-decl --method` to rewrite a call outside FROM.
- 2026-12-21 (`cloud-cap`, phase 2): `scripts/run-queue.ts` is 1530 lines, past the 1500-line ceiling of `docs/meta/code-layout.md` (it was 1502 before the cloud fill's wiring); move a group of `QueueRun`'s methods out with `npm run move-decl -- --method`, as `scripts/lib/run-queue-cloud-fill.ts` took the fill. Also *Standing keys* in `docs/meta/procedures/queues.md` is about 1989 tokens, past the 1500-token section cap, now that it holds `cloudCap`; peel a key's long bullet into its own section.

**State at the refill:**

- `scripts/run-queue.ts` is 1529 lines (`wc -l`), past the 1500-line ceiling of `docs/meta/code-layout.md`; its last commits are `61b80380b` and `46cb3d520` (`cloud-cap`). The nine methods item 27 names are still on `QueueRun`: `writeTakenUp` (line 1102), `giveUpSlot` (1112), `spend` (1126), `gitMain` (1161), `stop` (1176), `resumable` (1188), `park` (1199), `skip` (1223), `checkStop` (1241). Callers outside the file call them as `tr.name(…)` in `scripts/lib/run-queue-phases.ts`, `run-queue-planning.ts`, `run-queue-park.ts`, `run-queue-stop-now.ts`, `run-queue-split.ts`, `run-queue-taken-up.ts`, `scripts/run-story.ts` and `scripts/run-queue.test.ts` (`grep -rln 'tr\.\(stop\|spend\|checkStop\|park\)(' scripts`).
- `scripts/move-decl.ts` `--method` (line 767) turns methods into functions at the end of FROM and then moves them, but refuses a method that a file other than FROM calls.
- *Standing keys* in `docs/meta/procedures/queues.md` (lines 171 to 183) is about 1989 tokens (`npm run -s outline -- docs/meta/procedures/queues.md`), past the 1500-token section cap; its longest bullets are `cloudCap` and `focusEpic`.

**The change.**

1. Measure with `npm run deps -- scripts/run-queue.ts` (`docs/meta/code-layout.md#splitting-a-file`) and pick the smallest group of methods whose move brings the file under about 1450 lines; the nine of item 27 (about 150 lines) do it.
2. Move them with `npm run move-decl -- --method QueueRun.<name> … scripts/run-queue.ts scripts/lib/run-queue-taken-up.ts`. Its refusal for callers outside FROM is the blocker: rewrite those call sites from `tr.name(…)` to `name(tr, …)` by one script under `tmp/scratch/` (every caller file listed above, asserting each match count), import the functions there, and then run `move-decl`; never move the declarations by hand. Choose this over teaching `move-decl --method` to rewrite outside FROM: the call sites are known and few, and a story of the tooling area (`move-decl` into a new file) touches that script.
3. Peel the longest bullet of *Standing keys* (`cloudCap`, or `focusEpic` if it is longer) into a section of its own with `npm run peel-headings` so the section is under 1500 tokens; links follow by the tool.
4. Output is unchanged: every runner test passes as before.

**Files:** `scripts/run-queue.ts`, `scripts/lib/run-queue-taken-up.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-planning.ts`, `scripts/lib/run-queue-park.ts`, `scripts/lib/run-queue-stop-now.ts`, `scripts/lib/run-queue-split.ts`, `scripts/run-story.ts`, `scripts/run-queue.test.ts`, `docs/meta/procedures/queues.md`

## Part 2: Cloud rebase on resume after a park

**Group:** **Kind:** `tooling`. **Tier:** `review` (runner machinery, `scripts/lib/run-queue-*.ts`). **Cloud:** safe. **After:** none.

**Items:**

- 2026-12-21 (`cloud-rebase-between-phases`, phase 1): a cloud session's resume after a park still never rebases (`CloudMode.rebasesOnResume` is false, so `carryDecision` in `scripts/lib/run-queue-park.ts` skips its rebase), while the local runner rebases there because `decide` commits the user's answers into the story file on `main`, where the phase's rest reads them; the rest after a park is a rest, so `CloudMode.rebaseBeforePhase` skips it too. Check whether a cloud rest after a park reads the answers from the story file, and if so let `carryDecision` rebase in the cloud as `CloudMode.rebaseBeforePhase` does (fetch `main:main`, commit the run files, lease the next push).

**State at the refill:**

- `scripts/lib/run-queue-modes.ts`: `LocalMode.rebasesOnResume = true` (line 104), `CloudMode.rebasesOnResume = false` (line 148). `CloudMode.rebaseBeforePhase` (line 248) returns at once for a rest (`narrow(tr.get(id), "running").life.rest`), fetches `origin main:main`, commits the run files when main moved (`commitRunFiles`) and leases the next push.
- `scripts/lib/run-queue-park.ts:53` `carryDecision` rebases only when `tr.mode.rebasesOnResume`, so a cloud rest after a park never takes `main`'s commit of the user's answers (`decide` commits them into the story file on `main`).

**The change.**

1. First the question the item leaves open: does a cloud rest after a park read the answers from the story file? Read the rest's prompt (`scripts/conduct.ts`, the rest after a park, and `cloud-runs.md#in-the-session`) for where the answers come from. If they come from the store or the prompt, the rebase is not needed: write that as a sentence in `docs/meta/procedures/cloud-runs.md#in-the-session` and stop.
2. If the rest reads the story file: in `carryDecision`, for the cloud mode, run the cloud's fetch-and-rebase (the body of `CloudMode.rebaseBeforePhase` after its rest check) before `park-cleared`. Do it by moving that body into a `CloudMode` method that both callers use (say `rebaseOntoOriginMain(tr, id, cwd, step)`), and set `CloudMode.rebasesOnResume = true` so `carryDecision` calls it through the mode; keep the rest check in `rebaseBeforePhase` only.
3. Add a test in `scripts/run-queue-cloud.test.ts`, in the fake world: a cloud story parks, `decide` commits on main, and the resume's rest sees the answer's commit on its branch.

**Files:** `scripts/lib/run-queue-modes.ts`, `scripts/run-queue-cloud.test.ts`, `docs/meta/procedures/cloud-runs.md` (and `scripts/lib/run-queue-park.ts` only if the mode call needs it; it is in the size group's file list, so that edit goes with it in one story)

## Part 3: The fake world's header

**Group:** **Kind:** `tooling`. **Tier:** `review` (`scripts/lib/run-queue-*.ts`). **Cloud:** safe. **After:** none.

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_story-stop-controls.md` sketch 2): `scripts/lib/run-queue-world.ts` opens with one line and says nothing of what the fake world does not model, which P3 of `story-stop-controls` found by trial (about 300k weighted). Add a header comment of about 6 lines naming the handoff check's landable marks, a merge that does not carry a moved story file, a retro that `checkStop` ends, and `commitFiles`' argument order, each with the helper to use instead. Needs-user reason: "runner machinery (`scripts/lib/run-queue-*.ts`)".

**State at the refill:**

- `scripts/lib/run-queue-world.ts` opens with one line, `// The fake world for the runner's tests: a temp main checkout, fake agents, phases and git.`; last changed in `61b80380b` (`cloud-cap`).

**The change.**

1. Replace that line with a header comment of about six lines naming what the world does not model and the helper to use instead, each found with `grep -n` in the file today: the handoff check's landable marks, a merge that does not carry a moved story file, a retro that `checkStop` ends, and `commitFiles`' argument order.

**Files:** `scripts/lib/run-queue-world.ts`

## Part 4: Runner merge gate: the forms drill

**Group:** Kind `other`, tier `review` (the runner's machinery, and spending: about 9 minutes a merge), cloud `true`, after none.

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_forms-words-spelled-once.md` sketch 3): nothing keeps `src/forms/drill-baseline.json` current on `main`, so a phase's `forms -- --drill --compare` can meet a baseline that an earlier merge already broke. Run `npm run forms -- --drill --compare` at the merge gate when a change to `src/parse/`, `src/realize/` or `src/forms/` lands (about 9 min a merge). Needs-user reason: "it adds a slow check to the merge gate (runner machinery and spending)".

**State at the refill:** after the merge's rebase onto `main`, the runner runs only `npm run verify`: `verifyAfterRebase` (`scripts/lib/run-queue-phases.ts:924`, called at line 871) runs `tr.deps.npm(cwd, "verify")` (line 925) and gives a failure one run-merger fix (lines 926 to 939). No runner file names the drill (`grep -- --drill` over `scripts/run-queue.ts`, `scripts/lib/run-queue-*.ts` and `scripts/lib/run-story*.ts`: none). The compare itself is `scripts/forms.ts:218` to 222 (it throws when `src/forms/drill-baseline.json` is missing, and exits 1 when a set differs). Story `forms-degree-words` re-saves the baseline for `parser.DEGREE_WORDS` (its urgent item); it adds no gate.

**The change.**

1. In `verifyAfterRebase`, once the verify passes, list the files the run branch changes against `main` with `changedFiles(cwd, "main...HEAD")` (`scripts/lib/run-queue-procs.ts:591`; pass it through `tr.deps` if the tests need to stub git). When one is under `src/parse/`, `src/realize/` or `src/forms/`, run `tr.deps.npm(cwd, "forms", "--drill", "--compare")` in the run worktree, and log `run-queue: <id> forms drill compare` with its result.
2. A failing compare takes the same one fix as a failing verify: launch the run merger with a prompt that names the drill, says a change the story meant is settled by `npm run forms -- --drill --save` committed on the run branch and named in its result's note, and any other by a fix; then run the compare again, and stop the story as line 938 does when it still fails. One way, the verify's, so a merge has one failure path.
3. Check whether the cloud landing (`scripts/lib/run-story-land.ts`) runs its own verify after its rebase (`grep -n verify scripts/lib/run-story-land.ts`); if it does, give it the same step, so a cloud story's merge keeps the baseline current too.
4. Say it in `docs/meta/procedures/queues.md#the-merge` (the verify sentence of its first paragraph): the paths that trigger the compare, and its fix.
5. Add tests to `scripts/lib/run-queue-merge.test.ts`: a branch that changes `src/parse/x.ts` runs the compare and one that changes only `docs/` does not; a failing compare launches the run merger once and stops the story when it fails again.

**Files:** `scripts/lib/run-queue-phases.ts`, `scripts/lib/run-queue-merge.test.ts`, `docs/meta/procedures/queues.md`, perhaps `scripts/lib/run-story-land.ts` (step 3).

## Part 5: The backlog's decide command

**Group:** Kind: `other` (a change under `scripts/lib/` and two lines of a procedure page). Tier: `review` (a *Needs-user reason*; it also changes a step of `conducting.md`). Cloud: yes. After: none. Open stories on the same files: `model-tiers` and `run-background-waits` edit `docs/meta/procedures/conducting.md`, in other sections (`model-tiers` the model names, `run-background-waits` the wait rules); none edits `scripts/lib/backlog-decide.ts`.

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_forms-role-letter-readers.md` sketch 1): `npm run backlog -- decide <id> <n>` answering a **Scope** decision whose chosen option names `npm run backlog -- cut <id>` writes no cut mark (`scripts/lib/backlog-decide.ts` has no `cut`), so the approach-check (b) path needs a second command. Have `decide` write the mark with the decision's title as reason, or print the `cut` command left to run; add the general-change story's command to `conducting.md#approach-check` (b) and `cap-cut` to the `when:` tag of `conducting.md#settling-a-decision`. Needs-user reason: "it changes what `decide` writes to the store, and the runner acts on that mark."

**State at the refill:**

- Holds. `scripts/lib/backlog-decide.ts` has no `cut` (`grep -c cut` is 0). `decide` (line 109) answers through `decideParked` (line 118) or `decideInFile` (lines 161-187), and `DecideResult` (lines 38-40) carries the commit and the answered numbers, nothing to run next; its caller prints it at `scripts/backlog.ts` line 688. The `cut` command is `cutStory` in `scripts/backlog.ts` (lines 342-369): it refuses a story another session owns (`refuseOwned`, line 351) and reads the run branch's **Landable cut:** for `--now` (line 359), so writing the mark from `decide` would repeat those checks.
- `conducting.md#approach-check` option (b) (`docs/meta/procedures/conducting.md` line 424) names `decide` and `cut` but not the command that writes the general-change story from the root-cause idea. `conducting.md#settling-a-decision`'s tag (line 221) is `<!-- when: task=settle-decision, land-story -->`, with no `cap-cut`.

**The change.**

1. Print the `cut` command rather than write the mark: `decide` keeps one writer of cut marks (`cut`, with its owner and landable-cut checks), and the change to what the runner acts on, which is the item's *Needs-user reason*, is not made. Writing the mark from `decide` stays the user's option, raised under the story's **Open decisions** if the reviewer wants it.
2. In `scripts/lib/backlog-decide.ts`, add a `next: string[]` field to the `ok: true` arm of `DecideResult` (line 39). In `decideInFile` (line 161) and `decideParked` (line 118), for each answered decision whose **Class:** line names `Scope` and whose answer text (the chosen option's, for `--accept` or `--pick`) holds `npm run backlog -- cut <id>`, push `npm run backlog -- cut <id> "<the decision's title>"`. Read how `fileDecisions` gives a decision's title and class before writing the match.
3. In `scripts/backlog.ts` at line 688, print each `next` line after the commit line as `next: <command>`.
4. In `scripts/lib/backlog-decide.test.ts`, a case: a story file with a **Scope** decision whose option (b) says to cut the story with `npm run backlog -- cut s1`, answered `--pick b`, returns `next` with that command and the title; an answer of option (a), and a decision of another class, return `next: []`.
5. In `docs/meta/procedures/conducting.md` line 424, option (b): say that `decide` prints the `cut` command to run, and name the command that writes the general-change story (`npm run backlog -- new <id> --epic <epic> --kind K --audit review --areas A --effort E`, its body from the root-cause idea). On line 221, make the tag `<!-- when: task=settle-decision, land-story, cap-cut -->`.

**Files:** `scripts/lib/backlog-decide.ts`, `scripts/lib/backlog-decide.test.ts`, `scripts/backlog.ts`, `docs/meta/procedures/conducting.md`.

## Part 6: Procedure and epic wording

**Group:** **Kind:** `other` (item 6 changes a standing epic's refill rules and item 43 a procedure step; item 1 alone would be `meta-doc`). **Tier:** `review` (each item carries a needs-user reason, or changes a procedure step). **Cloud:** safe (Markdown only). **After:** none; no open story edits `docs/meta/design-search.md`, `docs/backlog/epics/optimization.md` or `docs/meta/procedures/conducting.md`.

**Items:**

- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_design-search-moves.md` sketch 3): `docs/meta/design-search.md` *Moves* (line 160) does not say why the moves program splits its choices: a single choice over whole moves with a `#sum` over their totals made a hooks solve take 10 to 200 s, where the split choices take 3 s. Add that sentence after the table, so a later change keeps the split and changes the program's shape before Clingo's strategy. Needs-user reason: "engine-page wording, outside the unattended kinds".
- 2026-12-20 (optimization-refill-2026-12-20, tips `tips-from_optimization-refill-2026-12-18.md` sketch 1): `docs/backlog/epics/optimization.md` `### The scouts` (line 68) says S4 deletes tips files and appends follow-ups, then that "the owner may run the four as read-only research subagents", which cannot do S4's writes. Say instead: S1-S3 as read-only `researcher` subagents and S4 as a `worker` whose file list holds `docs/backlog/follow-ups.md`, the tips files it may delete and its `S4.md`, all in parallel, or a lens scouted by the owner. The 2026-12-20 refill already ran S4 so. Needs-user reason: "it changes which agent type and which write permissions the standing epic's refill gives a scout, in the epic's refill rules, which the user owns".
- 2026-12-21 (`forms-fragment-trial`, phase 1): a park whose answer has the phase owner write a story for this one to wait on cannot be carried out as it reads: the owner writes the story and the new `after` on the run branch, where they reach `main` only with this story's merge, so the runner relaunches the phase at once and it parks again on how to wait (decisions 1 and 2, then 3 and 4, of `forms-fragment-trial.md#open-decisions`). Have `conducting.md#open-decisions` say that an option making a story wait on new work names who writes it on `main` (the user, or `backlog new` from the main checkout), or give the owner a command that commits a new story file and an `after` change on `main` alone, as `decide` does.

**State at the refill:**

- Item 1 holds: `docs/meta/design-search.md` `## Moves` (heading at line 163, the four-move table after it, then *The program* and its **The move:** bullet) says each part of the move is "a choice of its own, so the solver refutes a whole slice of the neighbourhood at once", but nowhere that a single choice over whole moves with a `#sum` over their totals made a hooks solve take 10 to 200 s, against 3 s split (`grep -n '#sum' docs/meta/design-search.md` finds nothing).
- Item 6 holds: `docs/backlog/epics/optimization.md:70` (`### The scouts`) says S4 "also deletes tips files and appends items to `docs/backlog/follow-ups.md`", then "So the owner may run the four as read-only research subagents in parallel, or scout each lens itself".
- Item 43 holds: `docs/meta/procedures/conducting.md` `## Open decisions` (the options bullet at line 141) and its sections down to `### Settling a decision` (line 219) say nothing about an option that makes a story wait on new work, nor who writes that story and its `after` on `main` (`grep -n 'backlog new' docs/meta/procedures/conducting.md` finds it only in the cap cut).

**The change.**

1. `docs/meta/design-search.md`, `## Moves`: after the **The move:** bullet of *The program*, add one sentence: the move is split into its own choices because one choice over whole moves with a `#sum` over their totals made a hooks solve take 10 to 200 s where the split takes 3 s, so a later change keeps the split and changes the program's shape before Clingo's strategy.
2. `docs/backlog/epics/optimization.md:70`: replace "So the owner may run the four as read-only research subagents in parallel, or scout each lens itself" with: S1 to S3 as read-only `researcher` subagents and S4 as a `worker` whose file list holds `docs/backlog/follow-ups.md`, the tips files it may delete and its `S4.md`, all four in parallel, or any lens scouted by the owner. (The 2026-12-20 refill already ran S4 so.)
3. `docs/meta/procedures/conducting.md` `## Open decisions`, after the options bullet (line 141): add that an option making the story wait on new work says who writes the new story and the `after` on `main` (the user, or `npm run backlog -- new` run from the main checkout), since a story the owner writes on the run branch reaches `main` only with this story's merge, and the runner would relaunch the phase at once. Choose this wording over a new command: it needs no code, and the user picks the writer when answering. Print the section's `when:` tags with `npm run -s procedure -- conducting#open-decisions` first, and keep the section under its cap.

**Files:** `docs/meta/design-search.md`, `docs/backlog/epics/optimization.md`, `docs/meta/procedures/conducting.md`

## Definition of Done

- Part 1: `wc -l scripts/run-queue.ts` is under 1500
- Part 1: `npm run -s outline -- docs/meta/procedures/queues.md` shows *Standing keys* under 1500 tokens
- Part 1: `npm test -- scripts/run-queue.test.ts scripts/run-queue-park.test.ts scripts/run-queue-stop-now.test.ts scripts/run-queue-cut.test.ts`
- Part 2: `npm test -- scripts/run-queue-cloud.test.ts scripts/run-queue-park.test.ts`
- Part 3: `npm test -- scripts/run-queue.test.ts`
- Part 4: `npm test -- scripts/lib/run-queue-merge.test.ts`
- Part 5: `npm test -- scripts/lib/backlog-decide.test.ts scripts/backlog.test.ts`
- Part 5: `npm run test-doc-reads -- --write scripts/lib/backlog-decide.test.ts`
- Part 6: `grep -n '#sum' docs/meta/design-search.md` finds the new sentence
- Part 6: `grep -n 'worker' docs/backlog/epics/optimization.md` finds S4's agent
- Part 6: `npm run -s procedure -- conducting#open-decisions | grep -n 'main checkout'` finds the new sentence
- Part 6: `npm run verify -- --since main`
- `npm run verify -- --changed`
