**Status:** IN PROGRESS, 2026-12-11, phase 2 done (C2, C3, C8). Decided by agent: none.

Handoff for story `interactive-claims.md`. Section numbers (§N) are the story's **Design** sections.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `interactive` part, exclusion with `cloud`, refused local commands | C1 | holds |
| D2 | `--here` claim (§2) | C4 | open |
| D3 | `underWayNow` counts claims | C2 | holds |
| D4 | refused claim, grouped lines, four kinds (§3) | C4 | open |
| D5 | `--here --force "<reason>"` | C4 | open |
| D6 | `--here --footprint <paths…>` | C4 | open |
| D7 | claim activity from transcripts, stale threshold | C2 (reader, done), C6, C7 (shown) | open |
| D8 | `--stop`, `--release`, `--again` | C4 | open |
| D9 | plain `--cloud` launch of a released story pushes local `run/<id>` | C2 | holds |
| D10 | hook lets §7's calls through for the claiming session | C8 | holds |
| D11 | `--land` on a claim through `landStory` | C5 | open |
| D12 | §9 `spent` entry, `full-runs.jsonl` lines, `run-stats` apart | C3 (code), C4, C5 (calls) | open |
| D13 | `--land` writes the retro pack when the gate runs the retro | C5 | open |
| D14 | **Here** list in both `--status` and the runner UI, **Release**, **Build here** | C6, C7 | open |
| D15 | doctor `stop` for a claim missing its worktree or branch | C6 | open |
| D16 | the four procedure pages, `--help` texts, hook header | every cluster, with its code | open |
| D17 | `npm run verify` passes | every phase | open |

Sizes from `npm run -s outline -- --cluster` (× 2.5): C1 ~67k, C2 ~52k, C3 ~45k, C4 ~80k, C5 ~75k, C6 ~33k, C7 ~100k.

## Done items that hold

