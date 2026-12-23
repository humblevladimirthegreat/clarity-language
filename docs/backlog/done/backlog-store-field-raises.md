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
    "tooling",
    "workflow"
  ],
  "kind": "root-cause",
  "audit": "review"
}
---
Stops a new field on a story's record from rewriting about 25 recordings of git, by seeding the recorded scenes at a fixed store version.

**Ideas:**

- `optional-record-field-version-raise.md`, *An optional record field without a store version raise*:

  > Each new optional field on a story's record or a `spent` entry raises the store version and adds an upgrade step that changes nothing, only so that code at the old version refuses the new field rather than reading it wrongly. Each raise also changes the recording of every git scene that seeds a store, about 25 modules, so the change carries a `record-git` run and a large tool-written diff. Fixes of this shape:
  >
  > - `790c03c85` (version 11): `sizeHistory`, `sizes` on a record;
  > - `1e684a8c4` (version 12): `mergeFigures`, `changes` and `mergeWaitMs`, with 30 files of recordings;
  > - `a5d7da1d0` (version 13): `lastMark`, `last` on a record;
  > - `eb16581aa` (version 15): `stepCellsField`, `cells` on a `spent` entry;
  > - `ba640ecb5` (version 16, `runner-idle-and-pause` C7): `interruptedMark`, `interrupted` on a `spent` entry, with 25 modules recorded again, and recorded again after the rebase that met `eb16581aa`'s raise to the same version.
  > - *runner-pause-now C1: a pause may hold now and a running life gateOwed (store version 17)…* (version 17): `pauseNowAndGateOwed`, `now` on a pause and `gateOwed` on a running life, with 26 modules recorded again and the version pinned in `scripts/lib/backlog-store-startup.test.ts` raised by hand.
  >
  > Each raise also makes a live runner reload at the merge.

**State at the refill (2026-12-22):** holds. The version is 17 (`scripts/lib/backlog-store-version.json`), and of the 16 steps in `UPGRADE_STEPS` (`scripts/lib/backlog-store.ts:120`) nine change nothing. The version that `scripts/lib/backlog-store-startup.test.ts` pinned by hand is gone (`store-startup-test-derives-version`).

**Cases so far**, every raise since version 11:

| Version | Commit | Field | Recordings changed |
|---------|--------|-------|--------------------|
| 11 | `790c03c85` | `sizes` | 26 |
| 12 | `1e684a8c4` | `changes`, `mergeWaitMs` | 24, new scenes among them |
| 13 | `a5d7da1d0` | `last` | 25 |
| 14 | `0eb008fa6` | `cut`, `paused` (a real step) | 11 |
| 15 | `eb16581aa` | `cells` on a `spent` entry | 25 |
| 16 | `4df89b070` | `interrupted` on a `spent` entry | 25 |
| 17 | `ae15e3c2a` | `now` on a pause, `gateOwed` on a life | 25 |

The code of a raise is under 20 lines. Its recordings are about 7,200 lines each way, and two stories that raise it at once must record again after the rebase.

**Cases still open:** none is planned. The seven raises came by 2026-12-19, in about three days, and none since.

**Open stories it would trim:** none names a record field. The `store-*` stories are about the knowledge store, another store.

## Open decisions

1. **The general change, how much of it, or none.** The version does two things to a small change: it moves the hash of every commit in the recorded scenes, and it makes older code refuse the store.
   - (a) Fixed version in the scenes. A raise then changes no recording. One phase; no code that runs changes.
   - (b) That, and a second number for additive changes: code at the same version reads a field it does not know, keeps it when it writes, and refuses only a real raise. A raise then needs no empty step and no reload of a live runner. About two phases. Every record schema refuses an unknown key today (`z.strictObject`), and a test holds that; this would let one through whenever the store's additive number is above the code's.
   - (c) Carry on: an empty step and about 25 recordings for each new field, a small part of a cluster each time.

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). The recordings are the larger cost by far, and nothing in the runner changes. (b) weakens the check that catches a misspelt field, to save a reload that already waits for the stories under way to finish.

   **User decision (2026-12-23):** (a). The recordings are the larger cost by far, and nothing in the runner changes. (b) weakens the check that catches a misspelt field, to save a reload that already waits for the stories under way to finish.

## The change

Written for the recommended pick.

1. **The base files.** 15 scene modules in `scripts/lib/git-scenes/` write `{ "version": ${STORE_VERSION} }` into their first commit: `cli-run-queue.ts:24` and `run-queue-cloud.ts:27`, `-fable.ts:21`, `-leftover.ts:30`, `-merge.ts:35`, `-npm-ci.ts:50`, `-parallel.ts:20`, `-park.ts:36`, `-rebase.ts:70`, `-resume.ts:16`, `-standing.ts:86`, `-state.ts:17`, `-stop-slots.ts:15`, `-stops.ts:57` and `-version.ts:29`. Give them one shared constant at a fixed low version. `storeRaised` (`scripts/lib/run-queue-reload.ts:73-85`) is true only when `main`'s version is above the runner's, so a low one reads as not raised, as today. `run-queue-version.ts` is about a raise and stays relative to `STORE_VERSION`: check whether its recording can hold a fixed pair instead.
2. **The seeds.** The other ten recordings move by hash alone: `backlog-store-backup`, `backlog-store-cli`, `cli-backlog`, `cli-run-story`, `push-main`, and `run-story-deps`, `-land`, `-launch`, `-launch-flow` and `-watch`. The likely cause, not yet confirmed, is that a snapshot commits the version (`scripts/lib/backlog-snapshot.ts:78`) that a seed stamps (`scripts/lib/backlog-store-seed.ts:41`). Confirm it on one. Let a seed take a version, and have these scenes pass the fixed one; a scene that reads a snapshot back passes the same version on both sides.
3. Record every changed scene once more with `npm run record-git`, that output committed alone.
4. **Prove it.** Raise the version by one with an empty step, not committed, and run the tests that replay the scenes: they pass with no recording changed. Undo it.
5. Say in `docs/meta/testing.md`, where it describes recorded git (line 33), that a scene seeds its store at the fixed version.

Under (b), then add the additive number to `openStore` (`scripts/lib/backlog-store.ts:804`), `SqliteStore.apply` (675), `upgradeStore` (882), `openBranchStore` (`scripts/lib/backlog-store-branch.ts:127`, 166), `storeRaised` and `reloadDecision`, with the schemas of `scripts/lib/backlog-schemas.ts` and `scripts/lib/backlog-record.ts` and the tests of each, and set `size` to 2.

**Files:** the 15 scene modules and the ten of step 2 in `scripts/lib/git-scenes/`, their recordings in `scripts/lib/git-answers/`, `scripts/lib/backlog-store-seed.ts`, `docs/meta/testing.md`.

## Definition of Done

- With the version raised by one and an empty step added, `npm test` passes and `git status` shows no changed file under `scripts/lib/git-answers/`; the raise is then undone
- `npm test`
- `npm run verify -- --changed`
