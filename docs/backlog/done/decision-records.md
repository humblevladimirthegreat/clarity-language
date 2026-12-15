---
{
  "epic": "decisions.md",
  "after": [],
  "related": [
    "agent-decision-ledger"
  ],
  "effort": "xhigh",
  "size": 3,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
One checked shape for the open decisions the user settles, answered in place by `decide` whether or not a run parked on them, cited in words that stay true, with the epics and stories not under way moved to it: `decisions.md#shape`, `decisions.md#decide`, `decisions.md#citing`, `decisions.md#migration`, and the open-decision half of `decisions.md#pages`.

**Why `xhigh`:** the runner must never park on a phase report whose Open decisions fail the check, a change to runner machinery on the always-review list (`scripts/lib/run-queue-phases.ts`); and the migration moves the user's answers, where a wrong one passes every check unseen.

The parser, `decide`, the story checks and the migration are one story because they share their files: the migration runs the check this story writes, and the citation check reads decisions with its parser. Phase 1 is the code and its tests; the migration and the pages follow it.

## Definition of Done

- The `hasOpenDecision` reproduction of `decisions.md#problem` (a `###` decision with no answer reads as no decision open) returns `true`, and a test holds it, beside one for an answer written in another spelling than `**User decision`.
- `parseDecisions`, `hasOpenDecision` and `decide`'s write-back read the one shape of `decisions.md#shape`, an answered item checked only for its title and answer line, and the shape check reports each departure with file, item and reason.
- The class names are one constant, and a test fails when it differs from the bold test names of `conducting.md#decision-classes` and `conducting.md#audited-runs`.
- The runner never parks on a phase report whose Open decisions fail the check, and a test shows the report handled as a failed report.
- `decide <id> <n> --pick <letter>` writes that option as the answer, with a test.
- `decide <target> <n> <answer>`, `<n> --accept` and `--accept-all` answer a story or epic with no park as `decisions.md#decide` says, writing the file as for a park and nothing to the store, with a test for each and for an answered decision skipped by `--accept-all`.
- An epic at `REFINING` becomes `READY` with the day's date in the commit that answers its last open decision, and stays `REFINING` while one is left, with a test.
- A target with no **Open decisions** section, or no decision `n`, is refused with nothing written or committed, with a test.
- The repro `npm run -s backlog -- decide recall-check-back-on 1 --accept`, run in a test checkout, writes the answer and no longer says `not parked`.
- `npm test`'s story checks run the shape check and the citation check of `decisions.md#citing` on every epic and every story not done, with a test for each kind of report, and pass on the backlog.
- Every epic and story `decisions.md#migration` covers is in the shape, each settled decision a numbered item with its `**User decision (date):**` line, and the phase report gives the script's list showing each moved answer the same as its record.
- `grammar-rulings.md` has no `### Decisions` section, its decisions are answered items under **Open decisions**, and no link to `#decisions` is left (`npm run page-refs`).
- Each story's citations follow `decisions.md#citing`, and no Definition of Done item restates an answer.
- Each epic or story skipped because a story is under way has a follow-up naming it.
- `conducting.md`, `planning.md` and `backlog.md` say what the open-decision half of `decisions.md#pages` says, and no procedure page or agent file under `.claude/agents/` still tells anyone to record a settled decision on the Status line by hand or to remove its item from **Open decisions**.
- `npm run -s lint:meta-docs` passes.
- `npm run verify -- --since origin/main` passes.
