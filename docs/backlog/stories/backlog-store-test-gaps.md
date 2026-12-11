---
{
  "epic": "follow-ups.md",
  "after": [
    "backlog-cli-fixes"
  ],
  "related": [],
  "size": 1,
  "defer_until": null,
  "cloud": true,
  "kind": "tooling",
  "audit": "review"
}
---
Close the backlog store's test gaps and two small behaviour slips: cover `spent`, a refused record and an untracked state file in the migration, keep the store's own fields through a cloud copy, call a lifted park answered, and drop a builder only tests use.

**Items** (`docs/backlog/follow-ups.md`):

- 2026-12-09 (`backlog-store-core.md` P2): the fixture of `scripts/lib/backlog-legacy-fixture.ts` has no state file with `spent`, so `scripts/lib/backlog-migrate.test.ts` covers `spent` in a second checkout with no repository; give one fixture story a state file with `spent`.
- 2026-12-09 (`backlog-store-core.md` P2): `migrateDryRun` (`scripts/lib/backlog-migrate.ts`) has a branch for a record `backlogRules` refuses that no test reaches, since no file content was found that `loadBacklog` and `loadRun` accept and the rules refuse; test it with a `readLegacy` result passed in, or delete the branch if it cannot happen.
- 2026-12-10 (`backlog-store-parks.md` P2): `move` in `scripts/lib/backlog-migrate.ts` deletes a state file git does not track on disk only, before `commitFiles`, and `undo` restores it on a failed move; no test in `scripts/lib/backlog-migrate.test.ts` covers a migration with such a file.
- 2026-12-10 (`backlog-store-switch.md` P2): `refillFront` in `scripts/lib/backlog-standing.ts` has no caller left but tests (six loop tests build a `Story` from it), beside `refillFileFront`, which the refill writes with; move it to test support or have the tests build on `refillFileFront` with `status: "todo"`.
- 2026-12-10 (`backlog-store-parks.md` P2): `cloud-copied` (`scripts/lib/backlog-commands.ts`) replaces a cloud story's `life` whole, keeping only a matching park's answers, so it would drop a `reloadOwed` or a journal `end` the store set on that story before a later copy; keep them as the park's answers are kept, with a test.
- 2026-12-10 (`backlog-store-parks.md` P2): `storyStage` (`scripts/lib/story-stage.ts`) says `parked at …` for a lifted park, which `blockers` no longer counts, until the take-up's `park-cleared` removes it; say the park is answered instead.

**State at the refill (2026-12-11):** every item still holds. `migrateDryRun` is at `scripts/lib/backlog-migrate.ts` line 60 (its `backlogRules` calls at lines 106 and 123); `move` at line 331, with `undo` at line 339. `refillFront` (`scripts/lib/backlog-standing.ts` line 251) is imported only by tests: `scripts/run-queue-standing.test.ts` line 12, `scripts/run-queue-parallel.test.ts` line 8, `scripts/lib/backlog.test.ts` line 35, `scripts/lib/backlog-refill.test.ts` line 11, `scripts/lib/backlog-standing.test.ts` line 16. The `cloud-copied` case of `scripts/lib/backlog-commands.ts` (line 429) builds `life` from `c.life`, keeping only the store's own `spent` entries and a matching park's answers. `storyStage` is at `scripts/lib/story-stage.ts` line 82, its doc at line 75.

**The change.**

1. `scripts/lib/backlog-legacy-fixture.ts`: give one fixture story a state file with a `spent` list, and move the `spent` case of `scripts/lib/backlog-migrate.test.ts` from its second checkout onto the fixture.
2. `scripts/lib/backlog-migrate.ts` `migrateDryRun` (line 60): add a test in `backlog-migrate.test.ts` that passes a `readLegacy` result holding a record `backlogRules` refuses (inject it the way the function's options allow, adding an option for the legacy read if it has none) and checks the refusal is reported; if no option can carry such a record and no file can produce one, delete the branch instead and say so in the commit.
3. `backlog-migrate.test.ts`: a migration with a state file git does not track, checking that `move` (line 331) deletes it on success and that `undo` (line 339) puts it back when the move fails (inject the failure at `commitFiles`).
4. `scripts/lib/backlog-standing.ts`: delete `refillFront` (line 251) and have the five test files build `{ ...refillFileFront("opt.md"), status: "todo", priority: null }`; if a test's `Story` type needs more than that, put a `refillStory` helper in the test file that needs it.
5. `scripts/lib/backlog-commands.ts` `cloud-copied` (line 429): keep the fields the store sets on the record's `life` while the story is in the cloud (the reload owed and the journal or landing entries; read `scripts/lib/backlog-record.ts` for their names) when the copied `life` does not carry them, as the park's answers are kept; test it in `scripts/lib/backlog-commands.test.ts`.
6. `scripts/lib/story-stage.ts` `storyStage` (line 82): for a park whose every decision is answered (one `blockers` no longer counts), give `park answered` (or the word the runner UI uses for a lifted park) instead of `parked at X`; update the doc at line 75 and add a case to `scripts/lib/story-stage.test.ts`.

**Files:** `scripts/lib/backlog-legacy-fixture.ts`, `scripts/lib/backlog-migrate.ts`, `scripts/lib/backlog-migrate.test.ts`, `scripts/lib/backlog-standing.ts`, the five test files of step 4, `scripts/lib/backlog-commands.ts`, `scripts/lib/backlog-commands.test.ts`, `scripts/lib/story-stage.ts`, `scripts/lib/story-stage.test.ts`.

## Definition of Done

- `npm test -- scripts/lib/backlog-migrate.test.ts scripts/lib/backlog-commands.test.ts scripts/lib/story-stage.test.ts scripts/lib/backlog-standing.test.ts scripts/lib/backlog.test.ts scripts/lib/backlog-refill.test.ts scripts/run-queue-standing.test.ts scripts/run-queue-parallel.test.ts` passes, with the new cases above.
- `grep -rn 'refillFront\b' scripts` prints nothing.
- `npm run verify -- --changed` passes.
