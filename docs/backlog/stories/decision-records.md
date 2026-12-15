---
{
  "epic": null,
  "after": [],
  "related": [],
  "effort": "xhigh",
  "size": 2,
  "defer_until": null,
  "areas": [
    "workflow",
    "tooling"
  ]
}
---
A lone story: one checked shape for the open decisions the user settles, and one ledger, with a review command, for the decisions an agent settles for the user's later review.

**Why `xhigh`:** the runner must never park on a phase report whose Open decisions fail the check, a change to runner machinery on the always-review list (`scripts/lib/run-queue-phases.ts`).

**Design authority:** none (backlog tooling and procedure pages; no form or reading changes).

## Problem

Decisions are written down in two ways today, and each fails in its own way.

**Open decisions the user settles** (the blocking class, `conducting.md#decision-classes`) are Markdown in an epic, a lone story or a phase report, read by `parseDecisions` and `hasOpenDecision` (`scripts/lib/backlog-decisions.ts`, `scripts/lib/backlog.ts`). The shape has settled in practice: every decision in a live epic or story parses with a recommendation and a confidence. But nothing checks the shape when a decision is written, and the readers are loose enough to miss one in silence:

- A decision written as a `###` heading under `## Open decisions`, as `trait-tables.md` does, ends the section, so the readers see none. A story body `## Open decisions` / `### Which way` / `**Recommendation:** (high) (a).` with no answer gives `hasOpenDecision(body)` → `false`: the story reads as ready with a decision open.
- An answer written `**Decided 2026-12-07 (user):**` is not read as an answer; only `**User decision` is.
- Confidence has three spellings (`**Recommendation (high):**`, `**Recommendation:** (high)`, `**Recommendation:** **(high)**`), and options have none fixed, so `decide` can only accept the recommendation or take free text.
- A section with no numbered item parks as one decision holding the whole prose.

**Decisions an agent settles for review** (the review-later class, and autonomous ones flagged at low confidence) go as *Decided by agent* prose onto a handoff's or an epic's **Status:** line, and are copied word for word into `docs/backlog/agent-decisions.md` when the epic closes or the handoff goes (`backlog.md#agent-decisions`). That log holds about 80 entries in 23 sections, and none has ever been reviewed: its history only adds. Each entry is already a record (date, decision, confidence, flag, commits) written as prose, so the user cannot list the flagged and low-confidence ones first, mark one reviewed, or see across sections what is left. Audited epics already solve this with `src/grammar/agent-rulings.tsv`, which has a `reviewed` cell and a checker.

## Goals

- An open decision the user must settle has one shape, checked where it is written, so that no reader misses or misreads one.
- Each decision an agent settles for review is one line in one ledger that a command lists, flagged and low first, and on which a review is recorded per decision.

## Non-goals

- No frontmatter or schema for the rest of a story's body: phase owners read it as prose, and the store holds its state.
- No change to the Definition of Done, which the handoff check already numbers by position.
- No tracking of how often the user takes a recommendation at each confidence.
- No change to `src/grammar/agent-rulings.tsv` or to audited epics: a ruling is undone by changing its row, not by reverting a commit, so it keeps its own ledger.
- No change to the decision classes or to who settles what.

## Design

### The open-decision shape

An **Open decisions** section (a `##` or `###` heading, or a `**Open decisions:**` lead) holds only numbered items at column 0, or the single word *none*. Each item is:

```
1. **Title.** The problem, in a sentence or more.
   - (a) …
   - (b) …

   **Class:** blocking, Weaker checks.
   **Recommendation (medium):** (a). Why, weighed by its effect on the learner.
   **Settled by:** what would settle it.
   **User decision (2026-12-14):** (b).
```

- **Title** is a bold lead on the item's first line; `decide` finds the item by it.
- **Options** are a list of lettered items, `(a)`, `(b)`, …, at least two. An item whose class is *Stated by an owner* writes **Settled by owner:** in place of options, as `conducting.md#decision-classes` says.
- **Class:** names the class and, for a blocking decision, the test that makes it blocking, by its bold name in `conducting.md#decision-classes` (*Language goals*, *Weaker checks*, …) or in `conducting.md#audited-runs` (*Language identity*, *Overriding the user*). The names are one constant beside the parser, and a test checks it against the bold leads of those two sections, so a renamed test fails there and not in a run.
- **Recommendation (confidence):** is the one spelling. It names one option letter, or *none* with a reason.
- **Settled by:** is required when the confidence is low, and optional otherwise.
- **User decision (date):** is the one spelling of an answer. `decide` writes it.

