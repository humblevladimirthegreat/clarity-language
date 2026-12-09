---
{
  "status": "todo",
  "epic": "backlog-store.md",
  "priority": null,
  "after": [],
  "related": [],
  "size": 6,
  "defer_until": null,
  "reload": true,
  "global": true
}
---
Part 1, the store (backlog-store.md#part-1-the-store): the SQLite store module under the clone's shared git folder, behind one interface with a contract test; one record schema, with the story file's type split from the record's and the loose state-file readers deleted; commands, one write per step and the event log; the `priority`, `skip-retro`, `show`, `state-log`, `backup`, `restore` and `migrate` commands and the runner UI's writes; what a status change used to commit moved onto the run branch; the snapshot backup and restore; the store's version, the reload a raised version forces and what code of another version does; the migration that strips the fields, run by the reloaded runner; the cloud launch refused until Part 2; the procedure docs. Its proofs are the part's **Proof** list.
