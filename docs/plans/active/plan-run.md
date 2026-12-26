# plan-run: the driver, its permissions, the checked results and the record

**Status:** IN PROGRESS, 2026-12-26, phase 1 done
**Landable cut:** C2: D1 holds through it

## Work map

The Done items, in the order of the story's `## Definition of Done`:

- D1: XState at an exact version, one module makes its configuration, every fixture machine loads. C1, holds.
- D2: the evaluator's step is one exported function for the loop and the driver. C1 exported the functions and the loop calls them; C3 has the driver call them. Open.
- D3: every way each fixture plan without a wait can go, with the loop's calls. C3, open.
- D4: approval, silence, bans and permissions changed between two steps. The gate is done (C2); the driver and its tests are C3's. Open.
- D5: a code for another text, an approval from a Claude Code session, an approval that counts for one run. C3 (the code, the record), C5 (the session), open.
- D6: *seen*, *not confirmed*, *contradicted*, the person's three answers. The lookup is done (C2); the record and the answers are C3's. Open.
- D7: the plan's own sentences or an earlier turn never make a result *seen*. The lookup reads no log (C2, tested for an earlier turn); C3 tests it with the plan logged. Open.
- D8: the end names each sentence left undone and counts the results not confirmed. C3, open.
- D9: the line before the call; a finished record gives the same end and calls nothing. The host's `watch` is done (C2); the record is C3's. Open.
- D10: `readRun` reads the log made from a record. C4, open.
- D11: `npm run plan -- run FILE --app wizard --approve CODE`; no Node API in the driver. C5, open.
- D12: `docs/meta/plan-executor.md` owns the driver, permission, results and the record. C5, open.
- D13: `npm test`. Every cluster, open.
- D14: `npm run verify -- --changed`. Every cluster, open.

The clusters:

- C1 (D1, D2): landable.
- C2 (D4, D6, D7, D9): landable.
- C3 (D2, D3, D4, D5, D6, D7, D8, D9): not landable (nothing outside tests runs the driver until C5, and `docs/meta/plan-executor.md` says that nothing runs a plan).
- C4 (D10): not landable (as C3).
- C5 (D5, D11, D12, D13, D14): landable.

## Done items that hold

- D1: phase 1, `src/plan/xstate.test.ts` (every fixture machine loads, and goes every way as its own data does).

## Closed files

- `package.json`, `package-lock.json`
- `src/interpret/evaluate.ts`, `src/interpret/host.ts`, `src/interpret/run.ts`
- `src/plan/machine.ts`, `src/plan/machine.test.ts`, `src/plan/xstate.ts`, `src/plan/xstate.test.ts`
- `src/generic-ui/host.ts`, `src/generic-ui/foresee.ts`, `src/generic-ui/unasked.test.ts`, `docs/meta/generic-ui.md`

## Clusters left

- C3 (D2, D3, D4, D5, D6, D7, D8, D9): `src/plan/driver.ts`, `src/plan/record.ts`, `src/plan/driver.test.ts`, `src/plan/test-walk.ts` (extend). Record first (its line types and the function that takes a line in), then the driver, then the tests.
- C4 (D10): `src/plan/run-log.ts`, `src/plan/run-log.test.ts`
- C5 (D5, D11, D12, D13, D14): `scripts/plan.ts`, `scripts/plan.test.ts`, `src/plan/format-run.ts`, `docs/meta/plan-executor.md`, `docs/meta/ageben-plan.md`

## Open files

- `docs/meta/plan-executor.md`: `#driver` says how XState walks the machine and names the evaluator's three functions. Left: the driver itself, sections for permission, results and the record, `run` under `#command`, and the **Status:** line (*nothing runs a plan yet*).
- `docs/meta/ageben-plan.md`: the machine table is up to date. Left: the **Status:** line (*nothing runs one*), once C5 lands.

## Facts

**XState** (`src/plan/xstate.ts`): `startPlan(planMachine(sentences, id)): Position`. A `Position` has `waiting: StateId[]` (text order, so the driver takes the first), `undone`, `memberAt(set)`, `end?: "done" | "not-done"`, and `next({ way, at, size? }): Position`, which throws when nothing waits for the event. `Way` is `done | refused | yes | no | cannot-tell | answered | happened | until | by | members`. A set waits under its own id for `members` with `size`; `refused` is open to it only when the text lists its items. A state of kind `wait` in the machine means that the plan is refused before it starts.

**The evaluator** (`src/interpret/evaluate.ts`), each taking a `Runner { session, referred: Map, ask(question, site, own?) }`, whose `ask` gives undefined to drop the walk:

