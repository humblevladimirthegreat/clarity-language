# Generic UI host (handoff)

**Status:** IN PROGRESS, 2026-12-22, phase 1 (preflight).
**Landable cut:** none (no cluster is committed yet).

## Work map

- D1 (a manifest and its binding load; a missing record or binding is refused by name): C2, open.
- D2 (a handle passes only to its application, else `beyond` with the missing step): C1 (`accepts` may wait), C2, open.
- D3 (each statement kind, a test per row, the scenario through `plan`): C1 (`holds` and `told` may wait, a norm is only logged), C2, open.
- D4 (a person's command, and a standing order's body, run unless *forbidden*): C2, open.
- D5 (the host's name word is the check's agent): C2, open.
- D6 (`docs/meta/generic-ui.md`, the `AGENTS.md` row): C2, open.
- D7 (`engine-diff` shows no reading changed): C2, at the phase's end.
- D8 (`round-trip -- --check` and `npm test`): C2, at the phase's end.

Clusters:

- C1 (D2, D3): landable. The host contract: `holds`, `told` and `accepts` may wait; a question can be refused with *which one?*; a host can have a norm logged and not run. About 39k by `outline --cluster`.
- C2 (D1, D2, D3, D4, D5, D6, D7, D8): landable. `src/generic-ui/` over the in-process stub adapter, its tests with two stub applications, the meta page and the `AGENTS.md` row. About 57k read, plus the new files.

Forecast: 1 to 2 phases (C1 about 39k, C2 about 100k with its new files), the story's size.

## Done items that hold

*None yet.*

## Closed files

*None yet.*

## Clusters left

1. C1: `src/interpret/host.ts`, `src/interpret/run.ts`, `src/interpret/standing-orders.ts`, `src/interpret/run-ask.test.ts`, `docs/meta/interpreter-hosts.md`. It settles the contract's part of D2 and D3.
2. C2: `src/generic-ui/` (new), `docs/meta/generic-ui.md` (new), `AGENTS.md`. It settles D1, D2, D3, D4, D5, D6, D7 and D8.

## Open files

*None.*

## Facts

- `readActions` (`src/interpret/actions.ts`) gives one record per verb name; `gaps` names what it could not read.
- `checkPermission(turns, { claim, agent, roles }, { tables, silence })` gives `basis`; the host refuses a person's step only on `forbidden`, since silence and `beyond` deny too.
- The loop dispatches on force, so `yol yal …` (a norm) reaches a handler unless the host says it is only logged.
- A command whose `/z/` is someone else is `beyond` in the check, which is not `forbidden`: the host itself keeps it `beyond`.

## Decisions settled

- **The contract widens in `holds`, `told` and `accepts` too** (autonomous, code shape). The epic names only `handler` and `refer`, but a query answers a question (`holds`), a scenario awaits `plan` (`told`), and the handle rule must be found before anything runs, which needs `refer` (`accepts`). Each takes a value or a promise, so the wizard's host stays as it is.
- **A command never runs a query record** (autonomous): an action with a yields line and no gives line claims no effect, so *give the file* must not look up a giving and say it is done. The turn is `beyond` and says to ask it as a question.
- **Two applications on one root are `beyond` for now**, naming both (autonomous): `generic-ui-two-applications` narrows them, and until then neither runs.
- **A yes / no question is checked by a query** (autonomous): the query whose blank is one of the question's roles is called, and the answer is yes when that role's value is among its values, else no.
