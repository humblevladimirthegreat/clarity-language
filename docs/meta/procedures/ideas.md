# Ideas (editors)

How to write and keep an **idea**: a loose spec in `docs/backlog/ideas/` for a change nobody has designed yet. This page is all you need to write one. Turning an idea into an epic, and an epic into stories and plans someone can build, follows [planning.md](planning.md) instead.

| Task | Load it with `npm run -s procedure -- ideas <task>` when you |
|------|------|
| `write-idea` | write an idea, or edit one |
| `move-document` | look up which folder a backlog or plan document belongs in, drop an idea, or cut an epic back to an idea |

## Folder and links
<!-- when: task=move-document -->

Work passes through three documents. An **idea** holds a problem and a sketch. An **epic** holds the settled design, and the user settles its decisions; its stories split it into parts, ranked in the product backlog ([the backlog](backlog.md)). A **plan** holds the phases and units that build one story, and the agent writes it. One epic may lead to several plans, one for each story. Each document's folder says which stage it is at, and its Status keyword matches its folder. Epics are the exception: they all sit in `docs/backlog/epics/`, and their Status keyword alone says whether they are ready or refining:

| Folder | Holds | Status keyword |
|--------|-------|----------------|
| `docs/backlog/ideas/` | ideas: a problem, a sketch, open questions | `IDEA` |
| `docs/backlog/ideas/optimization/` | token or time waste found at the end of a run ([runs.md](runs.md)), applied and trimmed per [optimizations.md](optimizations.md) | `IDEA` |
| `docs/backlog/epics/<name>.md` | epics: `REFINING` has a user decision still open ([Definition of Ready](planning.md#definition-of-ready)), `READY` has none | `READY` or `REFINING` |
| `docs/backlog/rejected/` | ideas and epics turned down, kept as they were | `REJECTED` |
| `docs/backlog/stories/` | stories not done, `<id>.md`; a story's status, priority and run state are in the [store](backlog.md#story-state-files) | none |
| `docs/backlog/done/` | done stories ([Definition of Done](backlog.md#definition-of-done)) | none |
| `docs/plans/active/` | plans with a phase under way or stopped partway | `IN PROGRESS` |
| `docs/plans/run-state/<plan>/` | a plan's run state: phase reports and unit notes | none |

How each ends:

- An idea becomes an epic, or is rejected.
- An epic is deleted once it is [done](planning.md#definition-of-done): every part of it has landed, and the grammar pages and meta notes own the result. Or it is cut back to an idea ([cutting back](#dropping-and-cutting-back)).
- A plan is deleted, with its run state, when its run merges.

Files move between these folders, so **never markdown-link to one** under `docs/backlog/` or `docs/plans/`, from anywhere, including other ideas. Name it by filename in backticks (`diphone-tts.md`). An idea may link out to `docs/grammar/`, `docs/meta/`, `data/`, and code.

Grammar pages never mention any of this.

## What an idea holds
<!-- when: task=write-idea; edits=docs/backlog/ideas/*.md -->

An idea answers *what problem, roughly what fix, and what is still undecided*. It is not design authority and needs no plan: no phases, units, digest, checks, or commit plan.

**Header lines:**

| Line | Holds |
|------|-------|
| **Status:** | `IDEA`, the date it was written, and each user decision with its date. When an earlier version shipped, one clause naming what shipped and the doc that now owns it. |
| **Related:** | Links out to the pages, data, and code it would touch. Optional. |

**Body sections:**

1. **Problem**: what a learner or editor cannot do now, or does badly.
2. **Sketch**: the rough design. Enough that a reader can judge whether it is worth an epic; one or two worked examples beat a spec.
3. **Open questions**: each states the question, lists the options, and ends with a **Recommendation:** when you have one, weighed by its effect on the learner, with its confidence (**high**, **medium** or **low**, as in [open decisions](conducting.md#open-decisions)). Say so when you have no basis to choose.

Add **Non-goals** or **Not yet** only when they head off a likely misreading. Keep an idea short: under about 100 lines. Research that runs longer (measurements, library surveys) goes in its own section at the end, so a reader can stop before it.

## Rules
<a id="rules"></a>
<!-- when: task=write-idea; edits=docs/backlog/ideas/*.md -->

- Grammar decisions belong to the user. An idea may leave them open; it never settles one by writing it into a grammar page.
- Do not write a design or an implementation plan into an idea. When the user wants it built, it becomes an epic per [planning.md](planning.md#what-an-epic-holds): it becomes `docs/backlog/epics/<name>.md`, with Status `READY` when no user decision is open and `REFINING` otherwise. Its stories and their plans follow only once it is ready.

### Dropping and cutting back
<a id="dropping-and-cutting-back"></a>
<!-- when: task=move-document -->

- To drop an idea, `git mv` it to `rejected/` and put `REJECTED`, the date, and the reason on its Status line. A reason beyond *no reading yet* is also logged per [open decisions](conducting.md#open-decisions).
- When a run stops for good with part of an epic left that nobody will plan (a later version, a deferred item), the epic is cut back to an idea here ([consolidate](conducting.md#consolidate)): it keeps Problem, Sketch, and Open questions ([what an idea holds](#what-an-idea-holds)) for what is left, and moves to `ideas/` with `git mv`. The landed part is owned by its grammar or meta doc; the idea keeps only the one Status clause naming it.
