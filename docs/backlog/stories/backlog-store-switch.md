---
{
  "status": "running",
  "epic": "backlog-store.md",
  "priority": 1.5,
  "after": [
    "backlog-store-core"
  ],
  "related": [],
  "size": 5,
  "defer_until": null,
  "reload": true,
  "global": true
}
---
Part 1, the store (backlog-store.md#part-1-the-store), its second story (backlog-store.md#two-stories): everything moves to the store at once. The story file's type split from the record's and the loose state-file readers and writers deleted; the loop, the CLI and the runner UI on the store, one write per step, the test world on the in-memory store; the `priority`, `skip-retro`, `show`, `state-log`, `backup`, `restore` and `migrate --write` commands and the runner UI's writes; what a status change used to commit moved onto the run branch; the backup after each push; the no-store messages; the version check after a merge and the reload a raised version forces; the migration that strips the fields, run by the reloaded runner (backlog-store.md#migration); the cloud launch refused until Part 2; the procedure docs. The plan never cuts the switch: *Two stories* lists what its first plan must hold and the little that may go to a carryover. Its proofs are the part's **Proof** list under *Of `backlog-store-switch`*.
