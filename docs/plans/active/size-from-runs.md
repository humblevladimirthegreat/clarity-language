# Handoff: size-from-runs

**Status:** IN PROGRESS, 2026-12-18, phase 1 preflight.

The story adds the `resize` command and its `resize` store event, the pure size measures built on the events (first estimate, map forecast, phases run, the trigger, ratio sizes), the views and checks that read them (`show`, `doctor`, `resize-candidates`, `size-hint`, `size against spent`, the retro gate and prompt, the phase report's `- Resized:` line), and the procedure and agent text for them. The work is a shared code cluster first (C1), then the runner's readers (C2), with the procedure pages as a leaf (C3) and the two agent files the owner's own (C4).

## Work map

| Item | Done item | Clusters | State |
|------|-----------|----------|-------|
| D1 | `resize <id> <n> --reason TEXT [--after STORY]` changes the `size` line alone, commits on `main`, records one `resize` event; tested | C1 | open |
| D2 | `resize` refusals (under way other than own run, size below 1, no reason, file not on `main`), nothing written; tested | C1 | open |
| D3 | `resize` on the caller's own run commits on the run branch, same event; tested | C1 | open |
| D4 | `show` prints size changes, a phase-1 resize marked as the map forecast | C1 | open |
| D5 | `doctor` reports a file `size` that differs from the last `resize` event's new size | C1 | open |
| D6 | `resize-candidates <id> [--all]`, verdict against the first estimate; tested over the six cases | C1 | open |
| D7 | `retroGate` counts a story that ran far as unusual, `skipRetro` still skips; tested | C2 | open |
| D8 | The runner names the candidates in the retro's prompt when the story ran far, none otherwise | C2 | open |
| D9 | `.claude/agents/retro.md` states the resize step and names `resize` as its one backlog write | C4 | open |
| D10 | `queues.md#retro-and-optimize` and `queues.md#the-retro-gate` state the resize step and the unusual case | C3 | open |
| D11 | Refinement report's `size against spent` gives first estimate, map forecast, final size, phases run | C2 | open |
| D12 | `size-hint <id>` prints like done stories; `new` prints it after writing | C1 | open |
| D13 | `planning.md#phases` states the fixed phases, series rule, trigger, map forecast, retro keeping sizes | C3 | open |
| D14 | `backlog.md#frontmatter-fields` (size only through `resize`) and `backlog.md#story-state-files` (the `resize` event) | C3 | open |
| D15 | Conducting's map step and `.claude/agents/phase-owner.md`: forecast, own resize, park past `phaseCap`, no other story | C3, C4 | open |
| D16 | `runs.md#phase-report` and the owner's report template name `- Resized:`; the runner's report reading accepts it; tested | C2, C3, C4 | open |
| D17 | A record schema change raises the store version; `backlog -- migrate` dry run passes | C1 | open |
| D18 | `npm run verify -- --changed` passes | every cluster | open |

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

In order. Map forecast: C1 about 95k (outline `--cluster` of the slices below), C2 about 40k, C3 about 30k as a leaf, C4 about 10k: two to three phases against `size` 4, so no resize.

- **C1** (D1, D2, D3, D4, D5, D6, D12, D17, D18): new `scripts/lib/backlog-sizes.ts` (pure measures and the candidates and hint lines) with `scripts/lib/backlog-sizes.test.ts`; new `scripts/lib/backlog-resize.ts` (the command's refusals, file edit, commit and event) with `scripts/lib/backlog-resize.test.ts`; `scripts/lib/backlog-commands.ts` (the `resize` command kind, 86-208 schema, 418-578 `changed`); `scripts/lib/backlog-cli.ts` (`resize`, `resize-candidates`, `size-hint`); `scripts/backlog.ts` (wiring, 684-757 `runCommand`; `newStory` 92-143 prints the hint); `scripts/lib/backlog-views.ts` (`showLines` 223-271); `scripts/lib/backlog-doctor.ts` (a size check beside `storyFiles` 97-118, wired in `doctor` 402-444) with its test.
- **C2** (D7, D8, D11, D16 code, D18): `scripts/lib/retro-gate.ts` with its test; `scripts/lib/run-queue-phases.ts` (`retro` 745-800: the gate's input and the candidates and `- Resized:` lines into the prompt); `scripts/lib/run-queue-prompts.ts` (`retroPrompt` 32-) with its test; `scripts/lib/run-queue-state.ts` (`reportResized` beside `reportSameFix` 191-198) with its test; `scripts/lib/backlog-refine.ts` (`spent` 132-148 moves to `backlog-sizes.ts`; `refineReport` 250-350 size against spent) with its test; the other `retroGate` callers, `scripts/lib/run-story-land.ts` (`claimRetro` 529-) and `scripts/lib/run-queue-state.ts`/`run-queue-status.ts` if they build a `GateInput`.
- **C3** (D10, D13, D14, D15 conducting part, D16 runs part), a leaf: `docs/meta/procedures/queues.md` (196-214), `docs/meta/procedures/planning.md` (`#phases`, from 108), `docs/meta/procedures/backlog.md` (43-56, 101-125), `docs/meta/procedures/conducting.md` (preflight paragraph in *Owning a phase*), `docs/meta/procedures/runs.md` (`#phase-report`, 69-90).
- **C4** (D9, D15 and D16 agent parts), the owner's (leaves never edit `.claude/`): `.claude/agents/retro.md`, `.claude/agents/phase-owner.md` (*Choosing your work* map step, *Phase report* lines).

## Open files

None yet.

## Facts

- `backlog-story-edit.ts` holds the model for a file edit committed alone on `main`: `openStory`, `commitStory`, `underWayRefusal` (todo, not in the cloud, not claimed).
- Store events are not parsed on read (`toEvent`), so a new command kind changes no table and no record.
- `retroGate(input: GateInput, settings: GateSettings): GateVerdict`; its callers are `run-queue-phases.ts`, `run-story-land.ts`, `run-queue-state.ts`.
- The retro's prompt is `retroPrompt(id, sessions, inefficient, sameFix, spent, pack, fableOverride)` in `run-queue-prompts.ts`.

## Decisions settled

1. **Where the size history lives** (autonomous, code shape): only in `resize` events in the store; no record field, so the store version stays 10 and no upgrade step is added (D17 holds by the dry run). The doctor, `show`, the candidates and the hint read a story's events.
2. **The `resize` command** (autonomous, code shape): `{ kind: "resize", id, from: number | null, to: number, reason, after: { id, size, phases } | null, phase: PhaseName | null }`; applying it changes no record. `phase` is set only when the checkout the command runs in is on branch `run/<id>` of the story itself, and is that story's current `life.phase`; a resize with `phase` 1 is the map forecast.
3. **Phases run** (autonomous, following the story): counted as refine's `spent` counts them, a rest phase again; that function moves to `backlog-sizes.ts` as `phasesRan`, and refine imports it.
4. **Same areas and effort** for `size-hint` (autonomous, following the story): the same `effort` and the same set of declared areas.
5. **Modules** (autonomous, code shape): pure measures in `backlog-sizes.ts`, the command with its git and store writes in `backlog-resize.ts`.
6. **The `- Resized:` line** (autonomous, code shape): `reportResized(report)` in `run-queue-state.ts`, `none` when the report has no such line; the runner passes phase 1's line to the retro prompt with the candidates.