The readers (`parseDecisions`, `hasOpenDecision`, `decide`'s write-back) read this shape only, and a check reports every way a section departs from it, each with the file, the item and what is wrong. The check runs:

- in `npm test`'s story checks, on every epic in `docs/backlog/epics/` and every story not done (`done/` and `docs/backlog/ideas/` are left out);
- in the runner, on a phase report's **Open decisions** before it parks: a report that fails it is treated as a report that fails the runner's other report checks (`scripts/lib/run-queue-phases.ts`), never parked on a misread decision.

`decide <id> <n> --pick <letter>` answers with that option, writing its letter and text as the answer, beside the existing `--accept` and free text.

### The agent decisions ledger

`docs/backlog/agent-decisions.tsv` replaces `docs/backlog/agent-decisions.md` and the *Decided by agent* entries on Status lines. It is tab-separated, with a `#` header naming its cells, and merges by union (a `merge=union` line in `.gitattributes`): lines are appended, never reordered; only the review cells of an existing line are ever filled in. Its cells, one constant in code with each cell's meaning on its type, as `RULING_COLUMNS` is:

| Cell | Holds |
|------|-------|
| `id` | `<story>-<n>`, unique; `n` counts that story's lines |
| `date` | the day it was settled |
| `story` | the story's id |
| `epic` | the epic's file name, or `-` for a lone story |
| `class` | `review-later`, or `autonomous` for a flagged autonomous decision |
| `topic` | a few words, as in the commit's *decide <topic>* |
| `decision` | the decision and its reason, in a sentence or two |
| `confidence` | `high`, `medium` or `low` |
| `marks` | `flagged`, `load-bearing`, both, or `-` |
| `commits` | the commit hashes that carry it out, comma-separated |
| `reviewed` | the review's date and who made it (`2026-12-15 user`), or empty |
| `verdict` | `ok` or `revert`, or empty |
| `note` | a reviewer's note, or empty |

- **Writing a line.** The phase owner appends the line in the decision's own commit (`conducting.md#settling-a-decision`), with that commit's hash added in a later commit of the same phase if need be. The *Decided by agent* entry on the handoff's Status line, and its copy at `close-epic` and when the runner removes a leftover handoff, go; the phase report's **Incidents** names the new lines by id, flagged first.
- **Reviewing.** `npm run backlog -- review` lists the unreviewed lines grouped by story, flagged and low confidence first, and `--all` lists every line. `review <id> --ok [--note TEXT]` fills `reviewed` and `verdict`. `review <id> --revert [--note TEXT]` fills them with `revert` and adds a follow-up (`backlog.md#follow-ups`) that names the line and its commits; it never runs `git revert`. Each writes as `agent` in a Claude Code session and as `user` otherwise, as `priority` does, and the refinement report lists the lines an agent marked reviewed and counts the unreviewed ones in place of the log's sections.
- **Checking.** `npm test` checks the file: each line has every cell, ids are unique, `story` names a story in either folder, and `confidence`, `class`, `marks` and `verdict` hold allowed values.
- **Moving the log.** The entries of `docs/backlog/agent-decisions.md` and any *Decided by agent* entry still on a live epic's or handoff's Status line become lines of the ledger, unreviewed. The prose is regular enough (`(n) date, decision (confidence, flag, commits)`) for a one-off script in `tmp/scratch/`; entries it cannot split are moved by hand. Then the `.md` log is deleted.

## Definition of Done

- The `hasOpenDecision` reproduction above returns `true`, and a test holds it, beside one for an answer written in another spelling than `**User decision`.
- `parseDecisions`, `hasOpenDecision` and `decide`'s write-back read the one shape of the design's *The open-decision shape*, and its check reports each departure with file, item and reason.
- `npm test`'s story checks run that check on every epic and every story not done, and pass: `trait-tables.md` and any other live file the check flags are brought into the shape, their answers kept.
- The class names are one constant, and a test fails when it differs from the bold test names of `conducting.md#decision-classes` and `conducting.md#audited-runs`.
- The runner never parks on a phase report whose Open decisions fail the check, and a test shows the report handled as a failed report.
- `decide <id> <n> --pick <letter>` writes that option as the answer, with a test.
- `docs/backlog/agent-decisions.tsv` exists with the design's cells, merges by union, and `npm test` checks it as the design says.
- Every entry of `docs/backlog/agent-decisions.md` and every *Decided by agent* entry on a live Status line is a ledger line, and the `.md` log is deleted.
- `backlog review`, `review <id> --ok` and `review <id> --revert` work as the design says, with tests; `--revert` writes a follow-up and runs no `git revert`.
- `close-epic`, the runner's leftover-handoff path and the refinement report no longer read or write *Decided by agent* prose or the `.md` log; refinement counts the unreviewed lines and lists those an agent marked reviewed.
- `conducting.md` (open decisions with the shape's template, settling a decision, a story that lands), `backlog.md` (agent decisions, finished epics, refinement, commands), `planning.md`, `queues.md`, `runs.md` and `session-builds.md` describe the new shape and ledger, and no page or agent file under `.claude/agents/` still tells anyone to write a *Decided by agent* entry; `npm run page-refs` shows no link left to the removed `#agent-decisions` content that now says something else.
- `npm run verify -- --since origin/main` passes.
