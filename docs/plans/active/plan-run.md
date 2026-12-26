# plan-run: the driver, its permissions, the checked results and the record

**Status:** IN PROGRESS, 2026-12-26, phase 2 done
**Landable cut:** C3: D1, D2, D3, D4, D6, D7 and D9 hold through it

## Work map

The Done items, in the order of the story's `## Definition of Done`:

- D1: XState at an exact version, one module makes its configuration, every fixture machine loads. C1, holds.
- D2: the evaluator's step is one exported function for the loop and the driver. C1 and C3, holds.
- D3: every way each fixture plan without a wait can go, with the loop's calls. C3, holds.
- D4: approval, silence, bans and permissions changed between two steps. C2 and C3, holds.
- D5: a code for another text, an approval from a Claude Code session, an approval that counts for one run. The code and the record are done (C3); the session is C5's. Open.
- D6: *seen*, *not confirmed*, *contradicted*, the person's three answers. C2 and C3, holds.
- D7: the plan's own sentences or an earlier turn never make a result *seen*. C2 and C3, holds.
- D8: the end names each sentence left undone and counts the results not confirmed. `endOf` gives it as data, tested (C3); the command prints it in C5. Open.
- D9: the line before the call; a finished record gives the same end and calls nothing. C3, holds.
- D10: `readRun` reads the log made from a record. C4, open.
- D11: `npm run plan -- run FILE --app wizard --approve CODE`; no Node API in the driver. The driver has none (C3); the command is C5's. Open.
- D12: `docs/meta/plan-executor.md` owns the driver, permission, results and the record. Those four sections are written (C3); the run's log is C4's and the command C5's. Open.
- D13: `npm test`. Every cluster, open.
- D14: `npm run verify -- --changed`. Every cluster, open.

The clusters:

- C1 (D1, D2): landable.
- C2 (D4, D6, D7, D9): landable.
- C3 (D2, D3, D4, D5, D6, D7, D8, D9, D12): landable. The page describes the driver, and its status line says that the command only rehearses.
- C4 (D10, D12): landable.
- C5 (D5, D8, D11, D12, D13, D14): landable.

## Done items that hold

