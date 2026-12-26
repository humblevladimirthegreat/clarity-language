---
{
  "epic": "full-check.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 1,
  "defer_until": "2026-12-27",
  "cloud": false,
  "areas": [
    "tooling"
  ],
  "kind": "check",
  "audit": "review"
}
---
Splits the word test among processes, so that the build's `word test` job takes less time for the same work. The measurement behind it is `full-check.md#word-test`.

Not safe in the cloud: its proof is the build's peak memory on this machine.

**The change.**

1. `npm run word-test` takes `--jobs N`, and the build's job passes 4. One process lists the sentences and deals them among N forks (`dealShares` and `mergeShares`, as `scripts/lib/truth-check-shard.ts` uses them), each fork tries its sentences' changes, and the parent puts the results back in the sentences' order. The lists of harmless and known words are checked in the parent, over the whole result, since an entry that covers nothing shows only there.
2. **The setup is not paid N times.** The walk that finds the sentences parses every doc example, about 15 s of the 80. Only the parent walks: a fork gets its sentences as text. If a fork still parses the doc examples to build an index it does not use, find what asks for it and stop that.
3. **The build's peak memory must not rise.** The job runs beside the build's other jobs, and the machine's memory guard has stopped builds. Compare the peak that `guardJob` records for a build with nothing cached, before and after. If the jobs before `npm test` now peak higher than `npm test` does, use fewer processes, and say in the job table why.

The build job cache still skips the job when none of its inputs changed: record its reads again (`npm run build-job-reads -- --write "word test"`), and make sure the fork's entry is in its key.

## Definition of Done

- `npm run word-test` prints the same lines in the same order with one process and with four, on `main`'s examples and on a tree with a harmless entry taken out and one that covers nothing put in.
- A test shows that an unnoticed word found in any fork is reported, and that a fork that throws fails the run and stops the others.
- The build's `word test` job runs with the split, and a change to the fork's code runs it.
- The handoff gives the job's time alone and the build's peak memory with nothing cached, each before and after, and the job table's comment says how many processes and why.
- `npm test` passes.
- `npm run verify -- --since origin/main` passes.
