# Solver: a verb on `-m` is its own act

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).

**Landable cut:** none (no cluster is built yet).

## Work map

- D1: C1, open. A solver test per row of the story's table, with the *dash* and *bag* pairs both ways.
- D2: C1, open. `npm run engine-diff -- --diff`.
- D3: C1, open. `npm run truth-check` and `npm run solver-laws -- --jobs 9`.
- D4: C1, open. `npm run round-trip -- --check`.
- D5: C2, open. `npm run verify -- --since origin/main`.

Clusters:

- C1 (D1, D2, D3, D4): landable. The kind of a verb or of an event on `/ɡ/` names its sense, in the program and in `match()`.
- C2 (D5): landable. `docs/meta/solver.md`, the epic's line, the landing.

The general change that settles every row of the table: `thingKind` writes the sense in the kind, so every caller (the act's functor, a list's verb, an event's `isa`) has it, and `match()` compares it.

Forecast: one phase, two at most, as the story's `size` says; no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

- C1: `src/interpret/translate-numeric.ts`, `translate-under-way.ts`, `translate-closed.ts`, `translate-facts.ts`, `translate-conditions.ts`, `translate-body.ts`, `translate-say.ts`, `translate.ts`, `match.ts`, `steps.ts`, `read-context.ts`, with `translate-under-way.test.ts`, `translate-closed.test.ts` and `match.test.ts`.
- C2: `docs/meta/solver.md`, `docs/meta/interpreter.md`, `docs/backlog/epics/solver-testing.md`.

## Open files

None.

## Facts

- `resumedWord(word)` (`read-context.ts`) gives the first word a resume reaches, so a `/ɡ/` resume has its sense there. A verb on `-r` is a pronoun whose antecedent is the first word.
- A word on `-m` whose root has no abstract sense has no reading (`lexReading:unknown`), so every `-m` that is translated is a second sense.

## Decisions settled

- The name of a sense (autonomous, code shape): the abstract sense of a root `R` is written `R_m` (`uvuvu_m(z(azozo))`), and the everyday one stays `R`. It is a plain Clingo name, so it stays a functor, and no root has an underscore. `solver-noun-endings` uses the same name.
- What takes it (autonomous, following the grammar): a verb, and a `/ɡ/` word whose root names an event in the lexicon. A noun is `solver-noun-endings`'s.
