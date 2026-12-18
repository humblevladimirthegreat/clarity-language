# Handoff: size-from-runs

**Status:** IN PROGRESS, 2026-12-18, phase 1 done; phase 2 next.

Phase 1 built C1: the `resize` command, the size history on the story record (store version 11), the pure size measures, `resize-candidates`, `size-hint` (also printed by `new`), `show`'s size lines and the doctor's `size` check. Left: the runner's readers (C2), the procedure pages as a leaf (C3) and the two agent files, which are the owner's (C4).

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | `resize <id> <n> --reason TEXT [--after STORY]` changes the `size` line alone, commits on `main`, records one `resize` event; tested | C1 | holds |
| D2 | `resize` refusals (under way other than own run, size below 1, no reason, file not on `main`), nothing written; tested | C1 | holds |
| D3 | `resize` on the caller's own run commits on the run branch, same event; tested | C1 | holds |
| D4 | `show` prints size changes, a phase-1 resize marked as the map forecast | C1 | holds |
| D5 | `doctor` reports a file `size` that differs from the last `resize` event's new size | C1 | holds |
| D6 | `resize-candidates <id> [--all]`, verdict against the first estimate; tested over the six cases | C1 | holds |
| D7 | `retroGate` counts a story that ran far as unusual, `skipRetro` still skips; tested | C2 | open |
| D8 | The runner names the candidates in the retro's prompt when the story ran far, none otherwise | C2 | open |
| D9 | `.claude/agents/retro.md` states the resize step and names `resize` as its one backlog write | C4 | open |
| D10 | `queues.md#retro-and-optimize` and `queues.md#the-retro-gate` state the resize step and the unusual case | C3 | open |
| D11 | Refinement report's `size against spent` gives first estimate, map forecast, final size, phases run | C2 | open |
| D12 | `size-hint <id>` prints like done stories; `new` prints it after writing | C1 | holds |
| D13 | `planning.md#phases` states the fixed phases, series rule, trigger, map forecast, retro keeping sizes | C3 | open |
| D14 | `backlog.md#frontmatter-fields` (size only through `resize`) and `backlog.md#story-state-files` (the `resize` event) | C3 | open |
| D15 | Conducting's map step and `.claude/agents/phase-owner.md`: forecast, own resize, park past `phaseCap`, no other story | C3, C4 | open |
| D16 | `runs.md#phase-report` and the owner's report template name `- Resized:`; the runner's report reading accepts it; tested | C2, C3, C4 | open |
| D17 | A record schema change raises the store version; `backlog -- migrate` dry run passes | C1 | holds |
| D18 | `npm run verify -- --changed` passes | C2, C3, C4 | open |

## Done items that hold

- D1, D2, D3, D5: `scripts/lib/backlog-resize.test.ts` (scenes `onMain`, `refused`, `ownRun` in `scripts/lib/git-scenes/backlog-resize.ts`; `onMain` also runs the doctor).
- D4: `showLines` prints each `sizes` entry as `  resized  <sizeChangeText>`; phase 1's reads `, the map forecast (phase 1)`.
- D6, D12: `scripts/lib/backlog-sizes.test.ts`; `scripts/backlog.test.ts` (`new` prints the hint).
- D17: store version 11 with the no-op step `sizeHistory`; `npm run backlog -- migrate` on 2026-12-18: every record of the upgraded copy reads.

## Closed files

- `scripts/lib/backlog-sizes.ts`, `scripts/lib/backlog-sizes.test.ts`
- `scripts/lib/backlog-resize.ts`, `scripts/lib/backlog-resize.test.ts`, `scripts/lib/git-scenes/backlog-resize.ts`, `scripts/lib/git-answers/backlog-resize.json`
- `scripts/lib/backlog-schemas.ts`, `scripts/lib/backlog-record.ts`, `scripts/lib/backlog-commands.ts`, `scripts/lib/backlog-commands.test.ts`
- `scripts/lib/backlog-store.ts`, `scripts/lib/backlog-store-version.json`, `scripts/lib/backlog-store-startup.test.ts`
- `scripts/lib/backlog-cli.ts`, `scripts/backlog.ts`, `scripts/backlog.test.ts`, `scripts/lib/backlog-views.ts`, `scripts/lib/backlog-doctor.ts`, `scripts/lib/runner-status.ts`
- the 25 recordings under `scripts/lib/git-answers/` that `record-git --all` rewrote for version 11

## Clusters left

