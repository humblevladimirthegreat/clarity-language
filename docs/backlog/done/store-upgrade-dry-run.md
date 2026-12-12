---
{
  "epic": null,
  "after": [],
  "related": [
    "session-builds-rename"
  ],
  "size": 1,
  "defer_until": null,
  "areas": [
    "tooling",
    "workflow"
  ]
}
---
Give the backlog store's upgrade a dry run: `npm run backlog -- migrate`, with no `--write`, on a clone whose store is older than the code, upgrades a safe copy of the store, checks that every record still reads, and prints what the upgrade would change, writing nothing.

**Design authority:** this story.

### Why

The store (`<git common dir>/backlog/store.db`) runs in SQLite's WAL mode (`tuneFile` in `scripts/lib/backlog-store.ts`). Each commit goes into `store.db-wal` first, and reaches `store.db` only at a checkpoint, so `store.db` alone is not the whole database. Today nothing checks an upgrade before `migrate --write` runs it on the clone's one store. The only way to check one is a hand-made probe over a hand-made copy.

The session that built `session-builds-rename` did that: it copied `store.db` with `cp`, and the copy lacked every commit still in the WAL file, both an earlier upgrade and a live claim. The probe ran clean on that stale copy and reported a plausible upgrade from the wrong version, with no claims. A second copy, made with `VACUUM INTO`, showed the true state. Each future version raise would write the same probe again, and could make the same copy.

The store module already makes a safe, upgraded copy for a reader whose code is newer than the store: `openUpgradedCopy` (`backlog-store.ts`) copies with `VACUUM INTO`, which reads through the WAL, upgrades the copy with `upgradeStore(…, { copy: true })`, and opens it under the given rules. This story puts a command around it.

### What changes

- **`migrate` with no `--write`, on a clone whose store is older than the code:** dry-runs the upgrade on a copy made by `openUpgradedCopy` with `backlogRules`. It prints, in this order:
  - the line `dry run of the store upgrade from version <from> to <to>; nothing is written`;
  - each line the upgrade steps logged on the copy (the `lines` `upgradeStore` returns);
  - the checkout steps `migrate --write` would run first (`upgradeCheckout`, `scripts/lib/backlog-checkout-steps.ts`), named and not run, or `no checkout step`;
  - the counts: stories, epics, settings rows and events, each before and after, and how many records and events of each kind the steps rewrote (a record or event whose stored JSON, or an event's writer, differs between the original's dump and the copy's).
- **A record that does not read** under `backlogRules` after the upgrade, or a step that throws, prints the store's error (the record's kind and id, or the step's message) and exits 1. Exit 0 means every record of the upgraded copy reads.
- **Nothing is written.** The store's files (`store.db`, `-wal`, `-shm`) and their version stay as they were, as does every file of the checkout. The copy goes when the read ends, as `openUpgradedCopy` already does.
- **Beside a live runner:** the dry run only reads, so it runs while a runner is alive. `--write` keeps its refusal.
- **A clone that has a store never gets the files' dry run.** Today `migrate` with no `--write` ignores an existing store and dry-runs the move from the story files, which there is noise: each done story reads as `todo` in the wrong folder. With a store, the dry run is about the store only. A store at the code's version prints `the backlog store is at version <n>, the code's; nothing to upgrade` and exits 0. A store newer than the code prints the version line the store already gives, and exits 1. A clone with no store keeps today's dry run of the move from the story files.
- **Help text:** `migrate`'s help says the dry run also covers an upgrade, and that it copies the store through SQLite (`VACUUM INTO`), never with `cp`, because the store is in WAL mode.
- **Docs:** in `docs/meta/procedures/backlog.md`, the store's **Versions** bullet says to run `npm run backlog -- migrate` before `migrate --write`, and before landing a story that raises the version. The section says once that the store is in WAL mode, so any hand-made copy is made with `VACUUM INTO`, never `cp`. The `migrate` row of the commands table names the upgrade dry run.

Leave alone: the runner's own upgrade at startup (`prepareStore`), `openUpgradedCopy`'s behaviour, and `migrate --write`.

## Definition of Done

- On a clone whose store is one version behind the code, `npm run backlog -- migrate` prints the header line, the steps' log lines, the checkout steps, and the before and after counts with the records and events rewritten, and exits 0.
- A test seeds an older store with a commit still in its WAL file (a writer connection left open, `wal_autocheckpoint` off): the dry run's counts include that commit, and the store's files and version are the same afterwards.
- A test whose upgrade leaves a record that does not read gets exit 1 and a line naming the record; one whose step throws gets exit 1 and the step's message.
- With a runner alive, the dry run runs and `--write` is still refused; a store at the code's version and one newer than it print their lines and exit codes as above, with no line of the files' dry run; a clone with no store gets the files' dry run as before.
- `migrate --help` and `docs/meta/procedures/backlog.md` say what the dry run covers and why the store is never copied with `cp`.
- `npm test` and `npm run verify --since origin/main` pass.
