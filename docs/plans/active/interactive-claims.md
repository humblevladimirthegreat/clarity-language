**Status:** IN PROGRESS, 2026-12-11, phase 1 done (C1). Decided by agent: none.

Handoff for story `interactive-claims.md`. Section numbers (§N) are the story's **Design** sections.

## Work map

| Item | What | Cluster | State |
|------|------|---------|-------|
| D1 | `interactive` part, exclusion with `cloud`, refused local commands | C1 | holds |
| D2 | `--here` claim (§2) | C4 | open |
| D3 | `underWayNow` counts claims | C2 | open |
| D4 | refused claim, grouped lines, four kinds (§3) | C4 | open |
| D5 | `--here --force "<reason>"` | C4 | open |
| D6 | `--here --footprint <paths…>` | C4 | open |
| D7 | claim activity from transcripts, stale threshold | C2 (reader), C6, C7 (shown) | open |
| D8 | `--stop`, `--release`, `--again` | C4 | open |
| D9 | plain `--cloud` launch of a released story pushes local `run/<id>` | C2 | open |
| D10 | hook lets §7's calls through for the claiming session | C5 | open |
| D11 | `--land` on a claim through `landStory` | C5 | open |
| D12 | §9 `spent` entry, `full-runs.jsonl` lines, `run-stats` apart | C3 | open |
| D13 | `--land` writes the retro pack when the gate runs the retro | C5 | open |
| D14 | **Here** list in both `--status` and the runner UI, **Release**, **Build here** | C6, C7 | open |
| D15 | doctor `stop` for a claim missing its worktree or branch | C6 | open |
| D16 | the four procedure pages, `--help` texts, hook header | every cluster, with its code | open |
| D17 | `npm run verify` passes | every phase | open |

Sizes from `npm run -s outline -- --cluster` (× 2.5): C1 ~67k, C2 ~52k, C3 ~45k, C4 ~80k, C5 ~75k, C6 ~33k, C7 ~100k.

## Done items that hold

- D1: phase 1, C1 (`backlog-record.test.ts` *parses a record's `interactive` part*, *refuses a record both in the cloud and claimed*; `backlog-commands.test.ts` *a story claimed by an interactive session*).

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

## Clusters left

1. **C2, claims under way and the launch** (D3, D7 reader, D9, D16 part). New `scripts/lib/run-story-claim.ts` (reads: `claimOf`, `claimIds`, `claimViews`, `claimLines`, activity, `STALE_MS`) and its test; `scripts/lib/backlog-queue.ts` and `scripts/lib/backlog-queue.test.ts` (`underWayNow` counts claims); callers `scripts/backlog.ts:405-415`, `scripts/run-queue.ts:715-780`; `scripts/lib/run-story-launch.ts` whole (its `underWay`, `parseStoryArgs` with the `--here` modes, `seedBranch` pushing a local `run/<id>` for §6) and `scripts/lib/run-story-launch.test.ts`; a runner pick test (`scripts/run-queue-parallel.test.ts` or `scripts/run-queue-cloud.test.ts`); docs: `docs/meta/procedures/queues.md` *Slots*, `docs/meta/procedures/cloud-runs.md` (a plain launch of a released story starts from its local branch).
2. **C3, cost** (D12; D17 checked at each phase's end). New `scripts/lib/run-story-cost.ts` (the §9 `spent` entry and the sessions' `full-runs.jsonl` lines, from `scripts/lib/token-report-session-cost.ts` and `scripts/lib/full-runs-line.ts`) and its test; `scripts/lib/run-stats.ts`, `scripts/lib/run-stats.test.ts`, `scripts/run-stats.ts` (interactive builds apart, out of dollars per point).
3. **C4, the claim's commands** (D2, D4, D5, D6, D8, D16 part). New `scripts/lib/run-story-here.ts` (claim, refusal grouping, `--force`, `--footprint`, `--stop`, `--release`, `--again`; worktree via `makeWorktree`/`worktreePath` in `scripts/lib/run-queue-procs.ts:360-380`, package sync via `scripts/lib/node-modules-sync.ts`, slot checks from `scripts/lib/run-queue-slots.ts`) and its test; `scripts/run-story.ts` (dispatch, `--help`, the **Here** block in `--status`); docs: `docs/meta/procedures/interactive-implementation.md` (*One session, no phases*, *Before the take-up*, *The run worktree and the take-up*, *Building*, *Stopping with work left*, *Resuming a build*), `docs/meta/procedures/cloud-runs.md` (the sibling section: the `interactive` part, the session id, the hook's rule).
4. **C5, the landing and the retro pack** (D11, D13, D16 part). `scripts/lib/run-story-land.ts` and `scripts/lib/run-story-land.test.ts` (`landByHand`/`landStory` on a claim); the retro pack, moved out of `scripts/lib/run-queue-phases.ts:839-863` (`retroPack`) so both use it; `scripts/lib/retro-gate.ts`; docs: `interactive-implementation.md` *Landing* and *Retro and optimize*. Leaf candidate once C3 and C4 are closed.
5. **C6, status and the doctor** (D7, D14 status part, D15, D16 part). `scripts/lib/run-queue-status.ts` and `scripts/run-queue.ts` `--status` (the **Here** block from `claimLines`), `scripts/lib/backlog-doctor.ts`, `scripts/lib/backlog-doctor.test.ts`; `run-queue --help`; docs: `backlog.md` *The doctor*.
6. **C7, the runner UI** (D7, D14 UI part, D16 part). `scripts/runner-ui.ts` (a `release` control route running `run-story <id> --here --release`), `scripts/runner-ui/page.ts`, a new `scripts/runner-ui/here-view.ts` beside `cloud-view.ts`, `scripts/lib/runner-api.ts`, `scripts/runner-ui.test.ts`; docs: `queues.md` *The runner UI*. Leaf candidate.
7. **C8, the hook** (D10, D16 part). `scripts/hooks/deny-run-queue.mjs` and `scripts/hooks/deny-run-queue.test.ts`. Shares no file: leaf candidate once C1 is closed.

## Open files

- `docs/meta/procedures/backlog.md`: C1 added the **Where a story is built** bullet under *The store* (it names no flag yet). C6 adds the doctor's claim checks to *The doctor* (`#the-doctor`, the paragraph starting `` `npm run backlog -- doctor` ``).

## Facts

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