- **C2** (D7, D8, D11, D16 code, D18), about 40k: `scripts/lib/retro-gate.ts` with `scripts/lib/retro-gate.test.ts`; `scripts/lib/run-queue-phases.ts` (`retro`, 745-790: the gate's input; the candidates and phase 1's `- Resized:` line into the prompt); `scripts/lib/run-queue-prompts.ts` (`retroPrompt`, 32-45) with `scripts/lib/run-queue-prompts.test.ts`; `scripts/lib/run-queue-state.ts` (`reportResized` beside `reportSameFix`, 191-198) with `scripts/lib/run-queue-state.test.ts`; `scripts/lib/backlog-refine.ts` (`spent` 132-148 uses `phasesRan`; `sizeLine` 322 in `refineReport`) with `scripts/lib/backlog-refine.test.ts`; the other `retroGate` callers, `scripts/lib/run-story-land.ts` (`claimRetro`, 529-) and whatever else builds a `GateInput` (`grep -rn "retroGate(" scripts`).
- **C3** (D10, D13, D14, D15 conducting part, D16 runs part), a leaf (procedure pages only; facts below): `docs/meta/procedures/queues.md` (`#retro-and-optimize` and `#the-retro-gate`, lines 196-214), `docs/meta/procedures/planning.md` (`#phases`, from 108), `docs/meta/procedures/backlog.md` (`### Frontmatter fields` 43-56, the `size` bullet; `### The store` 101-125, the record's `sizes` and the `resize` event, the commands list in `#commands-and-checks`), `docs/meta/procedures/conducting.md` (the **Preflight** paragraph of *Owning a phase*), `docs/meta/procedures/runs.md` (`#phase-report`, 69-90: the `- Resized:` line in the sample and its bullet).
- **C4** (D9, D15 and D16 agent parts), the owner's, since leaves never edit `.claude/`: `.claude/agents/retro.md` (the resize step, `resize` as its one backlog write), `.claude/agents/phase-owner.md` (*Choosing your work*: forecast from the map, own resize, park past `phaseCap`; *Phase report*: the `- Resized:` line).

## Open files

None.

## Facts

- **Record.** `StoryRecord.sizes?: SizeChange[]` (oldest first). `SizeChange` (`backlog-record.ts`) = `{ from: number | null; to: number; reason: string; after: { id; size: number | null; phases: number | null } | null; phase: PhaseName | null; by: Who; at: string }`. The command is `{ kind: "resize", id, from, to, reason, after, phase }` (`resizeShape` in `backlog-schemas.ts`); it appends to `sizes`. `runner-status.ts` counts `resize` as same-stage.
- **Measures** (`scripts/lib/backlog-sizes.ts`): `phasesRan(state: StoryState): number | null` (distinct phases of `costs`, else `phases.length`, as refine's `spent` counts them); `firstEstimate(size, sizes)`; `mapForecast(sizes)` (first change with `phase` "1"); `ranFar(first, ran): boolean` (`|ran - first| >= 2 || ran >= 2 * first`, false when either is null); `ratioSize(size, first, ran)` (ceil, at least 1, null when size or first is null); `sizeChangeText(c)`; `candidatesLines(backlog, id, all, read)`; `sizeHintLines(backlog, id, read)`; `type SizeFacts = { sizes; ran; busy }`, `type SizeReader = (id: StoryId) => SizeFacts`; `storeSizeReader(root: Checkout): SizeReader`.
- **`candidatesLines` output:** first line `<id>: first estimate N[, map forecast M], ran R: <verdict>`, the verdict `it ran far from its size (over|under)`, `it did not run far from its size`, `no first estimate, so it never runs far from its size` or `it has run no phase`; when far, `open stories of epic <e.md>:` (or `none, it is a lone story`) then `  <id>  size S, ratio Q`, and with `--all` `every other open story:` then `  <id>  size S, ratio Q, <epic|lone>: <part line>`. A story is listed only when `status === "todo"` and not busy (cloud or session build).
- **`resize`** (`backlog-resize.ts`): `resize(root: Checkout, req: { id; size; reason; after: string | null }, by: Who, deps: { git; now: () => Date; pause? })` returns `{ ok: true; commit; own; from } | { ok: false; reason }`. Own run: the checkout's branch is `run/<id>`; it commits through `commitChanges` (`run-queue-branch-files.ts`) and records the record's `life.phase`. Otherwise it commits through `commitFiles` in the main checkout found from `git rev-parse --git-common-dir`, so the retro may run it from a run worktree. It also refuses a done story and a size the file already has. Commit subject: `<id>: size <from> to <to> (<reason>)`. CLI: `--reason` required, `--after STORY`, `--by` (user and ui refused under `CLAUDECODE`).
- **Doctor:** check `size`, a `note`, fix `npm run backlog -- resize <id> <n> --reason "<why>", or set the file's size to <n>`; a last change with a `phase` is skipped until the story is done.
- **Store version 11.** Raising it made 25 recordings under `scripts/lib/git-answers/` stale (store snapshots, the version file in scene repos); `npm run record-git -- --all` rewrote them. A later raise needs the same.
- **Story under way:** this story's own `size` stays 4: the map forecast three phases.

## Decisions settled

1. **Where the size history lives** (autonomous, code shape): on the story record as `sizes`, as well as in the `resize` event. Every command changes a record (`backlog-commands.test.ts`'s union test), and readers then need no event scan. The record schema changed, so the store is at version 11 with the no-op step `sizeHistory`. This replaces the preflight's choice of events only.
2. **The `resize` command** (autonomous, code shape): its fields are as in Facts. `phase` is set only from the story's own run, where it is the record's current `life.phase`. A resize with `phase` 1 is the map forecast.
3. **Phases run** (autonomous, following the story): counted by `phasesRan`, which counts what refine's `spent` counts. C2 points `spent` at it.
4. **Same areas and effort** for `size-hint` (autonomous, following the story): the same `effort` and the same set of declared areas (`declaredAreas`).
5. **Modules** (autonomous, code shape): the pure measures go in `backlog-sizes.ts`; the command, with its git and store writes, in `backlog-resize.ts`. A commit from the story's own run goes through `commitChanges`, never `commitFiles`, so `main-commit-scan.test.ts`'s committers list stays as it is.
6. **The `- Resized:` line** (autonomous, code shape): `reportResized(report)` in `run-queue-state.ts` returns `none` for a report with no such line. The runner passes phase 1's line to the retro prompt with the candidates.
7. **Refused also** (autonomous, following the story): a done story, and a size the file already holds. The first is the record of its run; the second would record a change of nothing.
