# planner-look-ahead: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 1 done: the map, and the format's rule line.
**Landable cut:** C1 (no Done item holds yet; the rule line stands by itself and is documented).

## Work map

- D1 (needs told, results applied, nothing changed, no acting tool called): C3, open.
- D2 (the first copy, from allowed queries and the log): C5, open.
- D3 (what each act ends, one rule stated once, the choice in the epic): C2 the lines, C6 the epic; open.
- D4 (every need stated, sight included, with worlds that have another room): C2 the lines, C4 the worlds; open.
- D5 (`descriptions.test.ts` fails on an undescribed change): C4, open.
- D6 (copy and world agree for every verb, and over 20 sequences): C4, open.
- D7 (measurements in the epic): C6, open.
- D8 (park when the copy can't be kept right or is too slow): judged in C4 and C6, open.
- D9 (`plan-planner.md`, its row in `AGENTS.md`, `interpreter.md`, `wizard-game.md`): C6, open. `interpreter.md#action-descriptions` has the rule line; the sentence that a description states what its act ends is still to write, there and in `wizard-game.md#descriptions`.
- D10 (`npm test`) and D11 (`npm run verify -- --changed`): C6, open.

- C1: landable. Done: the `rule` part of the description format, and `Manifest.rules`.
- C2 (D3, D4): landable. The wizard's rules and needs.
- C3 (D1): landable. The trial copy and the look-ahead.
- C4 (D4, D5, D6, D8): landable. The descriptions test against the copy.
- C5 (D2): landable. The first copy.
- C6 (D7, D8, D9, D10, D11): landable. Measurements, pages, the epic, landing.

Forecast at preflight: 3 phases against a size of 2, which the trigger does not call far. No resize.

## Done items that hold

None yet.

## Closed files

- `src/interpret/actions.ts`
- `src/interpret/actions.test.ts`
- `src/generic-ui/manifest.ts`
- `src/generic-ui/manifest.test.ts`

## Clusters left

1. **C2** (D3, D4): `src/interpret/fixtures/actions-wizard.txt`, `src/knowledge/pack.ts:143-160`, `src/game/live.ts`, `src/game/pack.ts`, `src/game/quest-model.ts`, then `npm run wizard-pack -- --write` and `npm run pack-hashes -- --write`.
   - In `loadPack`, a line of a binding file whose part is `rule` should get its type from `typed()` and no `tool`; today every line there is typed `tool`. Its line must stay in `described`, so that the manifest has it. Not tried: whether `typed()` calls such a line a rule.
   - Add a sight need to each act on a thing or a person that the game looks up among what is seen (`carry.needs-sight`, `zwal dwol velobal thebem blarl zwar dwor vayebel.`). `find` searches hidden things too, so it needs the same room and not sight.
   - Add the rules under *Facts*, each spelled out and read before use.
   - `buildModel` adds *what is in reach* itself, so check that the new needs change no quest's result.
2. **C3** (D1): new `src/plan/trial-copy.ts` and `src/plan/look-ahead.ts` with tests, as *Decisions settled* and *Facts* describe.
3. **C4** (D4, D5, D6, D8): `src/game/descriptions.test.ts`. `build()` needs things and people in the other room, and `casesOf` skips what the doer can't see, which must become a case that is refused.
4. **C5** (D2): new `src/plan/first-copy.ts` with a test, over `src/generic-ui/host.ts` and `src/generic-ui/foresee.ts`.
5. **C6** (D7, D8, D9, D10, D11): `docs/backlog/epics/plan-planner.md`, `docs/meta/plan-planner.md`, `AGENTS.md`, `docs/meta/interpreter.md`, `docs/meta/wizard-game.md`.

## Open files

- `docs/meta/interpreter.md`: under *Action descriptions*, the sentence that a description states what its act ends (C6).

## Facts

Played by hand on 2026-12-27, with probes under `tmp/scratch/look/`:

- Whole store (core and wizard, 226 readings in the log): 270 ms to prepare and 170 ms to solve one question. A goal's slice: 5 to 350 ms.
- A copy of 11 facts alone: 10 ms and a program of 9 KB. With the core pack: about 100 ms and 98 KB.
- A fact about a thing named by its own text (`z<bell> al bl<hall>.`) gets *yes* and *no* from the solver as it should. A noun (*holds a magnifier*, *the door is open*) gets *unknown*, even when the copy says that the thing is a magnifier. So the look-ahead puts the things of that kind in place of the noun before it asks.
- A log with `window: 0` keeps only its last turn in `readings`. Read each fact as a log of its own, with its own `text` id, as `loadPack` does.
- `thewom thohem blarl` takes a cause of several clauses joined by `xam`: `zwol al blwul thewom thohem blarl zwal dwor vohurol xam zwar al blwur.` reads as one result with two causes in `claim.clauses`.
- No tag may follow `blurahal` in a place (`al blurahal blwul` does not parse).
- The solver has no row for a rule over three things, and *where a thing is* needs one: what is on a table is in the room the table is in.

The format, from the closed files:

- `export type ActionRule = { entry: ActionEntry; result: Reading; when: Reading[] };` with `ActionRecord.rules: ActionRule[]` and `Manifest.rules: ActionRule[]`. `isRules(record)` says that a record holds rules alone.
- A rule's label is `<name>.rule[-what]`, its name no verb's. Its cause is one plain clause or an *and* list of them; *not* is allowed.

From files read and not changed:

- `about(condition: Reading, terms: ReadonlyMap<string, Term>, each = false): Reading | undefined` (`src/generic-ui/narrow.ts`) puts terms in place of tags. `tagOf(term: Term, reading: Reading): string | undefined` is in `src/generic-ui/query.ts`, `positive(claim: Claim): { claim: Claim; negated: boolean }` in `src/interpret/solve-questions.ts`, with `prepare` and `follows`.
- `asStore(tables)` (`src/knowledge/derived.ts`) gives the solver options for a store's log. `valueKey(v: Value): string` is in `src/generic-ui/values.ts`.
- `point` answers one place, the nearest (the table), and `hold` a whole list. `callTool(fn, claim, slots, session, "host")` in `src/generic-ui/host.ts` is the gated call that nobody asked for; `foreseer` gets it as `look`.
- The host says that a held thing, or one on a table, is in the room as well (`placeHolds`, `src/game/live.ts`).

Rules planned for the wizard, none written yet:

- What A holds, or what is at or in E, is in the room that A or E is in.
- A thing is in one room at a time. A door is in one room by the host's answer and is seen from both: either teach `placeHolds` both rooms, or say it in a rule.
- One holder at a time. What someone holds is at no table and in no box. What does not exist is held by no one and is nowhere.
- A sees O when both are in one room, and not when O is hidden, in a shut box, or in, at or held by something that A doesn't see.

Applying a step, as planned and not tried: add the results; work the rules out over the facts; take out each old fact that a result or a rule's result denies; repeat until none goes. A new fact that is still denied then means that the copy can't be kept right, which is D8's case.

Left out of the descriptions today, by their own comments: the chase when someone runs in, that a fire put out leaves a thing wet, that a grown thing drops from the hand, and that what an unmade thing held drops into the room. Fires burning down and people coming back are time's doing (`tick`, `src/game/engine.ts`), and no act's result.

## Decisions settled

- **What ends is said by rules stated once, not by a line on each verb** (autonomous, code shape). A rule is a result whose cause is how things are, not an act: *if E holds O, that makes A not hold O*. `give` and `pay` need no new line, and neither do `go`, `walk` and `run`. A line on each verb would need about 12 more lines and could not say where the contents of a carried box go.
- **A rule has a direction, from its cause to its result** (autonomous, following the grammar: `cause.md#mechanism`). So when a carried bell's holder walks off, the bell's old room leaves the copy, and not the holding.
- **The look-ahead works the rules out itself over the copy's facts, and asks the solver about each need** (autonomous, code shape). The solver has no row for a rule over three things.
- **A thing is named in the copy by its value, not by its noun** (autonomous, code shape), so two bells stay two.
- **Two tags of one rule stand for two things** (autonomous, code shape), as *another person* would say.
