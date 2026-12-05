# AGENTS.md edits for backlog-tracker (draft, unit A3)

Exact old and new text for the conductor to apply to `AGENTS.md`. Each old text occurs once.

## 1. The plan sentence above the Procedures table

Old:

```
A **plan** is not a proposal: a ready proposal (`docs/proposals/accepted/`), or a part of one, becomes a plan (`docs/plans/ready/`, then `docs/plans/active/`) once the user wants it built, and a run builds the plan ([what a plan holds](docs/meta/procedures/planning.md#what-a-plan-holds)).
```

New:

```
A **plan** is not an epic: a story, a part of a ready epic (`docs/backlog/epics/ready/`) or a lone story, becomes a plan (`docs/plans/ready/`, then `docs/plans/active/`) once the user's standing request lists it, and a run builds the plan ([what a plan holds](docs/meta/procedures/planning.md#what-a-plan-holds)).
```

## 2. Procedures table rows

Old:

```
| Write down an idea: a loose spec nobody has planned yet | `ideas.md` |
| Turn an idea into a proposal, and a proposal into a plan: what each holds, cites, when each is ready, phases and units, the plan section | `planning.md` |
```

New:

```
| Write down an idea: a loose spec nobody has designed yet | `ideas.md` |
| Turn an idea into an epic, and a story into a plan: what each holds, cites, the Definition of Ready and of Done, phases and units, the plan section | `planning.md` |
```

Old:

```
| Plan and run a series of plans unattended (a run queue): the queue file and its tickets, starting, stopping and resuming `npm run run-queue`, the ceiling | `queues.md` |
```

New (the `backlog.md` row is new and goes first):

```
| Write or edit a story, set an epic's or a story's priority, write a standing request, ask `npm run backlog -- next`, hold a refinement: the product backlog and `queue.json` | `backlog.md` |
| Run the backlog's stories unattended with `npm run run-queue`: queue settings, starting, stopping and resuming, the limits file and the ceiling, stops | `queues.md` |
```

## 3. Quiet verification: the `--reuse` folders

Holds once `scripts/lib/verify-reuse.ts` takes `docs/backlog/` in place of `docs/proposals/` (its `REUSABLE_ROOTS` already hold `docs/plans/`).

Old:

```
(`--baseline --reuse` copies the last full verify's keys instead when only `docs/proposals/` and `tmp/` changed since)
```

New:

```
(`--baseline --reuse` copies the last full verify's keys instead when only `docs/backlog/`, `docs/plans/` and `tmp/` changed since)
```

## 4. Proposals and plans

Old:

```
- **Proposals and plans:** never link to a file under `docs/proposals/` or `docs/plans/` from anywhere; name it by filename in backticks, and cite a proposal's section as `` `name.md#id` `` ([folders and links](docs/meta/procedures/conducting.md#folder-and-links)).
```

New:

```
- **Backlog and plans:** never link to a file under `docs/backlog/` or `docs/plans/` from anywhere; name it by filename in backticks, and cite an epic's or a lone story's section as `` `name.md#id` `` ([folders and links](docs/meta/procedures/conducting.md#folder-and-links)).
```

## Agent files that restate these rules

Per `docs/meta/agents-md.md#custom-agents`, the same change goes into every agent file whose *Repo rules* restates the rule in 4. `grep -c 'docs/proposals' .claude/agents/*.md` finds it in `planner.md` (4), `retro.md` (3), `conductor.md` (2), `optimization-applier.md` (2), `plan-checker.md`, `worker.md` and `style-editor.md` (1 each). The worker's system prompt also says *Never link to a page under `docs/proposals/` or `docs/plans/`*.
