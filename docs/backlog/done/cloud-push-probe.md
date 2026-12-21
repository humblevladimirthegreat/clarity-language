---
{
  "epic": "max-cloud.md",
  "after": [],
  "related": [],
  "effort": "medium",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Part 1 (`max-cloud.md#part-1-the-proxy-probe-and-the-first-real-run`): prove the cloud path from launch to landing, and record whether the cloud's git proxy takes `git push --force-with-lease`. The user launches it with `npm run run-story -- cloud-push-probe --cloud`; `cloud-rebase-between-phases` builds on what it records.

## Definition of Done

- In the cloud session, a probe commit is pushed to a scratch branch, never `run/cloud-push-probe`, then rewritten and pushed again with `git push --force-with-lease`, and no probe commit is on `run/cloud-push-probe`.
- `cloud-runs.md#what-the-design-rests-on` says whether the proxy took the `--force-with-lease` push, with the date and, for a refusal, its message, and names any scratch branch left on `origin` for the user to delete.
- The same section's sentence that the first real cloud run is owed is replaced by one naming `cloud-push-probe` as that run.