- D1: phase 1, C1 (`backlog-record.test.ts` *parses a record's `interactive` part*, *refuses a record both in the cloud and claimed*; `backlog-commands.test.ts` *a story claimed by an interactive session*).
- D3: phase 2, C2 (`backlog-queue.test.ts` *counts each open story an interactive session claimed under `here`*; `run-queue-parallel.test.ts` *holds a story of the same epic as one an interactive session claimed*).
- D9: phase 2, C2 (`run-story-launch.test.ts` *launches a released claim's story from its local run/<id>*).
- D10: phase 2, C8 (`deny-run-queue.test.ts`, 19 cases).
- D8's runner part: `run-queue-parallel.test.ts` *takes up a released claim's story at its phase once the claim is dropped* (pickNext after `here-ended`); C4 still builds the flags.

## Closed files

- `scripts/lib/backlog-record.ts`
- `scripts/lib/backlog-record.test.ts`
- `scripts/lib/backlog-commands.ts`
- `scripts/lib/backlog-commands.test.ts`
- `scripts/lib/backlog-schemas.ts`
- `scripts/lib/backlog-store.ts`
- `scripts/lib/backlog-store-version.json`
- `scripts/lib/backlog-store-seed.ts`
- `scripts/lib/backlog-store-contract.ts`
- `scripts/lib/backlog-store-startup.test.ts`
- `scripts/backlog.test.ts`
- `scripts/lib/run-story-claim.ts`, `scripts/lib/run-story-claim.test.ts` (C2)
- `scripts/lib/backlog-queue.ts`, `scripts/lib/backlog-queue.test.ts`, `scripts/backlog.ts`, `scripts/run-queue.ts`, `scripts/run-queue-parallel.test.ts`, `scripts/lib/run-story-cloud.ts` (C2)
- `scripts/lib/run-story-launch.test.ts`, `scripts/lib/run-story-launch-flow.test.ts` (C2)
- `docs/meta/procedures/queues.md` *Slots* (C2; C7 still edits *The runner UI*)
- `scripts/lib/run-story-cost.ts`, `scripts/lib/run-story-cost.test.ts`, `scripts/lib/run-stats.ts`, `scripts/lib/run-stats.test.ts`, `scripts/run-stats.ts` (C3)
- `scripts/hooks/deny-run-queue.mjs`, `scripts/hooks/deny-run-queue.test.ts` (C8), `scripts/lib/backlog-store-scan.test.ts`

## Clusters left

1. **C4, the claim's commands** (D2, D4, D5, D6, D8, D12 call, D16 part). New `scripts/lib/run-story-here.ts` (claim, refusal grouping, `--force`, `--footprint`, `--stop`, `--release`, `--again`; worktree via `makeWorktree`/`worktreePath` in `scripts/lib/run-queue-procs.ts:360-380`, package sync via `scripts/lib/node-modules-sync.ts`) and its test; `scripts/lib/run-story-launch.ts` (`STORY_USAGE`, `StoryArgs`, `parseStoryArgs`, lines 38-95: the `--here` modes); `scripts/run-story.ts` (dispatch at 190-210, `--help`, the **Here** block in `--status` from `claimViews`/`claimLines`); docs: `docs/meta/procedures/interactive-implementation.md` (*One session, no phases*, *Before the take-up*, *The run worktree and the take-up*, *Building*, *Stopping with work left*, *Resuming a build*), `docs/meta/procedures/cloud-runs.md` *A claim in an interactive session* (add the session id and the hook's rule).
2. **C5, the landing and the retro pack** (D11, D13, D12 call, D16 part). `scripts/lib/run-story-land.ts` and `scripts/lib/run-story-land.test.ts` (`landByHand`/`landStory` on a claim; call `recordHereCost` before `here-ended`); the retro pack, moved out of `scripts/lib/run-queue-phases.ts:839-863` (`retroPack`) so both use it; `scripts/lib/retro-gate.ts`; docs: `interactive-implementation.md` *Landing* and *Retro and optimize*. Leaf candidate once C4 is closed.
3. **C6, status and the doctor** (D7, D14 status part, D15, D16 part). `scripts/lib/run-queue-status.ts` (line ~271 `inCloud(backlog)`: use `elsewhere`) and `scripts/run-queue.ts` `--status` (the **Here** block from `claimLines`; `run-queue.ts` is closed for C2's edits, reopen only for `--status` and `--help`), `scripts/lib/runner-status.ts`, `scripts/lib/backlog-doctor.ts`, `scripts/lib/backlog-doctor.test.ts`; docs: `backlog.md` *The doctor*. Also fixes the closed `backlog-store.ts` header (lines 2-3: *the only file under `scripts/` that imports `node:sqlite`*; C8's hook now reads the store read-only) and names it under **Incidents**.
4. **C7, the runner UI** (D7, D14 UI part, D16 part). `scripts/runner-ui.ts` (a `release` control route running `run-story <id> --here --release`), `scripts/runner-ui/page.ts`, a new `scripts/runner-ui/here-view.ts` beside `cloud-view.ts`, `scripts/lib/runner-api.ts`, `scripts/runner-ui.test.ts`; docs: `queues.md` *The runner UI*. Leaf candidate.
5. **D17**: the full `npm run verify` at each phase's end and at the landing.

## Open files

- `docs/meta/procedures/backlog.md`: C1 added the **Where a story is built** bullet under *The store*. C6 adds the doctor's claim checks to *The doctor* (`#the-doctor`, the paragraph starting `` `npm run backlog -- doctor` ``), and rewords the *One module* bullet (`Only scripts/lib/backlog-store.ts opens the database`) to: it opens the database for writing; the run-queue hook reads a claim read-only.
- `scripts/lib/run-story-launch.ts`: C2 closed all but the `--here` parsing, left to C4 because the dispatch in `scripts/run-story.ts` must handle each mode in the same change.
- `docs/meta/procedures/cloud-runs.md`: C2 wrote *A claim in an interactive session* (`#a-claim-in-an-interactive-session`, tagged `task=change-run-story`); C4 adds the session id (`RUN_STORY_SESSION`, else the newest transcript) and the hook's rule. Raise the task-size record with `npm run lint:meta-docs -- --record docs/meta/procedures/cloud-runs.md` in the same commit if it grows past it.

## Facts

- **C2's exports** (`scripts/lib/run-story-claim.ts`): `STALE_MS` (6 h); `CLAIMED` = `claimed by an interactive session`; `type ClaimView = { id, sessions, claimed, worktree, active: string | null (ISO), stale: boolean, tip: string | null (short sha of local run/<id>), forced?, stopped?, stop?, landing? }`; `type ClaimReadOptions = { now?: Date; projects?: string; git?: GitRun }`; `claimOf(root, id): Interactive | null`; `claimIds(from: Checkout | Backlog): string[]`; `elsewhereIds(from)` (cloud ∪ claims); `elsewhere(backlog): (s) => "in cloud" | CLAIMED | null` (the exclusion `next` and the runner's pick now use); `claimActivity(mainRoot, sessions, projects?)`; `isStale(claimed, active, now)`; `claimView(root, id, claim, opts)`; `claimViews(from, opts)`; `ago(at, now)` (`4 min ago`, `3 h ago`, `2 days ago`); `activityText(view, now)` (`active 4 min ago` / `no activity seen`, `, stale`); `claimLines(views, now)` (`here: none`, or `here: <id> sessions …, claimed …, <activity>, branch <tip>|branch missing[, forced beside a (why)][, stopped …][, landing …][, stop: …]`).
- `underWayNow(backlog, lock, stateOf, cloudIds, claimIds = new Set())` returns `{ inSlot, waiting, cloud, here }`; `allUnderWay` includes `here`. `fillSlots`' `cloud.stories` takes `[...u.cloud, ...u.here]`. `storyRecords(root)` is now exported from `run-story-cloud.ts`.
- `run-story-launch.ts`: `underWayBeside(root, backlog, candidate): Story[]` (exported; the stories a claim's slot checks read, claims and cloud included, less held launches waiting on the candidate); `type LaunchOptions = { again?, ownHeld?, here? }`; `launchBlock(root, backlog, id, { here: true })` skips the refill and cloud-safe checks, refuses a story in the cloud (`<id> is in the cloud`), any claimed story (`<id> is claimed by an interactive session already`), one in the running runner's lock (`<id> is under way in the runner`), and passes over the `status` block when the story carries on from a local `run/<id>` (past todo, not in the runner's lock); it returns `{ hold: { why, by } }` when the slot checks block, which C4 turns into §3's refusal. `seedBranch` builds on the local `run/<id>` when origin lacks it or is behind it (`for-each-ref`).
- `backlog done` and `turn-down` refuse a claimed story with `HERE_OWNED`.
- **C3's exports** (`scripts/lib/run-story-cost.ts`): `recordHereCost(root: string, id: StoryId, deps?: Partial<HereCostDeps>): StepCost` (synchronous; reads the record, takes a fresh reading with `readUsage(root, "after <id>.md phase <k>")`, sends `here-spent` as `here`, appends one `full-runs.jsonl` line per session with role `interactive` and the session's cost since its last such line; throws without a claim or on a refusal). Call it before `here-stopped`, `here-ended` or the landing's end. Also `hereSpentEntry`, `sessionUsd`, `hereRunId(id, claim)` = `<id>@<claimed>`, `hereLines`, `INTERACTIVE_ROLE`, `type HereCostDeps = { mainRoot, projects, reading, now, linesFile }`. `run-stats` leaves interactive lines out of every figure and prints an `interactive` block (`{ lines, dollars, unpriced, stories }`) last.
- **C8's hook**: allows `<id> --here [--force r]` with no claim or the session's; `--again` with no claim, a stopped one, or the session's; `--footprint`, `--stop`, `--release` and `<id> --land` only for the session's claim. On a lone segment it answers `allow` with `updatedInput.command = "RUN_STORY_SESSION='<session>' <command>"`; C4's command reads `RUN_STORY_SESSION`, else the newest transcript under `~/.claude/projects/<slug>/`. It reads the store read-only through `process.getBuiltinModule("node:sqlite")`.

- **C1's exports** (`backlog-record.ts`): `WHOS` now ends with `"here"`, the claim's own writer; `interactiveSchema`, `type Interactive` = `{ sessions: string[] (min 1), claimed: string, reading: { used: number; resets_at: string | null } | null, worktree: string, forced?: { by: string[]; why: string }, stopped?: string, stop?: string, landing?: LandingStep, landingBegun?: journal entry }`; `forcedSchema`, `type Forced`. `storyRecordSchema` has `interactive?`, and refuses a record with both parts (`interactive: a story in the cloud is not claimed by an interactive session too`).
- **C1's commands** (`backlog-commands.ts`), all `OWNED_BY_SESSION: false`: `here-claimed { id, session, worktree, reading, forced? }` (claimed = the time applied; todo → running phase `1` with `rest: true`, planned → running, running keeps its phase and gets `rest: true`; `takenUp` set unless set; session added to `life.sessions`; refused on a cloud story, a claimed one, a done one); `here-session-added { id, session, reading }` (adds to both session lists, replaces `reading`, drops `stopped`); `here-spent { id, spent }` (appends to `spent` with `interactive: true`, id `here-<n>`; the part's `reading` becomes `spent.after ?? null`); `here-stopped { id }` (`stopped` = time applied); `here-landing-failed { id, reason }` (`stop`); `here-landing { id, step }`; `here-landing-begun { id, step, main, tip, at }`; `here-ended { id }` (drops the part, life stays). Each but `here-claimed` and `here-ended` throws `the story is not claimed by an interactive session` without the part. `HERE_OWNED` = `the story is claimed by an interactive session, and that session owns its run`: an owned command on a claimed story from any writer but `here` is refused with it. Send the claim's commands with `by: "here"`.
- `stepCostSchema` (`backlog-schemas.ts`) has `interactive?: true`; `stepReadingSchema` is exported.
- `seedHere(root, id, claim: Partial<Interactive> | null = {})` and `seededClaim(id)` (`backlog-store-seed.ts`), as `seedCloud`: the part over `{ sessions: ["session_<id>"], claimed: SEED_AT, reading: null, worktree: ".claude/worktrees/<id>" }`.
- The store is at version 7 (upgrade step 6, `interactiveClaims`, changes nothing).
- The procedure pages are edited section by section, each with the cluster whose code it describes (decision 4): `docs/meta/procedures/backlog.md` by C1 (done) and C6, `docs/meta/procedures/queues.md` by C2 and C7, `docs/meta/procedures/cloud-runs.md` by C2 and C4, `docs/meta/procedures/interactive-implementation.md` by C4 and C5.
- The cloud part's pattern to copy: `cloudSchema` (`backlog-record.ts`), the `cloud-*` commands, `OWNED_BY_SESSION` and `CLOUD_OWNED` (`backlog-commands.ts`), `seedCloud` (`backlog-store-seed.ts`), `cloudIds`/`cloudViews`/`cloudLines` (`run-story-cloud.ts`).
- `underWayNow(backlog, lockStories, stateOf, cloudIds)` returns `{ inSlot, waiting, cloud }`; `allUnderWay(u)` flattens it. Callers: `scripts/backlog.ts:412-413`, `scripts/run-queue.ts:721` and `775`, `scripts/lib/run-story-launch.ts:121-122`.
- `launchBlock` (`run-story-launch.ts:134`) is the launch check to reuse; `slotBlockers`, `footprint`, `overlapPaths` are in `run-queue-slots.ts`.
- `retroGate(input, settings)` (`retro-gate.ts`); `retroPrompt(id, sessions, inefficient, spent, pack, fableOverride)` (`run-queue-prompts.ts:32`).
- A step name is `phase <n>`, a fixed step, or a rebase (`isSpentStep`, `story-stage.ts`); `addSpent(run, entry, writer)` gives an entry with no id `<writer>-<n>`.
- Life transitions for a claim: `toPlanned(run, { phases: ["1"], small: false })`, `toRunning`, `markStarted`, `takeUp(run, at)`, `addSession` (`run-queue-life.ts`).

