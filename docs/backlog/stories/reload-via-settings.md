---
{
  "epic": null,
  "after": [],
  "related": [],
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow"
  ]
}
---
A merged story's `"reload": true` asks for its reload through the runner's settings file, as a manual reload does, instead of through a `reload-owed` entry on the story's record in the backlog store. The user then sees a story's reload where they see their own: the settings file, `--status` and the runner UI.

**Design authority:** none. This is tooling only. [queues.md](../../meta/procedures/queues.md) and [backlog.md](../../meta/procedures/backlog.md) change in the same commit as the code (see **Docs**).

## Why

A reload a story's flag asks for already behaves as a manual one does: every slot ends at its next phase boundary, "as a reload asked in the file ends it" (`reloadSlots` in `scripts/run-queue.ts`), and a launch clears both. Yet the two are tracked apart: a manual one as the settings file's `reload`, a flagged one as `life.reloadOwed` on the merged story's record (`reloadCheck` in `scripts/lib/run-queue-reload.ts`), which `clearOwedReloads` clears at the next launch. The record exists so that a merge in another process (the cloud watcher, a `run-story --here` landing) can owe the runner a reload, since those processes run on `LANDING_SETTINGS`, which "neither stop nor reload: the runner's settings file is the runner's" (`watchDeps` in `scripts/run-story.ts`). One mechanism is enough, and the one the user can see and take back is the settings file.

## The change

1. **A flagged merge sets `reload`.** When a merged story has `"reload": true`, the process that merged it (the runner, the cloud watcher or a `--here` landing) writes `reload: true` and a new key, `reloadReason`, to the runner's settings file (`scripts/lib/run-queue-settings.ts`), through the same parser and atomic write that `--reload` and the runner UI use. The landing processes' settings stop being read-only for these two keys; every other key stays the runner's, the UI's and the flags'.
2. **`reloadReason`.** A string or `null`: why the pending reload was asked for, such as `story flag: <id>`. `--reload` and the UI's reload set it to `manual`, and taking a reload back (`{ on: false }`) clears it. Every launch clears it along with `reload`. `--status` and the runner UI show it beside the pending reload. A runner on older code ignores it as an unknown key.
3. **Optimistic writes to the settings file.** Now that three processes can write the file, every write (the runner's `stories` count and `stopAfter` clearing, the UI, the flags, the landings) keeps the hash of the content it read. Just before the atomic rename it reads the file again; if the hash has changed, it applies its change again to the fresh content and retries, up to a few times, then logs and gives up. One shared function in `run-queue-settings.ts` does this for every writer; no lock file.
4. **The store record goes.** Remove the `reload-owed` and `reloaded` commands (`scripts/lib/backlog-commands.ts`), `life.reloadOwed` and `reloadOwedSchema` (`scripts/lib/run-queue-life.ts`, `scripts/lib/backlog-schemas.ts`), `owedReload`, `owedReloads` and `clearOwedReloads`, the `reload-owed` entry of `SAME_STAGE` (`scripts/lib/runner-status.ts`), and the `reloadOwed` carry in the cloud copy (`backlog-commands.ts`). Raise the store version (`scripts/lib/backlog-store-version.json`) with an upgrade step that drops `reloadOwed` from every record.
5. **A raised store version is unchanged.** It still reloads the runner only once every story under way has merged. `storeRaised` already reads that from `main`, so it needs no record and writes no settings key. `reloadDecision` keeps returning its reason for the log.

**Out of scope.** Whether a code change with no flag should reload (it still only leaves the stale-code note), the reload command at next reload (`scripts/lib/reload-command.ts`), and the launcher.

## Docs

- `queues.md`: the **Reload** bullet of *Starting, stopping, resuming*, the `reload` key and a new `reloadReason` key under *The settings file*, the paragraph on who writes the file (the landings now write `reload` and `reloadReason`; every write is optimistic), and *Slots*' "a merge's reload".
- `backlog.md`: the `reload` field of *Stories* (the merge sets the settings file's `reload`) and *The store* if it lists `reloadOwed`.
- The header comments of `scripts/lib/run-queue-reload.ts`, `scripts/lib/run-queue-settings.ts` and `watchDeps` in `scripts/run-story.ts`.

## Definition of Done

- A merge of a story with `"reload": true` writes `reload: true` and `reloadReason: "story flag: <id>"` to the settings file, in the runner, in the cloud watcher's merge and in a `--here` landing, each covered by a test; the runner then ends its slots at the next phase boundary and the launcher starts a new child, which clears both keys.
- `--reload` and the UI set `reloadReason` to `manual`, taking a reload back clears it, and `--status` and the UI show it; tests cover each.
- A test of the optimistic write: a change made to the file between a writer's read and its rename is kept, and the writer's own change is applied on top of it.
- No `reloadOwed`, `reload-owed`, `reloaded` command, `owedReload` or `clearOwedReloads` remains in `scripts/`; the store upgrade step is tested on a record that holds `reloadOwed`.
- A merge that raises the store version still reloads only once every story under way has merged; its existing test passes.
- The docs listed under **Docs** describe the new behaviour, and `npm run verify -- --changed` passes.
