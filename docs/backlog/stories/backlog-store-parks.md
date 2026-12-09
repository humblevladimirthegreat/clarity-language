---
{
  "status": "todo",
  "epic": "backlog-store.md",
  "priority": null,
  "after": [
    "backlog-store-cloud"
  ],
  "related": [],
  "size": 5,
  "defer_until": null,
  "reload": true
}
---
Part 3, merge-only main (backlog-store.md#part-3-merge-only-main): parked, stopped and held as three independent fields with one function that reads them, and the `parked` frontmatter flag and `stop.parked` gone; a park's decisions in the store, on a story or on an epic, with no write to `main` when the runner parks; `backlog decide` and the runner UI's answer box, **Accept recommendation** and **Accept all**, which write the answer to the file on `main` and then lift the park; the journal of end-of-story and landing steps written ahead with commit ids, and evidence for `finishing`; `backlog doctor`, run at each start and resume; the dirty-path check before the merge; one commit helper for the user's acts that still commit on `main`; `queues.md`, `backlog.md` and `conducting.md`. Its proofs are the part's **Proof** list.
