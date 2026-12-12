---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
Move the runner's settings from `tmp/state/queues/runner.settings.json` into the backlog store, so that every change to them is one store command: atomic, checked, logged with its writer, and safe when several processes write at once. A merged story's `"reload": true` then asks for its reload with the same command a manual reload uses, and the `reloadOwed` record goes.

**Design authority:** none. This is tooling only. [queues.md](../../meta/procedures/queues.md) and [backlog.md](../../meta/procedures/backlog.md) change in the same commit as the code (see **Docs**).

## Why

- **Lost writes.** Every writer of the settings file reads it, changes it and writes it back (`askRunner` in `scripts/lib/run-queue-settings.ts`), with no lock. The rename in `writeAtomic` keeps a reader from seeing half a file, but not two writers from losing each other's change: the runner lowering `stories` after a merge can overwrite a `--stop` or a reload the UI wrote a moment before. A file has no "write only if unchanged", so no check before the rename closes this; a SQLite transaction does.
- **Two tracks for one reload.** A manual reload is the file's `reload`. A flagged story's reload is `life.reloadOwed` on the merged story's record (`reloadCheck` in `scripts/lib/run-queue-reload.ts`), because a merge in another process (the cloud watcher, a `run-story --here` landing) cannot write the runner's file (`LANDING_SETTINGS` in `scripts/run-story.ts`). Both end the slots at the same boundary (`reloadSlots` in `scripts/run-queue.ts`). Those processes already write the store, so with the settings there, one command serves both, and the user sees a story's reload where they see their own.
- **No hand edits left.** The user sets everything through the runner UI and the `run-queue` flags; the file is no longer edited by hand.

## The change

1. **A settings table in the store.** One row per key of today's file (`settingsFileSchema`: the standing keys `owner`, `checker`, `parallel`, `fableOverride`, `haltOnPark`, `phaseCap`, `contextThreshold`, `prioritize`, and the run keys `ceiling`, `stories`, `reload`, `skipRetro`, `stopAt`, `stopAfter`), with the same values, defaults and refusals (`SETTINGS_REFUSALS`). Raise the store version (`scripts/lib/backlog-store-version.json`) with an upgrade step that imports the file's settings when the file exists and parses, then deletes the file; with no file, or one that does not parse, the defaults stand and the step logs why.
2. **Every change is a command.** A setting command names its writer and is logged as one event, as every store write is. A change that depends on the current value is computed inside the command, never from a value the caller read: lowering `stories` at a merge, a launch's clearing rules (`launchSettings`, `clearedStops`), `--stop`'s `stopLimits`. Who may write:
   - `user`: the `run-queue` launch flags, `--stop`, `--reload`;
   - `ui`: the runner UI's routes that write the settings today;
   - `runner`: its `stories` count, its clearing of `stopAfter` and `reload`, a launch's clearing rules;
   - `watcher` and `here`: `reload` only, for a merged story's flag (change 3);
   - `agent`: none. A Claude Code session (`CLAUDECODE` set) is refused every setting command, as it is refused `--by user` today.
3. **A flagged merge sets `reload`.** When a merged story has `"reload": true`, the process that merged it (the runner, the cloud watcher or a `--here` landing) sets `reload` with the reason `story flag: <id>`. A manual reload's reason is `manual`. The reason is the event's, not a key: `--status` and the runner UI show who set the pending reload, and why, from its latest event.
4. **The `reloadOwed` record goes.** Remove the `reload-owed` and `reloaded` commands (`scripts/lib/backlog-commands.ts`), `life.reloadOwed` and `reloadOwedSchema` (`scripts/lib/run-queue-life.ts`, `scripts/lib/backlog-schemas.ts`), the `reloadOwed` carry in the cloud copy, `owedReload`, `owedReloads` and `clearOwedReloads`, and the `reload-owed` entry of `SAME_STAGE` (`scripts/lib/runner-status.ts`). The same upgrade step drops `reloadOwed` from every record.
5. **A raised store version is unchanged.** It still reloads the runner only once every story under way has merged. `storeRaised` reads that from `main`, so it sets no setting.
6. **The file goes.** Remove `settingsPath`, `readSettings`, `writeSettings`, `askRunner`, and `writeAtomic` if nothing else uses it; readers (the runner's polls, `--status`, the UI, the landings' `skipRetro`) read the store. Remove the settings-file rules of `scripts/hooks/deny-run-queue.mjs` (`isSettingsFile`, `SETTINGS_MENTION` and their messages); the writer rule in change 2 keeps sessions out. The hook's other rules stay.
7. **Backup.** The settings go into the store's snapshot on `refs/backlog/state` with the rest of the store, and `restore` brings them back.

**Out of scope.** The command at next reload (`scripts/lib/reload-command.ts`, a shell command kept in a local file and out of the backup), the lock file (`tmp/state/queues/runner.lock`), whether a code change with no flag should reload (it still leaves only the stale-code note), and the launcher.

## Docs

- `queues.md`: *The settings file* becomes the settings in the store, with each key's text kept; *Reading and writing the file*; the **Reload** bullet of *Starting, stopping, resuming*; *The runner UI*; *Slots*' "a merge's reload"; and every sentence that says a session gives the user "the edit". Rename the heading id if its name changes, and fix every link into it (`npm run page-refs -- docs/meta/procedures/queues.md --id the-settings-file`).
- `backlog.md`: *The store* (it holds the runner's settings, and its snapshot carries them) and the `reload` field of *Stories*.
- `AGENTS.md`: the procedures row for `queues.md` names "the settings file".
- The header comments of `scripts/lib/run-queue-settings.ts`, `scripts/lib/run-queue-reload.ts`, `scripts/runner-ui.ts`, `scripts/hooks/deny-run-queue.mjs`, and `watchDeps` in `scripts/run-story.ts`.

## Definition of Done

- The settings live in the store; no code reads or writes `runner.settings.json`, and the upgrade step is tested on a file that parses (its values are kept and the file deleted), a file that does not, and no file.
- Each writer in change 2 is tested: its command is applied and logged with its writer, and a session's (`agent`) setting command is refused.
- A test of two writers at once: the runner's `stories` count and a `--stop` or reload made between its read and its write both stand.
- A merge of a story with `"reload": true` sets `reload` with the reason `story flag: <id>`, in the runner, in the cloud watcher's merge and in a `--here` landing, each covered by a test; the runner then ends its slots at the next phase boundary, and the new child clears `reload`.
- `--status` and the runner UI show a pending reload's writer and reason; tested.
- No `reloadOwed`, `reload-owed`, `reloaded` command, `owedReload` or `clearOwedReloads` remains in `scripts/`; the upgrade step is tested on a record that holds `reloadOwed`.
- A merge that raises the store version still reloads only once every story under way has merged; its existing test passes.
- The snapshot and `restore` carry the settings; tested.
- The docs listed under **Docs** describe the new behaviour, and `npm run verify -- --changed` passes.