- D1: phase 1, `src/plan/xstate.test.ts`.
- D2: phase 2, `src/plan/driver.ts` calls `runStep`, `askInTurn` and `fixMembers`, and nothing else does a step, a condition or a set.
- D3: phase 2, `src/plan/driver.test.ts`.
- D4: phase 2, `src/plan/driver-world.test.ts` (*permission*).
- D6: phase 2, `src/plan/driver-world.test.ts` (*what really happened*).
- D7: phase 2, the same file (*what was said never makes a result seen*).
- D9: phase 2, the same file (*the record*; its harness also fails a call with no line before it, and takes each run's record through `readRecord`).

## Closed files

- `package.json`, `package-lock.json`
- `src/interpret/evaluate.ts`, `src/interpret/host.ts`, `src/interpret/run.ts`
- `src/plan/machine.ts`, `src/plan/machine.test.ts`, `src/plan/xstate.ts`, `src/plan/xstate.test.ts`, `src/plan/read-plan.ts`, `src/plan/rehearse.ts`
- `src/plan/driver.ts`, `src/plan/driver.test.ts`, `src/plan/driver-world.test.ts`, `src/plan/record.ts`, `src/plan/test-walk.ts`
- `src/generic-ui/host.ts`, `src/generic-ui/described.ts`, `src/generic-ui/foresee.ts`, `src/generic-ui/unasked.test.ts`, `docs/meta/generic-ui.md`
- `src/agent/permissions/command.ts`

## Clusters left

- C4 (D10, D12): `src/plan/run-log.ts` (extend), `src/plan/run-log.test.ts`, `docs/meta/plan-executor.md` (a section `#run-log`)
- C5 (D5, D8, D11, D12, D13, D14): `scripts/plan.ts`, `scripts/plan.test.ts`, `src/plan/format-run.ts`, `docs/meta/plan-executor.md`, `docs/meta/ageben-plan.md`, `AGENTS.md` (the `plan-executor.md` row)

## Open files

- `src/plan/run-log.ts`: holds `seenGloss` alone. Left: the function that makes a log from a record's lines.
- `docs/meta/plan-executor.md`: `#driver`, `#permission`, `#results` and `#record` are written. Left: `#run-log`, `run` under `#command`, and the **Status:** line (*the command in `scripts/plan.ts` only rehearses yet*).
- `docs/meta/ageben-plan.md`: the **Status:** line (*nothing runs one*), once C5 lands.

## Facts

**The record** (`src/plan/record.ts`): `RecordLine` is a union by `kind`: `run { plan, approval? }`, `call { at, call: { application, name, tool, args, basis, unreadRules? }, query? }`, `answer { at, ok, text? }`, `result { at, result, found, why?, gloss? }`, `question { at, asks, english, gloss?, choices }`, `reply { at, text }`, `went { at, way, why?, members?, answers? }`, `ended { at, why }`. `writeLine(line)` and `readLines(text)` are the file's form. `readRecord(lines, tables): RunState`, `startOf(startLine, tables)`, `takeIn(state, line)`, `isOver(state)`, `membersAt(state, at)` (the names of the members a state is done for). `endOf(state): RunEnd | undefined` gives `{ end: "done" | "not-done" | "ended", undone, acts, notConfirmed, contradicted }`, each of `undone` `{ number, words, why, part?, members?, reason?, after? }` with `why` one of `refused`, `cannot-tell`, `stopped` (`after` is the number of the sentence whose failing stopped it), `deadline`, `ended`. `state.states.get(at)!.state.meta` has the words of a state.

**The driver** (`src/plan/driver.ts`): `runPlan(plan, approval | undefined, by): Promise<RunState | { refused: string[] }>`. `plan` is Ageben (`planText` in `src/plan/read-gloss.ts` spells a gloss), and must be a plan already: it throws on another text, so check with `readPlanText` first, as `check` does. `refused` holds a wait or a wrong code, and nothing is written then. `by` is `{ session, write, ask, things: UI_THINGS, agent }`: `write(line)` may be async and is awaited; `ask(put, again)` gives the reply's text, or undefined to end the run; `put` is `{ asks, english, gloss?, choices }`, and a choice is answered by its number from 1. `yaol.`, `yuol.` and a short reply such as `balazun.` work too. `agent` is the host's name word, which a seen result's gloss says as *I*. The session's `unasked` and `watch` are the driver's own. A tool that throws makes `runPlan` reject, and the record then ends at the `call` line: the act may have happened, which the command should say.

**The log** (C4): `seenGloss` already made the `gloss` of each `result` line that was *seen*; one with no gloss was seen and no Ageben says it, so write it as a `#` comment, never in silence. A run uses each tool it called, queries too. The function is the manifest's, by the call's `application` and `name` (`Manifest.functions[]`, `UiFunction.record`). A tool's hash is `toolHash(lines, tables)` (`src/knowledge/names.ts`), `lines` being `{ id, readings }`: the record's `calls`, `needs`, `gives`, `yields` and `hows` each have `entry { label, text, english?, reading? }`, the label being the id. Test it against the hash that `hashesOf` gives the wizard pack's entries, since a store must know the hash. `usedGloss(hash)` and `readRun` are in `src/knowledge/runs.ts`; an entry is `@ id`, its gloss, and a blank line. A goal line comes first, and only when the caller gives a goal. A goal is reached only by its own roots: *I hold a magnifier* reaches the same want.

**The command** (C5): `scripts/plan.ts` has `HOST` (`ezuyon`), `PERSON` (`azozon`), `APPS` and `check(file, app, policy)`. The session check is `env["CLAUDECODE"]`, as in `scripts/backlog.ts`: it refuses `--approve`, and its `ask` gives undefined for every question. The harness `runIn` in `src/plan/driver-world.test.ts` shows a whole run on the wizard's world.

**The world:** `yol dumewel dwol velobal. yol xan dwor vewal balazun.` (*Carry a magnifier, and then give it to Alazun*) needs the tag `dwol`, since a plan refuses `dwor` without it. The lookups need `zezuyon vohurol hwuval.` `yol dubogal vohel.` (*Open a box*) is not confirmed.

**The checkout:** this worktree has its own `node_modules`, made by `node scripts/npm-ci.mjs`, since `main` has no `xstate`.

## Decisions settled

- **Two ways out the machine lacked** (autonomous, following the evaluator; C1). A condition's lookup and a listed set can be refused, so both have a `refused` move.
- **A set's members are an event** (autonomous, code shape; C1).
- **Silence asks in an unasked session** (autonomous, stated by the epic's table; C2), unless the host was told what silence means.
- **The driver's state is its record taken in** (autonomous, code shape; C3).
- **The plan is not put in the session's log** (autonomous; C3). The rehearsal doesn't, and a run should meet what the rehearsal showed.
- **A step the application can't take is refused at that step** (autonomous; C3), with the rehearsal's reason.
- **A call whose tool claims no result counts as not confirmed** (autonomous; C3).
- **No question is answered from a Claude Code session** (autonomous, stated by the epic: an agent can't approve). C5 builds it.
- **A question holds up the whole run** until it is answered (autonomous; C3). `plan-resume` lets the steps beside it go on.
- **A host tells its watch of each call** (autonomous, code shape; C3). The driver writes a call's line from the watch alone, and throws when a call was made that the watch did not hear of. So the stub host of the tests has a watch too, and the driver has no second way.
- **A rule about a kind holds for each of a set** (autonomous, following `generic-ui.md#the-gate`; C3). *Carry every bell* got past a ban on carrying bells, in the conversation too. The host now asks about each as a bell.
- **A call on an answer that no rule about a kind can judge asks *may I?*, in an approved run too** (review later, `plan-run-1`; C3).
- **A record doesn't hold what its steps found** (autonomous; C3), so `drive` refuses a state past its start. `plan-resume` adds it.

## Decisions for the user

None.
