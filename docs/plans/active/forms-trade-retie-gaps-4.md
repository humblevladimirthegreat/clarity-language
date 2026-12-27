# Handoff: forms-trade-retie-gaps-4

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight).

**Landable cut:** none (nothing is built yet)

## Work map

- D1 (a template's text around a payload gap): C1, open.
- D2 (a literal whose only words stand between `« »`): C1, open.
- D3a (a hook of two letters alone in engine code is on a `review` line): C1, open.
- D3b (`replaces` finds *instead* by its job): C2, open.
- D4 (the oracle test passes on the untraded and the traded tree): C2, open.
- D5 (the 7 tests pass on the traded tree, shown once in a scratch worktree): C3, open.
- D6a (`retie.md#closed-forms` states what moves now): C1, open.
- D6b (`engine-diff -- --diff` reports no difference): C3, open.

Clusters:

- C1 (D1, D2, D3a, D6a): landable. The retie reads a template's part with its payload closed, respells a text between `« »` apart from what stands around it, and reads a pattern of one two-letter word (`src/forms/retie-source.ts`, `src/retie/source.ts`).
- C2 (D3b, D4): landable. `pairs.ts` names the hook by its job; the oracle test writes its texts so that both trees hold them.
- C3 (D5, D6b): landable. The trade in `tmp/scratch/trial`, then the engine diff, the full verify and the landing.

Forecast: one phase, as the story's size says (C1 about 45k, C2 about 25k, C3 about 25k).

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1: `src/forms/retie-source.ts`, `src/forms/retie-source.test.ts`, `src/retie/source.ts`, `docs/meta/procedures/retie.md`.
2. C2: `src/truth-check/pairs.ts`, `scripts/lib/design-search/oracle.test.ts`, `scripts/lib/retie-forms.ts`.
3. C3: `docs/backlog/ideas/root-cause/ageben-marked-in-test-literals.md`, `docs/backlog/epics/forms-from-rows.md`.

## Open files

None.

## Facts

- `/ el /` has no `review` line since `sourceLiterals` (`src/retie/source.ts`) passes over a pattern with no run of three letters.

## Decisions settled

- **One case at a time, not marks in tests** (Method, autonomous). The general change is the idea `ageben-marked-in-test-literals.md`, which has two open questions that are the user's and is more than a phase. The Definition of Done names the cases, and each is a few lines in one file.
