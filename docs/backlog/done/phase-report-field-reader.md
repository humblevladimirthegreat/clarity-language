---
{
  "epic": "agent-ideas.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "areas": [
    "workflow"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Reads every field of a phase report with one function, so the same line reads the same way in each field, and fixes three fields that garble a value with two names in backticks.

**Ideas:**

- `report-field-reader.md`, *One reader for a phase report's fields*:

  > Each field of a phase report the runner reads has its own function in `run-queue-state.ts`, each with its own regex for *bold or plain, with or without the colon, a backtick pair dropped*, and each with its own default when the line is missing. A new field copies the last one's pattern. Fixes of this shape:
  >
  > - `98f3c09d8` added `reportIncidents` (null when missing);
  > - `597e7fcf3` added `reportSameFix` (`none` when missing);
  > - `5c887b220` added `reportResized` (`none` when missing);
  > - `phase-cap-cut C3` added `reportSplit` (null when missing, every backtick dropped).
  >
  > The regexes already differ: `reportInefficient` matches `Inefficient` anywhere on a line, `reportResized` takes a bold marker on either side of the name, and `reportIncidents` tries the bold form first and the plain one second, so the same report line can read differently from one field to the next.

**State at the refill (2026-12-22):** holds. In `scripts/lib/run-queue-state.ts`: `reportSplit` (line 205), `reportIncidents` (214), `reportInefficient` (220), `reportSameFix` (229) and `reportResized` (239). Fed the same lines, they disagree:

| Report line | Incidents | Split | Inefficient | Same fix again | Resized |
|-------------|-----------|-------|-------------|----------------|---------|
| one value in backticks | dropped | dropped | **kept** | dropped | dropped |
| two values in backticks, `` `v` and `w` `` | `` v` and `w `` | v and w | unchanged | `` v` and `w `` | `` v` and `w `` |
| another line has `N: x` in its prose first | right | right | **reads x** | right | right |
| another line has `**N:** x` in its prose first | **reads x** | **reads x** | **reads x** | right | right |
| an indented `  - N: v` | missing | missing | reads v | missing | missing |

The second row is a live defect: *Same fix again* names idea files, so a phase that wrote two ideas reaches the retro as `` a.md` and `b.md ``.

**Cases so far:** `91243942b` (`reportOutcome`, `reportInefficient`), `98f3c09d8` (`reportIncidents`), `597e7fcf3` (`reportSameFix`), `5c887b220` (`reportResized`), `95e507861` (`reportSplit`). Each was 9 to 14 lines and as many of tests.

**Cases still open:** `- Approach check:` is a report field that `runs.md` says the retro reads, and no script reads it yet.

**Open stories it would trim:** none.

## Open decisions

1. **The general change, or a pattern for each field.**
   - (a) One `reportField(report, name)` that all five use. Less than a phase.
   - (b) Carry on: fix the backticks in three patterns, and copy one for the next field. A few lines each time.

   **Class:** blocking, Scope.
   **Recommendation (medium):** (a). The retro gate runs a retro on what *Incidents* says, and a stray sentence that mentions a field can stand in for it today.

   **User decision (2026-12-23):** (a). The retro gate runs a retro on what *Incidents* says, and a stray sentence that mentions a field can stand in for it today.

2. **A shared list of the fields.** The idea adds that the reader and the owner's prompt could share one list of fields.
   - (a) Leave it out: no script builds that list, since the fields are prose in `runs.md` and in the owner's agent file.
   - (b) Add a test that each field `runs.md` lists is one the code knows.

   **Class:** autonomous, Code shape.
   **Recommendation (medium):** (a). Most fields are read by an agent and not by code, so the test would mostly hold a list of exceptions.

   **User decision (2026-12-23):** (a). Most fields are read by an agent and not by code, so the test would mostly hold a list of exceptions.

## The change

Written for the recommended picks.

1. Add `reportField(report, name): string | null` to `scripts/lib/run-queue-state.ts`. It takes the first line that starts, not indented, with an optional list marker and then the field's name, bold or plain, with its colon inside or outside the bold. It trims the value, and drops one pair of backticks around the whole of it only when no backtick is inside. It returns null when no line matches and an empty string for an empty value.
2. The five functions become one line each. `reportIncidents` and `reportSplit` keep null for a missing line, which the retro gate and the cut read, and an empty string for an empty value; the other three say `none` for both (`|| "none"`). `reportSplit` still drops every backtick.
3. The callers do not change: `scripts/lib/run-queue-phases.ts` (180, 193, 1158, 1192-1195), `scripts/lib/run-story-land.ts:564` and `scripts/lib/token-report-retro.ts:101`.
4. Tests in `scripts/lib/run-queue-state.test.ts` (lines 15-57): one table with each row above for all five fields.

`reportOutcome`, which reads the first line, and the `Checks` pattern in `scripts/conduct.ts:372` stay as they are; `run-background-waits` edits that file.

**Files:** `scripts/lib/run-queue-state.ts`, `scripts/lib/run-queue-state.test.ts`.

## Definition of Done

- `npm test -- scripts/lib/run-queue-state.test.ts scripts/run-queue.test.ts`
- `npm test`
- `npm run verify -- --changed`
