---
{
  "epic": "max-cloud.md",
  "after": [
    "cloud-push-probe"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 1,
  "defer_until": null,
  "cloud": true
}
---
Part 2 (`max-cloud.md#part-2-rebase-between-phases-in-the-cloud`): a cloud session brings `origin/main` into its branch before each fresh phase, by rebase or by merge as Part 1's probe found the proxy allows. It runs at `xhigh` because it rewrites a branch that is already pushed, where a mistake loses commits and no check would notice.

## Definition of Done

- Before each fresh phase (not a rest), the in-cloud runner (`run-story --in-cloud`) fetches `origin/main` and, when the branch lacks commits of it, brings them in the way `max-cloud.md#part-2-rebase-between-phases-in-the-cloud` gives for what `cloud-runs.md#what-the-design-rests-on` records of the proxy; the test world proves it for a branch behind `origin/main` and for one that is not.
- A conflict is settled as the run merger settles one, and one it cannot settle is a stop, recorded and pushed as the session's other stops are; a test proves the stop.
- Done the rebase way, every push of the branch after a rebase uses `--force-with-lease`, never `--force`; done the merge way, the landing merges `main` into a cloud branch in place of the rebase. A test proves the way built.
- `cloud-runs.md#in-the-session` states the new rule in place of the sentence that no rebase runs between phases, and `runs.md#rebase-between-phases` names the cloud session.
