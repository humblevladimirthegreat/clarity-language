# planner-look-ahead: handoff

**Status:** IN PROGRESS, 2026-12-27, phase 2 done: every need of the wizard's verbs is stated, and rules say what every act ends.
**Landable cut:** C2 (D4 holds through it).

## Work map

- D1 (needs told, results applied, nothing changed, no acting tool called): C3, open.
- D2 (the first copy, from allowed queries and the log): C5, open.
- D3 (what each act ends, one rule stated once, the choice in the epic): the lines are in (C2); the epic's paragraph is C6, open.
- D4 (every need stated, sight included, with worlds that have another room): C2, holds.
- D5 (`descriptions.test.ts` fails on an undescribed change): C4, open.
- D6 (copy and world agree for every verb, and over 20 sequences): C4, open.
- D7 (measurements in the epic): C6, open.
- D8 (park when the copy can't be kept right or is too slow): judged in C4 and C6, open.
- D9 (`plan-planner.md`, its row in `AGENTS.md`, `interpreter.md`, `wizard-game.md`): C6, open. `interpreter.md#action-descriptions` and `wizard-game.md#descriptions` already say that a description states what its act ends. `plan-planner.md` and its row are left.
- D10 (`npm test`) and D11 (`npm run verify -- --changed`): C6, open.

- C1: landable. Done: the `rule` part of the description format, and `Manifest.rules`.
- C2 (D3, D4): landable. Done: the wizard's rules and needs.
- C3 (D1): landable. The trial copy and the look-ahead.
- C4 (D5, D6, D8): landable. The descriptions test against the copy.
- C5 (D2): landable. The first copy.
- C6 (D3, D7, D8, D9, D10, D11): landable. Measurements, pages, the epic, landing.

Two phases are likely left: C3 with C4, then C5 with C6. That makes 4 against a size of 2 and a forecast of 3.

## Done items that hold

- D4: `src/game/descriptions.test.ts` (phase 2). Its worlds have things and people in the other room, a room with no door to it, and a book in a shut box; each need fails alone in one of them.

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
- `src/game/engine.ts`
- `docs/meta/interpreter.md`
- `docs/meta/knowledge-store.md`

## Clusters left

1. **C3** (D1): new `src/plan/trial-copy.ts` and `src/plan/look-ahead.ts` with tests, by *The copy, as designed* under Facts. Reads `src/interpret/solve-questions.ts` (`prepare`, `follows`) and `src/knowledge/derived.ts` (`asStore`).
2. **C4** (D5, D6, D8): `src/game/descriptions.test.ts`, or a new test file beside it for the copy, by *The comparison, as designed*.
3. **C5** (D2): new `src/plan/first-copy.ts` with a test, over `src/generic-ui/host.ts` and `src/generic-ui/foresee.ts`.
4. **C6** (D3, D7, D8, D9, D10, D11): `docs/backlog/epics/plan-planner.md`, `docs/meta/plan-planner.md`, `AGENTS.md`, `docs/meta/wizard-game.md` (what C4 adds to the test).

## Open files

- `src/game/descriptions.test.ts`: C4's comparison, unless it gets a file of its own.
- `docs/meta/wizard-game.md`: under *Verb descriptions*, a line on what C4 checks and names.

## Facts

**The format** (`src/interpret/actions.ts`):

- `export type ActionNeed = { entry: ActionEntry; reading: Reading; condition: Reading; when?: Reading[] };`
- `export type ActionGive = { entry: ActionEntry; result: Reading; act: Reading; when?: Reading[] };`
- `export type ActionRule = { entry: ActionEntry; result: Reading; when: Reading[] };`, in `ActionRecord.rules` and `Manifest.rules`. `isRules(record)` says that a record holds rules alone.
- `export type Tagged<T> = Partial<Record<ActionTag, T>>;`
- `export function tagAt(term: Term): ActionTag | undefined` and `export const tagsIn = ({ claim }: Reading): ActionTag[]`.
- `export function waysOf<T>(when: readonly Reading[] = [], tags: Tagged<T>, all: readonly T[], holds: (clause: Reading, tags: Tagged<T>) => boolean): Tagged<T>[]`: the ways a case comes about, with a tag that `tags` leaves open filled from `all`. With no case, `[tags]`.
- `ActionTag` values are `VOWEL.open` (A), `VOWEL.back` (O), `VOWEL.front` (E) and `VOWEL.close` (U).
- A result's `when` is about how things are before the act (`make.gives-here`, both `sleep.gives` lines).
- *A is not in E* is `[v-exist | v-not]` with a place; its claim has a `list` verb of series *not* and one place detail. A denied quality is a `list` of series *not* in `predicate`. Both leave `frames` empty. *Have seen* (`see.gives`, `peek.gives`) has a frame of its own, so it is another kind of fact than *sees*.
- *No one holds O* has no subject (`dwor vohurol vul`), and *O burns* and *O can open* have only an object.
- `pay.gives` names O (`daral dwol`, the money), which the call leaves untagged: its call has a role with the kind and no tag.

**The rules,** 40 of them in 5 records, in the order they are to be worked: `place` (held, at, in, not-at, not-in, one, left-at, left-in), `held` (one, someone, no-one, carried, not-carried), `gone` (held, in, at, inside, beside), `state` (burning both ways, sleeps, opens), `sight` (found, hidden, gone, elsewhere, shut, unseen-in, unseen-at, unseen-held, room, self, own, held, at, in). `sight.rule-room` has two denied nouns in its cause (*O is not at a table*, *O is not in a box*), which hold when they do for every thing of the kind. No other rule names a noun as a thing; *room*, *door* and *animal* are qualities (`zwer gurahal`).

**The world's answers** (`src/game/live.ts`):

- `export type Live = Pick<Ctx, "world" | "lex"> & { gameView?: boolean };`
- `export function clauseTruth(c: Live, claim: Claim, tags: Tagged<EntityId>, nouns?: ReadonlyMap<string, EntityId>): Truth`, with `Truth = "yes" | "no" | "unknown"`: whether a clause of a description holds now with its tags filled.
- `export const outOfSight = (world: World, doer: EntityId, { patientScope }: Handler, { patient, recipient, place }): EntityId | undefined` in `src/game/verbs.ts`: what makes the game refuse an act.
- Every room is a room (`g-room`), a door is in both rooms it joins, one sees oneself, and what is gone is nowhere and held by no one. *In* a table and *at* a box are *no*.
- The tables of what the host can answer: `STATE_ADJECTIVES`, `ABSTRACT_STATES`, `SIZES`, `WIDE_KINDS`, `ROOM`, `DOER_STATES`, `THING_STATES`, `HOLDING`, `EXISTS`, `CAN_BE`, and *sees* (`eye`).

**A gap that C4 finds** is a line missing from the wizard's descriptions, or an answer missing from the world's: reopen that file, and write the pack again (`npm run wizard-pack -- --write`, `npm run pack-hashes -- --write`).

**The store:** the pack has 99 facts, 126 tool lines and 40 rules. A rule of a tools file has type `rule` and no `tool`, is in the solver's log, and is no unit of the rule map, so no slice holds one. Slices grew: the one for *the lion holds the money* is 186 of 289 entries, since sight leads to finding and finding to opening.

**The solver,** played by hand in phase 1:

- Whole store: 270 ms to prepare and 170 ms to solve one question. A goal's slice: 5 to 350 ms. A copy of 11 facts alone: 10 ms and a program of 9 KB; with the core pack about 100 ms and 98 KB.
- A fact about a thing named by its own text (`z<bell> al bl<hall>.`, in gloss `z-OPAQUE["bell"]`) gets *yes* and *no* as it should. A noun (*holds a magnifier*) gets *unknown*, so each thing of the kind goes in its place before the question.
- A log with `window: 0` keeps only its last turn in `readings`. Read each fact as a log of its own, with its own `text` id, as `loadPack` does.
- `asStore(tables)` (`src/knowledge/derived.ts`) gives the solver options for a store's log. `prepare` and `follows` are in `src/interpret/solve-questions.ts`.

**The copy, as designed** (not built or tried):

- A fact is what is said, of which things, and whether it is so: a key made from the claim with its things left out (quality and ending; hook; verb, ending, ability and which roles it has; any other frame), and the things in order. A claim that says several things is several facts. A claim that can't be keyed is no fact of the copy, and the step's answer names it.
- What the copy doesn't say is untold. A copy made from a closed source (`closed: true` in `pack.json`) takes it as not so instead, except that its things exist, which is said of each.
- One function changes a copy, `revise(copy, news)`. A step's results are news to it, and so is what the applications answer, over the log's facts. A copy starts as nothing, with its facts as news.
- `revise` works the rules in their order. After each new fact it starts again from the first rule, so sight is worked out only once the places are settled. A rule fires only when one of its causes is new. Where its result denies an old fact, that fact goes, and what was worked out from it is worked out again.
- When a cause is untold and none is denied, the result may be so: an old fact it would deny becomes untold, so that no fact stays that may have ended.
- A new fact that a rule still denies is a clash. The step can't be played, and that is D8's case.
- A result with a case (`when`) is tried on the copy before the step. A thing to be made does not exist in the copy before it.
- A need's question goes to the solver with the facts about the things it names, denied ones included, and with the log's own rules if the caller gives them. `refused` and `beyond` are untold.
- A particular claim of the log that can't be keyed (*the bell and the drink are on the table*) must not go to the solver as it stands, since nothing would take it out. It is read as several facts, or left out.

**The comparison, as designed** (C4):

- The kinds of fact come from the tables of `live.ts`, so a kind added there is compared too. Each is a clause with tags. `clauseTruth` answers it for the world, and the copy for itself.
- Facts are compared about things that exist, *sees* only for animals, *at* only for what is no room.
- Also worth a test: a copy with facts left out never tells anything that the world denies.
- Changes no line says, each to be named with its reason: a chase after *run* or *make*, and that a thing grown twice drops from the hand. That a fire put out leaves a thing wet is nothing the host can answer. A fire burning down and people coming back are time's doing (`tick`), so they are no act's result.

**From files read and not changed:**

- `about(condition: Reading, terms: ReadonlyMap<string, Term>, each = false): Reading | undefined` (`src/generic-ui/narrow.ts`) puts terms in place of tags. `positive(claim: Claim): { claim: Claim; negated: boolean }` is in `src/interpret/solve-questions.ts`, and `valueKey(v: Value): string` in `src/generic-ui/values.ts`.
- `point` answers one place, the nearest (the table, or one room of a door), and `hold` a whole list, but only of what the player sees. `callTool(fn, claim, slots, session, "host")` in `src/generic-ui/host.ts` is the gated call that nobody asked for; `foreseer` gets it as `look`.

## Decisions settled

- **What ends is said by rules stated once, not by a line on each verb** (autonomous, code shape). A rule is a result whose cause is how things are, not an act: *if A holds O, that makes E not hold O*. A line on each verb would need about 12 more lines and could not say where the contents of a carried box go.
- **A rule has a direction, from its cause to its result** (autonomous, following the grammar: `cause.md#mechanism`). So when a carried bell's holder walks off, the bell's old room leaves the copy, and not the holding.
- **The look-ahead works the rules out itself over the copy's facts, and asks the solver about each need** (autonomous, code shape). The solver has no row for a rule over three things.
- **A thing is named in the copy by its value, not by its noun** (autonomous, code shape), so two bells stay two.
- **Two tags of one rule stand for two things** (autonomous, code shape).
- **A need or a result may have a case of several clauses, and a tag of its own** (autonomous, code shape). *If A is in O and U is a door in both O and E, A goes to E only if U is open* can't be said otherwise, and *the door is open* would let any open door count.
- **A door is in both rooms it joins** (autonomous, code shape), for the host and in the pack's facts. A list of tagged rooms after *between* doesn't parse, so no rule could take it from *between*.
- **Sight is worked out from places by rules** (autonomous, code shape), since no query says what is in the next room before one goes there.
- **The wizard only dozes, said as a case of both sleep results** (autonomous, following what the game does). The test's exception for it is gone.
