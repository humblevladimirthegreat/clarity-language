---
{
  "epic": "follow-ups.md",
  "after": [
    "decisions-fork-point-and-merge",
    "run-background-waits"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "tooling",
  "audit": "review"
}
---
Fixes the runner's records and waits (a `takenUp` lost after an abort, a driver wait that reads no mark, a merge-lock test that races), the phase owner's prompt when a handoff exists, three runner UI gaps, a GET that writes a backlog store ref, a standing epic step that names a `--size` flag `new` lacks, and `decide` refusing the decision stories, whose decisions sit under another heading.
It runs at `xhigh` for Part 1: the driver wait and the merge-lock race are runner machinery on the always-review list, where a mistake in locks and waits passes the checks unseen.

Parts, in order: 1, Runner slots and records; 2, Phase owner prompt; 3, Runner UI; 4, Backlog store; 5, Standing epic steps; 6, Decide on a decision story.

## Part 1: Runner slots and records

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (agent-permissions-core phase 1): the test "sums its waits for the merge lock over two passes, each recorded as it takes the lock" in `scripts/lib/run-queue-merge.test.ts:119` failed once in a full `verify` on a loaded machine (`1 !== 2` at line 124: one recorded wait where two were expected) and passed when run alone (22/22); its two passes seem to race on timing, so the second wait is sometimes not recorded.
- 2026-12-19 (retro of `forms-role-letters.md`): after the story was aborted from the runner UI (made todo again) and taken up again through `forceNext`, its record had no `takenUp`, so `spend` in `scripts/run-queue.ts:925` logged "its lines were not annotated: its run id is missing (its record has no takenUp)" for its phase 1 and the step went unannotated (the retro pack shows its cost as a second, separate `phase 1` step); a re-take after an abort should set `takenUp` as a first take-up does.
- 2026-12-19 (`runner-idle-and-pause`, phase 6): a story that waits in its slot for the driver session before the run merger, the retro, the optimization applier or the auditor (`QueueRun.driverFor` from `logged.agent` in `scripts/run-queue.ts`) reads no abort, cut now, pause or stop mark while it waits, and ends only once a driver is there; the story's design said a cut now, an abort, a stop or a pause still acts on a story that waits, which holds only before a phase owner or a fix (`queues.md#idling`, *Waiting in a slot*).

**State at the refill:** all three hold. The merge-lock test and its scene are as the 2026-12-18 fix left them (`829dae908`, which bounded each wait by the hold; the item's failure came after it): the test at `scripts/lib/run-queue-merge.test.ts:119` asserts two `merge-waited` events at line 124; the scene `lockTwice` is at `scripts/lib/git-scenes/run-queue-merge.ts:257`; the wait is recorded at `scripts/lib/run-queue-phases.ts:651` (`if (waitedMs > 0) tr.apply({ kind: "merge-waited", … })`) from `withMergeLock` (`scripts/lib/runner-lock.ts:245`). The `takenUp` loss: an abort (`scripts/lib/story-abort.ts:108`, the `aborted` command) sends the record back to todo with no `takenUp`, but `QueueRun.seqOf` (`scripts/run-queue.ts:1072`) returns the cached `this.seqs` entry (line 1073) and never writes a new `takenUp` (`writeTakenUp`, line 1087), so `spend` (line 1133) throws its "run id is missing" note. The driver wait: `driverFor` (`scripts/run-queue.ts:889`), called from `logged`'s `agent` (line 427), loops on `deps.driver()` alone; the retro, the auditor and the optimize run under `watched` (`scripts/lib/run-queue-phases.ts:1119`, 1035, 1181), whose watch finds the mark but has no agent to end (`scripts/lib/run-queue-stop-now.ts:98`), so the slot waits for a driver. `queues.md` line 63 (*Waiting in a slot*) records the limit as it stands.

**The change.**

1. **The takenUp after an abort.** In `QueueRun.seqOf` (`scripts/run-queue.ts:1072`), take the cached `seqs` entry only while the record still has a `takenUp`; when the record has none (an abort since), drop the entry and give the story a new stamp (`nextTakenUp`, line 1097) and write it (`writeTakenUp`), as a first take-up does. Way chosen: the check in `seqOf` rather than a hook on the abort, since an abort is carried out by `backlog abort` (`scripts/backlog.ts:460`, `abortRun`) in another process than the runner, and a new stamp gives the new run its own run id, apart from the aborted run's lines. Test in `scripts/run-queue.test.ts` beside "spend logs a step whose record has no takenUp…" (line 1188): a story taken up, then its record sent `aborted`, then taken up again gets a new `takenUp` later than the first, and its `spend` annotates.
2. **The driver wait under a watched step.** Give `AgentLaunch` (`scripts/lib/run-queue-procs.ts:227`) an optional `ended?: () => boolean`; the retro (`run-queue-phases.ts:1119`), the auditor (1035) and the optimize's applier (1181, through its `stopped`) pass `watched`'s `ended` in their launch. `driverFor` (`scripts/run-queue.ts:889`) takes it and stops waiting once it is true, and `logged`'s `agent` (line 427) then returns an `AgentRun` with a non-zero exit and no result, with no launch, so `watched` settles as for an ended step. The run merger's wait stays as it is: it is not watched, and `queues.md` keeps that a pause now never ends the run merger. Test in `scripts/run-queue-driver.test.ts` beside "waits in the slot, with nothing recorded, for a driver before an agent's launch…" (line 149): with no driver, a pause now during the retro's wait ends the retro within a poll and launches no agent.
3. Rewrite the last sentence of *Waiting in a slot* (`docs/meta/procedures/queues.md:63`): the wait before the retro, the optimization applier or the auditor ends as the step does for a mark that ends it at once; only the run merger's waits for a driver.
4. **The merge-lock test.** Run the test three times at most under load (`npm test -- scripts/lib/run-queue-merge.test.ts --test-name-pattern="sums its waits"` beside another heavy test run). Then make the assertion at line 124 name what it saw: on a count other than 2, the message lists every event's `kind` of the story and the scene's lines that hold `merge lock held`, so a failure shows which pass lost its record (its wait not logged, or logged and not recorded). Fix the cause the code shows; if no run reproduces it and the code shows none, land the message alone and say so in the report. Way chosen: the message first, since the item gives one failure in a full `verify` and a rerun passes, so a guess at the race (raising the scene's 20 ms hold) would only hide it.

**Files:** `scripts/run-queue.ts`, `scripts/run-queue.test.ts`, `scripts/lib/run-queue-procs.ts`, `scripts/lib/run-queue-phases.ts`, `scripts/run-queue-driver.test.ts`, `scripts/lib/run-queue-merge.test.ts`, `scripts/lib/git-scenes/run-queue-merge.ts` (if step 4 finds the cause there), `docs/meta/procedures/queues.md`

## Part 2: Phase owner prompt

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (retro of forms-word-shapes.md): the phase 1 prompt `scripts/conduct.ts:331` says "No handoff exists yet: map the story" from the phase number alone, but `forms-word-shapes` had its earlier run's handoff (the classification, D1) on the branch, so the owner had to find it and work from it as a later phase; say so only when `docs/plans/active/<id>.md` is absent, and otherwise point the owner at it.
- 2026-12-19 (retro of runner-pause-now.md): the rest-of-phase prompt in `scripts/conduct.ts:335` says "A decision the user settled is recorded in the story file under its **User decision** line", but for a story being built the decision and its **User decision** line sit in the handoff's **Decisions for the user** (`conducting.md#open-decisions`), so phase 4's resumed owner found no such line in `runner-pause-now.md` and had to look in the handoff; name the handoff when one exists.

**State at the refill:** both hold. `buildPrompt` (`scripts/conduct.ts:313`) is pure and picks its start line at lines 330-333 from `args.phase === "1" && !args.rest` alone; the rest line at 334-336 names only the story file. `main` (line 588) runs in the run worktree (`REPO_ROOT`), where the handoff sits at `handoffRel(args.name)` (line 300). Tests: `scripts/conduct.test.ts:92` ("builds phase 1's prompt to map the story, a later phase's from the handoff, a rest's and a fix's", the exact phase 1 text at line 97, the rest at line 101) and line 177 (the rest text).

**The change.**

1. Add an optional `handoff?: boolean` to `ConductArgs` (`scripts/conduct.ts:84`): whether the handoff file exists on the branch. Set it in `main` (line 588) from `existsSync(join(REPO_ROOT, handoffRel(given.name)))` before the launch, so `claudeArgs` (line 371) and `phaseRequest` (line 398) both carry it. Way chosen: a field set once in `main`, so `buildPrompt` stays pure and its tests set the field.
2. In `buildPrompt`, say "No handoff exists yet: map the story…" only when `phase === "1" && !rest && !args.handoff`; with a handoff on phase 1, use the later-phase line, `Start from the handoff at … and the commits before it.`
3. In the rest line (line 335), with `args.handoff`, say the decision sits under its **User decision** line in the handoff's **Decisions for the user** or the story file's **Open decisions**; without it, keep the story-file sentence.
4. In `scripts/conduct.test.ts`, keep the line-97 case (no handoff) and add: phase 1 with `handoff: true` starts from the handoff; a rest with `handoff: true` names the handoff's **Decisions for the user**; update the rest text at line 177 if its args carry a handoff.

**Files:** `scripts/conduct.ts`, `scripts/conduct.test.ts`

## Part 3: Runner UI

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`runner-pause-now`, phase 2): `backlog pause <id> --now` takes a `finishing` story before its rebase or merge (`scripts/backlog.ts:388`), but the runner UI shows **Pause** and **Pause now** only on `running` story cards (`pauseNowControl` in `scripts/runner-ui/stop-controls.ts`), so a retro, an applier or an auditor under way can be paused now only from the command line.
- 2026-12-19 (`runner-pause-now`, phase 2): the **Pause all now** click listener sits in `scripts/runner-ui/controls.ts`, while the runner card's other buttons are wired in `scripts/runner-ui/page.ts`.
- 2026-12-19 (`runner-ui-read-only`, phase 1): `scripts/lib/runner-ui-test-dom.ts` installs only `document`, `localStorage` and `HTMLElement` as globals, so a DOM test that draws a status (`scripts/runner-ui-read-only-page.test.ts`) sets `HTMLInputElement` and `HTMLSelectElement` from the window itself.

**State at the refill:** all hold. `backlog pause <id> --now` takes a `finishing` story while `beforeMerge` (`scripts/backlog.ts:402`) holds: its journal names no end step, or `audit`, `retro` or `optimize` (the check at 388). The runner UI's `pauseNowControl` (`scripts/runner-ui/stop-controls.ts:47`) returns null unless `slot.status === "running"` (49), and `StopSlot` (11) has no `step`, though the status gives each slot one (`step: RunStep | null`, `scripts/lib/runner-status.ts:65`); the card builds its buttons at `scripts/runner-ui/cards.ts:259`. The **Pause all now** listener is `scripts/runner-ui/controls.ts:34-37`, and its header (3-4) says `page.ts` wires the other events "but for **Pause all now**'s, here"; `page.ts` wires the runner card's other buttons (55-95). `scripts/lib/runner-ui-test-dom.ts:15-18` installs `document`, `localStorage` and `HTMLElement` only, and `scripts/runner-ui-read-only-page.test.ts:53-59` sets and puts back `HTMLInputElement` and `HTMLSelectElement` itself.

**The change.**

1. In `scripts/runner-ui/stop-controls.ts`, add `step` to `StopSlot` (11) and show **Pause now** (`pauseNowControl`, 47) on a `finishing` slot whose `step` is null, `audit`, `retro` or `optimize`, the rule of `beforeMerge` (`scripts/backlog.ts:402`); say in both places that the other keeps the same rule. The plain **Pause** stays off a finishing card, since `backlog pause` refuses it (388).
2. Move the **Pause all now** listener (`controls.ts:34-37`) into `scripts/runner-ui/page.ts` beside the other runner-card buttons, exporting the button from `controls.ts` as `reloadButton` (27) is, and drop the exception from `controls.ts`'s header (3-4).
3. In `scripts/lib/runner-ui-test-dom.ts`, install `HTMLInputElement` and `HTMLSelectElement` from `pageWindow` beside `HTMLElement` (18), and remove the test's own lines (`runner-ui-read-only-page.test.ts:53-55` and the put-back at 59).
4. Tests in `scripts/runner-ui.test.ts` (which tests `stopControls`): a finishing slot at `retro` shows **Pause now** and posts `pause` with `now`; one at `merge` shows none.

**Files:** `scripts/runner-ui/stop-controls.ts`, `scripts/runner-ui/controls.ts`, `scripts/runner-ui/page.ts`, `scripts/backlog.ts` (a comment only), `scripts/lib/runner-ui-test-dom.ts`, `scripts/runner-ui-read-only-page.test.ts`, `scripts/runner-ui.test.ts`.

## Part 4: Backlog store

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (`runner-ui-read-only`, phase 1): opening a missing backlog store (`scripts/lib/backlog-store-clone.ts:141`) runs `fetchSnapshot`, which may write origin's snapshot into a ref, so a GET of the runner UI, its read-only mode included, and the doctor can write a ref on a clone with no store yet.

**State at the refill:** holds. `openClone` (`scripts/lib/backlog-store-clone.ts:165`) turns a `StoreMissingError` into `missing` (130, called at 172), which runs `fetchSnapshot` (141; `scripts/lib/backlog-snapshot.ts:266`, `git fetch --no-tags origin <ref>:<ref>`) to say whether origin has a snapshot. So every open of a clone with no store, the runner UI's GETs, its read-only mode and the doctor included, may write `SNAPSHOT_REF`. `restoreStore` (`scripts/lib/backlog-store-backup.ts:113`) fetches the snapshot itself when the clone lacks it (119), so the error path need not.

**The change.**

1. Add `originHasSnapshot(repo, git)` to `scripts/lib/backlog-snapshot.ts` beside `fetchSnapshot` (266): `git ls-remote origin <SNAPSHOT_REF>`, which writes no ref, returning found, not found, or the failure.
2. In `missing` (`backlog-store-clone.ts:130`), call it in place of `fetchSnapshot` (141); drop the not-fast-forward branch (142-143), which only a fetch has. Correct the `openClone` comment (158-160) that says a lookup may fetch.
3. Tests in `scripts/lib/backlog-store-clone.test.ts`: its `FETCH` call (24) becomes the `ls-remote` call, and a missing store with a snapshot only on origin still names `RESTORE`, with no fetch among the git calls. The module's scenes record the open's fetch (`scripts/lib/git-scenes/backlog-store-clone.ts:78-80`: origin's snapshot "fetched into the clone by the open", and the not-fast-forward case): make them ask with `ls-remote`, drop the not-fast-forward scene, and re-record with `npm run record-git -- backlog-store-clone`.

**Files:** `scripts/lib/backlog-snapshot.ts`, `scripts/lib/backlog-store-clone.ts`, `scripts/lib/backlog-store-clone.test.ts`, `scripts/lib/git-scenes/backlog-store-clone.ts`, `scripts/lib/git-answers/backlog-store-clone.json`.

## Part 5: Standing epic steps

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-19 (retro of agent-ideas-refill-2026-12-19.md): `docs/backlog/epics/agent-ideas.md`, *The stories* step 3, says to add `--size N` to `npm run backlog -- new` when the scope is known, but `new` has no `--size` flag (`scripts/backlog.ts`, `new --help`), so the phase-1 owner set each story's `size` in its frontmatter by hand; name that route in the step, or add the flag.

**State at the refill:** still holds. `npm run -s backlog -- new --help` (2026-12-20) lists no `--size`; `newStory` (`scripts/backlog.ts:128`) writes `size: null`. Step 3 of *The stories* in `docs/backlog/epics/agent-ideas.md` (line 60) says "Add `--size N` when the scope is known". `docs/meta/procedures/backlog.md:49` (the `size` field) already gives the route: "`npm run backlog -- new` takes no size, so set it in the file, with no event".

**The change.**

1. In `docs/backlog/epics/agent-ideas.md:60`, replace "Add `--size N` when the scope is known, `--after` each open story…" with "Add `--after` each open story…", and add after the `new` sentence: "When the scope is known, set `size` in the written file's frontmatter before the commit, as [the `size` field](../../meta/procedures/backlog.md#frontmatter-fields) says (`new` takes no size)." Way chosen: name the route `backlog.md` already teaches, rather than add a `--size` flag, since the flag would also change that page's rule and the `new` command, a tooling change for a one-line gain.

**Files:** `docs/backlog/epics/agent-ideas.md`

## Part 6: Decide on a decision story

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-20 (user): `npm run backlog -- decide` refuses a `kind: "decision"` story, whose decisions sit under a bold **Decisions:** line, not an **Open decisions** section: `hasDecisionSection` (`scripts/lib/backlog-decisions.ts:299`) finds no section, so `decisions-agent-context` and `decisions-fork-point-and-merge` had their **User decision** lines written by hand, against `backlog.md#decide`. Either `decide` reads a decision story's **Decisions:** block, or decision stories use the **Open decisions** heading.

**State at the refill (2026-12-20, added after it):** holds. `decideInFile` (`scripts/lib/backlog-decide.ts:161`) refuses a target with no **Open decisions** section (164), through `hasDecisionSection` (`scripts/lib/backlog-decisions.ts:299`), whose heading and lead patterns (`HEAD` and `LEAD`, lines 70-71) match only *Open decisions*. Four open stories hold their decisions under a bold **Decisions:** lead instead: `decisions-agent-context.md:40`, `decisions-fork-point-and-merge.md:57`, `rulings-knowing-channels.md:36` and `rulings-placement-and-cites.md:46`, all from `agent-ideas.md` refills. The `npm test` shape check of **Open decisions** (`backlog.md#story-checks`) skips those blocks for the same reason. Nothing in `docs/backlog/epics/agent-ideas.md` names the heading: *The stories*, step 3 (line 62), says only to write each story.

**The change.**

1. Make decision stories use the one heading, rather than teach `decide` a second one: then `decide`, the shape check and every reader of `fileDecisions` cover them with no new code. In `docs/backlog/epics/agent-ideas.md`, *The stories*, step 3 (line 62), add that a story's questions for the user go under an **Open decisions** section in [their shape](../../meta/procedures/conducting.md#open-decisions), never under another heading.
2. In each of the four stories above that is still in `docs/backlog/stories/` and not under way (`npm run -s backlog -- show <id>`), replace the `**Decisions:**` lead with `**Open decisions:**`, and fix any departure from the shape that `npm test -- scripts/backlog.test.ts` then names. A **User decision** line written by hand stays as it is.
3. Test in `scripts/lib/backlog-decide.test.ts`: a story whose questions sit under a `**Decisions:**` lead is still refused, with the reason naming *Open decisions*, so the refusal says what to rename.

**Files:** `docs/backlog/epics/agent-ideas.md`, the story files step 2 edits, `scripts/lib/backlog-decide.test.ts`.

## Definition of Done

- Part 1: `npm test -- scripts/run-queue.test.ts`
- Part 1: `npm test -- scripts/run-queue-driver.test.ts`
- Part 1: `npm test -- scripts/lib/run-queue-merge.test.ts`
- Part 2: `npm test -- scripts/conduct.test.ts`
- Part 3: `npm test -- scripts/runner-ui.test.ts scripts/runner-ui-read-only-page.test.ts`
- Part 4: `npm test -- scripts/lib/backlog-store-clone.test.ts scripts/lib/backlog-snapshot.test.ts`
- Part 4: `npm run record-git -- backlog-store-clone backlog-snapshot --check`
- Part 5: `npm run lint:meta-docs`
- Part 6: `npm test -- scripts/backlog.test.ts scripts/lib/backlog-decide.test.ts`
- `npm run verify -- --changed`
