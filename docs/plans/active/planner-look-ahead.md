# planner-look-ahead: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 3 done: a step is tried on a trial copy, and the copy stays right over every verb and over sequences.
**Landable cut:** C4 (D1, D4, D5 and D6 hold through it).

## Work map

- D1 (needs told, results applied, nothing changed, no acting tool called): C3, holds.
- D2 (the first copy, from allowed queries and the log): C5, open.
- D3 (what each act ends, one rule stated once, the choice in the epic): the lines are in (C2, C4); the epic's paragraph is C6, open.
- D4 (every need stated, sight included, with worlds that have another room): C2, holds.
- D5 (`descriptions.test.ts` fails on an undescribed change): C4, holds.
- D6 (copy and world agree for every verb, and over 20 sequences): C4, holds.
- D7 (measurements in the epic): C6, open.
- D8 (park when the copy can't be kept right or is too slow): the copy is kept right (C4); the speed of six steps is judged in C6, open.
- D9 (`plan-planner.md`, its row in `AGENTS.md`, `interpreter.md`, `wizard-game.md`): all four are in. C5 adds a section on the first copy to `plan-planner.md`; open for that alone.
- D10 (`npm test`) and D11 (`npm run verify -- --changed`): C6, open.

- C1: landable. Done: the `rule` part of the description format, and `Manifest.rules`.
- C2 (D3, D4): landable. Done: the wizard's rules and needs.
- C3 (D1): landable. Done: the trial copy and the look-ahead.
- C4 (D5, D6, D8): landable. Done: the copy held to the wizard's world.
- C5 (D2): landable. The first copy.
- C6 (D3, D7, D8, D9, D10, D11): landable. Measurements, the epic, landing.

One phase is likely left, C5 with C6. That makes 4 against a size of 2 and a forecast of 3.

## Done items that hold

- D1: `src/plan/look-ahead.test.ts` (phase 3).
- D4: `src/game/descriptions.test.ts` (phase 2).
- D5: `src/game/descriptions.test.ts`, and `NO_LINE` in `src/game/trial-copy.test.ts` for the two changes no line says (phase 3).
- D6: `src/game/descriptions.test.ts` for one act, `src/game/trial-copy.test.ts` for sequences (phase 3). Beyond what the tests keep, phase 3 ran once 600 drawn sequences of eight acts without the solver, and once the solver over all 1,398 played cases but *make* (3,748 questions); all agreed.

## Closed files

- `src/interpret/actions.ts`
- `src/interpret/actions.test.ts`
- `src/interpret/fixtures/actions-wizard.txt`
- `src/generic-ui/manifest.ts`
- `src/generic-ui/manifest.test.ts`
- `src/generic-ui/narrow.ts`
- `src/knowledge/pack.ts`
- `src/knowledge/entry-type.ts`
- `src/knowledge/rule-map.ts`
- `src/knowledge/slice.test.ts`
- `src/game/quest-model.ts`
- `src/game/live.ts`
- `src/game/pack.ts`
- `src/game/pack.test.ts`
- `src/game/verbs.ts`
- `src/game/world.ts`
- `src/game/engine.ts`
- `src/game/descriptions.test.ts`
- `src/game/trial-copy.test.ts`
- `src/game/test-copy.ts`
- `src/plan/sayings.ts`
- `src/plan/trial-copy.ts`
- `src/plan/look-ahead.ts`
- `src/plan/look-ahead.test.ts`
- `docs/meta/interpreter.md`
- `docs/meta/knowledge-store.md`
- `docs/meta/wizard-game.md`
- `AGENTS.md`

## Clusters left

1. **C5** (D2): new `src/plan/first-copy.ts` with a test, over `src/generic-ui/host.ts` and `src/generic-ui/foresee.ts`; a section in `docs/meta/plan-planner.md`. By *The first copy* under Facts.
2. **C6** (D3, D7, D8, D9, D10, D11): a scratch script for the measurements, then `docs/backlog/epics/plan-planner.md` under *Looking ahead*: the way taken (rules stated once, and why: *Decisions settled*), and the measurements. Then the landing.

## Open files

- `docs/meta/plan-planner.md`: the section on the first copy, after `#trial-copy`, and its **Status:** line.

## Facts

**The copy** (`src/plan/trial-copy.ts`; what it does and why is in `docs/meta/plan-planner.md`):

- `export type Truth = "yes" | "no" | "unknown";`
- `export type Fact = { says: Saying; of: readonly Value[]; so: Truth };`
- `export type TrialCopy = { closed: boolean; things: ReadonlyMap<string, Value>; facts: ReadonlyMap<string, ReadonlyMap<string, Fact>> };`, `facts` by `Saying.key`, then by the things' keys.
- `export const emptyCopy = (closed = false): TrialCopy`
- `export type Revised = { copy: TrialCopy; clashes: readonly Clash[] };` with `export type Clash = { fact: Fact; rule?: ActionEntry };`
- `export function revise(copy: TrialCopy, news: readonly Fact[], rules: Rules): Revised`. News with `so: "unknown"` makes the copy forget. A thing first named in the news exists, unless the news says it doesn't. Two items of news that deny each other clash, so what the applications say goes in by a second `revise` over the log's facts, which it then replaces.
- `export function rulesOf(records: readonly ActionRecord[], tables: ClassifyTables): Rules`: takes a description's records and uses those with rules. A `Manifest` has `rules: ActionRule[]` and no records of them, so `rulesOf([{ rules }] as ...)` won't type: give it a parameter of `Pick<ActionRecord, "rules">[]`, which its body already fits.
- `export const truthOf = (copy, says: Saying, of: readonly Value[]): Truth`

**What is said** (`src/plan/sayings.ts`):

- `export type Saying = { key: string; sites: readonly Site[]; claim: Claim; frames: readonly Frame[] };`
- `export type Said<T> = { says: Saying; of: readonly T[]; so: boolean };`
- `export function saidIn(whole: Claim, frames: readonly Frame[]): Said<Term>[] | undefined`: undefined for a claim no fact can hold. `frames` are those that are part of what is said, so a caller with a log's reading decides first that it is a plain statement: a frame it passes on only becomes part of the key.
- `export function kindOf(term: Term): string | undefined`: a noun as the key of *is a door*.

**The look-ahead** (`src/plan/look-ahead.ts`):

- `export type Step = { act: ActionRecord; things: Tagged<Value> };`
- `export async function needsOf(copy: TrialCopy, step: Step, asking: Asking): Promise<NeedFound[]>`, with `export type Asking = { tables: ClassifyTables; log?: Pick<Log, "readings"> & Partial<Log> };`
- `export type NeedFound = { need: ActionNeed; so: Truth; asked: { prepared: Prepared; answer: Answer }[] };`. For D7, `asked[i].prepared.program` is the solver's program, when `prepared.ok`.
- `export function played(copy: TrialCopy, step: Step, rules: Rules): Played`, with `export type Played = Revised & { beyond: readonly ActionEntry[] };`
- With `log`, the solver gets every fact that touches a named thing; without it, only those about nothing else. `log` must hold no fact a step can change: for D7, give it `solverLog(store, entries)` (`src/knowledge/store.ts`) over the entries that are no facts, for the whole pack and for the slice (`sliceFor`, `src/knowledge/slice.ts`; `slice.test.ts` shows both).

**The wizard's world** (`src/game/test-copy.ts`):

- `export function kindsOf(lex: GameLexicon, roots: readonly string[], tables: ClassifyTables): Kind[]`: `roots` must have every root in the world, *money* too.
- `export function copyOf(world: World, lex: GameLexicon, kinds: readonly Kind[], rules: Rules): TrialCopy`: a closed copy of the whole world.
- `export const differences = (copy: TrialCopy, world: World, lex: GameLexicon, kinds: readonly Kind[], named?): string[]`
- `export const thingOf = (id: EntityId): Value`: the handle that the wizard's application gives too, if its name is *wizard* there; check it in C5.

**Speed so far,** on a busy machine: 15 to 30 ms for a closed copy of the sandbox (18 things, about 360 facts), about 8 ms for a copy, one step and the comparison in a small world, and 6 ms for one question to the solver with no `log`.

**The first copy** (not built or tried):

- `callTool(fn, claim, slots, session, "host")` in `src/generic-ui/host.ts` is the gated call that nobody asked for; `foreseer` gets it as `look: (fn: UiFunction, claim: Claim, slots: Slots, session: Session<Entity>) => Promise<{ values: Value[] } | { why: string }>`, in `HostParts`.
- `point` answers one place, the nearest (the table, or one room of a door), and `hold` a whole list, but only of what the player sees. So a query's silence about a place denies nothing, as `resultFound` in `foresee.ts` has it.
- `valueKey(v: Value): string` is in `src/generic-ui/values.ts`.
- A claim of the log that can't be keyed is no fact, and the first copy should name it.

**For `planner-search`:** a step's doer has to exist, which no need asks (`plan-planner.md#looking-ahead`).

## Decisions settled

- **What ends is said by rules stated once, not by a line on each verb** (autonomous, code shape). A rule is a result whose cause is how things are, not an act: *if A holds O, that makes E not hold O*. A line on each verb would need about 12 more lines and could not say where the contents of a carried box go.
- **A rule has a direction, from its cause to its result** (autonomous, following the grammar: `cause.md#mechanism`). So when a carried bell's holder walks off, the bell's old room leaves the copy, and not the holding.
- **What a rule made stays when its cause ends** (autonomous, code shape). Phase 1's design worked such a fact out again. That would forget that a found thing is no longer hidden once its finder leaves the room.
- **The look-ahead works the rules out itself over the copy's facts, and asks the solver about each need** (autonomous, code shape). The solver has no row for a rule over three things. The case a need holds in is looked up in the copy, too.
- **A thing is named in the copy by its value, not by its noun** (autonomous, code shape), so two bells stay two.
- **Two tags of one rule stand for two things** (autonomous, code shape).
- **A need or a result may have a case of several clauses, and a tag of its own** (autonomous, code shape). *If A is in O and U is a door in both O and E, A goes to E only if U is open* can't be said otherwise.
- **A door is in both rooms it joins** (autonomous, code shape), for the host and in the pack's facts.
- **Sight is worked out from places by rules** (autonomous, code shape), since no query says what is in the next room before one goes there.
- **The wizard only dozes, said as a case of both sleep results** (autonomous, following what the game does).
- **Who is gone sees nothing and holds nothing** (autonomous, a bug the sequences found). The game let an unmade dog go on seeing things, and lost the money it held. `sees` now says no, and `unmake` leaves what was held in the room, as it did with what was inside. The rules `sight.rule-gone-viewer` and `gone.rule-holder` say so. Two more, `held.rule-someone-carries` and `held.rule-no-one-carries`, say of *carry* what the others say of *hold*.
