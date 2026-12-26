# plan-resume: a run that waits, asks, loses a call or dies, and goes on later

**Status:** IN PROGRESS, 2026-12-26, phase 1  
**Landable cut:** none (no cluster is committed yet)

Story `plan-resume.md`, design `plan-executor.md#stops` and `plan-executor.md#tests`.

## Work map

| Id | Done item | Cluster | State |
|----|-----------|---------|-------|
| D1 | `npm run plan -- resume RECORD`, `--answer`, the wizard world in a file beside the record | C3, C4, C5 | open |
| D2 | every place a run can end: resumed after each line, the same calls and the same end | C4 | open |
| D3 | a call with no answer stops the run and starts no backup; the adapter's field; the loop's words as they are | C2, C4 | open |
| D4 | a call that may be repeated is made once more, then stops; the binding key in `generic-ui.md` | C2, C4 | open |
| D5 | each of the person's three answers at such a call | C4 | open |
| D6 | a step that waits doesn't hold up a step beside it: a time, an event, a question | C4 | open |
| D7 | a clock time for each kind of time, in the person's zone, across midnight and a change of clocks; `check` shows it; one table of hours | C1 | open |
| D8 | an event is asked at the start, each minute and at each resume, and fails at its deadline | C4 | open |
| D9 | only waits of more than a minute left: the program ends and says when; resumed too early, it says so and changes nothing | C4, C5 | open |
| D10 | a second program on one record is refused | C3, C5 | open |
| D11 | the refusal of a plan with a wait is gone | C4 | open |
| D12 | `docs/meta/plan-executor.md` owns stopping, resuming and the wait times | C5 | open |
| D13 | `npm test` | C5 | open |
| D14 | `npm run verify -- --changed` | C5 | open |

- C1 (D7): landable. A leaf: clock times and the rehearsal's lines.
- C2 (D3, D4): landable. A leaf: the adapter's lost call, the binding key, and what the host tells whoever watches its calls.
- C3 (D1, D10): landable. A leaf: the record's file, its lock, and the wizard world kept beside it, as modules that nothing calls yet.
- C4 (D2, D3, D4, D5, D6, D8, D9, D11): landable. The driver and the record: a run is worked out from its lines alone.
- C5 (D1, D9, D10, D12, D13, D14): landable. The command, and the page.

Forecast: two phases, as the story's size says. Phase 1 takes C1 to C4, phase 2 C5.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D7): `src/plan/clock.ts` (new), its test, `src/plan/rehearse.ts`, `src/plan/format-rehearsal.ts`, `src/plan/rehearse.test.ts`, `src/plan/read-plan.ts`, and `check` in `scripts/plan.ts`.
2. C2 (D3, D4): `src/generic-ui/adapter.ts`, `mcp.ts`, `manifest.ts`, `host.ts`, their tests, `src/interpret/host.ts` (`CallWatch`), `docs/meta/generic-ui.md`.
3. C3 (D1, D10): `scripts/lib/plan-record-file.ts` and `src/game/kept-world.ts` (both new), their tests.
4. C4 (D2, D3, D4, D5, D6, D8, D9, D11): `src/plan/record.ts`, `driver.ts`, `format-run.ts`, `test-walk.ts`, `driver.test.ts`, `driver-world.test.ts`, `format-run.test.ts`, `run-log.ts`.
5. C5 (D1, D9, D10, D12, D13, D14): `scripts/plan.ts`, `scripts/plan.test.ts`, `docs/meta/plan-executor.md`.

## Open files

None.

## Facts

- Nothing is kept beside the record's lines but the wizard world. A step whose act has no line yet is begun again from its start, with what the record holds for it (a lookup's answer, the person's reply) used in place of asking twice. An act that has a line is never made again unless the person says so or its binding allows it.

## Decisions settled

- **A clock time for days and longer** (autonomous, medium): *until tomorrow* ends when that day begins, in the person's zone. An offset of hours or less counts from the moment the wait starts. It is the tool's setting, as the epic says of *morning*, and `check` shows it before anyone approves.
- **The time a wait ends is fixed when it starts** and stands in its line, so a resume never counts *tomorrow* anew (autonomous, high).
- **The rules at a resume** (autonomous, high): the first line of the record names the application, the file of rules and the person's zone. A resume reads that file again, so a new ban holds, and refuses when the file is gone.
- **No reply no longer ends a run** (stated by the epic's table, *that step waits*): the question stays open, and `--answer` answers it later. In a Claude Code session `--answer` is refused, as `--approve` is.
- **A call with no answer and a contradicted result hold up every step** (the epic's table: *stops for the person*). *Which one?*, *may I?* and a wait hold up only their own step, and a step that points back into it.
- **A lookup with no answer** (autonomous, medium): when a step or a condition needs it, the person may have it made again or end the run, since its answer is lost either way. When it only looks up a result, the result is *not confirmed*.
- **An event no clause says**, as in *until the storm*, is something no host can tell, so it fails at its deadline (autonomous, medium).
- **The wizard world's file** holds the acts done in it and the world they gave (autonomous, high): a resume does them again on a new game and refuses when the world comes out otherwise.
