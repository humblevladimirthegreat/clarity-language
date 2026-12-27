# planner-look-ahead: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 (preflight done).
**Landable cut:** none (no cluster is on the branch yet).

## Work map

- D1 (needs told, results applied, nothing changed, no acting tool called): C2, open.
- D2 (the first copy, from allowed queries and the log): C4, open.
- D3 (what each act ends, one rule stated once, the choice in the epic): C1, open; the epic's line in C5.
- D4 (every need stated, sight included, with worlds that have another room): C1 the lines, C3 the worlds; open.
- D5 (`descriptions.test.ts` fails on an undescribed change): C3, open.
- D6 (copy and world agree for every verb, and over 20 sequences): C3, open.
- D7 (measurements in the epic): C5, open.
- D8 (park when the copy can't be kept right or is too slow): judged in C3 and C5, open.
- D9 (`plan-planner.md`, its row in `AGENTS.md`, `interpreter.md`, `wizard-game.md`): C5, open; the two sentences on what an act ends in C1.
- D10 (`npm test`), D11 (`verify -- --changed`): each cluster's check, the full one in C5.

Clusters, in order:

- C1 (D3, D4): landable. A `rule` part in `src/interpret/actions.ts`, let through by `src/generic-ui/manifest.ts` as `Manifest.rules`, written by `src/game/pack.ts` to a file of its own; the lines in `src/interpret/fixtures/actions-wizard.txt`; what the host must newly answer in `src/game/live.ts`.
- C2 (D1): landable. `src/plan/trial-copy.ts` (facts, rules, applying results) and `src/plan/look-ahead.ts` (the needs), with tests.
- C3 (D4, D5, D6): landable. `src/game/descriptions.test.ts`: things and people in another room, the before and after of each act against the copy, sequences.
- C4 (D2): landable. `src/plan/first-copy.ts` over a `UiHost` and a log, with tests.
- C5 (D7, D9, D10, D11): landable. A measuring script run, the epic, `docs/meta/plan-planner.md`, `AGENTS.md`, landing.

Forecast: 3 phases (C1 about 78k by `outline --cluster`, C2 and C3 about 60k each, C4 and C5 about 60k together, and the map). The size is 2, which is not far from it by the trigger, so no resize.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

C1 to C5, as in the work map.

## Open files

None yet.

## Facts

Played by hand on 2026-12-27, with probes under `tmp/scratch/look/`:

- Whole store (core and wizard, 226 readings in the log): 270 ms to prepare and 170 ms to solve one question. A goal's slice: 5 to 350 ms.
- A copy of 11 facts alone: 10 ms and a program of 9 KB. With the core pack: about 100 ms and 98 KB.
- A fact about a thing named by its own text (`z<bell> al bl<hall>.`) gets *yes* and *no* from the solver as it should. A noun (*holds a magnifier*, *the door is open*) gets *unknown*, even when the copy says that the thing is a magnifier. So the look-ahead puts the things of that kind in place of the noun before it asks.
- A log with `window: 0` keeps only its last turn in `readings`. Read each fact as a log of its own, with its own `text` id, as `loadPack` does.
- `thewom thohem blarl` takes a cause of several clauses joined by `xam`: `zwol al blwul thewom thohem blarl zwal dwor vohurol xam zwar al blwur.` reads as one result with two causes in `claim.clauses`.
- No tag may follow `blurahal` in a place (`al blurahal blwul` does not parse).
- The solver has no row for a rule over three things, and *where a thing is* needs one: what is on a table is in the room the table is in.

## Decisions settled

- **What ends is said by rules stated once, not by a line on each verb** (autonomous, code shape). A rule is a result whose cause is how things are, not an act: *if E holds O, that makes A not hold O*. `give` and `pay` need no new line, and neither do `go`, `walk` and `run`. A line on each verb would need about 12 more lines and could not say where the contents of a carried box go.
- **A rule has a direction, from its cause to its result** (autonomous, following the grammar: `cause.md#mechanism`). So when a carried bell's holder walks off, the bell's old room leaves the copy, and not the holding.
- **The look-ahead works the rules out itself over the copy's facts, and asks the solver about each need** (autonomous, code shape). The solver has no row for a rule over three things.
- **A thing is named in the copy by its value, not by its noun** (autonomous, code shape), so two bells stay two.
- **Two tags of one rule stand for two things** (autonomous, code shape), as *another person* would say.
