---
{
  "epic": "recall-check-in-runs.md",
  "after": [],
  "related": [],
  "effort": "high",
  "size": 2,
  "defer_until": null,
  "cloud": false,
  "areas": [
    "learner"
  ]
}
---
Part 1, speed (recall-check-in-runs.md#part-1-speed): profile the full --check by set and stage, bring it under 2 minutes on an idle machine with byte-identical report, log and CSV, and log its wall time in the summary line.

## Definition of Done

- A profile of one full `npm run english-helper-recall -- --check` on an idle machine, split by set (doc, checkpoint, wild) and by stage (analyzer, prompt build, coverage, `--verify` on checkpoint answers), is recorded in `recall-check-in-runs.md`.
- The full `--check` finishes in under 2 minutes on an idle machine; if it does not, its numbers go to the user as a new decision.
- On a fixed commit, the report, `tmp/logs/english-helper-check.log` and `tmp/out/english-helper-recall.csv` are byte-for-byte the same before and after, and the exit code is the same.
- The check's summary line logs its wall time.