- `runStep({ reading, sentence, verb, prohibition }, path, by)` gives `{ outcome: "ok" | "refused" | "dropped", refused?, step?: StepResult, reply? }`. `step.effects` hold each call's `CallMade` as `data`, kind `call`.
- `askInTurn(question, by)` gives a `Verdict`, or undefined when dropped. It serves a condition and a hole alike, and does the *may I?* of an unasked session itself. A refused verdict of a condition is the way `refused`.
- `fixMembers(each, { reading, sentence }, by)` gives `{ outcome: "ok", members }`, `refused` or `dropped`.
- `bindingEach(referred, each.list, member, body)` puts a member in place around one step. Wrapping each step in its sets, outermost first, equals the loop's wrapping of the whole body.

**The tree:** `src/plan/tree.ts` nodes have `path`; a state's id is `idOf(sentence.id, node.path)`. Index states by walking `sentence.tree`, with the `each` nodes around each step. An `each` node gives `each` and `reading`, and a condition node `condition`.

**A hole's answer:** a later step's word for it is a pronoun in `sentence.recalls` with `answer: true` and `from` the question's id (`answerTo` in `src/plan/rehearse.ts` finds it). Set `referred` for that term to the entity, and pass its site in `later` to `stepBeyond`. A verdict of kind `fill` has the host's entity in `answers[].leaf.entity`; an answer from the log has a `term`, for `host.refer`. One entity is the answer, and none or several go to the person, whose reply is a short reply (`isShortReply` and `replyTerm` in `src/interpret/run.ts` are private: export what is needed).

**The UI host** (`UiHost`): `stepBeyond({ reading, sentence, later? }, session): string[]`, to be asked before each step, whose reasons refuse it; `resultsOf(made: CallMade, session): Promise<ResultFound[]>`, by the `data` object of the step's last effect of kind `call` (by identity), each `{ result, found: "seen" | "not confirmed" | "contradicted", why?, said?: { claim, denied, values } }`, one for each gives line. Both are to be optional for the driver, since the first test uses a plain `Host<string>`.

**The session:** `unasked: true` for a plan nobody approved. `watch: { before(call), answered(call, answer) }`, awaited around each tool call, with `call.kind` `query` for one that only answers. A plain host does not use `watch`, so the driver writes the line before its handler itself.

**The wizard:** its tools are `take` (carry), `give` and `held` (hold). Looking up the gift needs `zezuyon vohurol hwuval.`. A sample harness with fake tools is `play` in `src/generic-ui/unasked.test.ts`.

**Shared test code** (`src/plan/test-walk.ts`): `plans`, `sentencesOf`, `machine(name)`, `walk`, `everyWay` (async), `loopRun(gloss, chosen, size)` with `calls`, `made` (what each handler got, by `madeOf`) and `undone`, `stubRefer`, `reasons`. Compare `made` as well as `calls`: it catches a member bound wrongly. The plans with a wait are `wait-send` and `wait-answer`; the loop can't run `each-then-once`, `either-each` and `each-backup`, which compare with `walk` alone.

**The log** (C4): a tool's hash is `toolHash(lines, tables)` (`src/knowledge/names.ts`), `usedGloss(hash)` writes the used line, and a seen line comes from `said`. Write a value by its name word, or by the root of its term's noun: a goal is reached only by its own roots, never by an opaque span.

**The session check** (C5): `scripts/backlog.ts` tests `env["CLAUDECODE"]`.

**The checkout:** this worktree has its own `node_modules`, made by `node scripts/npm-ci.mjs`, since `main` has no `xstate`. `src/grammar/traits.test.ts` and `src/parse/scope-profiles.test.ts` have no read record on `main` either.

## Decisions settled

- **Two ways out the machine lacked** (autonomous, following the evaluator; done in C1). The evaluator refuses a sentence when a condition's lookup is refused, and when nothing is found for an item of a listed set. Both have a `refused` move now.
- **A set's members are an event** (autonomous, code shape; done in C1). XState enters a set and tests *a member left?* in one move, before anything could look the members up.
- **Silence asks in an unasked session** (autonomous, stated by the epic's table; done in C2), unless the host was told what silence means.
- **The driver's state is its record taken in** (autonomous, code shape). The driver writes a line and then takes that line in with the function that reads a finished record, so the two can't disagree.
- **The plan is not put in the session's log** (autonomous). The rehearsal doesn't, and a run should meet what the rehearsal showed. The test of D7 logs it all the same.
- **A step the application can't take is refused at that step** (autonomous). Its reason is what the rehearsal gives, and its backup runs. The handler alone would drop a part of the step in silence.
- **A call whose tool claims no result counts as not confirmed** (autonomous), since nobody could check it.
- **No question is answered from a Claude Code session** (autonomous, stated by the epic: an agent can't approve). A *yes* typed there to *may I?* would be an approval by the agent, so the run ends at the question.
- **A question holds up the whole run** until it is answered (autonomous). Letting the steps beside it go on belongs to `plan-resume`, whose table says so.

## Decisions for the user

None.
