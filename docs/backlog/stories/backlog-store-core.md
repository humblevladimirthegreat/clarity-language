---
{
  "status": "finishing",
  "epic": "backlog-store.md",
  "priority": 1,
  "after": [],
  "related": [],
  "size": 3,
  "defer_until": null
}
---
Part 1, the store (backlog-store.md#part-1-the-store), its first story (backlog-store.md#two-stories): the store built and tested, with nothing using it. The SQLite store module under the clone's shared git folder, behind one interface, with its database-file and in-memory implementations and the contract test; the record schema; the commands, the one function that applies them, the backlog-wide checks and the event rows; the store's version, its upgrade steps and what code of another version does on opening a store; the snapshot's export, commit, push and rebuild as functions, tested in a temporary repo; `migrate` without `--write`. No loop, CLI or runner UI code reads or writes the store, and the state files and their readers stay as they are. Its proofs are the part's **Proof** list under *Of `backlog-store-core`*.
