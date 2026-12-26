# Handoff: the crux, open steps and the note to the writer (`argument-crux`)

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).
**Landable cut:** none (nothing built yet).

## Work map

- D1 (each smallest set taken from both people, `whole-kind`, `condition` and `link`): C1, C2; open.
- D2 (a denied claim is a crux without the solver, `premise`): C2; open.
- D3 (a set of one person's claims is never shown to the other): C2; open.
- D4 (open steps): C2; open.
- D5 (the note before a turn is sent, with its exits): C2, C3; open.
- D6 (the note leaves nothing in the text, the link or the file): C2, C3; open.
- D7 (what the solver left out is *not checked*): C2, C3; open.
- D8 (the solver loads when first needed, the page answers typing): C3; open.
- D9 (`docs/meta/argument-map.md` owns all three): C3; open.
- D10 (build and scoped verify): C3; open.

Clusters:

- C1 (D1): landable. `everyClash` in the solver: every smallest clash among given readings.
- C2 (D1, D2, D3, D4, D5, D6, D7): landable. `src/argument/crux.ts`, `steps.ts` and `note.ts`, with tests.
- C3 (D5, D6, D7, D8, D9, D10): landable. The page, its hand check in a browser, the docs.

Forecast: C1 about 25k, C2 about 45k, C3 about 40k of context, one or two phases, as the story's size of 2 says.

## Done items that hold

None.

## Closed files

None.

## Clusters left

- C1 (D1): `src/interpret/solve.ts`, `src/interpret/solve-browser.ts`, `src/interpret/solve-rounds.test.ts`, `docs/meta/solver-jobs.md`.
- C2 (D1, D2, D3, D4, D5, D6, D7): `src/argument/crux.ts`, `src/argument/crux.test.ts`, `src/argument/steps.ts`, `src/argument/steps.test.ts`, `src/argument/note.ts`, `src/argument/note.test.ts`, `src/argument/lists.ts`, `src/argument/lists.test.ts`, `src/argument/same.ts`, `src/argument/reply.ts`, `src/argument/sides.ts`, `src/argument/browser.ts`.
- C3 (D5, D6, D7, D8, D9, D10): `docs/grammar/.vitepress/components/ArgumentMap.vue`, `docs/grammar/.vitepress/components/ArgumentCrux.vue`, `docs/grammar/.vitepress/components/ArgumentLists.vue`, `docs/grammar/.vitepress/config.ts`, `docs/grammar/argument-map.md`, `docs/meta/argument-map.md`, `docs/backlog/epics/argument-map.md`.

## Open files

None.

## Facts

- `clashes` gives one set per `clash` atom when the program has one world, so a set of both people hides behind a set of one that rests on the same atom. The hitting-set tree (`Resolver.allClashes`) finds them all.
- The solver takes a claim passed on from a source (`thebam blalazun`) as a claim that clashes; `sidesOf` says `passes on`.
- A person's earlier turns are read with the whole exchange, or their pronouns would find other nouns. Only the readings switched on are theirs.
- `huvum` *no longer* has the side `nothing` in `sidesOf`, so today `latest` keeps the earlier claim as standing.
- Chromium is in `~/.cache/ms-playwright`; the repo has no Playwright package.

## Decisions settled

- A set is made of whole sentences, the solver's readings; a denied pair from the lists is made of the two claims (autonomous, code shape).
- A sentence a person passes on from a source, and one with a claim they have since taken back, is in no set: the first was never vouched for, and the second is not where they stand (autonomous, follows `docs/meta/argument-map.md#lists`).
- *No longer* takes the earlier claim out of where a person stands, since the note offers it as an exit (autonomous, follows the same rule).
- A question the solver leaves out is not shown as *not checked*, since it claims nothing (autonomous).
