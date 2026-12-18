# One reader for a phase report's fields

**Status:** IDEA (2026-12-18). Written by phase 2 of story `phase-cap-cut.md` under [same fix again](../../../meta/procedures/conducting.md#same-fix-again).

**Related:** [`scripts/lib/run-queue-state.ts`](../../../../scripts/lib/run-queue-state.ts) (`reportIncidents`, `reportInefficient`, `reportSameFix`, `reportResized`, `reportSplit`), [`scripts/lib/run-queue-state.test.ts`](../../../../scripts/lib/run-queue-state.test.ts), [phase report](../../../meta/procedures/runs.md#phase-report).

## Problem

Each field of a phase report the runner reads has its own function in `run-queue-state.ts`, each with its own regex for *bold or plain, with or without the colon, a backtick pair dropped*, and each with its own default when the line is missing. A new field copies the last one's pattern. Fixes of this shape:

- `98f3c09d8` added `reportIncidents` (null when missing);
- `597e7fcf3` added `reportSameFix` (`none` when missing);
- `5c887b220` added `reportResized` (`none` when missing);
- `phase-cap-cut C3` added `reportSplit` (null when missing, every backtick dropped).

The regexes already differ: `reportInefficient` matches `Inefficient` anywhere on a line, `reportResized` takes a bold marker on either side of the name, and `reportIncidents` tries the bold form first and the plain one second, so the same report line can read differently from one field to the next.

## Sketch

One `reportField(report, name): string | null` that finds the field's line in either form (`- Name: value`, `**Name:** value`), trims it and drops a backtick pair around the whole value, and returns null when the line is missing. Each caller states its own default (`?? "none"`) and any cleanup of its own (`reportSplit` drops every backtick), and the five functions become one-line wrappers or go. The phase report's fields (`runs.md#phase-report`) could then be one list that the reader and the owner's prompt share.
