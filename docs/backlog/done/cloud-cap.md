---
{
  "epic": "max-cloud.md",
  "after": [
    "cloud-rebase-between-phases",
    "cloud-optimize-after-landing"
  ],
  "related": [],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "cloud": true
}
---
Part 4 (`max-cloud.md#part-4-the-cloud-cap-and-the-runner-launches`): the standing key `cloudCap`, and the runner keeping up to that many cloud-safe stories in the cloud, filled before the local slots, which take a cloud-safe story only when nothing else would start. It runs at `xhigh` because it changes how the runner picks and launches stories beside one another, which is runner machinery and concurrency.

## Definition of Done

- `cloudCap` is a standing key as Part 4 describes: a whole number from 0 to a maximum set in code beneath the routine's fires an hour, `null` or missing reading as 0, set by `npm run run-queue -- --cloud-cap N` and a runner UI control, and refused from a Claude Code session; settings tests prove the range and the refusal.
- The runner reads it at the poll that reads `parallel`: raising it fills the new room within a poll, and lowering it starts no new launch and stops no session; tests prove both.
- At each such poll and whenever a story ends, the runner fills the cloud before the local slots: it picks a ready story marked `"cloud": true` through the slot pick, against every story under way, and launches it with the launch's own code, passing the run's ceiling. The test world proves a fill up to the cap, and that a story the slot checks keep back is passed over, never held, and launched at a later poll.
- A launch refused for its story is logged once and passed over until its file changes; a missing `.env` key or a failed fire stops the runner's cloud launches for that process, logged once, until `cloudCap` is set again; tests prove each.
- While `cloudCap` is above 0, a local slot's pick passes over stories marked `"cloud": true` and takes one only when no other story would start; one test proves it, and another proves the pick is unchanged at 0.
- `npm run run-queue -- --status`, `npm run backlog -- next --explain` and the runner UI name the stories the runner launched into the cloud, the count against `cloudCap`, and why its launches stopped when they have; tests prove each.
- `queues.md` (*Standing keys*, *Slots*, *The runner UI*) and `cloud-runs.md` (*A story in the cloud*, *The launch*) describe the setting and the runner's launches.
