---
{
  "epic": null,
  "after": [
    "runner-and-cloud-fixes"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "reload": true,
  "cloud": true,
  "areas": [
    "workflow"
  ]
}
---
Treat a story built in an interactive session the way the runner treats a story in the cloud: a claim on its record in the store that counts as under way, a landing through the shared landing code under the merge lock, a cost record the retro and `run-stats` can read, and a place in `--status` and the runner UI.

**Design authority:** none (runner tooling only; no grammar, data or site output change). The settled design is this story's body, agreed with the user on 2026-12-11. `docs/meta/procedures/interactive-implementation.md`, `queues.md`, `cloud-runs.md` and `backlog.md` change in the same commit as the code that changes what they describe.

## Problem

An interactive build (`docs/meta/procedures/interactive-implementation.md`) leaves no mark in the store, so the runner cannot see it:

1. **No claim.** Nothing records that a session is building the story. The procedure has the session read `run-queue --status` and ask the user to take the story's priority away or stop the runner. Even then, `underWayNow` (`scripts/lib/backlog-queue.ts`) does not count the build, so the runner may start, beside it, a story of the same epic, one with an `after` path to it, or a refill.
2. **No merge lock.** The landing (`interactive-implementation.md#landing`, step 2) makes the `--no-ff` merge by hand in the main checkout without `tmp/state/queues/merge.lock`, so it can race the runner's merge or a cloud landing.
3. **No cost record.** The record gets no sessions and no `spent`, so there is no retro pack, `npm run run-stats` never sees the build, and the retro's session ids are gathered by hand.
4. **Not shown anywhere.** `run-queue --status`, `run-story --status` and the runner UI do not show the build.

A story in the cloud already has all four: a `cloud` part on its record (`scripts/lib/backlog-record.ts`), a place among the stories under way (`cloudIds`, `scripts/lib/run-story-cloud.ts`), a landing under the merge and landing locks (`landStory`, `scripts/lib/run-story-land.ts`), and a **Cloud** list.

## Goals

- A claimed story counts as under way for every slot check, as a story in the cloud does.
- An interactive landing goes through the same landing code as a cloud landing.
- An interactive build records its sessions and its cost, so the retro pack and `run-stats` cover it.
- `--status` and the runner UI show each claim, how recently its session was active, and any stop.

## Design

### 1. The record's `interactive` part

The story record gains an optional `interactive` part beside `cloud` (`storyRecordSchema`, `scripts/lib/backlog-record.ts`). A record holds at most one of the two. It holds:

- `sessions`: the ids of every session that worked on the build, in order; a resumed build adds one;
- `claimed`: when the claim was made (an ISO time);
- `reading`: the 7-day window reading at the claim, null when the reading failed;
- `worktree`: the run worktree's path;
- `forced`: present only on a forced claim (§3), `{ by, why }`: the stories it was claimed beside and the user's reason;
- `stop`: a stop the landing met;
- `landing` and `landingBegun`: the same landing journal as the `cloud` part (`LANDING_STEPS`).

While the part is on the record, the session owns the story's run fields (lifecycle, phases, `spent`, stop). Local commands that would change them are refused with the refusal the cloud part uses, reworded to name either place. Only the claim's own commands (§2) write them.

**Decision (settled with the user's acceptance of the recommendation, 2026-12-11):** a sibling part, not one off-slot part with a kind field, so the tested `cloud` code keeps its shape.

### 2. The claim: `npm run run-story -- <id> --here`

The session runs it in the main checkout. It replaces steps 2 and 3 of *Before the take-up* and step 1 of *The run worktree and the take-up* in `interactive-implementation.md`. In order, it:

1. checks the story as the cloud launch does (`launchBlock`, `scripts/lib/run-story-launch.ts`): ready apart from its priority, not done, not in the cloud, and not claimed already. It does not check the `cloud` field. A refill story may be claimed;
2. runs the doctor and refuses on any `stop` line about the story;
3. runs the slot checks (`slotBlockers`, `scripts/lib/run-queue-slots.ts`) against every story under way, as `underWayNow` counts them. A block refuses the claim (§3);
4. makes and seeds the run worktree at `.claude/worktrees/<id>` on `run/<id>`, and syncs its packages, as the procedure's worktree steps do now. A worktree already at that path is kept, commits included;
5. does a refill story's take-up commit, as the procedure's step 3 does now;
6. takes a window reading, writes the `interactive` part, and moves the lifecycle to the one phase it runs, so the runner's pick and `next` pass the story over;
7. prints the worktree path.

**The session's id.** A PreToolUse hook's input carries `session_id`, so the hook (§7) can hand it to the command, for example through an environment variable on the allowed call. Where that cannot work, the newest transcript under `~/.claude/projects/<slug>/` is the session's, which is how the retro prompt finds it today. The phase owner picks one and states it in `cloud-runs.md`'s sibling section (§8).

### 3. A blocked claim: refuse, or `--force "<reason>"`

**Decision (the user's, 2026-12-11):** a claim the slot checks block is refused by default. The user may override it with `--force`. An interactive claim never holds.

**Refusal.** The claim exits 2 and prints each blocking story, grouped by kind, with its state and the step that would clear it:

```
run-story: claim refused for <id>
  same epic as <a>: in runner slot 2, phase 3, active 4 min ago        (wait, or build another story)
  after path from <b>: stopped 2 days ago (<stop's first line>)        (--force "<reason>" if it is idle)
  same epic as <c>: held cloud launch, waiting on <a>                  (--force "<reason>", or cancel the launch)
  refill <d> under way                                                 (wait: a forced claim refuses here too)
```

The kinds are a live run (a runner slot, or a fired cloud session), a stopped or idle story (past `todo` or stopped, with no live runner or session working on it), a held cloud launch, and a refill or global story under way.

**`--force "<reason>"`.** The claim goes ahead past every slot check except a refill or global story under way, or the claimed story itself being a refill or global with others under way. Those still refuse, because a refill writes the backlog files the done step writes. The reason is required. The command writes `forced: { by, why }` on the part, and `--status`, the runner UI and the retro prompt show it. The procedure makes `--force` the user's decision: the session asks before it passes the flag, and quotes the user's reason.

**No hold.** A user who wants the story built as soon as its blockers land uses the cloud launch, which holds without anyone waiting.

### 4. The footprint warning: `--here --footprint <paths…>`

**Decision (the user's, 2026-12-11):** a warning, never a block.

Once the session has its work map, it runs `npm run run-story -- <id> --here --footprint <path…>`, passing the files the map plans to change. The command compares them with the footprint of every story under way, using `footprint` and `overlapPaths` (`scripts/lib/run-queue-slots.ts`) with the merge-safe paths the runner uses. It prints each overlap with the story it overlaps and exits 0. The procedure has the session show any overlap to the user before the first edit.

### 5. Is the session alive?

The claim's activity is the newest modification time among the transcripts of its `sessions`. `--status` and the runner UI show it as *active N min ago*. A claim with no activity for 6 hours is **stale**. Stale is only shown, never acted on: the doctor prints a `note`, and the runner UI offers **Release** (§6). The threshold is one constant beside the reader.

### 6. Stopping, releasing, resuming

- `--here --stop` replaces nothing in *Stopping with work left*. The session writes the handoff as now, then runs it. It records the build's `spent` so far (§9), keeps the claim, and the runner still passes the story over.
- `--here --release` drops the `interactive` part and leaves the lifecycle at its phase, with the handoff on the branch. The runner's next pick or launch carries the story on from the handoff, as the procedure already says it can. The runner UI's **Release** button runs it, and so does the claiming session when the user hands the story to the runner. It records `spent` first, as `--stop` does.
- `--here --again` re-claims a stopped claim from a new session, adding the session's id and a fresh reading. On a released story it is a new claim through all of §2.
- A plain `--cloud` launch of a released story starts from its `run/<id>`: the launch pushes the local branch with the handoff, as it does a branch already on `origin`.

**Decision (settled with the user's acceptance of the recommendation, 2026-12-11):** keeping the claim is the default on a stop. Releasing is explicit.

### 7. The hook

`scripts/hooks/deny-run-queue.mjs` lets through `run-story --here` (with `--force`, `--footprint`, `--stop`, `--release`, `--again`) and `run-story <id> --land` from a Claude Code session in these cases: the story's `interactive` part names the calling session, or, for a first claim or `--again`, the story has no `interactive` part. Starting the runner, a cloud launch, `--watch` and `--cancel` stay denied, and `--in-cloud` passes only in the cloud.

### 8. The landing: `npm run run-story -- <id> --land`

On a story with an `interactive` part, `--land` lands through `landStory` (`scripts/lib/run-story-land.ts`). It takes the landing lock and the merge lock, follows the journal (`merged`, `pushed`, `branch-deleted`), rebases and verifies as the runner's merge does, merges, runs the done step's work (moves the story file to `docs/backlog/done/`, records `done`, folds the run state, removes the worktree and `run/<id>`), pushes `main`, runs `backlog backup`, and drops the `interactive` part. A landing run again carries on after its last step done. A failure is written into the part's `stop`, and the story stays claimed. It replaces steps 2 to 4 of *Landing* in `interactive-implementation.md`. The steps that stay with the session are step 1 (checking each Done item and the full verify), the epic close, the ledger `--set`, and telling the user.

There is no cloud branch here, so the steps that copy a tip from `origin` and delete `origin/run/<id>` are skipped. `run/<id>` on `origin` is deleted only when it exists.

### 9. Cost and the retro

At `--stop`, `--release` and `--land`, the command appends one `spent` entry to the record, covering the build since the last entry:
- `before`: the claim's or the last entry's reading;
- `after`: a fresh reading;
- `usd`: the claim's sessions' cost over that span, read from their transcripts by the reader `token-report` uses;
- `interactive: true`.

It also writes each session's line into `tmp/state/full-runs.jsonl`, with the role `interactive`, the `story` and a `run_id`. `run-stats` shows interactive builds apart, and leaves them out when it reports dollars per point. An interactive session's cost includes conversation that is not the build.

`--land` runs the retro gate with the build counted as one phase, as `interactive-implementation.md#retro` describes. When the gate says to run the retro, `--land` writes the retro pack as the runner does (`queues.md#the-retro-pack`), and the procedure's retro step names the pack in the retro prompt in place of the session ids it gathers by hand now.

### 10. Status, the runner UI, the doctor

- `run-story --status` and `run-queue --status` print a **Here** block after the cloud block: each claim's story, sessions, when claimed, last activity (*stale* past §5's threshold), the branch tip, `forced` and `stop`.
- The runner UI shows a **Here** list beside **Slots** and **Cloud** with the same fields. A stale or stopped claim gets **Release**. A ready story's row in the backlog list gets **Build here**, which copies the prompt *Implement story `<id>` here* to the clipboard, since the page cannot open an editor session.
- The doctor checks each claim against its worktree and branch (a `stop` when either is missing) and notes a stale claim.

## Docs

- `docs/meta/procedures/interactive-implementation.md`: *One session, no phases* no longer says the store records no part of the build. *Before the take-up* and the worktree steps run `--here`, with §3's refusal and the user's `--force` decision. *Building* adds the footprint warning after the work map. *Landing* runs `--land`. *Retro and optimize* uses the pack. *Stopping* and *Resuming* use `--stop`, `--release` and `--again`.
- `docs/meta/procedures/queues.md`: *Slots* and *The runner UI* count and show claims beside stories in the cloud.
- `docs/meta/procedures/cloud-runs.md`: a short sibling section on the `interactive` part, the session id and the hook's rule. A plain launch of a released story starts from its local branch.
- `docs/meta/procedures/backlog.md`: the store's record names the `interactive` part, and *The doctor* names its checks.
- `run-story --help`, `run-queue --help`, and the hook's header comment.

## Definition of Done

- The story record's schema has the optional `interactive` part of §1, a record never holds both `interactive` and `cloud`, and local commands that would change a claimed story's run fields are refused; tests cover the schema, the exclusion and one refused command.
- `npm run run-story -- <id> --here` claims a story as §2 says: launch checks, doctor, slot checks, worktree, refill take-up, reading, part and lifecycle; tests cover a clean claim, a refused not-ready story, and a kept existing worktree.
- `underWayNow` counts every claimed story, so `next`, `next --slots`, `next --explain`, the runner's pick and the cloud launch's slot check treat a claim as they treat a story in the cloud; a test shows the runner passing over a same-epic sibling while a claim stands.
- A claim blocked by the slot checks exits 2 with §3's grouped lines, each with its kind, state and the step that clears it; a test covers each of the four kinds.
- `--here --force "<reason>"` claims past every slot block except a refill or global one, refuses without a reason, and records `forced`; tests cover a forced claim, a forced claim refused beside a refill, and the missing reason.
- `--here --footprint <paths…>` prints each overlap with a story under way's footprint and exits 0 with or without overlaps; a test covers both.
- Claim activity comes from the claim's transcripts, and a claim idle past the stale threshold shows as stale in `--status`, the runner UI and a doctor `note`; a test covers the threshold with a faked clock.
- `--here --stop` keeps the claim, `--here --release` drops it and leaves the lifecycle at its phase so the runner carries the story on, and `--here --again` adds a session; a test runs the runner's pick on a released story and gets it.
- A plain `--cloud` launch of a released story pushes its local `run/<id>` with the handoff and starts from it; a test with the launch's fakes shows it.
- `scripts/hooks/deny-run-queue.mjs` lets through §7's calls only from the session the claim names (or with no claim for a first claim or `--again`), and still denies the runner, a cloud launch, `--watch` and `--cancel`; its tests cover each case.
- `--land` on a claimed story lands through `landStory` under the landing and merge locks with the journal, does the done step's work, pushes `main`, backs up and drops the part; a landing interrupted after `merged` and run again pushes without merging twice; a failure records `stop`; tests cover each.
- `--stop`, `--release` and `--land` append §9's `spent` entry and the sessions' `full-runs.jsonl` lines with role `interactive`, and `run-stats` shows interactive builds apart and leaves them out of dollars per point; tests cover the entry and the exclusion.
- `--land` writes the retro pack when the retro gate runs the retro, with the build counted as one phase; a test covers the gate's run and skip.
- `run-story --status`, `run-queue --status` and the runner UI show the **Here** list of §10, with **Release** on a stale or stopped claim and **Build here** on a ready story; `scripts/runner-ui.test.ts` covers the list and both buttons.
- The doctor prints a `stop` for a claim whose worktree or branch is missing; a test covers it.
- The four procedure pages, the `--help` texts and the hook's header comment say what §§1–10 built, as **Docs** lists, in the same commits as the code.
- `npm run verify` passes.
