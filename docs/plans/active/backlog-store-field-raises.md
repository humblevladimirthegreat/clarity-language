# backlog-store-field-raises: handoff

**Status:** IN PROGRESS, 2026-12-23, phase 1 (preflight).

**Landable cut:** none (nothing is committed yet).

## Work map

- D1 (a raise by one with an empty step: `npm test` passes, no file under `scripts/lib/git-answers/` changes, the raise undone): C1, C2, C3, open.
- D2 (`npm test`): C3, open.
- D3 (`npm run verify -- --changed`): C1, C2, open.

Clusters:

- C1 (D1, D3): landable. The seed's fixed version, the version a root's code speaks, the runtime sites that read it, and the scenes.
- C2 (D1, D3): landable. The 25 recordings made again, tool output, committed alone; it follows C1 in the same phase, since C1's scenes are stale until then.
- C3 (D1, D2): landable. The proof by a raise that is undone, `docs/meta/testing.md`, the full `verify`.

Forecast: 1 phase, as `size` says. C1 is about 60k of context, C2 and C3 about 15k each.

## Done items that hold

None yet.

## Closed files

None yet.

## Clusters left

1. C1 (D1, D3): `scripts/lib/backlog-store-for.ts`, `scripts/lib/backlog-store-seed.ts`, `scripts/lib/backlog-store-branch.ts`, `scripts/lib/backlog-store-backup.ts`, `scripts/backlog.ts`, `scripts/lib/run-story-launch.ts`, `scripts/lib/run-story-land.ts`, `scripts/lib/run-story-deps.ts`, `scripts/lib/run-story-watch-fakes.ts`, the 15 scene modules of the story's step 1, and in `scripts/lib/git-scenes/` `backlog-store-backup.ts`, `backlog-store-cli.ts`, `run-story-deps.ts`, `run-story-land.ts`, `run-story-watch.ts`, with their tests.
2. C2 (D1, D3): the recordings in `scripts/lib/git-answers/`.
3. C3 (D1, D2): `docs/meta/testing.md`.

## Open files

None.

## Facts

- `npm run -s record-git -- --all --check` with the version raised to 18 and an empty step 17 takes 3 minutes and names exactly the 25 modules of the story as differing.
- The story's step 2 is confirmed for `backlog-store-backup`, `backlog-store-cli`, `cli-backlog` and `push-main` (the snapshot's `version.json`). `cli-run-story` and the five `run-story-*` move by another path: the launch writes the version into the cloud story's branch file (`branchFileText`, `scripts/lib/backlog-store-branch.ts`), and the landing and the cloud run refuse a file at another version than the code's.

## Decisions settled

- **Where a scene's version is set** (autonomous, code shape, high). `backlog-store-for.ts` keeps, beside the store provided for a root, the version code speaks there, `STORE_VERSION` unless a seed set another. `seedRoot` and `seedDump` always set one fixed version, so no scene can forget it, and the launch, the landing, the cloud run, `restore` and the opening of a clone's store read it. For a real clone nothing sets it, so the runner behaves as before, as the user's pick (a) asks. The other way, a version field in the deps of each of those modules, needs one in the command line's `run` too.
