# `AGENTS.md` edits for standing epics

The conductor applies these after P2's merge, each with Edit, in one commit. Each old text is quoted exactly as it stands in `AGENTS.md`.

## The backlog procedure row (*Procedures* table, line 119)

Old:

```
| Write or edit a story, set an epic's or a story's priority, write a standing request, ask `npm run backlog -- next`, hold a refinement: the product backlog and `queue.json` | `backlog.md` |
```

New:

```
| Write or edit a story, set an epic's or a story's priority, ask `npm run backlog -- next`, hold a refinement, turn down a story (`npm run backlog -- turn-down`), write or edit a standing epic and its refills: the product backlog and `queue.json` | `backlog.md` |
```

## The plan paragraph above the table (line 105)

It still names the standing request, so it changes with the row.

Old:

```
A **plan** is not an epic: a story, a part of a ready epic (`docs/backlog/epics/ready/`) or a lone story, becomes a plan (`docs/plans/ready/`, then `docs/plans/active/`) once the user's standing request lists it, and a run builds the plan ([what a plan holds](docs/meta/procedures/planning.md#what-a-plan-holds)).
```

New:

```
A **plan** is not an epic: a story, a part of a ready epic (`docs/backlog/epics/ready/`) or a lone story, becomes a plan (`docs/plans/ready/`, then `docs/plans/active/`) once it has a priority and is next in the product backlog, and a run builds the plan ([what a plan holds](docs/meta/procedures/planning.md#what-a-plan-holds)).
```

## The list of agents

Neither `AGENTS.md` nor `docs/meta/code-layout.md` lists the agents under `.claude/agents/`, so the new `auditor` needs no line in either. `docs/meta/agents-md.md` (*Custom agents*) names none either: the auditor follows its rule (`omitClaudeMd: true`, its own *Repo rules* section).
