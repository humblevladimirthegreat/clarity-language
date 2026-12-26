# plan-resume: a run that waits, asks, loses a call or dies, and goes on later

**Status:** IN PROGRESS, 2026-12-26, phase 1 done, phase 2 next  
**Landable cut:** none (C1 to C3 are green and could land, but no Done item holds without C4, whose page is C5's)

Story `plan-resume.md`, design `plan-executor.md#stops` and `plan-executor.md#tests`.

## Work map

| Id | Done item | Cluster | State |
|----|-----------|---------|-------|
| D1 | `npm run plan -- resume RECORD`, `--answer`, the wizard world in a file beside the record | C3, C4, C5 | open |
| D2 | every place a run can end: resumed after each line, the same calls and the same end | C4 | holds |
| D3 | a call with no answer stops the run and starts no backup; the adapter's field; the loop's words as they are | C2, C4 | holds |
| D4 | a call that may be repeated is made once more, then stops; the binding key in `generic-ui.md` | C2, C4 | holds |
| D5 | each of the person's three answers at such a call | C4 | holds |
| D6 | a step that waits doesn't hold up a step beside it: a time, an event, a question | C4 | holds |
| D7 | a clock time for each kind of time, in the person's zone, across midnight and a change of clocks; `check` shows it; one table of hours | C1, C5 | open in one case (**Open files**, `read-plan.ts`) |
| D8 | an event is asked at the start, each minute and at each resume, and fails at its deadline | C4 | holds |
| D9 | only waits of more than a minute left: the program ends and says when; resumed too early, it says so and changes nothing | C4, C5 | open |
| D10 | a second program on one record is refused | C3, C5 | open |
| D11 | the refusal of a plan with a wait is gone | C4 | holds |
| D12 | `docs/meta/plan-executor.md` owns stopping, resuming and the wait times | C5 | open |
| D13 | `npm test` | C5 | open |
| D14 | `npm run verify -- --changed` | C5 | open |

- C1 (D7): landable. A leaf: clock times and the rehearsal's lines.
- C2 (D3, D4): landable. A leaf: the adapter's lost call, the binding key, and what the host tells whoever watches its calls.
- C3 (D1, D10): landable. A leaf: the record's file, its lock, and the wizard world kept beside it, as modules that nothing calls yet.
- C4 (D2, D3, D4, D5, D6, D8, D9, D11): not landable (`docs/meta/plan-executor.md` still says that a run can't wait or go on later). The driver and the record: a run is worked out from its lines alone.
- C5 (D1, D7, D9, D10, D12, D13, D14): landable. The command, and the page.

Forecast: two phases, as the story's size says. Phase 1 takes C1 to C4, phase 2 C5.

## Done items that hold

- D2: `src/plan/driver.test.ts` (*every place a run can end*), and `src/plan/resume-world.test.ts` (*a program that dies*) on the wizard's world.
- D3: `src/generic-ui/mcp.test.ts`, `mcp-apps.test.ts` (the loop's words), and `resume-world.test.ts` (*a call with no answer*).
- D4: `docs/meta/generic-ui.md`, `src/generic-ui/watch.test.ts`, `resume-world.test.ts`.
- D5, D6, D8: `resume-world.test.ts`.
- D11: `refusalsOf` is gone from `src/plan/driver.ts`.

## Closed files

- `src/plan/clock.ts`, `src/plan/clock.test.ts`, `src/plan/rehearse.ts`, `src/plan/format-rehearsal.ts`, `src/plan/rehearse.test.ts`
- `src/generic-ui/adapter.ts`, `src/generic-ui/mcp.ts`, `src/generic-ui/manifest.ts`, `src/generic-ui/host.ts`, `src/generic-ui/watch.test.ts`, `src/interpret/host.ts`, `docs/meta/generic-ui.md`
- `scripts/lib/plan-record-file.ts`, `scripts/lib/plan-record-file.test.ts`, `src/game/kept-world.ts`, `src/game/kept-world.test.ts`
- `src/plan/record.ts`, `src/plan/driver.ts`, `src/plan/test-walk.ts`, `src/plan/driver.test.ts`, `src/plan/driver-world.test.ts`, `src/plan/resume-world.test.ts`

## Clusters left

1. C5 (D1, D7, D9, D10, D12, D13, D14): `scripts/plan.ts`, `scripts/plan.test.ts`, `src/plan/format-run.ts` (what a rest prints), `src/plan/format-run.test.ts`, `src/plan/read-plan.ts`, `src/plan/read-plan.test.ts`, `docs/meta/plan-executor.md`. Then the landing.

## Open files

- `scripts/plan.ts`: `run` already stops at a wait or an open question and prints `formatRest` (exit code 4). Left:
  - `resume RECORD [--answer TEXT]`. Take the application and the file of rules from `StartLine.setup` (`run` must write them: `runPlan({ plan, approval, zone, setup })`, the path absolute), and refuse when that file is gone. Go on by `drive(readRecord(lines, tables), by)`.
  - `--answer` is the first reply that `ask` gives. The driver itself drops it when the question has changed since. Refuse `--answer` when `CLAUDECODE` is set.
  - `recordAt` gives way to `newRecord` and `openRecord`, which hold the lock; close them in the `finally`.
  - The wizard's application is wrapped in `keptWorld`, its file beside the record (`<record without .jsonl>.world.json`), written by `writeWhole`. The run's log is written only at the end, so its *is there already* check stays for `run` and goes for `resume`.
  - The end of `run` and `resume` prints when to resume, and the command to do it with. A resume that adds no line says that it is too early, or that the question is still open.
  - `ask` gets a third argument, an `AbortSignal`: when it fires, the terminal must let go of its pending read, or the next reply goes to the question that is no longer asked.
- `docs/meta/plan-executor.md`: the **Status** line, *Driver* (*It starts nothing for a plan that waits*, *No reply ends the run*, *A question holds up the whole run* are no longer true), *What really happened* (a lost call), *Record* (the lines `found` and `wait`, `lost`, `values`, `zone`, `setup`; *a run goes on only from its start* is no longer true), *The command*, and a new `##` section `stops` from the epic's *Stopping and going on* with the settled choices below. *Wait times* is done.
- `src/plan/read-plan.ts`, `waitOf`: a wait's times that nothing reads are accepted in silence, so the clock time is wrong. *Until 22 July, 15:30* (`harum bl_#22,7 h_15,30`) ends at 00:00, and of two `harum` times, or two `huvahum`, only the first counts. Refuse a wait that holds any such part, by the rule `beyond`, with a test for each; C1's leaf recommends it (medium). Then see whether *Every plan ends* in `docs/meta/ageben-plan.md` still says it exactly.
- `src/plan/format-run.ts`: only if `formatRest` needs other words.

## Facts

- **Packages:** the main checkout's `node_modules` lacks `xstate` (an urgent item in `docs/backlog/follow-ups.md` says why no sync repairs it), and a new worktree links to it. This worktree has its own install, and a leaf's worktree made from it needs one if it still links there: `unlink node_modules`, then `node scripts/npm-ci.mjs` in it, never `npm` through the link. A baseline built without the package looks saved and holds 22 errors of `tsc`.
- `drive<E>(start: RunState, by: RunBy<E>): Promise<RunState>` and `runPlan<E>(start: Omit<StartLine, "kind">, by: RunBy<E>): Promise<RunState | { refused: string[] }>`, both in `src/plan/driver.ts`. A state with neither `ended` nor an end is a run that waits.
- `RunBy<E> = { session, write: (line: RecordLine) => void | Promise<void>, ask: (put: Put, again: boolean, gone: AbortSignal) => Promise<string | undefined>, clock: { now: () => number; sleep: (ms: number, gone: AbortSignal) => Promise<void> }, things: Things<E>, agent?: string }`; `uiThings(host)` makes `things`.
- `StartLine = { kind: "run"; plan: string; approval?: string; zone: string; setup?: Readonly<Record<string, string>> }`.
- `restOf(state): { questions: LineOf<"question">[]; waits: { at: StateId; ends: number }[] }` and `readRecord(lines, tables): RunState`, in `src/plan/record.ts`.
- A step is worked out from its own lines (`state.open`), by the program that made its call as by a later one. Nothing else is kept.
- `scripts/lib/plan-record-file.ts`: `type RecordFile = { lines: readonly RecordLine[]; write: (line: RecordLine) => void; close: () => void }`, `newRecord(path: string): RecordFile`, `openRecord(path: string): RecordFile`, `writeWhole(path: string, text: string): void`, `class RecordRefused extends Error` (its message is for the person; a broken record throws a plain `Error`). A record whose only line was cut off opens with `lines: []`, and `resume` must say so.
- `src/game/kept-world.ts`: `type KeptWorld = { acts: readonly { tool: string; args: Args }[]; world: World }`, `keptWorld(app: WorldApplication, engine: Engine, keep: (now: KeptWorld) => void, kept?: KeptWorld): Application`, `readKeptWorld(text: string): KeptWorld`. The engine must be a new one. `keep` runs after each act and before its answer. It throws when the acts give another world than the kept one.
- `APPS` in `scripts/plan.ts` makes the engine inside, and `keptWorld` needs it too.
- `waitEnds(wait, from, zone, tables): WaitEnds` and `formatClock(at: number, zone: string): string` in `src/plan/clock.ts`; `rehearse(sentences, session, { now, zone }, id = "plan")`.
- `formatRest(state: RunState, zone: string): string[]` in `src/plan/format-run.ts`; `wordsAt(state, at): string` in `src/plan/record.ts`.
- The world tests in `src/plan/resume-world.test.ts` start each later program on the same world in memory. The command's test has to go through the files.
- In a test, two processes share `process.hrtime.bigint()` and no other clock.

## Decisions settled

- **A clock time for days and longer** (autonomous, medium): *until tomorrow* ends when that day begins, in the person's zone. An offset of hours or less counts from the moment the wait starts. It is the tool's setting, as the epic says of *morning*, and `check` shows it before anyone approves.
- **The time a wait ends is fixed when it starts** and stands in its line, so a resume never counts *tomorrow* anew (autonomous, high).
- **The rules at a resume** (autonomous, high): the first line of the record names the application, the file of rules and the person's zone. A resume reads that file again, so a new ban holds, and refuses when the file is gone.
- **No reply no longer ends a run** (stated by the epic's table, *that step waits*): the question stays open, and `--answer` answers it later. In a Claude Code session `--answer` is refused, as `--approve` is.
- **A call with no answer and a contradicted result hold up every step** (the epic's table: *stops for the person*). *Which one?*, *may I?* and a wait hold up only their own step, and a step that points back into it.
- **A lookup with no answer** (autonomous, medium): when a step or a condition needs it, the person may have it made again or end the run, since its answer is lost either way. When it only looks up a result, the result is *not confirmed*.
- **An event no clause says**, as in *until the storm*, is something no host can tell, so it fails at its deadline (autonomous, medium).
- **The wizard world's file** holds the acts done in it and the world they gave (autonomous, high): a resume does them again on a new game and refuses when the world comes out otherwise.
