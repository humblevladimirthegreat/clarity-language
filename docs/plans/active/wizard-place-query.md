# Handoff: `wizard-place-query`

**Status:** IN PROGRESS (2026-12-23, phase 1, preflight)
**Landable cut:** none (no cluster is committed yet)

## Work map

- D1 (*where is the book?* reaches a query and answers with the place): C1 for the generic UI, C2 for the wizard. Open.
- D2 (a manifest describes such a query; `loadManifest` refuses two functions that would answer one question): C1. Open.
- D3 (a place or a missing verb that the yields line lacks fits no query, with tests): C1. Open.
- D4 (the files, post and filesystem manifests load and behave as before): C1. Open.
- D5 (a hidden thing's place is not told): C2. Open.
- D6 (`generic-ui.md#manifests` and `interpreter.md#action-descriptions` own the shape): C1. Open.
- D7 (`npm run verify -- --changed` passes): C1 and C2. Open.

Clusters:

- C1 (D1, D2, D3, D4, D6, D7): landable.
- C2 (D1, D5, D7): landable.

Forecast: one phase, as the story's `size` says (C1 ~79k, C2 under 54k by `outline --cluster`).

## Done items that hold

none

## Closed files

none

## Clusters left

1. C1, the generic UI (D1, D2, D3, D4, D6, D7): `src/generic-ui/query.ts`, `src/generic-ui/manifest.ts`, `src/generic-ui/host.ts`, `src/generic-ui/manifest.test.ts`, `src/generic-ui/host.test.ts`, `src/interpret/actions.ts`, `src/interpret/actions.test.ts`, `docs/meta/generic-ui.md`, `docs/meta/interpreter.md`.
2. C2, the wizard's query (D1, D5, D7): `src/interpret/fixtures/actions-wizard.txt`, `src/game/application.json`, `src/game/application.ts`, `src/game/application.test.ts`, `docs/meta/wizard-game.md`.

## Open files

none

## Facts

- `yel zanal el blar.` reads as a claim with no `verb`, `/z/` the book, and one `place` detail whose `hosted` is a blank with `series: "and"`; `blur` (*where else*) has `series: "not"`, `bler` (*anywhere*) `orExactlyOne`.
- A denied verbless claim (`… vul`) has a verb of kind `list`, so a root compared as *undefined* on both sides would fit it.
- The loop binds roles only (`boundOf`, `src/interpret/run.ts`), so the host looks up a question's landmark itself. An answer to a place blank is keyed by its `blankSites` `at`, and the loop puts the question's hook on it.
- `commandAct` (`src/agent/permissions/command.ts`) gives a claim with no verb the basis `beyond`.

## Decisions settled

- **The call keeps a verb of its own; only the yields line has none** (autonomous, code shape, high). A call with no verb could not be asked about by the permissions check, so no ban could reach it, and `wizard-engine.md#application` gives each query a verb of its own. A call with no verb is a gap at load, where today it is dropped in silence. The wizard's verb is *point* (`oyo`).
- **A yes / no question with a place is answered *yes* or left to the log, never *no*** (autonomous, combining readings, high). Places nest: a book on the table is also in the study, so a landmark that is not among the values may still be right.
- **Two functions answer one question when some question fits both yields lines**, a yes / no question included (autonomous, code shape, medium): the host cannot ask *which application?* between two functions of one.
- **The place blank must ask the same question as the yields line's** (autonomous, combining readings, high): *where else?* is not *where?*
