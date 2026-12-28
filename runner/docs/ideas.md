# Ideas (editors)

How to write and keep an **idea**: a loose spec in `docs/backlog/ideas/` for a change nobody has designed yet. This page is all you need to write one. Turning an idea into an epic, and an epic into stories and plans someone can build, follows [planning.md](planning.md) instead.

| Task | Load it with `npm run -s procedure -- ideas <task>` when you |
|------|------|
| `write-idea` | write an idea, or edit one |
| `move-document` | look up which folder a backlog or plan document belongs in, drop an idea, or cut an epic back to an idea |

## Folder and links
<!-- when: task=move-document; edits=docs/backlog/ideas/root-cause/*.md, docs/backlog/ideas/agent-created/*.md -->

Work passes through three documents. An **idea** holds a problem and a sketch. An **epic** holds the settled design, and the user settles its decisions; its stories split it into parts, ranked in the product backlog ([the backlog](backlog.md)). A story's **handoff** carries it from one phase to the next. Each document's folder says which stage it is at, and [folders and links](conducting.md#folder-and-links) lists them with their Status keywords and the rule against linking to one; name a document by filename in backticks (`diphone-tts.md`). Ideas sit in `docs/backlog/ideas/`, and token or time waste found at the end of a run ([runs.md](runs.md)) in `docs/backlog/ideas/optimization/`, applied and trimmed per [optimizations.md](optimizations.md). An idea an AI process wrote with minimal human input (little more than the user's approval) that makes only a minor change, such as a follow-up refill's or a plan's cut-down leftovers, goes in `docs/backlog/ideas/agent-created/`, which the standing epic `agent-ideas.md` drains into stories; a brand-new feature stays in the root. A **root-cause idea** goes in `docs/backlog/ideas/root-cause/`, whoever writes it: a cause behind several fixes that each settled only one case, such as a cluster of follow-up items with one cause ([the follow-ups refill](backlog.md#follow-ups-refill)) or a phase owner's third fix of the same kind at one site ([same fix again](conducting.md#same-fix-again)). Its Problem names the cause and the site, with the items or the earlier fixes (their commits) as evidence; its Sketch gives the general change; its Open questions include which open stories the change would trim. The standing epic `agent-ideas.md` drains this folder too, and until its refill takes one, `npm run backlog -- refine` lists each one that no epic names, whatever its age. Move such a file with `git mv`, and its links gain one `../`. An idea may link out to the project's pages, data, and code.

How each ends:

- An idea becomes an epic, or is rejected.
- An epic is deleted once it is [done](planning.md#definition-of-done): every part of it has landed, and the project's own pages own the result. Or it is cut back to an idea ([cutting back](#dropping-and-cutting-back)).
- A handoff is deleted, with its run state, when its story lands ([a story that lands](conducting.md#a-plan-that-lands)).

## What an idea holds
<!-- when: task=write-idea; edits=docs/backlog/ideas/*.md -->

An idea answers *what problem, roughly what fix, and what is still undecided*. It is not design authority and needs no plan: no phases, units, digest, checks, or commit plan.

**Header lines:**

| Line | Holds |
|------|-------|
| **Status:** | `IDEA`, the date it was written, and each user decision with its date. When an earlier version shipped, one clause naming what shipped and the doc that now owns it. |
| **Related:** | Links out to the pages, data, and code it would touch. Optional. |

**Body sections:**

1. **Problem**: what an end user or a contributor cannot do now, or does badly.
2. **Sketch**: the rough design. Enough that a reader can judge whether it is worth an epic; one or two worked examples beat a spec.
3. **Open questions**: each states the question, lists the options, and ends with a **Recommendation:** when you have one, weighed by its effect on the end user, with its confidence (**high**, **medium** or **low**, as in [open decisions](decisions.md#open-decisions)). Say so when you have no basis to choose.

Add **Non-goals** or **Not yet** only when they head off a likely misreading. Keep an idea short: under about 100 lines. Research that runs longer (measurements, library surveys) goes in its own section at the end, so a reader can stop before it.

## Rules
<a id="rules"></a>
<!-- when: task=write-idea; edits=docs/backlog/ideas/*.md -->

- Decisions about the product's design belong to the user. An idea may leave them open; it never settles one by writing it into a page that states the design.
- Do not write a design or an implementation plan into an idea. When the user wants it built, it becomes an epic per [planning.md](planning.md#what-an-epic-holds), and its stories follow only once it is ready.

### Dropping and cutting back
<a id="dropping-and-cutting-back"></a>
<!-- when: task=move-document -->

- To drop an idea, `git mv` it to `rejected/` and put `REJECTED`, the date, and the reason on its Status line. A reason beyond *not needed yet* is also logged per [open decisions](decisions.md#open-decisions).
- When an epic or a story ends with part of it left for nobody to build ([a story that lands](conducting.md#a-plan-that-lands)), that part is cut back to an idea: it keeps Problem, Sketch, and Open questions ([what an idea holds](#what-an-idea-holds)) for what is left, and moves to `ideas/` with `git mv`. The landed part is owned by its page; the idea keeps only the one Status clause naming it.
