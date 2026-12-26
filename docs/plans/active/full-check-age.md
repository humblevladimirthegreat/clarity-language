# Handoff: full-check-age

**Status:** IN PROGRESS, 2026-12-26, phase 1 (preflight).
**Landable cut:** none (C1 not built yet).

## Work map

- D1: the status, the runner UI's head and the refinement report show the age for an epic with a **Passes:** line, and nothing new for any other epic. C1, open.
- D2: a test covers an old pass, a check with none, and a passes file that is missing or does not parse. C1, open.
- D3: `npm run release -- --dry-run` prints the age, and a test shows the warning past the limit and that a release goes on after it. C1, open.
- D4: `standing-epics.md` and `releases.md` describe what they each own of this. C1, open.
- D5: `npm test` passes. C1, open.
- D6: `npm run verify -- --since origin/main` passes. C1, open.

Clusters:

- C1 (D1, D2, D3, D4, D5, D6): landable.

**Forecast:** one phase, as the story's `size` says: one cluster of about 20k tokens read, size about 63k. The story is built by one owner and has no fixed phase of its own.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D2, D3, D4, D5, D6), in this order:
   - `scripts/lib/check-passes.ts` (new, no Node API, so the runner UI's page can import it): the types of a pass, reading a passes file's text, its age, the words, the 14-day limit; its test
   - `scripts/lib/full-check-passes.ts`, `scripts/lib/full-check-passes.json`, `scripts/lib/full-check-run.test.ts`, `scripts/full-check.ts`: a check with no pass is `null` in the file
   - `scripts/lib/backlog-standing.ts`, `scripts/lib/backlog-standing.test.ts`, `docs/backlog/epics/full-check.md`: the **Passes:** line and its summary
   - `scripts/lib/run-queue-status.ts`, `scripts/lib/run-queue-status.test.ts`, `scripts/lib/runner-api.ts`, `scripts/runner-ui/backlog-panel.ts`, `scripts/lib/backlog-refine.ts`, `scripts/lib/backlog-refine.test.ts`, `scripts/runner-ui.test.ts`: the three views
   - `scripts/release.ts`, `scripts/release.test.ts`: the line and the warning
   - `scripts/backlog-data.test.ts`: the repo's own passes files parse
   - `docs/meta/procedures/standing-epics.md`, `docs/meta/procedures/refinement.md`, `docs/meta/releases.md`, `docs/meta/full-check.md`

## Open files

None.

## Facts

- The views' callers are `npm run run-queue -- --status`, the runner UI's `/api/backlog` and `npm run backlog -- refine`; the runner's loop calls none of them, so an error in one stops no run.
- The backlog's `today` and a pass's `date` are both UTC days.

## Decisions settled

1. **How the views know that a check has no pass** (autonomous, code shape). The passes file holds every check of the command, `null` for one that never passed, and a test holds its keys to `CHECKS`. The other way, importing the names from `scripts/full-check.ts`, would load the command into every backlog command and the page, and tie the **Passes:** line to one epic; and a release reads the file at the commit it tags, whose checks may differ from this checkout's.
2. **What shows while a check has no pass** (autonomous, writing). `never passed: a, b` in place of the age, since there is no full pass whose age it could be. The page's hover text also gives the oldest of the other passes.
3. **A file that is missing or does not parse** (autonomous, code shape). The three views throw an error that names the file, as they do for a store record that does not parse. A release prints the same error as its warning and goes on, since it never refuses for this.

## Decisions for the user

None.