## Decisions settled

1. **The claim's writer** (autonomous, code shape, medium). The claim's commands write the store as a new writer `here` added to `WHOS`; a command that `OWNED_BY_SESSION` marks is refused on a claimed story from anyone else, as the cloud part refuses all but `watcher`. The store version rises to 7 with a no-op upgrade step, so code at 6 cannot write a record with the new part or writer.
2. **The part's fields** (autonomous, code shape, medium; landed in C1). §1's fields, plus `stopped` (an ISO time) set by `--here --stop` and cleared by `--again`, so a stopped claim can be told from a live one (§6, §10's **Release** on a stopped claim). Commands as **Facts** lists; `here-spent` carries the §9 entry, so `--stop`, `--release` and `--land` send it before `here-stopped` or `here-ended`. The refusal text names both places: the cloud's stays `CLOUD_OWNED`, a claim's is `HERE_OWNED`.
3. **The §9 entry's step** (autonomous, code shape, medium). Each entry is `phase <k>` with `interactive: true`, `k` one above the interactive entries before it, so entries stay distinct; the retro gate counts the build as one phase whatever `k` is.
4. **Docs with their code** (autonomous, code shape, high). The story asks for each procedure page to change in the commit of the code it describes, so each page is edited section by section by the cluster whose code that section describes, as **Open files** lists, rather than in one docs cluster (see **Facts**).
5. **The session's id** (autonomous, the story leaves it to the owner, medium). The hook answers an allowed `run-story --here` or `--land` call with `permissionDecision: "allow"` and an `updatedInput` whose command is prefixed with `RUN_STORY_SESSION=<session_id>`, as `fable-override.mjs` rewrites an Agent call; the command falls back to the newest transcript under `~/.claude/projects/<slug>/` when the variable is unset. C8 settles how the hook reads the story's part, and C4 states the rule in `cloud-runs.md`.
6. **`--again` on a stopped claim** (autonomous, code shape, medium). The hook lets `--here --again` through when the story has no claim, a stopped one, or the caller's, since §6 re-claims a stopped claim from a new session that the part does not name yet.
7. **The hook reads SQLite** (autonomous, code shape, medium). The hook reads one claim read-only with `node:sqlite`, as plain `node` cannot load the store's TypeScript modules; `backlog-store-scan.test.ts` names it (`HOOK_READER`) beside the store module, and lets its test import the store.
8. **An interactive cost per entry** (autonomous, code shape, medium). An entry's `usd` is the sessions' transcript total less the earlier interactive entries', and each session's `full-runs.jsonl` line covers its cost since its last such line, so neither counts twice; `run_id` is `<id>@<claimed>`.
