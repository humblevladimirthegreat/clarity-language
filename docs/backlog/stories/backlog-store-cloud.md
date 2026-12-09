---
{
  "status": "todo",
  "epic": "backlog-store.md",
  "priority": null,
  "after": [
    "backlog-store-core"
  ],
  "related": [],
  "size": 3,
  "defer_until": null,
  "reload": true
}
---
Part 2, cloud runs (backlog-store.md#part-2-cloud-runs): the launch seeds `run/<id>` with the story's record as a file in its run-state folder; `--in-cloud` runs on the branch-file store and pushes only its branch; the session owns a cloud story's run fields and the local store the rest; the watcher copies each new tip into the store, the same tip twice changing nothing; the landing records its steps in the store; the cloud record's facts about the story move into its record; `--again` writes the current record onto the branch; `cloudLog` moves to a log file; the cloud launch works again; `queues.md`'s cloud section. Its proofs are the part's **Proof** list.
